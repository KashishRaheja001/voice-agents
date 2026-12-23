import type { Metadata } from "next";
import Link from "next/link";
import { INDUSTRIES } from "@/lib/site";
import CtaBand from "@/components/marketing/CtaBand";

export const metadata: Metadata = {
  title: "Industry solutions",
  description: "Voice AI agents for real estate, healthcare, education, finance, e-commerce and hospitality.",
  alternates: { canonical: "/solutions" },
};

export default function SolutionsPage() {
  return (
    <>
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-serif tracking-tighter">Solutions by industry</h1>
        <p className="mt-4 text-on-surface-muted max-w-2xl mx-auto">
          The same reliable voice technology, shaped around how your industry talks to customers.
        </p>
      </section>
      <section className="max-w-6xl mx-auto px-6 pb-16 grid gap-6 md:grid-cols-2">
        {INDUSTRIES.map((i) => (
          <article key={i.name} className="bg-surface border border-border/50 rounded-2xl p-8 shadow-sm reveal">
            <h2 className="font-serif text-2xl">{i.name}{"flagship" in i && <span className="ml-3 text-xs bg-primary text-white px-2 py-1 rounded-full align-middle font-sans font-bold">Flagship</span>}</h2>
            <p className="mt-3 text-on-surface-muted leading-relaxed">{i.body}</p>
            {"href" in i ? (
              <Link href={i.href} className="mt-5 inline-block text-primary font-semibold">See the real estate solution →</Link>
            ) : (
              <Link href="/contact" className="mt-5 inline-block text-primary font-semibold">Discuss your use case →</Link>
            )}
          </article>
        ))}
      </section>
      <p className="text-center text-sm text-on-surface-muted pb-4">Don&apos;t see your industry? If it involves phone calls, we can probably automate part of it.</p>
      <CtaBand />
    </>
  );
}
