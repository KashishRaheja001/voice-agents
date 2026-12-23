// Public site URL for canonical links, sitemap and Open Graph. Set NEXT_PUBLIC_SITE_URL in production.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

// Draft pricing from docs/pricing.md (unverified). Edit here to change the site.
export const PLANS = [
  {
    name: "Pilot",
    price: "₹4",
    unit: "/min",
    blurb: "Two weeks on your own calls to prove the numbers.",
    features: ["Agent built for one use case", "Billed per 30 seconds", "Recordings, transcripts, summaries", "Telephony at cost"],
    cta: "Start a pilot",
    highlight: false,
  },
  {
    name: "Growth",
    price: "₹3",
    unit: "/min",
    blurb: "For teams calling every enquiry, every day.",
    features: ["Everything in Pilot", "Monthly minimum ₹10,000", "Retry scheduling and site-visit tracking", "Usage limits and CSV export", "Priority support"],
    cta: "Book a demo",
    highlight: true,
  },
  {
    name: "Custom",
    price: "Let's talk",
    unit: "",
    blurb: "Multiple projects, brokerages or high volume.",
    features: ["Multiple agents and workspaces", "Custom scripts and languages", "Dedicated onboarding", "Volume pricing"],
    cta: "Contact us",
    highlight: false,
  },
] as const;

export const FAQS = [
  { q: "Which languages does the agent speak?", a: "Hinglish by default. It switches to Hindi or English when the caller does." },
  { q: "Will it make up prices or offers?", a: "No. It only quotes the projects, configurations and prices you enter. Anything else becomes a callback from your manager." },
  { q: "What happens when a lead says stop calling?", a: "The lead is marked do-not-call and blocked from any further calls automatically." },
  { q: "Are calls recorded?", a: "Yes. Every call has a recording, a transcript and an AI summary in your dashboard. The agent identifies itself as an AI assistant at the start of the call." },
  { q: "Is it compliant with Indian calling rules?", a: "Calls only go out between 9 am and 9 pm IST, do-not-call requests are honoured, and you record the consent source for each lead. You remain responsible for having consent and DLT registration for your numbers." },
  { q: "How fast can we start?", a: "Most pilots are live within a few days: we set up the agent for your project, you import leads, and calls begin." },
  { q: "Who sees our lead data?", a: "Only your workspace. Each company's leads and calls are isolated from every other customer." },
  { q: "How is usage billed?", a: "Per 30-second pulse of call time. You can set a monthly minute cap so spend never surprises you." },
] as const;

export const SERVICES = [
  { title: "Outbound sales and lead qualification", body: "Call every new enquiry within minutes, ask the right questions, score intent and hand your team only the buyers who are ready.", tag: "Sales" },
  { title: "Inbound reception and support", body: "Answer every call, 24 hours a day. Handle common questions, route complex ones, and never leave a customer on hold.", tag: "Support" },
  { title: "Appointment booking and reminders", body: "Book, confirm and reschedule visits, consultations and demos, and cut no-shows with reminder calls.", tag: "Scheduling" },
  { title: "Payment and renewal reminders", body: "Polite, consistent reminder calls for dues and renewals, within calling hours and with opt-out honoured.", tag: "Collections" },
  { title: "Surveys and feedback calls", body: "Reach customers who never fill in forms. Capture structured feedback and NPS by voice and send it to your sheet or CRM.", tag: "Research" },
  { title: "WhatsApp follow-ups (add-on)", body: "After a call, send the site-visit details, brochure or booking link on WhatsApp, so the conversation continues where your customer already is.", tag: "Add-on" },
  { title: "Order and delivery confirmation", body: "Confirm cash-on-delivery orders, addresses and slots by phone before you ship, and reduce returns.", tag: "Operations" },
] as const;

export const INDUSTRIES = [
  { name: "Real estate", body: "Qualify portal and ad enquiries, share project details, book site visits.", href: "/real-estate", flagship: true },
  { name: "Healthcare and clinics", body: "Appointment booking, reminders and follow-up calls after visits." },
  { name: "Education", body: "Call admission enquiries, explain programmes, book counselling sessions." },
  { name: "Finance and insurance", body: "Lead qualification, renewal reminders and document follow-ups." },
  { name: "E-commerce and D2C", body: "COD confirmation, abandoned-cart calls and delivery coordination." },
  { name: "Hospitality and travel", body: "Reservations, enquiry follow-ups and guest feedback calls." },
] as const;

export const PROCESS = [
  { step: "Discover", body: "We learn your goal, your customers and your existing tools, then agree the call flow and what success looks like." },
  { step: "Design", body: "We write the script, the guardrails and the data the agent should capture, in the language your customers actually speak." },
  { step: "Build", body: "We configure the agent, voice and telephony, and connect it to your CRM, sheets or webhooks." },
  { step: "Test", body: "We run it against a written set of test calls, checking accuracy, tone and speed before any real customer hears it." },
  { step: "Launch", body: "A small pilot on your real leads, with every call recorded and reviewed with you." },
  { step: "Improve", body: "We tune scripts from real transcripts and report the numbers that matter every week." },
] as const;

export const CAPABILITIES = [
  "Hindi, Hinglish, English and other Indian languages",
  "Natural, low-latency voice conversations",
  "Calls only inside permitted hours, with do-not-call honoured",
  "Recordings, transcripts and AI summaries for every call",
  "CRM, Google Sheets and webhook integrations",
  "Hand-off to a human when the caller asks",
  "Guardrails so the agent never invents prices or promises",
  "Your own private dashboard and exports",
] as const;

// Prebuilt agents. Only mark "Live" once the agent is actually built and tested.
export const PREBUILT_AGENTS = [
  { slug: "real-estate-qualifier", name: "Real estate lead qualifier", industry: "Real estate", status: "Live", languages: "Hinglish, Hindi, English", summary: "Calls every property enquiry, asks budget, configuration, timeline and purpose, and books a site visit.", does: ["Quotes only your own projects", "Offers two visit slots", "Marks do-not-call automatically"] },
  { slug: "appointment-reminder", name: "Appointment confirmation and reminder", industry: "Healthcare and clinics", status: "Coming soon", languages: "Hinglish, Hindi, English", summary: "Confirms or reschedules appointments and reduces no-shows.", does: ["Confirm, cancel or reschedule", "Reminder before the visit", "Updates your sheet or CRM"] },
  { slug: "cod-confirmation", name: "COD order confirmation", industry: "E-commerce", status: "Coming soon", languages: "Hinglish, Hindi, English", summary: "Confirms cash-on-delivery orders and addresses before dispatch.", does: ["Confirms intent and address", "Flags fake or wrong orders", "Reduces return-to-origin"] },
  { slug: "admissions-caller", name: "Admissions enquiry caller", industry: "Education", status: "Coming soon", languages: "Hinglish, Hindi, English", summary: "Calls admission enquiries, explains programmes and books counselling.", does: ["Answers programme questions", "Qualifies interest and timeline", "Books counsellor slots"] },
  { slug: "payment-reminder", name: "Payment and renewal reminder", industry: "Finance and insurance", status: "Coming soon", languages: "Hinglish, Hindi, English", summary: "Polite reminder calls for dues and renewals, with promise-to-pay capture.", does: ["Records promised dates", "Respects calling hours", "Escalates disputes to a human"] },
  { slug: "feedback-caller", name: "Feedback and NPS caller", industry: "Any", status: "Coming soon", languages: "Hinglish, Hindi, English", summary: "Collects ratings and comments by phone and returns structured results.", does: ["Asks your question set", "Scores sentiment", "Exports to CSV"] },
] as const;
