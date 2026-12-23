import type { Metadata } from "next";
import { CAPABILITIES, SERVICES } from "@/lib/site";
import CtaBand from "@/components/marketing/CtaBand";

export const metadata: Metadata = {
  title: "Voice agent development services",
  description: "Custom AI voice agents for outbound sales, inbound support, bookings, reminders, surveys and order confirmation, in Hindi, Hinglish and English.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-serif tracking-tighter">Voice agent development</h1>
        <p className="mt-4 text-on-surface-muted max-w-2xl mx-auto">
          Custom phone agents built around your process, your data and your customers&apos; language.
        </p>
      </section>
      <section className="max-w-6xl mx-auto px-6 pb-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s) => (
          <article key={s.title} className="bg-surface border border-border/50 rounded-2xl p-6 shadow-sm reveal">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">{s.tag}</span>
            <h2 className="font-semibold text-lg mt-2 mb-2">{s.title}</h2>
            <p className="text-sm text-on-surface-muted leading-relaxed">{s.body}</p>
          </article>
        ))}
      </section>
      <section className="bg-surface border-y border-border/50">
        <div className="max-w-4xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-serif tracking-tight text-center">Included with every agent</h2>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 text-sm">
            {CAPABILITIES.map((c) => (
              <li key={c} className="flex gap-3 bg-neutral border border-border/50 rounded-xl px-5 py-4"><span className="text-primary" aria-hidden>✓</span>{c}</li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
