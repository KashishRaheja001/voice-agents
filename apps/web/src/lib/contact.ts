// How visitors can reach us. All optional and set by env, so nothing is shown until it is
// real. Pure functions so they can be tested.

export type ContactLinks = {
  email: string | null;
  whatsapp: string | null;
  booking: string | null;
};

// Contact email. A plain address only, checked loosely; it is shown as a mailto link.
export function emailAddress(raw: string | undefined): string | null {
  const value = String(raw ?? "").trim();
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(value) ? value : null;
}

// WhatsApp number: digits only, with country code (for example 919876543210).
export function whatsappLink(raw: string | undefined): string | null {
  const digits = String(raw ?? "").replace(/[^\d]/g, "");
  if (digits.length < 11 || digits.length > 15) return null;
  return `https://wa.me/${digits}`;
}

// Booking page (Cal.com, Calendly and similar). Only https links are accepted.
export function bookingLink(raw: string | undefined): string | null {
  const value = String(raw ?? "").trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function contactLinks(): ContactLinks {
  return {
    email: emailAddress(process.env.CONTACT_EMAIL),
    whatsapp: whatsappLink(process.env.CONTACT_WHATSAPP),
    booking: bookingLink(process.env.CONTACT_BOOKING_URL),
  };
}
