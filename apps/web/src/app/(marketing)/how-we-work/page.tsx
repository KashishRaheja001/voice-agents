import type { Metadata } from "next";
import { PROCESS } from "@/lib/site";
import CtaBand from "@/components/marketing/CtaBand";

export const metadata: Metadata = {
  title: "How we work",
  description: "Our process for building voice agents: discover, design, build, test, launch and improve.",
  alternates: { canonical: "/how-we-work" },
};

export default function HowWeWorkPage() {
  return (
    <>
      <section className="max-w-3xl mx-auto px-6 pt-20 pb-16">
        <h1 className="text-4xl sm:text-5xl font-serif tracking-tighter text-center">How we work</h1>
        <p className="mt-4 text-center text-on-surface-muted">From first conversation to a live agent, in clear steps with you involved at each one.</p>
        <ol className="mt-12 space-y-4">
          {PROCESS.map((p, i) => (
            <li key={p.step} className="flex gap-5 bg-surface border border-border/50 rounded-2xl p-6 reveal">
              <span className="font-serif text-4xl text-primary leading-none">{i + 1}</span>
              <div>
                <h2 className="font-semibold text-lg">{p.step}</h2>
                <p className="mt-1 text-sm text-on-surface-muted leading-relaxed">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <CtaBand />
    </>
  );
}
