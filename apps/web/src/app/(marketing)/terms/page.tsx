import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms for using ${BRAND.name}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <article className="max-w-3xl mx-auto px-6 py-20 space-y-6 text-sm leading-relaxed [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:mt-8 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1">
      <h1 className="text-4xl font-serif tracking-tighter">Terms of Service</h1>
      <p className="text-on-surface-muted">Last updated: 23 December 2026</p>
      <p>By creating a workspace or using {BRAND.name} you agree to these terms.</p>
      <h2>The service</h2>
      <p>
        {BRAND.name} lets you import leads and have an AI voice agent call them, then review recordings, transcripts and
        summaries. We may update features over time.
      </p>
      <h2>Your responsibilities</h2>
      <ul>
        <li>You must have consent from every person you call and comply with Indian telecom and DLT rules and applicable law.</li>
        <li>You must not use the service for spam, harassment, fraud or misleading calls.</li>
        <li>You are responsible for the accuracy of the project details and prices you enter, and for keeping your login secure.</li>
      </ul>
      <h2>Fees</h2>
      <p>
        Usage is billed per 30-second pulse at the rate agreed with you, plus any setup fee and telephony costs. Prices exclude
        GST. We may suspend calling if limits are exceeded or invoices are unpaid.
      </p>
      <h2>Call recording</h2>
      <p>
        Calls are recorded and transcribed so you can review them. The agent identifies itself as an AI assistant. You are
        responsible for any notices required to record calls in your jurisdiction.
      </p>
      <h2>Availability and liability</h2>
      <p>
        The service is provided &quot;as is&quot;. AI output may contain errors, so review important commitments before acting on them.
        To the extent permitted by law, our liability is limited to the fees you paid in the previous three months.
      </p>
      <h2>Termination</h2>
      <p>You may stop using the service at any time. We may suspend accounts that breach these terms.</p>
      <h2>Contact</h2>
      <p>
        <a className="text-primary font-semibold" href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>
      </p>
    </article>
  );
}
