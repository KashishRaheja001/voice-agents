import type { Metadata } from "next";
import { updatePassword } from "@/app/actions/authActions";
import AuthForm from "../AuthForm";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function ResetPasswordPage() {
  return (
    <>
      <h1 className="text-3xl font-serif tracking-tight text-on-surface mb-2">Choose a new password</h1>
      <p className="text-on-surface-muted text-sm mb-6">Use at least 8 characters.</p>
      <AuthForm
        action={updatePassword}
        submitLabel="Save password"
        fields={[
          { name: "password", label: "New password", type: "password", autoComplete: "new-password" },
          { name: "confirm", label: "Confirm new password", type: "password", autoComplete: "new-password" },
        ]}
      />
    </>
  );
}
