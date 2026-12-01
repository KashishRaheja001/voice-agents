import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { consentText } from "@/lib/callback-form";
import CallbackForm from "./CallbackForm";

export const revalidate = 0;
export const metadata: Metadata = { title: "Request a callback", robots: { index: false, follow: false } };

// Public page, no sign-in. Shows the form only for an agency workspace that switched it on.
export default async function CallbackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data: org } = await createAdminClient()
    .from("organizations")
    .select("name, kind, callback_enabled")
    .eq("callback_slug", slug.toLowerCase())
    .maybeSingle();
  if (!org || !org.callback_enabled || org.kind !== "agency") notFound();

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-surface border border-border/50 rounded-2xl p-8 shadow-sm space-y-6">
        <div>
          <h1 className="text-4xl font-serif text-on-surface tracking-tighter mb-3">Request a callback</h1>
          <p className="text-on-surface-muted leading-relaxed">
            Tell {org.name} what you need. Our AI assistant will call you, ask a few quick questions and
            book a 20-minute call with our team.
          </p>
        </div>
        <CallbackForm slug={slug.toLowerCase()} consent={consentText(org.name)} />
      </div>
    </div>
  );
}
