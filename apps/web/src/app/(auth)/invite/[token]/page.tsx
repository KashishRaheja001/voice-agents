import Link from "next/link";
import type { Metadata } from "next";
import { acceptInvite } from "@/app/actions/teamActions";
import { getValidInvite } from "@/lib/invites";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Team invite", robots: { index: false } };

const ERRORS: Record<string, string> = {
  email: "You are signed in with a different email than the one this invite was sent to.",
  "has-workspace": "This account already belongs to a workspace, so it can't join another one.",
  failed: "Could not join the workspace. Please try again or contact support.",
};

export default async function InvitePage({
  params,
  searchParams,
}: Readonly<{ params: Promise<{ token: string }>; searchParams: Promise<{ error?: string }> }>) {
  const { token } = await params;
  const { error } = await searchParams;
  const invite = await getValidInvite(token);

  if (!invite) {
    return (
      <>
        <h1 className="text-3xl font-serif tracking-tight mb-2">Invite not valid</h1>
        <p className="text-on-surface-muted text-sm">This invite link is invalid, already used, or has expired. Ask the workspace owner for a new one.</p>
      </>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <h1 className="text-3xl font-serif tracking-tight text-on-surface mb-2">Join {invite.orgName}</h1>
      <p className="text-on-surface-muted text-sm mb-6">You have been invited as a team member using {invite.email}.</p>
      {error && ERRORS[error] && (
        <p role="alert" className="mb-5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{ERRORS[error]}</p>
      )}
      {user ? (
        <form action={acceptInvite}>
          <input type="hidden" name="token" value={token} />
          <button type="submit" className="w-full bg-primary text-white px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:opacity-90 transition-opacity">
            Join workspace
          </button>
        </form>
      ) : (
        <div className="space-y-3">
          <Link href={`/signup?invite=${token}`} className="block text-center bg-primary text-white px-6 py-3 rounded-full text-sm font-bold">Create account</Link>
          <Link href={`/login?next=/invite/${token}`} className="block text-center border border-border/50 px-6 py-3 rounded-full text-sm font-semibold hover:bg-tertiary">I already have an account</Link>
        </div>
      )}
    </>
  );
}
