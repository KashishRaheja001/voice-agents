import type { Metadata } from "next";
import Link from "next/link";
import { AGENCY } from "@/lib/brand";
import { contactLinks } from "@/lib/contact";
import { consentText } from "@/lib/callback-form";
import { getDemoCallback } from "@/lib/demo-callback";
import { fontVars } from "@/components/marketing/fonts";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import CallTranscript from "@/components/marketing/CallTranscript";
import DashboardPreview from "@/components/marketing/DashboardPreview";
import CallbackForm from "@/app/callback/[slug]/CallbackForm";

// Re-check every 5 minutes whether the demo form is switched on.
export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: `${AGENCY.name} ${AGENCY.division} | AI voice agents, WhatsApp automation and client dashboards` },
  description: AGENCY.tagline,
};

const STEPS = [
  { label: "Upload", title: "Upload your list", body: "Send us a CSV of leads who enquired or agreed to be called. We clean it and remove duplicates." },
  { label: "Call", title: "The agent calls", body: "A Hinglish voice agent rings each lead between 9am and 9pm IST, asks a few questions and offers a time." },
  { label: "Results", title: "Results land in your dashboard", body: "Recording, transcript, summary and what the lead said about budget, need and timing." },
  { label: "Follow up", title: "Your team follows up", body: "Your people call only the interested ones. We review the calls each month and tune the agent." },
];

const DASHBOARD_POINTS = [
  "Upload a CSV and start calls in bulk",
  "See who is interested, who booked and who did not pick up",
  "Listen to any call and read its transcript",
  "Retry suggestions at the right time of day",
  "Export calls and minutes for your own records",
];

const SOLUTIONS: Array<{ name: string; what: string; ready?: boolean; href?: string }> = [
  { name: "Real estate", what: "Qualify enquiries on budget, BHK and timeline, then book site visits.", ready: true, href: "/real-estate" },
  { name: "Education and coaching", what: "Call admission enquiries, check interest in a course, book a counselling slot." },
  { name: "Clinics and appointments", what: "Confirm bookings, remind patients and rebook missed visits." },
  { name: "Loans and insurance", what: "Check interest and basic details before an advisor spends time on the lead." },
  { name: "D2C orders", what: "Confirm cash-on-delivery orders and addresses before dispatch." },
  { name: "Your own workflow", what: "Tell us the call you make today. We build the agent and the dashboard for it." },
];

const WHATSAPP_POINTS = [
  "A confirmation and a reminder for every booked visit or appointment",
  "A message after a missed call, so the lead can reply when it suits them",
  "Brochures, price lists and location pins sent right after the call",
  "Results pushed into your CRM or Google Sheet",
];

const PACKAGES = [
  {
    name: "Starter",
    line: "Agent and dashboard",
    points: [
      "One Hinglish voice agent for your use case",
      "Your private dashboard",
      "CSV upload and bulk calling",
      "Recordings, transcripts and summaries",
      "Calls and minutes export",
    ],
  },
  {
    name: "Managed",
    line: "We run it for you",
    featured: true,
    points: [
      "Everything in Starter",
      "Monthly call review and script tuning",
      "WhatsApp confirmations and follow-ups",
      "Monthly report on interested leads and cost per lead",
      "A named person to call when something looks off",
    ],
  },
  {
    name: "Custom",
    line: "Built around your systems",
    points: [
      "Your CRM, sheet or portals connected",
      "More agents, more industries",
      "Dashboard views for your own team structure",
      "Website, app or automation work from the same team",
    ],
  },
];

const CLEAN_CALLING = [
  { title: "Consent is on record", body: "Every imported lead carries where its consent came from. Leads from our callback form carry the exact wording they agreed to." },
  { title: "Stop means stop", body: "A caller who says stop or not interested ends the call and is marked do-not-call. The app will not dial that number again." },
  { title: "Sensible hours", body: "Calls go out between 9am and 9pm IST, and no lead is called more than three times." },
  { title: "Your data stays yours", body: "Each client has a private workspace. The database itself blocks one client from seeing another's leads." },
];

const FAQ = [
  {
    q: "Do you call people who have not asked to be called?",
    a: "No. We call people who enquired or agreed to be called, and we help you set up consent capture before the first call. Anyone who says stop is marked do-not-call and is not called again.",
  },
  {
    q: "Which languages does the agent speak?",
    a: "Hinglish by default. It switches to Hindi or English when the caller does.",
  },
  {
    q: "Can it work with our CRM or lead portals?",
    a: "Leads come in by CSV today. CRM, portal and Google Sheet connections are built per client in the Custom package.",
  },
  {
    q: "Will the agent make up prices or offers?",
    a: "No. It only states the facts you give us, such as project names and starting prices. For anything else it offers a callback from your manager.",
  },
  {
    q: "What does it cost?",
    a: "A one-time setup, a monthly plan, and per-minute calling billed in 30-second steps. Telephony is passed through at cost. We quote after a short conversation about your volume and use case.",
  },
];

