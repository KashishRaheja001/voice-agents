// Single place for product branding. Change these to rebrand the whole app.
// The business that sells and runs everything. The public home page (/) is branded with
// this. It is its own business, separate from any other company or project of the owner.
// EstateFlow below is the real estate product that sits under it (/real-estate).
// The contact email is not here: it comes from CONTACT_EMAIL (see src/lib/contact.ts).
export const AGENCY = {
  name: "121Labs",
  // The voice agents line of 121Labs. Shown next to the name in the header and title.
  division: "Voice",
  tagline: "AI voice agents in Hinglish, WhatsApp automation and a private dashboard for every client",
} as const;

export const BRAND = {
  name: "EstateFlow",
  tagline: "AI calling agents that qualify your real estate leads in Hinglish",
} as const;
