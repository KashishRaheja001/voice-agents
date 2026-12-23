import type { Metadata } from "next";
import DashboardDemo from "@/components/marketing/DashboardDemo";
import CtaBand from "@/components/marketing/CtaBand";

export const metadata: Metadata = {
  title: "Interactive dashboard demo",
  description: "Click through a sample dashboard: stats, leads, call recordings and transcripts. Simulate a live AI call.",
  alternates: { canonical: "/demo" },
};

export default function DemoPage() {
  return (
    <>
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-8 text-center">
        <h1 className="text-4xl sm:text-5xl font-serif tracking-tighter">Try the dashboard</h1>
        <p className="mt-4 text-on-surface-muted max-w-2xl mx-auto">
          This is what you get with every agent. Click a lead to read the call, filter by status, or simulate a live call.
        </p>
      </section>
      <section className="max-w-6xl mx-auto px-6 pb-12"><DashboardDemo /></section>
      <CtaBand title="Want this for your business?" body="We will set up your own workspace with your agent, your leads and your numbers." />
    </>
  );
}
