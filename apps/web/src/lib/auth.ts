import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizeKind, type WorkspaceKind } from "@/lib/labels";

export type Org = {
  id: string;
  name: string;
  agent_name: string;
  language: string;
  dograh_trigger_uuid: string | null;
  kind: WorkspaceKind;
  is_demo: boolean;
  callback_slug: string | null;
  callback_enabled: boolean;
  // False until supabase/004_workspace_kind.sql has been run on the database.
  migrated: boolean;
};

const BASE_COLUMNS = "id, name, agent_name, language, dograh_trigger_uuid";
const EXTRA_COLUMNS = "kind, is_demo, callback_slug, callback_enabled";

type RawOrg = Pick<Org, "id" | "name" | "agent_name" | "language" | "dograh_trigger_uuid"> & Partial<Org>;

// Returns the signed-in user, their organization and an RLS-scoped client,
// or redirects to /login. Call this at the top of every protected page/action.
export async function requireOrg() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // The extra columns exist only after supabase/004_workspace_kind.sql. If the query
  // fails because they are missing, retry with the base columns so the app keeps working.
  let membership: { role: string; organizations: unknown } | null = null;
  const full = await supabase
    .from("org_members")
    .select(`role, organizations ( ${BASE_COLUMNS}, ${EXTRA_COLUMNS} )`)
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (full.error) {
    const base = await supabase
      .from("org_members")
      .select(`role, organizations ( ${BASE_COLUMNS} )`)
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();
    membership = base.data;
  } else {
    membership = full.data;
  }

  const raw = (membership?.organizations ?? null) as RawOrg | null;
  if (!raw) redirect("/login?error=no-workspace");

  const org: Org = {
    id: raw.id,
    name: raw.name,
    agent_name: raw.agent_name,
    language: raw.language,
    dograh_trigger_uuid: raw.dograh_trigger_uuid,
    kind: normalizeKind(raw.kind),
    is_demo: Boolean(raw.is_demo),
    callback_slug: raw.callback_slug ?? null,
    callback_enabled: Boolean(raw.callback_enabled),
    migrated: !full.error,
  };

  return { supabase, user, org, role: membership!.role };
}
