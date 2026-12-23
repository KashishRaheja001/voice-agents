import Link from "next/link";
import type { Metadata } from "next";
import { requestPasswordReset } from "@/app/actions/authActions";
import AuthForm from "../AuthForm";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="text-3xl font-serif tracking-tight text-on-surface mb-2">Reset your password</h1>
      <p className="text-on-surface-muted text-sm mb-6">Enter your email and we will send you a link to choose a new password.</p>
      <AuthForm
        action={requestPasswordReset}
        submitLabel="Send reset link"
        fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "you@company.com" }]}
      />
      <p className="text-sm text-on-surface-muted mt-6 text-center">
        <Link href="/login" className="font-semibold text-primary hover:underline">Back to log in</Link>
      </p>
    </>
  );
}
