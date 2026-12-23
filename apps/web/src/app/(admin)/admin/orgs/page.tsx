import { format } from "date-fns";
import { createAdminClient } from "@/lib/supabase/admin";
import { setOrgMinutesLimit } from "@/app/actions/adminActions";
import { startOfMonthIst, totalBillableMinutes, defaultMonthlyMinutesLimit } from "@/lib/billing";

export const dynamic = "force-dynamic";

export default async function OrgsPage() {
  const admin = createAdminClient();
  const [{ data: orgs }, { data: leads }, { data: members }, { data: monthCalls }] = await Promise.all([
    admin.from("organizations").select("id, name, agent_name, dograh_trigger_uuid, monthly_minutes_limit, created_at").order("created_at", { ascending: false }).limit(500),
    admin.from("leads").select("org_id").limit(100000),
    admin.from("org_members").select("org_id").limit(100000),
    admin.from("calls").select("org_id, duration").gte("created_at", startOfMonthIst()).limit(100000),
  ]);

  const tally = (rows: { org_id: string }[] | null) => {
    const m = new Map<string, number>();
    rows?.forEach((r) => m.set(r.org_id, (m.get(r.org_id) ?? 0) + 1));
    return m;
  };
  const leadCount = tally(leads);
  const memberCount = tally(members);
  const durations = new Map<string, number[]>();
  monthCalls?.forEach((c) => durations.set(c.org_id, [...(durations.get(c.org_id) ?? []), c.duration]));
  const envLimit = defaultMonthlyMinutesLimit();

  return (
    <div>
      <h1 className="text-3xl font-serif tracking-tight mb-2">Customers</h1>
      <p className="text-sm text-on-surface-muted mb-6">
        Minute limit is billable minutes per month. Leave it blank to use the default ({envLimit === 0 ? "unlimited" : envLimit}).
      </p>
      <div className="bg-surface border border-border/50 rounded-2xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-on-surface-muted border-b border-border/50">
            <tr>
              <th className="p-4">Company</th><th className="p-4">Created</th><th className="p-4">Users</th><th className="p-4">Leads</th>
              <th className="p-4">Minutes this month</th><th className="p-4">Agent set up</th><th className="p-4">Minute limit</th>
            </tr>
          </thead>
          <tbody>
            {(orgs ?? []).map((o) => (
              <tr key={o.id} className="border-b border-border/30">
                <td className="p-4 font-semibold">{o.name}</td>
                <td className="p-4 whitespace-nowrap">{format(new Date(o.created_at), "dd MMM yyyy")}</td>
                <td className="p-4">{memberCount.get(o.id) ?? 0}</td>
                <td className="p-4">{leadCount.get(o.id) ?? 0}</td>
                <td className="p-4">{Math.round(totalBillableMinutes(durations.get(o.id) ?? []))}</td>
                <td className="p-4">{o.dograh_trigger_uuid ? "Yes" : "No"}</td>
                <td className="p-4">
                  <form action={setOrgMinutesLimit} className="flex gap-2">
                    <input type="hidden" name="id" value={o.id} />
                    <input name="limit" type="number" min={0} defaultValue={o.monthly_minutes_limit ?? ""} placeholder="default" className="w-28 border border-border/50 rounded-lg px-2 py-1 bg-neutral" />
                    <button type="submit" className="bg-primary text-white rounded-lg px-3 py-1 font-semibold">Save</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
