"use client";

import { useState } from "react";
import { CALLBACK_SERVICES } from "@/lib/callback-form";

// "app" matches the dashboard (orange). "marketing" matches the 121Labs home page (dark).
const TONES = {
  app: {
    input:
      "w-full bg-neutral border border-border/50 rounded-lg px-4 py-3 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors",
    label: "block text-sm font-semibold text-on-surface mb-2",
    button:
      "w-full bg-primary text-white px-8 py-3 rounded-full text-sm font-bold tracking-wide shadow-sm hover:opacity-90 transition-opacity disabled:opacity-60",
    hint: "text-sm text-on-surface-muted leading-relaxed",
    error: "text-sm font-medium text-red-700",
  },
  // Dark panel on the 121Labs home page: mono labels, quiet fields, round pale button.
  marketing: {
    input:
      "w-full bg-paper/[0.05] border border-paper/20 rounded-xl px-4 py-3 text-paper placeholder:text-paper/40 focus:border-paper/60",
    label: "cx-label block text-paper/60 mb-2",
    button:
      "cx-label w-full bg-paper text-ink px-8 py-4 rounded-full font-medium hover:opacity-85 transition-opacity disabled:opacity-60",
    hint: "text-sm text-paper/65 leading-relaxed",
    error: "text-sm font-medium text-[#ff8a7d]",
  },
} as const;

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "error"; text: string }
  | { kind: "done"; when: "soon" | "later" };

export default function CallbackForm({
  slug,
  consent,
  tone = "app",
}: {
  slug: string;
  consent: string;
  tone?: keyof typeof TONES;
}) {
  const t = TONES[tone];
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name: form.get("name"),
          phone: form.get("phone"),
          company: form.get("company"),
          service: form.get("service"),
          message: form.get("message"),
          consent: form.get("consent") === "on",
          website: form.get("website"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ kind: "error", text: data.error ?? "Something went wrong. Please try again." });
        return;
      }
      setStatus({ kind: "done", when: data.when === "later" ? "later" : "soon" });
    } catch {
      setStatus({ kind: "error", text: "Could not reach the server. Check your connection and try again." });
    }
  }

  if (status.kind === "done") {
    return (
      <div role="status" className="rounded-xl border border-green-200 bg-green-50 p-6 text-green-900">
        <p className="font-semibold">Thank you, your request is in.</p>
        <p className="text-sm mt-1">
          {status.when === "soon"
            ? "You will get a call from our AI assistant in a few minutes."
            : "We call between 9am and 9pm IST. You will get a call at the next opportunity, usually the next morning."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="name" className={t.label}>Your name</label>
          <input id="name" name="name" required maxLength={80} autoComplete="name" className={t.input} />
        </div>
        <div>
          <label htmlFor="phone" className={t.label}>Mobile number</label>
          <input
            id="phone"
            name="phone"
            required
            inputMode="tel"
            autoComplete="tel"
            placeholder="10-digit number"
            className={t.input}
          />
        </div>
      </div>
      <div>
        <label htmlFor="company" className={t.label}>Company (optional)</label>
        <input id="company" name="company" maxLength={120} autoComplete="organization" className={t.input} />
      </div>
      <div>
        <label htmlFor="service" className={t.label}>What do you need?</label>
        <select id="service" name="service" defaultValue="" className={t.input}>
          <option value="">Choose one</option>
          {CALLBACK_SERVICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="message" className={t.label}>Tell us a little more (optional)</label>
        <textarea id="message" name="message" rows={3} maxLength={500} className={t.input} />
      </div>

      {/* Spam trap: hidden from people, filled in by bots. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex items-start gap-3">
        <input id="consent" name="consent" type="checkbox" required className="mt-1 h-4 w-4" />
        <label htmlFor="consent" className={t.hint}>{consent}</label>
      </div>

      {status.kind === "error" && (
        <p role="alert" className={t.error}>{status.text}</p>
      )}

      <button
        type="submit"
        disabled={status.kind === "sending"}
        className={t.button}
      >
        {status.kind === "sending" ? "Sending..." : "Call me"}
      </button>
    </form>
  );
}
