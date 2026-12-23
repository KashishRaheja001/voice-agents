import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type ValidInvite = { id: string; org_id: string; email: string; orgName: string };

// Returns the invite only if it exists, is unused and has not expired.
export async function getValidInvite(token: string): Promise<ValidInvite | null> {
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(token)) return null;
  const admin = createAdminClient();
  const { data } = await admin
    .from("team_invites")
    .select("id, org_id, email, expires_at, accepted_at, organizations ( name )")
    .eq("token", token)
    .maybeSingle();
  if (!data || data.accepted_at || new Date(data.expires_at) < new Date()) return null;
  const org = data.organizations as unknown as { name: string } | null;
  return { id: data.id, org_id: data.org_id, email: data.email, orgName: org?.name ?? "a workspace" };
}

// Adds the user to the invite's workspace and marks the invite used.
export async function consumeInvite(invite: ValidInvite, userId: string) {
  const admin = createAdminClient();
  const { error } = await admin.from("org_members").insert({ org_id: invite.org_id, user_id: userId, role: "member" });
  if (error) return false;
  await admin.from("team_invites").update({ accepted_at: new Date().toISOString() }).eq("id", invite.id);
  return true;
}
