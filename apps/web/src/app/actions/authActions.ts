"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOrigin } from "@/lib/origin";
import { consumeInvite, getValidInvite } from "@/lib/invites";

export type AuthState = { error?: string; message?: string } | undefined;

// Only allow same-site relative paths after login.
function safeNext(next: FormDataEntryValue | null) {
  const value = typeof next === "string" ? next : "";
  return value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed") {
      return { error: "Please confirm your email first. Check your inbox for the link." };
    }
    return { error: "Incorrect email or password." };
  }

  redirect(safeNext(formData.get("next")));
}

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const company = String(formData.get("company") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const inviteToken = String(formData.get("invite") ?? "");
  const invite = inviteToken ? await getValidInvite(inviteToken) : null;
  if (inviteToken && !invite) return { error: "This invite link is invalid or has expired." };
  if (invite && email.toLowerCase() !== invite.email) return { error: "Use the email address the invite was sent to." };

  if ((!invite && !company) || !email || !password) return { error: "All fields are required." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${await getOrigin()}/auth/callback` },
  });
  if (error) return { error: error.message };
  const user = data.user;
  if (!user) return { error: "Could not create the account. Try again." };

  // Supabase returns a user with no identities when the email is already registered.
  if (user.identities && user.identities.length === 0) {
    return { error: "An account with this email already exists. Log in instead." };
  }

  // Invited users join the inviter's workspace instead of creating their own.
  if (invite) {
    if (!(await consumeInvite(invite, user.id))) return { error: "Could not join the workspace. Contact support." };
    if (!data.session) return { message: "Check your email to confirm your account, then log in." };
    redirect("/dashboard");
  }

  // Create the workspace and owner membership with the service role.
  const admin = createAdminClient();
  const { data: org, error: orgError } = await admin
    .from("organizations")
    .insert({ name: company })
    .select("id")
    .single();
  if (orgError || !org) {
    console.error("signup: org create failed", orgError);
    return { error: "Could not set up your workspace. Contact support." };
  }
  const { error: memberError } = await admin
    .from("org_members")
    .insert({ org_id: org.id, user_id: user.id, role: "owner" });
  if (memberError) {
    console.error("signup: membership failed", memberError);
    await admin.from("organizations").delete().eq("id", org.id);
    return { error: "Could not set up your workspace. Contact support." };
  }

  // With email confirmation on, there is no session yet.
  if (!data.session) {
    return { message: "Check your email to confirm your account, then log in." };
  }
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// Always answers the same way so the form cannot be used to find out which emails have accounts.
export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Enter your email." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await getOrigin()}/auth/callback?next=/reset-password`,
  });
  if (error) console.error("password reset request failed", error.message);
  return { message: "If an account exists for that email, we have sent a reset link." };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "The two passwords do not match." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "This reset link has expired. Request a new one." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  redirect("/dashboard");
}
