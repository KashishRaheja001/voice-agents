import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { CAPABILITIES, INDUSTRIES, PROCESS, SERVICES } from "@/lib/site";
import DashboardPreview from "@/components/marketing/DashboardPreview";
import CtaBand from "@/components/marketing/CtaBand";
import Waveform from "@/components/marketing/Waveform";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND.name,
    description: BRAND.tagline,
    email: BRAND.supportEmail,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero-glow"><div className="max-w-6xl mx-auto px-6 pt-20 pb-20 text-center">
        <p className="inline-block bg-tertiary text-on-surface-muted text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-6">
          Voice AI agent builders
        </p>
        <h1 className="text-4xl sm:text-6xl font-serif tracking-tighter text-on-surface max-w-4xl mx-auto leading-[1.1]">
          Voice agents that talk to your customers. <span className="text-primary">So your team doesn&apos;t have to.</span>
        </h1>
        <p className="mt-6 text-lg text-on-surface-muted max-w-2xl mx-auto leading-relaxed">
          We design, build and run custom AI phone agents in Hindi, Hinglish and English, for sales, support, bookings and
          reminders, with a dashboard that shows every call.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/contact" className="bg-primary text-white px-8 py-3.5 rounded-full font-bold shadow-sm hover:opacity-90 transition-opacity">Talk to us</Link>
          <Link href="/services" className="border border-border/50 bg-surface px-8 py-3.5 rounded-full font-semibold hover:bg-tertiary transition-colors">What we build</Link>
        </div>
        <div className="mt-14 max-w-xl mx-auto"><Waveform bars={40} className="h-16" /></div>
      </div></section>

      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-center">Start fast, or build exactly what you need</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <Link href="/agents" className="reveal block bg-surface border border-border/50 rounded-3xl p-8 hover:-translate-y-1 hover:shadow-lg hover:border-primary transition-all duration-300">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">Prebuilt agents</span>
            <h3 className="font-serif text-2xl mt-2">Ready-made, tailored to you</h3>
            <p className="mt-3 text-sm text-on-surface-muted leading-relaxed">Tested agents for common jobs like lead qualification, reminders and confirmations. Add your details and go live fast.</p>
            <span className="mt-5 inline-block text-primary font-semibold">Browse prebuilt agents →</span>
          </Link>
          <Link href="/services" className="reveal block bg-surface border border-border/50 rounded-3xl p-8 hover:-translate-y-1 hover:shadow-lg hover:border-primary transition-all duration-300">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">Custom build</span>
            <h3 className="font-serif text-2xl mt-2">Designed around your process</h3>
            <p className="mt-3 text-sm text-on-surface-muted leading-relaxed">We write the script, connect your tools and test it with you. Voice first, with WhatsApp follow-ups as an add-on.</p>
            <span className="mt-5 inline-block text-primary font-semibold">See custom services →</span>
          </Link>
        </div>
      </section>

      <section className="bg-surface border-y border-border/50">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-center">What we build</h2>
          <p className="mt-3 text-center text-on-surface-muted max-w-2xl mx-auto">One agent for each job your phone team does today.</p>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <div key={s.title} className="bg-neutral border border-border/50 rounded-2xl p-6 reveal">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">{s.tag}</span>
                <h3 className="font-semibold text-lg mt-2 mb-2">{s.title}</h3>
                <p className="text-sm text-on-surface-muted leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center"><Link href="/services" className="text-primary font-semibold">See all services →</Link></p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20 grid gap-12 lg:grid-cols-2 items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Dashboard included</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-serif tracking-tight">See every call, not just the ones you heard about</h2>
          <p className="mt-4 text-on-surface-muted leading-relaxed">
            Every agent we build comes with your own private dashboard: recordings, transcripts, AI summaries, captured
            details, lead status, retries, usage limits and exports.
          </p>
          <div className="mt-6 flex flex-wrap gap-5">
            <Link href="/demo" className="bg-primary text-white px-6 py-3 rounded-full font-bold">Try the live demo</Link>
            <Link href="/platform" className="text-primary font-semibold self-center">All dashboard features →</Link>
          </div>
        </div>
        <div className="float-y"><DashboardPreview /></div>
      </section>

      <section className="bg-surface border-y border-border/50">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-center">Industries we work with</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map((i) => {
              const inner = (
                <>
                  <h3 className="font-semibold text-lg mb-2">{i.name}{"flagship" in i && <span className="ml-2 text-xs bg-primary text-white px-2 py-0.5 rounded-full align-middle">Flagship</span>}</h3>
                  <p className="text-sm text-on-surface-muted leading-relaxed">{i.body}</p>
                </>
              );
              const cls = "block bg-neutral border border-border/50 rounded-2xl p-6 reveal";
              return "href" in i ? (
                <Link key={i.name} href={i.href} className={`${cls} hover:border-primary transition-colors`}>{inner}</Link>
              ) : (
                <div key={i.name} className={cls}>{inner}</div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-center">How we work</h2>
        <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROCESS.map((p, i) => (
            <li key={p.step} className="bg-surface border border-border/50 rounded-2xl p-6 reveal">
              <span className="text-primary font-serif text-3xl">{i + 1}</span>
              <h3 className="font-semibold text-lg mt-2 mb-2">{p.step}</h3>
              <p className="text-sm text-on-surface-muted leading-relaxed">{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-surface border-y border-border/50">
        <div className="max-w-4xl mx-auto px-6 py-20">
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-center">Built to be safe and reliable</h2>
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
