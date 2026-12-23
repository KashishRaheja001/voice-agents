import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import CtaBand from "@/components/marketing/CtaBand";

export const metadata: Metadata = {
  title: "About",
  description: `${BRAND.name} builds voice AI agents for Indian businesses.`,
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  { title: "Honest agents", body: "Our agents say they are AI and only state facts you have given them. No invented prices, no false promises." },
  { title: "Respect for the caller", body: "Calls stay within permitted hours, and anyone who asks to stop is never called again." },
  { title: "Made for India", body: "Hindi, Hinglish and English, tuned to how people here really talk on the phone." },
  { title: "Measured, not guessed", body: "Every call is recorded and reviewed, and we improve the agent from real transcripts." },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="max-w-3xl mx-auto px-6 pt-20 pb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-serif tracking-tighter">About {BRAND.name}</h1>
        <p className="mt-4 text-on-surface-muted leading-relaxed">
          We build voice AI agents for businesses that live on the phone. Our aim is simple: every customer gets a quick,
          polite, useful call, and your team spends its time on the conversations that need a human.
        </p>
      </section>
      <section className="max-w-5xl mx-auto px-6 pb-16 grid gap-6 sm:grid-cols-2">
        {PRINCIPLES.map((p) => (
          <div key={p.title} className="bg-surface border border-border/50 rounded-2xl p-6 reveal">
            <h2 className="font-semibold text-lg mb-2">{p.title}</h2>
            <p className="text-sm text-on-surface-muted leading-relaxed">{p.body}</p>
          </div>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