// Pills and links, in the 121labs.in manner: small uppercase mono type, round buttons.
const PILL_ON_DARK =
  "cx-label inline-flex rounded-full bg-paper px-6 py-3.5 font-medium text-ink transition-opacity hover:opacity-85";
const LINK_ON_DARK = "cx-label inline-flex gap-2 border-b border-paper/40 pb-1 text-paper transition-colors hover:border-paper";

const WRAP = "mx-auto max-w-[88rem] px-5 sm:px-8";
const H2 = "cx-display text-[clamp(2.4rem,5.2vw,4.4rem)]";

export default async function HomePage() {
  const demo = await getDemoCallback();
  const { email, whatsapp, booking } = contactLinks();
  const ctaLabel = demo ? "Get a call from our AI" : "Let's talk";

  return (
    <div className={`${fontVars} cx bg-paper font-body text-ink`}>
      <SiteHeader ctaLabel={ctaLabel} />

      <main id="top">
        {/* Hero */}
        <section className="cx-dark cx-streaks bg-ink text-paper">
          <div className={`${WRAP} grid grid-cols-1 items-center gap-14 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24`}>
            <div>
              <h1 className="cx-display text-[clamp(3rem,7.4vw,6.4rem)]">
                Voice agents that call, qualify and book.
              </h1>
              <p className="mt-8 max-w-[32rem] text-lg leading-relaxed text-paper/70">
                AI that phones your leads in Hinglish, then shows you who is ready to buy. Every client gets a private
                dashboard and WhatsApp follow-ups, run for you by {AGENCY.name}.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
                <a href="#try" className={PILL_ON_DARK}>{ctaLabel}</a>
                <a href="#dashboard" className={LINK_ON_DARK}>See the dashboard <span aria-hidden>→</span></a>
              </div>
              <p className="cx-label mt-12 text-paper/50">Real estate ready today · other industries on request</p>
            </div>
            <CallTranscript />
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-16 bg-paper">
          <div className={`${WRAP} py-24`}>
            <div className="text-center">
              <h2 className={H2}>From a spreadsheet to a booked visit</h2>
              <p className="cx-label mt-5 text-graphite">Four steps, run for you</p>
            </div>
            <ol className="mt-16 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="border-t border-ink/25 pt-5">
                  <p className="cx-label text-graphite">
                    {String(i + 1).padStart(2, "0")} · {s.label}
                  </p>
                  <h3 className="cx-display mt-6 text-[1.9rem] leading-[1.02]">{s.title}</h3>
                  <p className="mt-4 max-w-[19rem] leading-relaxed text-graphite">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Dashboard */}
        <section id="dashboard" className="cx-dark scroll-mt-16 bg-ink text-paper">
          <div className={`${WRAP} grid grid-cols-1 gap-14 py-24 lg:grid-cols-[0.8fr_1.2fr] lg:items-center`}>
            <div>
              <p className="cx-label text-paper/50">Dashboard</p>
              <h2 className={`${H2} mt-5`}>A dashboard for your team, not a generic report.</h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/70">
                Each client gets a private workspace. The fields, stages and views are set up for how your business
                sells, so the people who follow up know what to do next.
              </p>
              <ul className="mt-8 space-y-3">
                {DASHBOARD_POINTS.map((p) => (
                  <li key={p} className="flex gap-4 leading-snug text-paper/85">
                    <span aria-hidden className="cx-label pt-0.5 text-paper/40">—</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <DashboardPreview />
          </div>
        </section>

        {/* Solutions */}
        <section id="solutions" className="scroll-mt-16 bg-mist">
          <div className={`${WRAP} py-24`}>
            <div className="text-center">
              <h2 className={H2}>Built for the calls your team makes today</h2>
              <p className="cx-label mt-5 text-graphite">One platform, a starting point for each line of work</p>
            </div>
            <ul className="mx-auto mt-16 max-w-5xl border-t border-ink/25">
              {SOLUTIONS.map((s) => (
                <li
                  key={s.name}
                  className="grid items-baseline gap-3 border-b border-ink/25 py-7 md:grid-cols-[1.1fr_1.4fr_9rem] md:gap-10"
                >
                  <h3 className="cx-display text-[1.9rem] leading-[1.02]">
                    {s.href ? (
                      <Link href={s.href} className="underline decoration-ink/30 underline-offset-[6px] hover:decoration-ink">
                        {s.name} <span aria-hidden className="text-2xl">→</span>
                      </Link>
                    ) : (
                      s.name
                    )}
                  </h3>
                  <p className="leading-relaxed text-graphite">{s.what}</p>
                  <p className="cx-label flex items-center gap-2 md:justify-end">
                    {s.ready ? (
                      <>
                        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
                        Ready now
                      </>
                    ) : (
                      <span className="text-graphite">Built on request</span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* WhatsApp */}
        <section className="cx-dark bg-ink text-paper">
          <div className={`${WRAP} grid grid-cols-1 gap-12 py-24 lg:grid-cols-2`}>
            <div>
              <p className="cx-label text-paper/50">WhatsApp</p>
              <h2 className={`${H2} mt-5`}>The call starts the conversation. WhatsApp keeps it going.</h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/70">
                Most leads answer a message faster than a second call. We connect the two, so a missed call or a
                booked visit never goes quiet.
              </p>
            </div>
            <div className="lg:pt-14">
              <ul className="space-y-5 text-xl leading-snug">
                {WHATSAPP_POINTS.map((p) => (
                  <li key={p} className="flex gap-4 border-b border-paper/10 pb-5">
                    <span aria-hidden className="cx-label pt-1 text-paper/40">—</span>
                    {p}
                  </li>
                ))}
              </ul>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-paper/55">
                Messages go through the official WhatsApp Business API. Message templates need Meta approval, and each
                business-started message is charged by WhatsApp.
              </p>
            </div>
          </div>
        </section>

        {/* Packages */}
        <section id="packages" className="scroll-mt-16 bg-paper">
          <div className={`${WRAP} py-24`}>
            <div className="text-center">
              <h2 className={H2}>Start small, or let us run it</h2>
              <p className="cx-label mt-5 text-graphite">Setup, monthly plan and per-minute calling</p>
            </div>
            <div className="mt-16 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
              {PACKAGES.map((p) => (
                <div
                  key={p.name}
                  className={`flex flex-col rounded-[20px] p-8 ${
                    p.featured ? "cx-dark bg-ink text-paper" : "border border-ink/20 bg-paper"
                  }`}
                >
                  <h3 className="cx-display text-[2.4rem]">{p.name}</h3>
                  <p className={`cx-label mt-3 ${p.featured ? "text-paper/60" : "text-graphite"}`}>{p.line}</p>
                  <ul className="mt-8 space-y-3.5 leading-snug">
                    {p.points.map((pt) => (
                      <li key={pt} className="flex gap-4">
                        <span aria-hidden className={`cx-label pt-0.5 ${p.featured ? "text-paper/40" : "text-graphite"}`}>—</span>
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mx-auto mt-10 max-w-2xl text-center text-graphite">
              We quote after a short conversation about your volume and use case.
            </p>
          </div>
        </section>

        {/* Clean calling */}
        <section className="bg-mist">
          <div className={`${WRAP} py-24`}>
            <div className="text-center">
              <h2 className={H2}>We call only people who expect the call</h2>
            </div>
            <dl className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-x-16 gap-y-10 md:grid-cols-2">
              {CLEAN_CALLING.map((c) => (
                <div key={c.title} className="border-t border-ink/25 pt-5">
                  <dt className="cx-display text-[1.7rem] leading-[1.05]">{c.title}</dt>
                  <dd className="mt-3 max-w-md leading-relaxed text-graphite">{c.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Try it / contact */}
        <section id="try" className="cx-dark scroll-mt-16 bg-ink text-paper">
          <div className={`${WRAP} grid grid-cols-1 gap-14 py-24 lg:grid-cols-2 lg:items-start`}>
            <div>
              <p className="cx-label text-paper/50">Contact</p>
              <h2 className={`${H2} mt-5`}>
                {demo ? "Hear it yourself." : "Let's build what calls for you."}
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/70">
                {demo
                  ? `Enter your number. ${demo.orgName}'s AI assistant calls you, asks a few quick questions and books a call with our team.`
                  : "Tell us your industry and roughly how many leads you get each month. We will show you the agent and the dashboard."}
              </p>
              <ul className="mt-10 space-y-4">
                {booking && (
                  <li>
                    <a href={booking} className={LINK_ON_DARK} rel="noopener">
                      Book a 30-minute call <span aria-hidden>→</span>
                    </a>
                  </li>
                )}
                {whatsapp && (
                  <li>
                    <a href={whatsapp} className={LINK_ON_DARK} rel="noopener">
                      Message us on WhatsApp <span aria-hidden>→</span>
                    </a>
                  </li>
                )}
                {email && (
                  <li className="pt-2">
                    <p className="cx-label text-paper/50">Prefer email?</p>
                    <a href={`mailto:${email}`} className="mt-1 inline-block text-xl underline decoration-paper/30 underline-offset-4 hover:decoration-paper">
                      {email}
                    </a>
                  </li>
                )}
              </ul>
            </div>

            {demo && (
              <div className="rounded-[20px] border border-paper/15 bg-panel p-7 sm:p-8">
                <CallbackForm slug={demo.slug} consent={consentText(demo.orgName)} tone="marketing" />
              </div>
            )}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16 bg-paper">
          <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
            <h2 className={`${H2} text-center`}>Questions people ask first</h2>
            <div className="mt-14 border-t border-ink/25">
              {FAQ.map((f) => (
                <details key={f.q} className="border-b border-ink/25">
                  <summary className="flex cursor-pointer items-center justify-between gap-6 py-6">
                    <span className="cx-display text-[1.6rem] leading-[1.08]">{f.q}</span>
                    <span aria-hidden className="cx-plus text-3xl font-light leading-none transition-transform">+</span>
                  </summary>
                  <p className="max-w-xl pb-6 leading-relaxed text-graphite">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
