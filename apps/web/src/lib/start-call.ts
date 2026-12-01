import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DOGRAH_API_URL } from "@/lib/dograh";
import { normalizeIndianPhone } from "@/lib/phone";
import {
  defaultMonthlyMinutesLimit,
  maxAttemptsPerLead,
  startOfMonthIst,
  totalBillableMinutes,
} from "@/lib/billing";
import { isWithinCallingHours } from "@/lib/calling-hours";
import { evaluateCallGuards } from "@/lib/call-guards";
import { formatProjectFacts, type PropertyFacts } from "@/lib/project-facts";
import { normalizeKind, type WorkspaceKind } from "@/lib/labels";

// A call stuck in "Calling..." longer than this is treated as lost and may be retried.
const IN_FLIGHT_WINDOW_MS = 15 * 60_000;

export type CallOrg = {
  id: string;
  name: string;
  agent_name: string;
  dograh_trigger_uuid: string | null;
  kind?: WorkspaceKind | null;
};

export type StartCallResult =
  | { ok: true; runId: string | null }
  | { ok: false; status: number; error: string };

const fail = (status: number, error: string): StartCallResult => ({ ok: false, status, error });

// The one place a call is started. `db` is either the signed-in user's client (the
// dashboard Call button, protected by Row Level Security) or the service-role client
// (the public callback form and the daily job, which authenticate themselves first).
export async function startCall(db: SupabaseClient, org: CallOrg, leadId: string): Promise<StartCallResult> {
  const apiKey = process.env.DOGRAH_API_KEY;
  if (!apiKey) {
    console.error("DOGRAH_API_KEY is not set");
    return fail(500, "Calling is not configured on the server.");
  }
  if (!org.dograh_trigger_uuid) {
    return fail(400, "Calling agent is not set up yet. Add the agent trigger ID in Settings.");
  }
  const kind = normalizeKind(org.kind);

  // select("*") so this keeps working before migration 004 adds the agency columns.
  const { data: lead } = await db.from("leads").select("*").eq("id", leadId).eq("org_id", org.id).maybeSingle();
  if (!lead) return fail(404, "Lead not found");

  const phone = normalizeIndianPhone(String(lead.phone ?? ""));

  const since = new Date(Date.now() - IN_FLIGHT_WINDOW_MS).toISOString();
  const { data: inFlight } = await db
    .from("calls")
    .select("id")
    .eq("lead_id", lead.id)
    .eq("call_status", "Calling...")
    .gte("created_at", since)
    .limit(1);

  const maxAttempts = maxAttemptsPerLead();
  let attempts = 0;
  if (maxAttempts > 0) {
    const { count } = await db
      .from("calls")
      .select("id", { count: "exact", head: true })
      .eq("lead_id", lead.id);
    attempts = count ?? 0;
  }

  // monthly_minutes_limit only exists after supabase/002_usage_limits.sql; tolerate its absence.
  const { data: limitRow } = await db
    .from("organizations")
    .select("monthly_minutes_limit")
    .eq("id", org.id)
    .maybeSingle();
  const monthlyLimit =
    (limitRow as { monthly_minutes_limit: number | null } | null)?.monthly_minutes_limit ??
    defaultMonthlyMinutesLimit();
  let usedMinutes = 0;
  if (monthlyLimit > 0) {
    const { data: monthCalls } = await db
      .from("calls")
      .select("duration")
      .eq("org_id", org.id)
      .gte("created_at", startOfMonthIst());
    usedMinutes = totalBillableMinutes((monthCalls ?? []).map((c: { duration: number | null }) => c.duration));
  }

  const verdict = evaluateCallGuards({
    doNotCall: Boolean(lead.do_not_call),
    withinCallingHours: isWithinCallingHours(),
    phone,
    callInFlight: Boolean(inFlight && inFlight.length > 0),
    attempts,
    maxAttempts,
    usedMinutes,
    monthlyLimit,
  });
  if (!verdict.ok) return verdict;

  // Real estate: give the agent the workspace's listed projects to quote from.
  let projectFacts = "";
  if (kind === "real_estate") {
    const { data: props } = await db
      .from("properties")
      .select("project_name, builder, location, description, price_range, configurations, amenities")
      .eq("org_id", org.id)
      .order("created_at", { ascending: false })
      .limit(5);
    projectFacts = formatProjectFacts((props ?? []) as PropertyFacts[]);
  }

  let dograhRes: Response;
  try {
    dograhRes = await fetch(`${DOGRAH_API_URL}/public/agent/${org.dograh_trigger_uuid}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": apiKey },
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        phone_number: phone,
        initial_context: {
          org_id: org.id,
          lead_id: lead.id,
          workspace_kind: kind,
          lead_name: lead.name,
          company_name: org.name,
          agent_name: org.agent_name,
          budget: lead.budget ?? "",
          property_type: lead.property_type ?? "",
          preferred_location: lead.preferred_location ?? "",
          timeline: lead.timeline ?? "",
          lead_company: lead.company ?? "",
          service: lead.service ?? "",
          problem: lead.problem ?? "",
          project_facts: projectFacts,
        },
      }),
    });
  } catch (err) {
    console.error("Dograh call request failed", err);
    return fail(504, "Calling service did not respond. Please try again.");
  }

  if (!dograhRes.ok) {
    const detail = await dograhRes.text().catch(() => "");
    console.error("Dograh call error", dograhRes.status, detail);
    return fail(502, dograhRes.status === 402 ? "Calling credits exhausted. Contact support." : "Could not start the call. Please try again.");
  }

  const data = await dograhRes.json();
  const runId = data.workflow_run_id != null ? String(data.workflow_run_id) : null;

  await db.from("leads").update({ status: "Calling..." }).eq("id", lead.id);
  if (runId) {
    await db.from("calls").upsert(
      {
        org_id: org.id,
        lead_id: lead.id,
        dograh_run_id: runId,
        call_status: "Calling...",
        summary: "Call in progress...",
      },
      { onConflict: "org_id,dograh_run_id" }
    );
  }

  return { ok: true, runId };
}
