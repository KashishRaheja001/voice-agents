// Rules for the public "ask for a callback" form. Pure functions, no I/O, so the abuse
// protections can be tested without a database. The form is public: anyone could type a
// stranger's number into it, so consent, rate limits and a spam trap all live here.
import { normalizeIndianPhone } from "@/lib/phone";
import { isWithinCallingHours } from "@/lib/calling-hours";
import { nextTenAmIst } from "@/lib/retry";

export const CALLBACK_SERVICES = [
  "Voice AI calling",
  "WhatsApp or workflow automation",
  "Website or online store",
  "SEO or digital marketing",
  "AI chatbot",
  "Something else",
] as const;

export const CALLBACK_CONSENT_SOURCE = "callback form: agreed to be called by an AI assistant";

export function consentText(companyName: string): string {
  return `I agree that ${companyName} may call me on this number, using an AI voice assistant, about my request. I can ask it to stop at any time.`;
}

export type CallbackInput = {
  name: string;
  phone: string;
  company: string | null;
  service: string | null;
  message: string | null;
};

export type CallbackValidation =
  | { ok: true; value: CallbackInput }
  // A filled spam-trap field. Treated as success so a bot learns nothing.
  | { ok: false; bot: true }
  | { ok: false; bot?: false; error: string };

const clean = (v: unknown, max: number): string => String(v ?? "").trim().slice(0, max);

export function validateCallbackInput(raw: unknown): CallbackValidation {
  if (!raw || typeof raw !== "object") return { ok: false, error: "Invalid request." };
  const r = raw as Record<string, unknown>;

  // Hidden field real visitors never see or fill.
  if (clean(r.website, 200) !== "") return { ok: false, bot: true };

  if (r.consent !== true) return { ok: false, error: "Please tick the box to agree to the call." };

  const name = clean(r.name, 80);
  if (name.length < 2) return { ok: false, error: "Please enter your name." };

  const phone = normalizeIndianPhone(clean(r.phone, 20));
  if (!phone) return { ok: false, error: "Enter a valid 10-digit Indian mobile number." };

  const service = clean(r.service, 60);
  const knownService = (CALLBACK_SERVICES as readonly string[]).includes(service) ? service : null;

  return {
    ok: true,
    value: {
      name,
      phone,
      company: clean(r.company, 120) || null,
      service: knownService,
      message: clean(r.message, 500) || null,
    },
  };
}

export type RateLimitInput = {
  // Submissions from this visitor (hashed IP) in the last hour.
  ipHitsLastHour: number;
  // Submissions for this phone number in the last 24 hours.
  phoneHitsLastDay: number;
  // All accepted submissions for this workspace in the last 24 hours.
  orgHitsLastDay: number;
};

export const IP_LIMIT_PER_HOUR = 3;
export const PHONE_LIMIT_PER_DAY = 1;
export const ORG_LIMIT_PER_DAY = 30;

// "ip" and "org" answer with an error. "phone" answers with success but starts nothing,
// so the form cannot be used to find out whether a number was already submitted.
export type RateLimitVerdict = "ok" | "ip" | "phone" | "org";

export function decideRateLimit(i: RateLimitInput): RateLimitVerdict {
  if (i.ipHitsLastHour >= IP_LIMIT_PER_HOUR) return "ip";
  if (i.orgHitsLastDay >= ORG_LIMIT_PER_DAY) return "org";
  if (i.phoneHitsLastDay >= PHONE_LIMIT_PER_DAY) return "phone";
  return "ok";
}

// Inside calling hours the lead is called at once. Outside them, the daily job calls at
// 10:00 IST. Returns the time to call, or null for "now".
export function scheduleFor(now: Date = new Date()): Date | null {
  return isWithinCallingHours(now) ? null : nextTenAmIst(now);
}
