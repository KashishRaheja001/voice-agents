"use client";

import { useState, useTransition } from "react";
import { resetDemo } from "@/app/actions/demoActions";

// Two-step button: the first click asks for confirmation inside the page, because the
// reset deletes every lead and call in this workspace.
export default function ResetDemoButton() {
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function run() {
    startTransition(async () => {
      const res = await resetDemo();
      setConfirming(false);
      setMessage(res.error ? { ok: false, text: res.error } : { ok: true, text: "Demo data reset." });
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {!confirming ? (
        <button
          type="button"
          onClick={() => {
            setMessage(null);
            setConfirming(true);
          }}
          className="border border-border/50 bg-neutral px-5 py-2 rounded-full text-sm font-semibold hover:bg-tertiary transition-colors"
        >
          Reset demo data
        </button>
      ) : (
        <>
          <span className="text-sm text-on-surface">Delete all leads and calls and reload the samples?</span>
          <button
            type="button"
            disabled={pending}
            onClick={run}
            className="bg-red-700 text-white px-5 py-2 rounded-full text-sm font-semibold disabled:opacity-60"
          >
            {pending ? "Resetting..." : "Yes, reset"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirming(false)}
            className="border border-border/50 px-5 py-2 rounded-full text-sm font-semibold"
          >
            Cancel
          </button>
        </>
      )}
      {message && (
        <span role="status" className={`text-sm font-medium ${message.ok ? "text-green-600" : "text-red-700"}`}>
          {message.text}
        </span>
      )}
    </div>
  );
}
