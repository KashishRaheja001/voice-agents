"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOrg } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { consumeInvite, getValidInvite } from "@/lib/invites";
import { getOrigin } from "@/lib/origin";
import { createClient } from "@/lib/supabase/server";
import { isEmail } from "@/lib/email";

export type InviteState = { error?: string; link?: string } | undefined;

const UUID = /^[0-9a-f-]{36}$/i;
const text = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
};

export async function createInvite(_prev: InviteState, formData: FormData): Promise<InviteState> {
  const { user, org, role } = await requireOrg();
  if (role !== "owner") return { error: "Only the workspace owner can invite people." };

  const email = text(formData, "email").toLowerCase();
  if (!isEmail(email)) return { error: "Enter a valid email address." };

  const admin = createAdminClient();
  const { count } = await admin
    .from("team_invites")
    .select("id", { count: "exact", head: true })
    .eq("org_id", org.id)
    .is("accepted_at", null);
  if ((count ?? 0) >= 20) return { error: "Too many pending invites. Revoke some first." };

  const token = randomBytes(24).toString("base64url");
  const { error } = await admin.from("team_invites").insert({ org_id: org.id, email, token, invited_by: user.id });
  if (error) {
    console.error("create invite failed", error.message);
    return { error: "Could not create the invite." };
  }
  revalidatePath("/settings");
  return { link: `${await getOrigin()}/invite/${token}` };
}

export async function revokeInvite(formData: FormData) {
  const { org, role } = await requireOrg();
  const id = text(formData, "id");
  if (role !== "owner" || !UUID.test(id)) return;
  await createAdminClient().from("team_invites").delete().eq("id", id).eq("org_id", org.id);
  revalidatePath("/settings");
}

export async function removeMember(formData: FormData) {
  const { org, role, user } = await requireOrg();
  const userId = text(formData, "user_id");
  if (role !== "owner" || !UUID.test(userId) || userId === user.id) return;
  await createAdminClient().from("org_members").delete().eq("org_id", org.id).eq("user_id", userId).eq("role", "member");
  revalidatePath("/settings");
}

// For a signed-in user without a workspace who opens an invite link.
export async function acceptInvite(formData: FormData) {
  const token = text(formData, "token");
  const invite = await getValidInvite(token);
  if (!invite) redirect(`/invite/${encodeURIComponent(token)}`);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/invite/${encodeURIComponent(token)}`);
  if (user.email?.toLowerCase() !== invite.email) redirect(`/invite/${token}?error=email`);

  const { data: existing } = await supabase.from("org_members").select("org_id").eq("user_id", user.id).limit(1);
  if (existing && existing.length > 0) redirect(`/invite/${token}?error=has-workspace`);

  if (!(await consumeInvite(invite, user.id))) redirect(`/invite/${token}?error=failed`);
  redirect("/dashboard");
}
