import { format } from "date-fns";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateDemoStatus } from "@/app/actions/adminActions";

export const dynamic = "force-dynamic";
const STATUSES = ["New", "Contacted", "Pilot", "Won", "Lost"];

export default async function DemosPage() {
  const { data: rows } = await createAdminClient()
    .from("demo_requests")
    .select("id, name, company, phone, email, monthly_leads, use_case, message, status, created_at")
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <div>
      <h1 className="text-3xl font-serif tracking-tight mb-6">Demo requests</h1>
      {!rows?.length ? (
        <p className="text-on-surface-muted">No requests yet.</p>
      ) : (
        <div className="bg-surface border border-border/50 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-on-surface-muted border-b border-border/50">
              <tr>
                <th className="p-4">Received</th><th className="p-4">Contact</th><th className="p-4">Company</th>
                <th className="p-4">Use case</th><th className="p-4">Calls/mo</th><th className="p-4">Message</th><th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-border/30 align-top">
                  <td className="p-4 whitespace-nowrap">{format(new Date(r.created_at), "dd MMM, HH:mm")}</td>
                  <td className="p-4">
                    <p className="font-semibold">{r.name}</p>
                    <a className="text-primary" href={`tel:${r.phone}`}>{r.phone}</a><br />
                    <a className="text-primary" href={`mailto:${r.email}`}>{r.email}</a>
                  </td>
                  <td className="p-4">{r.company}</td>
                  <td className="p-4">{r.use_case ?? "-"}</td>
                  <td className="p-4 whitespace-nowrap">{r.monthly_leads ?? "-"}</td>
                  <td className="p-4 max-w-xs whitespace-pre-wrap break-words">{r.message ?? "-"}</td>
                  <td className="p-4">
                    <form action={updateDemoStatus} className="flex gap-2">
                      <input type="hidden" name="id" value={r.id} />
                      <select name="status" defaultValue={r.status} className="border border-border/50 rounded-lg px-2 py-1 bg-neutral">
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                      <button type="submit" className="bg-primary text-white rounded-lg px-3 py-1 font-semibold">Save</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
