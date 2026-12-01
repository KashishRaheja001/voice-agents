import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasValidCronSecret } from "@/lib/dograh";
import { isWithinCallingHours } from "@/lib/calling-hours";
import { startCall, type CallOrg } from "@/lib/start-call";

// Daily job (vercel.json, 10:00 IST). Calls callback-form leads that were saved outside
// calling hours or whose first call could not start. Every call still goes through
// startCall(), so do-not-call, attempt limits and the monthly cap apply as usual.

// Most calls one run may start. A cap on cost if many requests queued up overnight.
const MAX_PER_RUN = 25;

export async function GET(req: Request) {
  if (!hasValidCronSecret(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isWithinCallingHours()) return NextResponse.json({ started: 0, skipped: "outside calling hours" });

  const admin = createAdminClient();
  const nowIso = new Date().toISOString();

  // next_call_at exists only after migration 003; without it, take every waiting lead.
  let { data: leads, error } = await admin
    .from("leads")
    .select("id, org_id")
    .eq("source", "callback_form")
    .eq("status", "New")
    .eq("do_not_call", false)
    .or(`next_call_at.is.null,next_call_at.lte.${nowIso}`)
    .order("created_at", { ascending: true })
    .limit(MAX_PER_RUN);
  if (error?.code === "42703") {
    ({ data: leads, error } = await admin
      .from("leads")
      .select("id, org_id")
      .eq("source", "callback_form")
      .eq("status", "New")
      .eq("do_not_call", false)
      .order("created_at", { ascending: true })
      .limit(MAX_PER_RUN));
  }
  if (error) {
    console.error("cron callbacks: lead query failed", error);
    return NextResponse.json({ error: "Query failed" }, { status: 500 });
  }

  const orgs = new Map<string, CallOrg | null>();
  let started = 0;
  const failures: string[] = [];

  for (const lead of leads ?? []) {
    if (!orgs.has(lead.org_id)) {
      const { data } = await admin
        .from("organizations")
        .select("id, name, agent_name, dograh_trigger_uuid, kind, callback_enabled")
        .eq("id", lead.org_id)
        .maybeSingle();
      // Only agency workspaces with the form still switched on are called.
      orgs.set(lead.org_id, data && data.kind === "agency" && data.callback_enabled ? (data as CallOrg) : null);
    }
    const org = orgs.get(lead.org_id);
    if (!org) continue;

    const result = await startCall(admin, org, lead.id);
    if (result.ok) started++;
    else failures.push(`${lead.id}: ${result.error}`);
  }

  return NextResponse.json({ started, failed: failures.length, failures: failures.slice(0, 10) });
}
