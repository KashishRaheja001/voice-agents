"use client";

import { useEffect, useRef, useState } from "react";
import Waveform from "./Waveform";

type Line = { who: "ai" | "lead"; text: string };
type Lead = { id: number; name: string; phone: string; status: Status; note: string; when: string; duration: string; transcript: Line[]; fields: Record<string, string> };
type Status = "Interested" | "Follow up" | "No answer" | "Do not call" | "Calling...";

const TONE: Record<Status, string> = {
  Interested: "bg-green-100 text-green-800",
  "Follow up": "bg-amber-100 text-amber-800",
  "No answer": "bg-neutral text-on-surface-muted",
  "Do not call": "bg-red-100 text-red-800",
  "Calling...": "bg-orange-100 text-primary pulse-ring",
};

const T1: Line[] = [
  { who: "ai", text: "Namaste Rahul ji, main Priya bol rahi hoon, Sunrise Homes se. Aapne Gurgaon project ke baare mein enquiry ki thi." },
  { who: "lead", text: "Haan, boliye." },
  { who: "ai", text: "Aap 2 BHK dekh rahe hain ya 3 BHK? Budget ka koi andaaza?" },
  { who: "lead", text: "3 BHK, around 1.5 crore." },
  { who: "ai", text: "Perfect. Saturday 11 baje ya Sunday 5 baje site visit theek rahega?" },
  { who: "lead", text: "Saturday 11 baje." },
];
const T2: Line[] = [
  { who: "ai", text: "Namaste Priya ji, main Priya bol rahi hoon. Kya abhi baat kar sakte hain?" },
  { who: "lead", text: "Abhi busy hoon, shaam ko 6 baje call karo." },
  { who: "ai", text: "Bilkul, main 6 baje dobara call karungi. Dhanyavaad!" },
];
const T3: Line[] = [
  { who: "ai", text: "Namaste Vikram ji, main Priya bol rahi hoon, Sunrise Homes se." },
  { who: "lead", text: "Mujhe dobara call mat karna." },
  { who: "ai", text: "Samajh gayi, maaf kijiye. Main aapka number list se hata deti hoon." },
];

const SEED: Lead[] = [
  { id: 1, name: "Rahul Sharma", phone: "+91 98•••• 4521", status: "Interested", note: "3 BHK, ₹1.5 Cr, visit Sat 11 am", when: "10 min ago", duration: "2:14", transcript: T1, fields: { Configuration: "3 BHK", Budget: "₹1.5 Cr", Timeline: "3 months", "Visit slot": "Saturday 11 am" } },
  { id: 2, name: "Priya Mehta", phone: "+91 99•••• 1180", status: "Follow up", note: "Call back after 6 pm", when: "32 min ago", duration: "0:48", transcript: T2, fields: { Callback: "Today 6 pm" } },
  { id: 3, name: "Amit Kumar", phone: "+91 88•••• 7743", status: "No answer", note: "Retry scheduled tomorrow", when: "1 hr ago", duration: "0:00", transcript: [], fields: { Retry: "Tomorrow 11 am" } },
  { id: 4, name: "Vikram Desai", phone: "+91 97•••• 3302", status: "Do not call", note: "Asked to stop calling", when: "2 hr ago", duration: "0:31", transcript: T3, fields: { "Do not call": "Yes" } },
];

const DAYS = [
  { d: "Mon", v: 62 }, { d: "Tue", v: 88 }, { d: "Wed", v: 74 }, { d: "Thu", v: 110 }, { d: "Fri", v: 96 }, { d: "Sat", v: 54 }, { d: "Sun", v: 128 },
];
const FUNNEL = [{ l: "Called", v: 520 }, { l: "Answered", v: 336 }, { l: "Qualified", v: 142 }, { l: "Visits booked", v: 47 }];
const NEW_NAMES = ["Neha Tiwari", "Sandeep Rao", "Kavita Nair", "Arjun Malhotra"];

function useCountUp(target: number, run: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    const dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 900;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min((t - t0) / dur, 1);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return n;
}

function Stat({ label, value, prefix = "", ready }: Readonly<{ label: string; value: number; prefix?: string; ready: boolean }>) {
  const n = useCountUp(value, ready);
  return (
    <div className="bg-neutral border border-border/50 rounded-xl p-4">
      <p className="text-xs text-on-surface-muted">{label}</p>
      <p className="font-serif text-2xl sm:text-3xl mt-1 tabular-nums">{prefix}{n.toLocaleString("en-IN")}</p>
    </div>
  );
}

