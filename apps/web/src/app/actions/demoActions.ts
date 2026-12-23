"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeIndianPhone } from "@/lib/phone";

export type DemoState = { error?: string; done?: boolean } | undefined;

// Plain string checks instead of a regex, which avoids backtracking.
function isEmail(value: string) {
  if (value.length > 200 || /\s/.test(value)) return false;
  const parts = value.split("@");
  if (parts.length !== 2 || !parts[0]) return false;
  const dot = parts[1].lastIndexOf(".");
  return dot > 0 && parts[1].length - dot - 1 >= 2;
}
const clip = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v : "").trim().slice(0, max);

export async function submitDemoRequest(_prev: DemoState, formData: FormData): Promise<DemoState> {
  // Honeypot: real users never fill this hidden field. Pretend success to bots.
  if (clip(formData.get("website"), 100)) return { done: true };

  const name = clip(formData.get("name"), 100);
  const company = clip(formData.get("company"), 150);
  const email = clip(formData.get("email"), 200).toLowerCase();
  const phone = normalizeIndianPhone(clip(formData.get("phone"), 30));
  const monthly_leads = clip(formData.get("monthly_leads"), 40);
  const use_case = clip(formData.get("use_case"), 80);
  const message = clip(formData.get("message"), 1000);

  if (!name || !company) return { error: "Please enter your name and company." };
  if (!isEmail(email)) return { error: "Please enter a valid email address." };
  if (!phone) return { error: "Please enter a valid 10-digit Indian mobile number." };

  const admin = createAdminClient();

  // Basic abuse guard: one request per email per hour, and a global ceiling per hour.
  const since = new Date(Date.now() - 60 * 60_000).toISOString();
  const { count: sameEmail } = await admin
    .from("demo_requests")
    .select("id", { count: "exact", head: true })
    .eq("email", email)
    .gte("created_at", since);
  if ((sameEmail ?? 0) > 0) return { done: true };
  const { count: recent } = await admin
    .from("demo_requests")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since);
  if ((recent ?? 0) >= 100) return { error: "We're getting a lot of requests. Please email us instead." };

  const { error } = await admin
    .from("demo_requests")
    .insert({ name, company, email, phone, monthly_leads: monthly_leads || null, use_case: use_case || null, message: message || null });
  if (error) {
    console.error("demo request insert failed", error);
    return { error: "Could not send your request. Please try again or email us." };
  }
  return { done: true };
}
