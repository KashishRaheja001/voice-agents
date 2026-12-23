"use client";

import { useActionState, useState } from "react";
import { createInvite } from "@/app/actions/teamActions";

export default function InviteForm() {
  const [state, action, pending] = useActionState(createInvite, undefined);
  const [copied, setCopied] = useState(false);

  async function copy(link: string) {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-3">
      <form action={action} className="flex flex-col sm:flex-row gap-3">
        <input
          name="email"
          type="email"
          required
          placeholder="colleague@company.com"
          aria-label="Colleague email"
          className="flex-1 bg-neutral border border-border/50 rounded-lg px-4 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />
        <button type="submit" disabled={pending} className="bg-primary text-white px-6 py-3 rounded-full text-sm font-bold disabled:opacity-60">
          {pending ? "Creating..." : "Create invite link"}
        </button>
      </form>
      {state?.error && <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p>}
      {state?.link && (
        <div className="bg-neutral border border-border/50 rounded-lg p-4 text-sm">
          <p className="font-semibold mb-2">Send this link to your colleague. It works once and expires in 7 days.</p>
          <div className="flex gap-2 items-center">
            <input readOnly value={state.link} aria-label="Invite link" className="flex-1 bg-surface border border-border/50 rounded-lg px-3 py-2 text-xs" />
            <button type="button" onClick={() => copy(state.link!)} className="border border-border/50 px-4 py-2 rounded-full text-xs font-semibold hover:bg-tertiary">
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
