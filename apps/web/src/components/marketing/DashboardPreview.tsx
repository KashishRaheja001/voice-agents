// A drawn sample of the client dashboard, in the browser-frame style 121labs.in uses for
// its work. Every name and number is made up and the block says so.

const KPIS: Array<[string, string]> = [
  ["Uploaded", "240"],
  ["Called", "212"],
  ["Answered", "131"],
  ["Interested", "38"],
  ["Visits booked", "14"],
];

type Tone = "good" | "warn" | "mute" | "bad";
const ROWS: Array<{ name: string; phone: string; status: string; tone: Tone; note: string }> = [
  { name: "Rohit Mehta", phone: "98•••• 4521", status: "Site Visit", tone: "good", note: "3 BHK, ₹90 lakh, Sat 11 am" },
  { name: "Anita Sharma", phone: "99•••• 1873", status: "Follow Up", tone: "warn", note: "Call back tomorrow, 10 am" },
  { name: "Imran Qureshi", phone: "70•••• 9902", status: "Site Visit", tone: "good", note: "2 BHK, ₹65 lakh, Sun 4 pm" },
  { name: "Pooja Nair", phone: "88•••• 3340", status: "No Answer", tone: "mute", note: "Retry suggested in 3 hours" },
  { name: "Vikram Rao", phone: "91•••• 6618", status: "Not Interested", tone: "bad", note: "Marked do-not-call" },
];

const DOT: Record<Tone, string> = {
  good: "bg-signal",
  warn: "bg-[#e5b53a]",
  mute: "bg-paper/35",
  bad: "bg-[#d9594c]",
};

export default function DashboardPreview() {
  return (
    <figure className="w-full min-w-0">
      <div className="overflow-hidden rounded-[20px] border border-paper/15 bg-panel">
        <div className="flex items-center gap-4 border-b border-paper/10 px-4 py-3">
          <span aria-hidden className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-paper/25" />
            <span className="h-2.5 w-2.5 rounded-full bg-paper/25" />
            <span className="h-2.5 w-2.5 rounded-full bg-paper/25" />
          </span>
          <span className="cx-label rounded-full bg-paper/[0.07] px-4 py-1 text-paper/60">
            ●●●●●●●.com / dashboard / leads
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-px bg-paper/10 sm:grid-cols-5">
          {KPIS.map(([label, value]) => (
            <div key={label} className="bg-panel px-4 py-4">
              <dt className="cx-label text-paper/50">{label}</dt>
              <dd className="cx-display mt-1 text-4xl">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <caption className="sr-only">Sample leads with call outcome</caption>
            <thead>
              <tr className="cx-label border-y border-paper/10 text-paper/50">
                <th scope="col" className="px-4 py-2.5 font-normal">Lead</th>
                <th scope="col" className="px-4 py-2.5 font-normal">Outcome</th>
                <th scope="col" className="px-4 py-2.5 font-normal">What the agent found out</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.name} className="border-b border-paper/10 last:border-0">
                  <td className="px-4 py-3">
                    <span className="block text-paper">{r.name}</span>
                    <span className="cx-label text-paper/45">{r.phone}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="cx-label inline-flex items-center gap-2 text-paper">
                      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${DOT[r.tone]}`} />
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-paper/65">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <figcaption className="cx-label mt-4 text-paper/50">Sample data, not a real client</figcaption>
    </figure>
  );
}
