import type { Metadata } from "next";
import Link from "next/link";
import { FAQS } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about languages, compliance, recordings, data privacy and billing for AI calling.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <section className="max-w-3xl mx-auto px-6 py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1 className="text-4xl sm:text-5xl font-serif tracking-tighter text-center mb-12">Frequently asked questions</h1>
      <div className="space-y-3">
        {FAQS.map((f) => (
          <details key={f.q} className="group bg-surface border border-border/50 rounded-2xl px-6 py-4">
            <summary className="cursor-pointer font-semibold list-none flex justify-between gap-4">
              {f.q}
              <span aria-hidden className="text-primary group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-3 text-sm text-on-surface-muted leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-10 text-center text-sm text-on-surface-muted">
        Still have questions? <Link href="/contact" className="text-primary font-semibold">Talk to us</Link>.
      </p>
    </section>
  );
}