export default function DashboardDemo() {
  const [tab, setTab] = useState<"overview" | "leads">("overview");
  const [ready, setReady] = useState(false);
  const [leads, setLeads] = useState<Lead[]>(SEED);
  const [selected, setSelected] = useState<number>(1);
  const [filter, setFilter] = useState<"All" | Status>("All");
  const [reveal, setReveal] = useState({ id: 0, n: 0 });
  const [toast, setToast] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const nextId = useRef(100);

  useEffect(() => { const t = setTimeout(() => setReady(true), 100); return () => clearTimeout(t); }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const current = leads.find((l) => l.id === selected) ?? leads[0];

  // Reveal the transcript line by line when a lead is selected.
  const currentId = current?.id;
  const currentLen = current?.transcript.length ?? 0;
  useEffect(() => {
    if (!currentId || currentLen === 0) return;
    let i = 0;
    const iv = setInterval(() => { i += 1; setReveal({ id: currentId, n: i }); if (i >= currentLen) clearInterval(iv); }, 700);
    return () => clearInterval(iv);
  }, [currentId, currentLen]);
  const shown = reveal.id === currentId ? reveal.n : 0;

  function simulate() {
    const id = nextId.current++;
    const name = NEW_NAMES[id % NEW_NAMES.length];
    const lead: Lead = { id, name, phone: "+91 90•••• " + String(1000 + ((id * 37) % 9000)), status: "Calling...", note: "Agent is on the call", when: "just now", duration: "0:00", transcript: [], fields: {} };
    setLeads((l) => [lead, ...l]);
    setTab("leads");
    setFilter("All");
    setSelected(id);
    timers.current.push(setTimeout(() => {
      setLeads((l) => l.map((x) => (x.id === id ? { ...x, status: "Interested", note: "2 BHK, visit Sunday 5 pm", duration: "1:52", transcript: T1, fields: { Configuration: "2 BHK", Budget: "₹90 L", "Visit slot": "Sunday 5 pm" } } : x)));
      setToast(`${name} is interested: visit booked`);
      timers.current.push(setTimeout(() => setToast(null), 3500));
    }, 3500));
  }

  const visible = leads.filter((l) => filter === "All" || l.status === filter);
  const max = Math.max(...DAYS.map((d) => d.v));

  return (
    <div className="relative bg-surface border border-border/50 rounded-3xl shadow-xl overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-border/50 bg-tertiary">
        <span className="size-3 rounded-full bg-red-400" /><span className="size-3 rounded-full bg-amber-400" /><span className="size-3 rounded-full bg-green-400" />
        <span className="ml-2 text-xs text-on-surface-muted">Sample dashboard · demo data, nothing here is real</span>
        <button onClick={simulate} className="ml-auto bg-primary text-white text-xs font-bold px-4 py-2 rounded-full hover:opacity-90 transition-opacity">
          ▶ Simulate a live call
        </button>
      </div>

      <div className="flex border-b border-border/50 text-sm font-semibold" role="tablist">
        {(["overview", "leads"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`px-6 py-3 capitalize transition-colors ${tab === t ? "text-primary border-b-2 border-primary" : "text-on-surface-muted hover:text-on-surface"}`}>
            {t === "leads" ? `Leads (${leads.length})` : "Overview"}
          </button>
        ))}
      </div>

      {tab === "overview" ? (
        <div className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Stat label="Calls this week" value={612} ready={ready} />
            <Stat label="Qualified leads" value={142} ready={ready} />
            <Stat label="Site visits booked" value={47} ready={ready} />
            <Stat label="Billable minutes" value={1840} ready={ready} />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="bg-neutral border border-border/50 rounded-xl p-5">
              <p className="text-sm font-semibold mb-4">Calls per day</p>
              <div className="flex items-end gap-3 h-40">
                {DAYS.map((d, i) => (
                  <div key={d.d} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-xs text-on-surface-muted tabular-nums">{d.v}</span>
                    <div className="w-full rounded-t-md bg-primary transition-[height] duration-700 ease-out" style={{ height: ready ? `${(d.v / max) * 100}%` : "0%", transitionDelay: `${i * 80}ms` }} />
                    <span className="text-xs">{d.d}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-neutral border border-border/50 rounded-xl p-5">
              <p className="text-sm font-semibold mb-4">Funnel</p>
              <div className="space-y-3">
                {FUNNEL.map((f, i) => (
                  <div key={f.l}>
                    <div className="flex justify-between text-xs mb-1"><span>{f.l}</span><span className="tabular-nums text-on-surface-muted">{f.v}</span></div>
                    <div className="h-3 rounded-full bg-tertiary overflow-hidden">
                      <div className="h-full rounded-full bg-primary transition-[width] duration-1000 ease-out" style={{ width: ready ? `${(f.v / FUNNEL[0].v) * 100}%` : "0%", transitionDelay: `${i * 150}ms` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-5 min-h-[28rem]">
          <div className="lg:col-span-3 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-border/50">
            <div className="flex flex-wrap gap-2 mb-4">
              {(["All", "Interested", "Follow up", "No answer", "Do not call"] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)} className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${filter === f ? "bg-primary text-white border-primary" : "border-border/50 hover:bg-tertiary"}`}>{f}</button>
              ))}
            </div>
            <ul className="divide-y divide-border/40 border border-border/50 rounded-xl overflow-hidden text-sm">
              {visible.map((l) => (
                <li key={l.id} className="slide-in">
                  <button onClick={() => setSelected(l.id)} className={`w-full text-left flex items-center justify-between gap-3 px-4 py-3 transition-colors ${selected === l.id ? "bg-orange-50" : "bg-surface hover:bg-neutral"}`}>
                    <div className="min-w-0">
                      <p className="font-semibold">{l.name} <span className="font-normal text-xs text-on-surface-muted">{l.phone}</span></p>
                      <p className="text-xs text-on-surface-muted truncate">{l.note} · {l.when}</p>
                    </div>
                    <span className={`shrink-0 text-xs font-bold px-3 py-1 rounded-full ${TONE[l.status]}`}>{l.status}</span>
                  </button>
                </li>
              ))}
              {visible.length === 0 && <li className="px-4 py-8 text-center text-on-surface-muted">No leads in this status.</li>}
            </ul>
          </div>
          <div className="lg:col-span-2 p-5 sm:p-6 bg-neutral/50">
            {current && (
              <div key={current.id} className="slide-in">
                <p className="font-semibold text-lg">{current.name}</p>
                <p className="text-xs text-on-surface-muted mb-4">{current.phone} · call length {current.duration}</p>
                {current.status === "Calling..." && (
                  <div className="py-6"><Waveform bars={24} className="h-12" /><p className="text-center text-sm mt-3 text-primary font-semibold">Priya is speaking with the lead…</p></div>
                )}
                {current.status !== "Calling..." && current.transcript.length > 0 && (
                  <>
                    <div className="bg-surface border border-border/50 rounded-xl px-4 py-3 mb-4 flex items-center gap-3">
                      <span className="size-8 rounded-full bg-primary text-white grid place-items-center text-xs" aria-hidden>▶</span>
                      <div className="flex-1 overflow-hidden"><Waveform bars={28} className="h-6" /></div>
                      <span className="text-xs tabular-nums text-on-surface-muted">{current.duration}</span>
                    </div>
                    <div className="space-y-2 text-sm max-h-56 overflow-y-auto pr-1">
                      {current.transcript.slice(0, shown).map((m) => (
                        <p key={`${m.who}-${m.text}`} className="slide-in"><span className={`font-bold mr-2 ${m.who === "ai" ? "text-primary" : ""}`}>{m.who === "ai" ? "Priya (AI)" : "Lead"}</span><span className={m.who === "ai" ? "" : "text-on-surface-muted"}>{m.text}</span></p>
                      ))}
                    </div>
                    {Object.keys(current.fields).length > 0 && shown >= current.transcript.length && (
                      <dl className="slide-in mt-4 grid grid-cols-2 gap-2 text-xs">
                        {Object.entries(current.fields).map(([k, v]) => (
                          <div key={k} className="bg-surface border border-border/50 rounded-lg px-3 py-2"><dt className="text-on-surface-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>
                        ))}
                      </dl>
                    )}
                  </>
                )}
                {current.status !== "Calling..." && current.transcript.length === 0 && (
                  <p className="text-sm text-on-surface-muted">No conversation yet. {current.note}.</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <output className="slide-in absolute bottom-4 right-4 bg-on-surface text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</output>
      )}
    </div>
  );
}
