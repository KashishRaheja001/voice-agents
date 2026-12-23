import type { Metadata } from "next";
import Link from "next/link";
import DashboardPreview from "@/components/marketing/DashboardPreview";
import CtaBand from "@/components/marketing/CtaBand";

export const metadata: Metadata = {
  title: "Dashboard and platform",
  description: "A private dashboard for every voice agent: recordings, transcripts, summaries, lead status, retries, usage limits and exports.",
  alternates: { canonical: "/platform" },
};

const FEATURES = [
  { title: "Recordings and transcripts", body: "Listen to any call and read the full conversation." },
  { title: "AI summaries", body: "A short summary and the key details captured on each call." },
  { title: "Lead management", body: "Import leads by CSV, search and filter by status, and call in one click or in bulk." },
  { title: "Hot leads and site visits", body: "See interested leads and booked visits in one place." },
  { title: "Smart retries", body: "Unanswered calls are scheduled for another try at a sensible time." },
  { title: "Usage and limits", body: "Track billable minutes and set a monthly cap per workspace." },
  { title: "Safety controls", body: "Calling-hours enforcement and automatic do-not-call blocking." },
  { title: "Exports", body: "Download call data as CSV for your reports or CRM." },
] as const;

export default function PlatformPage() {
  return (
    <>
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-serif tracking-tighter">Your dashboard, included</h1>
        <p className="mt-4 text-on-surface-muted max-w-2xl mx-auto">
          Every agent we build comes with a private workspace, so you always know what your agent said and what came of it.
        </p>
      </section>
      <section className="max-w-4xl mx-auto px-6 pb-16"><DashboardPreview /></section>
      <section className="bg-surface border-y border-border/50">
        <div className="max-w-6xl mx-auto px-6 py-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-neutral border border-border/50 rounded-2xl p-6 reveal">
              <h2 className="font-semibold mb-2">{f.title}</h2>
              <p className="text-sm text-on-surface-muted leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
      <p className="text-center pt-10"><Link href="/demo" className="bg-primary text-white px-8 py-3.5 rounded-full font-bold inline-block">Try the interactive demo</Link></p>
      <p className="text-center text-sm text-on-surface-muted pt-6">Already a customer? <Link href="/login" className="text-primary font-semibold">Log in</Link></p>
      <CtaBand />
    </>
  );
}
