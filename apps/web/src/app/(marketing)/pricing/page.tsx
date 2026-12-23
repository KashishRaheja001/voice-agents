import type { Metadata } from "next";
import Link from "next/link";
import { PLANS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple per-minute pricing for AI calling. Billed per 30 seconds, with a two-week pilot on your own leads.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-20">
      <h1 className="text-4xl sm:text-5xl font-serif tracking-tighter text-center">Simple, usage-based pricing</h1>
      <p className="mt-4 text-center text-on-surface-muted max-w-2xl mx-auto">
        Pay for the minutes the agent actually talks, billed per 30 seconds. Set a monthly cap so spend is never a surprise.
      </p>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {PLANS.map((p) => (
          <div
            key={p.name}
            className={`rounded-3xl p-8 border flex flex-col ${p.highlight ? "bg-primary text-white border-primary shadow-lg" : "bg-surface border-border/50"}`}
          >
            <h2 className="font-semibold text-lg">{p.name}</h2>
            <p className="mt-4 font-serif text-5xl tracking-tight">
              {p.price}
              <span className={`text-base font-sans ${p.highlight ? "text-white/80" : "text-on-surface-muted"}`}>{p.unit}</span>
            </p>
            <p className={`mt-3 text-sm ${p.highlight ? "text-white/90" : "text-on-surface-muted"}`}>{p.blurb}</p>
            <ul className="mt-6 space-y-2 text-sm flex-1">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2"><span aria-hidden>✓</span>{f}</li>
              ))}
            </ul>
            <Link
              href="/contact"
              className={`mt-8 text-center px-6 py-3 rounded-full font-bold ${p.highlight ? "bg-white text-primary" : "bg-primary text-white"} hover:opacity-90 transition-opacity`}
            >
              {p.cta}
            </Link>
          </div>
        ))}
      </div>
      <p className="mt-10 text-center text-sm text-on-surface-muted">
        One-time setup fee applies for building your agent flow. Telephony is passed through at cost. All prices exclude GST.
      </p>
    </section>
  );
}
