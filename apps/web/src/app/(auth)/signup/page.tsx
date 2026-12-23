import Link from "next/link";
import { signup } from "@/app/actions/authActions";
import { getValidInvite } from "@/lib/invites";
import AuthForm from "../AuthForm";

export default async function SignupPage({ searchParams }: Readonly<{ searchParams: Promise<{ invite?: string }> }>) {
  const { invite: token } = await searchParams;
  const invite = token ? await getValidInvite(token) : null;

  const fields = [
    { name: "email", label: "Work email", type: "email", autoComplete: "email", placeholder: "you@company.com" },
    { name: "password", label: "Password (8+ characters)", type: "password", autoComplete: "new-password" },
  ];
  if (!invite) {
    fields.unshift({ name: "company", label: "Company name", type: "text", autoComplete: "organization", placeholder: "Sharma Builders" });
  }

  return (
    <>
      <h1 className="text-3xl font-serif tracking-tight text-on-surface mb-2">
        {invite ? `Join ${invite.orgName}` : "Create your workspace"}
      </h1>
      <p className="text-on-surface-muted text-sm mb-6">
        {invite
          ? `Create your account with ${invite.email} to join the team.`
          : "One workspace per company. Add your projects, import leads, start calling."}
      </p>
      {token && !invite && (
        <p role="alert" className="mb-5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          This invite link is invalid or has expired. Ask the workspace owner for a new one.
        </p>
      )}
      <AuthForm action={signup} submitLabel="Create account" fields={fields} hidden={invite && token ? { invite: token } : undefined} />
      <p className="text-sm text-on-surface-muted mt-6 text-center">
        Already have an account?{" "}
        <Link href={invite && token ? `/login?next=/invite/${token}` : "/login"} className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
