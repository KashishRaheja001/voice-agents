import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${BRAND.name} collects, uses and protects data.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <article className="max-w-3xl mx-auto px-6 py-20 space-y-6 text-sm leading-relaxed [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:mt-8 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1">
      <h1 className="text-4xl font-serif tracking-tighter">Privacy Policy</h1>
      <p className="text-on-surface-muted">Last updated: 23 December 2026</p>
      <p>
        {BRAND.name} provides AI voice calling software for real estate teams. This policy explains what we collect and how
        we use it. It covers both visitors to this website and customers using the product.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>Demo requests and contact forms: name, company, email address, phone number and your message.</li>
        <li>Account data: your email address, company name and workspace settings.</li>
        <li>Customer content you upload: leads, project details, and the calls made on your behalf, including recordings, transcripts and summaries.</li>
        <li>Basic usage and performance data from our site, such as page views and load times.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To respond to your enquiry and provide, secure and improve the service.</li>
        <li>To place calls on behalf of our customers and show the results in their dashboard.</li>
        <li>To bill usage and prevent abuse.</li>
      </ul>
      <h2>Customers and their leads</h2>
      <p>
        For lead data you upload, you are the data controller and we process it on your instructions. You are responsible for
        having consent and any required registrations (such as DLT) before leads are called. Calls to people who ask not to be
        contacted are blocked automatically.
      </p>
      <h2>Sharing</h2>
      <p>
        We do not sell personal data. We share it only with service providers needed to run the product (hosting, database,
        telephony, speech and language processing, analytics) under appropriate safeguards, or where the law requires.
      </p>
      <h2>Security and retention</h2>
      <p>
        Each customer&apos;s data is isolated in its own workspace. We keep data while your account is active and delete it on
        request, unless we must retain it by law.
      </p>
      <h2>Your rights</h2>
      <p>
        You may ask to access, correct or delete your personal data. Contact us at{" "}
        <a className="text-primary font-semibold" href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>.
      </p>
    </article>
  );
}
