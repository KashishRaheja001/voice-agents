import { createAdminClient } from "@/lib/supabase/admin";
import { startOfMonthIst, totalBillableMinutes, pricePerMin, costPerMin } from "@/lib/billing";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const admin = createAdminClient();
  const month = startOfMonthIst();
  const head = { count: "exact", head: true } as const;

  const [orgs, leads, calls, newDemos, demos, monthCalls] = await Promise.all([
    admin.from("organizations").select("id", head),
    admin.from("leads").select("id", head),
    admin.from("calls").select("id", head),
    admin.from("demo_requests").select("id", head).eq("status", "New"),
    admin.from("demo_requests").select("id", head),
    admin.from("calls").select("duration").gte("created_at", month).limit(50000),
  ]);

  const minutes = totalBillableMinutes((monthCalls.data ?? []).map((c) => c.duration));
  const stats = [
    { label: "Customers", value: orgs.count ?? 0 },
    { label: "New demo requests", value: newDemos.count ?? 0, sub: `${demos.count ?? 0} total` },
    { label: "Leads stored", value: leads.count ?? 0 },
    { label: "Calls (all time)", value: calls.count ?? 0 },
    { label: "Billable minutes this month", value: Math.round(minutes) },
    { label: "Revenue this month (est.)", value: `₹${Math.round(minutes * pricePerMin()).toLocaleString("en-IN")}`, sub: `Cost ~₹${Math.round(minutes * costPerMin()).toLocaleString("en-IN")} (unverified rates)` },
  ];

  return (
    <div>
      <h1 className="text-3xl font-serif tracking-tight mb-6">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-surface border border-border/50 rounded-2xl p-6">
            <p className="text-sm text-on-surface-muted">{s.label}</p>
            <p className="text-3xl font-serif mt-2">{s.value}</p>
            {s.sub && <p className="text-xs text-on-surface-muted mt-1">{s.sub}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
