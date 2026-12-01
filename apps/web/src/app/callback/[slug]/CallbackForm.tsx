"use client";

import { useState } from "react";
import { CALLBACK_SERVICES } from "@/lib/callback-form";

const inputClass =
  "w-full bg-neutral border border-border/50 rounded-lg px-4 py-3 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors";
const labelClass = "block text-sm font-semibold text-on-surface mb-2";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "error"; text: string }
  | { kind: "done"; when: "soon" | "later" };

export default function CallbackForm({ slug, consent }: { slug: string; consent: string }) {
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
          <label htmlFor="name" className={labelClass}>Your name</label>
          <input id="name" name="name" required maxLength={80} autoComplete="name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>Mobile number</label>
          <input
            id="phone"
            name="phone"
            required
            inputMode="tel"
            autoComplete="tel"
            placeholder="10-digit number"
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="company" className={labelClass}>Company (optional)</label>
        <input id="company" name="company" maxLength={120} autoComplete="organization" className={inputClass} />
      </div>
      <div>
        <label htmlFor="service" className={labelClass}>What do you need?</label>
        <select id="service" name="service" defaultValue="" className={inputClass}>
          <option value="">Choose one</option>
          {CALLBACK_SERVICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="message" className={labelClass}>Tell us a little more (optional)</label>
        <textarea id="message" name="message" rows={3} maxLength={500} className={inputClass} />
      </div>

      {/* Spam trap: hidden from people, filled in by bots. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex items-start gap-3">
        <input id="consent" name="consent" type="checkbox" required className="mt-1 h-4 w-4" />
        <label htmlFor="consent" className="text-sm text-on-surface-muted leading-relaxed">{consent}</label>
      </div>

      {status.kind === "error" && (
        <p role="alert" className="text-sm font-medium text-red-700">{status.text}</p>
      )}

      <button
        type="submit"
        disabled={status.kind === "sending"}
        className="w-full bg-primary text-white px-8 py-3 rounded-full text-sm font-bold tracking-wide shadow-sm hover:opacity-90 transition-opacity disabled:opacity-60"
      >
        {status.kind === "sending" ? "Sending..." : "Call me"}
      </button>
    </form>
  );
}
