import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import DemoForm from "@/components/marketing/DemoForm";

export const metadata: Metadata = {
  title: "Talk to us",
  description: "Tell us what you want a voice agent to do. We will show you a working demo on your use case.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: Readonly<{ searchParams: Promise<{ agent?: string }> }>) {
  const { agent } = await searchParams;
  const interest = agent ? `Interested in: ${agent.slice(0, 80)}` : "";
  return (
    <section className="max-w-2xl mx-auto px-6 py-20">
      <h1 className="text-4xl sm:text-5xl font-serif tracking-tighter text-center">Talk to us</h1>
      <p className="mt-4 text-center text-on-surface-muted">
        Tell us what you want your voice agent to do and roughly how many calls you handle. We will reply within one working day.
      </p>
      <div className="mt-10 bg-surface border border-border/50 rounded-3xl p-6 sm:p-8 shadow-sm">
        <DemoForm defaultMessage={interest} />
      </div>
      <p className="mt-6 text-center text-sm text-on-surface-muted">
        Prefer email? <a className="text-primary font-semibold" href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>
      </p>
    </section>
  );
}
