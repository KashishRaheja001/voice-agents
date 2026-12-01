import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { startCall, type CallOrg } from "@/lib/start-call";

// The dashboard Call button. Signed-in users only; Row Level Security limits the
// lookups to the user's own workspace. All the safety checks live in startCall().
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { leadId } = await req.json().catch(() => ({}));
  if (!leadId || typeof leadId !== "string") {
    return NextResponse.json({ error: "Missing leadId" }, { status: 400 });
  }

  // `kind` exists only after supabase/004_workspace_kind.sql; fall back without it.
  const withKind = await supabase
    .from("org_members")
    .select("organizations ( id, name, agent_name, dograh_trigger_uuid, kind )")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  const membership = withKind.error
    ? (
        await supabase
          .from("org_members")
          .select("organizations ( id, name, agent_name, dograh_trigger_uuid )")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle()
      ).data
    : withKind.data;
  const org = membership?.organizations as unknown as CallOrg | null | undefined;
  if (!org) return NextResponse.json({ error: "No workspace found" }, { status: 403 });

  const result = await startCall(supabase, org, leadId);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ success: true, runId: result.runId });
}
