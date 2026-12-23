import type { Metadata } from "next";
import Link from "next/link";
import { PREBUILT_AGENTS } from "@/lib/site";
import CtaBand from "@/components/marketing/CtaBand";

export const metadata: Metadata = {
  title: "Prebuilt and custom voice agents",
  description: "Start fast with a prebuilt voice agent, or have us build a custom one around your process. Hindi, Hinglish and English.",
  alternates: { canonical: "/agents" },
};

const COMPARE = [
  ["Best for", "Common jobs with a known flow", "Unique processes and integrations"],
  ["Launch", "Fastest: configure and go", "Designed and built around you"],
  ["Script and voice", "Tailored to your brand details", "Fully custom"],
  ["Integrations", "Dashboard, CSV and webhooks", "CRM, sheets, internal tools"],
  ["Dashboard", "Included", "Included"],
] as const;

export default function AgentsPage() {
  return (
    <>
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-serif tracking-tighter">Prebuilt or custom, your choice</h1>
        <p className="mt-4 text-on-surface-muted max-w-2xl mx-auto">
          Start from a tested agent and make it yours, or have us build one from scratch. Both come with the dashboard.
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-serif tracking-tight mb-6">Prebuilt agents</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PREBUILT_AGENTS.map((a) => (
            <article key={a.slug} className="reveal group bg-surface border border-border/50 rounded-2xl p-6 shadow-sm flex flex-col hover:-translate-y-1 hover:shadow-lg hover:border-primary transition-all duration-300">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">{a.industry}</span>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${a.status === "Live" ? "bg-green-100 text-green-800" : "bg-tertiary text-on-surface-muted"}`}>{a.status}</span>
              </div>
              <h3 className="font-semibold text-lg mt-3">{a.name}</h3>
              <p className="mt-2 text-sm text-on-surface-muted leading-relaxed">{a.summary}</p>
              <ul className="mt-4 space-y-1.5 text-sm flex-1">
                {a.does.map((d) => (<li key={d} className="flex gap-2"><span className="text-primary" aria-hidden>✓</span>{d}</li>))}
              </ul>
              <p className="mt-4 text-xs text-on-surface-muted">{a.languages}</p>
              <Link href={`/contact?agent=${encodeURIComponent(a.name)}`} className="mt-4 text-center bg-primary text-white px-5 py-2.5 rounded-full text-sm font-bold group-hover:opacity-90">
                {a.status === "Live" ? "Get this agent" : "Join the waitlist"}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-surface border-y border-border/50">
        <div className="max-w-4xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-serif tracking-tight text-center">Custom build</h2>
          <p className="mt-3 text-center text-on-surface-muted">Your process is different. We design the call flow, write the script, connect your tools and test it with you.</p>
          <div className="mt-10 overflow-x-auto rounded-2xl border border-border/50 bg-neutral">
            <table className="w-full text-sm">
              <thead><tr className="text-left border-b border-border/50"><th className="p-4" /><th className="p-4 text-primary">Prebuilt</th><th className="p-4 text-primary">Custom</th></tr></thead>
              <tbody>
                {COMPARE.map(([k, a, b]) => (
                  <tr key={k} className="border-b border-border/30 last:border-0"><td className="p-4 font-semibold">{k}</td><td className="p-4">{a}</td><td className="p-4">{b}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-8 text-center"><Link href="/contact?agent=Custom%20agent" className="bg-primary text-white px-8 py-3.5 rounded-full font-bold inline-block">Scope a custom agent</Link></p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
