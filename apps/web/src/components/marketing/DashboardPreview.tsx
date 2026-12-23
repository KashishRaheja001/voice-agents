// Static illustration of the customer dashboard, built from sample data. Not live data.
const STATS = [
  { label: "Calls today", value: "128" },
  { label: "Qualified leads", value: "34" },
  { label: "Visits booked", value: "11" },
  { label: "Minutes used", value: "412" },
];
const ROWS = [
  { name: "Rahul S.", status: "Interested", note: "3 BHK, ₹1.5 Cr, visit Sat 11 am", tone: "bg-green-100 text-green-800" },
  { name: "Priya M.", status: "Follow up", note: "Call back after 6 pm", tone: "bg-amber-100 text-amber-800" },
  { name: "Amit K.", status: "No answer", note: "Retry scheduled tomorrow", tone: "bg-neutral text-on-surface-muted" },
  { name: "Neha T.", status: "Interested", note: "2 BHK, possession 6 months", tone: "bg-green-100 text-green-800" },
  { name: "Vikram D.", status: "Do not call", note: "Asked to stop calling", tone: "bg-red-100 text-red-800" },
];

export default function DashboardPreview() {
  return (
    <div className="bg-surface border border-border/50 rounded-3xl shadow-xl overflow-hidden" aria-label="Sample dashboard">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-border/50 bg-tertiary">
        <span className="size-3 rounded-full bg-red-400" /><span className="size-3 rounded-full bg-amber-400" /><span className="size-3 rounded-full bg-green-400" />
        <span className="ml-3 text-xs text-on-surface-muted">Dashboard · sample data</span>
      </div>
      <div className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STATS.map((s) => (
            <div key={s.label} className="bg-neutral border border-border/50 rounded-xl p-4">
              <p className="text-xs text-on-surface-muted">{s.label}</p>
              <p className="font-serif text-2xl mt-1">{s.value}</p>
            </div>
          ))}
        </div>
        <ul className="divide-y divide-border/40 border border-border/50 rounded-xl overflow-hidden text-sm">
          {ROWS.map((r) => (
            <li key={r.name} className="flex items-center justify-between gap-3 px-4 py-3 bg-surface">
              <div className="min-w-0">
                <p className="font-semibold">{r.name}</p>
                <p className="text-xs text-on-surface-muted truncate">{r.note}</p>
              </div>
              <span className={`shrink-0 text-xs font-bold px-3 py-1 rounded-full ${r.tone}`}>{r.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
