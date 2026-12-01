import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { startCall } from "@/lib/start-call";
import {
  CALLBACK_CONSENT_SOURCE,
  decideRateLimit,
  scheduleFor,
  validateCallbackInput,
} from "@/lib/callback-form";

// Public endpoint behind /callback/<slug>. Nobody is signed in, so everything here is
// defensive: consent is required, a spam trap and rate limits stop abuse, and the
// answer never reveals whether a number was already known or is on the do-not-call list.

const HOUR_MS = 3_600_000;

function visitorHash(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || req.headers.get("x-real-ip") || "unknown";
  const salt = process.env.CALLBACK_IP_SALT ?? "callback-form";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

const ok = (when: "soon" | "later") => NextResponse.json({ ok: true, when });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const slug = String((body as { slug?: unknown } | null)?.slug ?? "").trim().toLowerCase();
  if (!slug) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const check = validateCallbackInput(body);
  if (!check.ok) {
    if (check.bot) return ok("soon");
    return NextResponse.json({ error: check.error }, { status: 400 });
  }
  const input = check.value;

  const admin = createAdminClient();
  const { data: org } = await admin
    .from("organizations")
    .select("id, name, agent_name, dograh_trigger_uuid, kind, callback_enabled")
    .eq("callback_slug", slug)
    .maybeSingle();
  if (!org || !org.callback_enabled || org.kind !== "agency") {
    return NextResponse.json({ error: "This form is not available." }, { status: 404 });
  }

  const ipHash = visitorHash(req);
  const now = Date.now();
  const hourAgo = new Date(now - HOUR_MS).toISOString();
  const dayAgo = new Date(now - 24 * HOUR_MS).toISOString();
  const [ipHits, phoneHits, orgHits] = await Promise.all([
    admin.from("callback_requests").select("id", { count: "exact", head: true })
      .eq("org_id", org.id).eq("ip_hash", ipHash).gte("created_at", hourAgo),
    admin.from("callback_requests").select("id", { count: "exact", head: true })
      .eq("org_id", org.id).eq("phone", input.phone).gte("created_at", dayAgo),
    admin.from("callback_requests").select("id", { count: "exact", head: true })
      .eq("org_id", org.id).gte("created_at", dayAgo),
  ]);

  const verdict = decideRateLimit({
    ipHitsLastHour: ipHits.count ?? 0,
    phoneHitsLastDay: phoneHits.count ?? 0,
    orgHitsLastDay: orgHits.count ?? 0,
  });
  if (verdict === "ip" || verdict === "org") {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  if (verdict === "phone") return ok("soon");

  await admin.from("callback_requests").insert({ org_id: org.id, ip_hash: ipHash, phone: input.phone });

  const { data: existing } = await admin
    .from("leads")
    .select("id, status, do_not_call")
    .eq("org_id", org.id)
    .eq("phone", input.phone)
    .maybeSingle();

  // Someone on the do-not-call list who asks again is not called automatically. A person
  // can review and contact them. The visitor sees the normal success message.
  if (existing?.do_not_call) return ok("soon");

  const fields = {
    name: input.name,
    company: input.company,
    service: input.service,
    problem: input.message,
    source: "callback_form",
    consent_source: CALLBACK_CONSENT_SOURCE,
  };

  let leadId: string;
  if (existing) {
    // Already known. Do not disturb a call in progress or a meeting already booked.
    if (existing.status === "Calling..." || existing.status === "Meeting") return ok("soon");
    const { error } = await admin.from("leads").update({ ...fields, status: "New" }).eq("id", existing.id);
    if (error) {
      console.error("callback: lead update failed", error);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
    leadId = existing.id;
  } else {
    const { data: created, error } = await admin
      .from("leads")
      .insert({ org_id: org.id, phone: input.phone, status: "New", interest_level: "Pending", ...fields })
      .select("id")
      .single();
    if (error || !created) {
      console.error("callback: lead insert failed", error);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
    leadId = created.id;
  }

  // Inside calling hours: call at once. Outside: the daily job calls at 10:00 IST.
  const later = scheduleFor();
  if (later) {
    // next_call_at exists only after migration 003; the daily job also finds leads
    // without it, so a failure here is harmless.
    await admin.from("leads").update({ next_call_at: later.toISOString() }).eq("id", leadId);
    return ok("later");
  }

  const result = await startCall(admin, org, leadId);
  if (!result.ok) {
    // The lead stays "New" and the daily job will try again; the visitor still gets success
    // because their request was saved.
    console.error("callback: could not start call", result.status, result.error);
    return ok("later");
  }
  return ok("soon");
}
