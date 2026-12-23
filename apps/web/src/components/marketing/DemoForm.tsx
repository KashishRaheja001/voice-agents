"use client";

import { useActionState } from "react";
import { submitDemoRequest } from "@/app/actions/demoActions";

const inputClass =
  "w-full bg-neutral border border-border/50 rounded-lg px-4 py-3 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors";

export default function DemoForm({ defaultMessage = "" }: Readonly<{ defaultMessage?: string }>) {
  const [state, action, pending] = useActionState(submitDemoRequest, undefined);

  if (state?.done) {
    return (
      <output className="block bg-green-50 border border-green-200 text-green-900 rounded-2xl p-8 text-center">
        <h3 className="font-serif text-2xl mb-2">Thank you!</h3>
        <p className="text-sm">We have your request and will reach out within one working day.</p>
      </output>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="name" className="block text-sm font-semibold mb-2">Your name</label>
          <input id="name" name="name" required autoComplete="name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="company" className="block text-sm font-semibold mb-2">Company</label>
          <input id="company" name="company" required autoComplete="organization" className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-semibold mb-2">Work email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-semibold mb-2">Mobile number</label>
          <input id="phone" name="phone" type="tel" required autoComplete="tel" placeholder="98765 43210" className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="use_case" className="block text-sm font-semibold mb-2">What do you want to automate?</label>
        <select id="use_case" name="use_case" defaultValue="" className={inputClass}>
          <option value="">Select</option>
          <option>Sales and lead qualification</option>
          <option>Inbound support or reception</option>
          <option>Appointment booking and reminders</option>
          <option>Payment or renewal reminders</option>
          <option>Surveys and feedback</option>
          <option>Order confirmation</option>
          <option>Something else</option>
        </select>
      </div>
      <div>
        <label htmlFor="monthly_leads" className="block text-sm font-semibold mb-2">Calls per month</label>
        <select id="monthly_leads" name="monthly_leads" defaultValue="" className={inputClass}>
          <option value="">Select</option>
          <option>Under 500</option>
          <option>500 to 2,000</option>
          <option>2,000 to 10,000</option>
          <option>10,000+</option>
        </select>
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-semibold mb-2">Tell us more (optional)</label>
        <textarea id="message" name="message" rows={3} defaultValue={defaultMessage} className={inputClass} />
      </div>
      {/* Honeypot, hidden from people */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-primary text-white px-6 py-3.5 rounded-full text-sm font-bold shadow-sm hover:opacity-90 transition-opacity disabled:opacity-60"
      >
        {pending ? "Sending..." : "Send request"}
      </button>
    </form>
  );
}
