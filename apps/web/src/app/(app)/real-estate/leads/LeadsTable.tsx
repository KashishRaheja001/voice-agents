"use client";

import { useState } from "react";
import { format } from "date-fns";
import { addLead, deleteLead } from "@/app/actions/leadActions";
import { statusesFor } from "@/lib/labels";

const CALLABLE = ["New", "No Answer", "Follow Up"];
const DEFAULT_STATUSES = statusesFor("real_estate");
// Most calls one bulk run may start. Keeps a mis-click from burning a day's budget.
const MAX_BULK = 25;

export type LeadRow = {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  status: string;
  interest_level: string;
  created_at: string;
  do_not_call?: boolean;
  calls?: { id: string; summary: string | null; transcript: string | null; duration: number | null; call_status: string }[];
};

export default function LeadsTable({
  initialLeads,
  hideTabs = false,
  statuses = DEFAULT_STATUSES,
}: {
  initialLeads: LeadRow[];
  hideTabs?: boolean;
  statuses?: string[];
}) {
  const [leads, setLeads] = useState(initialLeads || []);
  const [callingId, setCallingId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"new" | "contacted">(hideTabs ? "contacted" : "new");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulk, setBulk] = useState<{ running: boolean; done: number; total: number; skipped: number; note: string } | null>(null);

  const isCallable = (l: LeadRow) => !l.do_not_call && CALLABLE.includes(l.status);

  // Places one call. Returns the HTTP status so bulk runs can decide whether to go on.
  async function placeCall(leadId: string): Promise<{ ok: boolean; status: number; error?: string }> {
    try {
      const res = await fetch("/real-estate/api/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: "Calling..." } : l)));
        return { ok: true, status: res.status };
      }
      return { ok: false, status: res.status, error: data.error ?? "Could not start the call." };
    } catch {
      return { ok: false, status: 0, error: "Network error." };
    }
  }

  async function callSelected() {
    const ids = [...selected].slice(0, MAX_BULK);
    if (ids.length === 0) return;
    if (!confirm(`Call ${ids.length} lead${ids.length > 1 ? "s" : ""} now? Each call is billed per 30 s.`)) return;
    setBulk({ running: true, done: 0, total: ids.length, skipped: 0, note: "" });
    let done = 0;
    let skipped = 0;
    let note = "";
    for (const id of ids) {
      const r = await placeCall(id);
      if (r.ok) done++;
      else if (r.status === 409) skipped++; // already called, do-not-call, or in progress
      else {
        // Calling hours, usage limit, missing setup, network: stop the whole run.
        note = r.error ?? "Stopped.";
        break;
      }
      setBulk({ running: true, done, total: ids.length, skipped, note });
      await new Promise((res) => setTimeout(res, 1500));
    }
    setBulk({ running: false, done, total: ids.length, skipped, note });
    setSelected(new Set());
  }

  const handleCall = async (leadId: string) => {
    setCallingId(leadId);
    setNotice(null);
    const r = await placeCall(leadId);
    setCallingId(null);
    setNotice(
      r.ok
        ? { ok: true, text: "Call started. Results appear here when the call ends." }
        : { ok: false, text: r.error ?? "Could not start the call." }
    );
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this lead?")) {
      const res = await deleteLead(id);
      if (res.error) alert(res.error);
      else setLeads(leads.filter(l => l.id !== id));
    }
  };

  const needle = search.trim().toLowerCase();
  const needleDigits = needle.replace(/\D/g, "");
  const filteredLeads = leads.filter(lead => {
    if (activeTab === "new" ? lead.status !== "New" : lead.status === "New") return false;
    if (statusFilter !== "all" && lead.status !== statusFilter) return false;
    if (!needle) return true;
    return (
      lead.name.toLowerCase().includes(needle) ||
      (needleDigits.length >= 3 && lead.phone.replace(/\D/g, "").includes(needleDigits))
    );
  });
  const visibleCallable = filteredLeads.filter(isCallable);
  const allVisibleSelected = visibleCallable.length > 0 && visibleCallable.every((l) => selected.has(l.id));
  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () => setSelected(allVisibleSelected ? new Set() : new Set(visibleCallable.map((l) => l.id)));

  return (
    <div className="bg-surface border border-border/50 rounded-2xl p-8 shadow-sm relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h2 className="text-2xl font-serif text-on-surface tracking-tight">Active Leads</h2>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-neutral text-on-surface border border-border/50 px-6 py-2 rounded-full text-sm font-semibold hover:bg-tertiary transition-colors shadow-sm"
        >
          + Add Lead
        </button>
      </div>

      {!hideTabs && (
        <div className="flex border-b border-border/50 mb-6 gap-8">
          <button 
            onClick={() => setActiveTab("new")}
            className={`pb-3 font-semibold text-sm transition-colors relative ${activeTab === "new" ? "text-primary" : "text-on-surface-muted hover:text-on-surface"}`}
          >
            New Leads
            {activeTab === "new" && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full"></span>}
          </button>
          <button 
            onClick={() => setActiveTab("contacted")}
            className={`pb-3 font-semibold text-sm transition-colors relative ${activeTab === "contacted" ? "text-primary" : "text-on-surface-muted hover:text-on-surface"}`}
          >
            Contacted Leads
            {activeTab === "contacted" && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full"></span>}
          </button>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl max-w-md w-full p-8 shadow-xl relative border border-border/50">
            <h3 className="text-2xl font-serif mb-6 text-on-surface">New Lead</h3>
            <form action={async (formData) => {
              const res = await addLead(formData);
              if (res.error) alert(res.error);
              else {
                setLeads([res.lead, ...leads]);
                setShowAddModal(false);
                setActiveTab("new");
              }
            }} className="space-y-4">
              <div>
                <input type="text" name="name" placeholder="Full Name" required className="w-full bg-neutral border border-border/50 rounded-lg px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
              </div>
              <div>
                <input type="text" name="phone" placeholder="Phone (e.g. 98XXXXXXXX or +9198XXXXXXXX)" required className="w-full bg-neutral border border-border/50 rounded-lg px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
              </div>
              <div>
                <input type="email" name="email" placeholder="Email Address" className="w-full bg-neutral border border-border/50 rounded-lg px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input type="text" name="budget" placeholder="Budget" className="w-full bg-neutral border border-border/50 rounded-lg px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
                <input type="text" name="property_type" placeholder="Property Type" className="w-full bg-neutral border border-border/50 rounded-lg px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="submit" className="flex-1 bg-primary text-white py-2.5 rounded-full font-bold text-sm">Save Lead</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 bg-neutral text-on-surface border border-border/50 py-2.5 rounded-full font-bold text-sm">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or phone"
          className="flex-1 bg-neutral border border-border/50 rounded-lg px-4 py-2 text-sm text-on-surface"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-neutral border border-border/50 rounded-lg px-4 py-2 text-sm text-on-surface"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {notice && (
        <p className={`mb-4 text-sm ${notice.ok ? "text-green-700" : "text-red-700"}`}>{notice.text}</p>
      )}

      {(selected.size > 0 || bulk) && (
        <div className="flex flex-wrap items-center gap-4 mb-4 bg-tertiary/40 border border-border/50 rounded-xl px-4 py-3 text-sm">
          {selected.size > 0 && !bulk?.running && (
            <>
              <span className="font-semibold text-on-surface">{selected.size} selected</span>
              <button onClick={callSelected} className="bg-primary text-white px-4 py-1.5 rounded-full font-bold">
                Call selected{selected.size > MAX_BULK ? ` (first ${MAX_BULK})` : ""}
              </button>
              <button onClick={() => setSelected(new Set())} className="underline underline-offset-2 text-on-surface-muted">
                Clear
              </button>
            </>
          )}
          {bulk && (
            <span className={bulk.note ? "text-red-700" : "text-on-surface"}>
              {bulk.running ? "Calling... " : "Finished. "}
              {bulk.done} of {bulk.total} started
              {bulk.skipped > 0 ? `, ${bulk.skipped} skipped` : ""}
              {bulk.note ? `. Stopped: ${bulk.note}` : ""}
            </span>
          )}
        </div>
      )}

      {filteredLeads.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border/50 text-sm font-semibold text-on-surface-muted uppercase tracking-wider">
                <th className="pb-4 w-8">
                  <input type="checkbox" aria-label="Select all callable leads" checked={allVisibleSelected} onChange={toggleAll} disabled={visibleCallable.length === 0 || bulk?.running} />
                </th>
                <th className="pb-4 font-sans font-bold">Contact Info</th>
                <th className="pb-4 font-sans font-bold">Status</th>
                <th className="pb-4 font-sans font-bold">Interest</th>
                <th className="pb-4 font-sans font-bold">Added Date</th>
                <th className="pb-4 font-sans font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="border-b border-border/20 last:border-0 hover:bg-tertiary/50 transition-colors">
                  <td className="py-5">
                    {isCallable(lead) && (
                      <input type="checkbox" aria-label={`Select ${lead.name}`} checked={selected.has(lead.id)} onChange={() => toggleOne(lead.id)} disabled={bulk?.running} />
                    )}
                  </td>
                  <td className="py-5">
                    <div className="font-semibold text-on-surface text-base">{lead.name}</div>
                    <div className="text-on-surface-muted text-sm mt-1">{lead.phone}</div>
                    {lead.email && <div className="text-on-surface-muted text-xs">{lead.email}</div>}
                  </td>
                  <td className="py-5">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                      lead.status === "Calling..." ? "bg-amber-100 text-amber-800 border-amber-200" :
                      lead.status === "New" ? "bg-blue-100 text-blue-800 border-blue-200" :
                      lead.status === "Interested" ? "bg-green-100 text-green-800 border-green-200" :
                      lead.status === "Not Interested" ? "bg-red-100 text-red-800 border-red-200" :
                      "bg-tertiary text-on-surface border-border/50"
                    }`}>
                      {lead.status}
                    </span>
                    {lead.do_not_call && <span className="ml-2 text-xs font-semibold text-red-700">Do Not Call</span>}
                  </td>
                  <td className="py-5">
                    <span className="text-on-surface-muted font-medium">
                      {lead.interest_level}
                    </span>
                  </td>
                  <td className="py-5 text-on-surface-muted">
                    {format(new Date(lead.created_at), "MMM d, yyyy")}
                  </td>
                  <td className="py-5 text-right space-x-3 whitespace-nowrap">
                    {isCallable(lead) || lead.status === "Calling..." ? (
                      <button 
                        onClick={() => handleCall(lead.id)}
                        disabled={callingId === lead.id || lead.status === "Calling..."}
                        className="bg-primary text-white px-5 py-2 rounded-full text-sm font-bold tracking-wide shadow-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {callingId === lead.id || lead.status === "Calling..." ? (
                          <span className="flex items-center gap-2">
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Calling...
                          </span>
                        ) : lead.status === "New" ? "Call AI" : "Call again"}
                      </button>
                    ) : (
                      <a href={`/real-estate/leads/${lead.id}`} className="inline-block bg-primary text-white px-5 py-2 rounded-full text-sm font-bold tracking-wide shadow-sm hover:opacity-90 transition-opacity">
                        View Results
                      </a>
                    )}
                    <button 
                      onClick={() => handleDelete(lead.id)}
                      className="text-on-surface hover:text-red-500 transition-colors text-sm font-medium underline underline-offset-2 ml-3"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-16 text-on-surface-muted bg-neutral/50 rounded-xl border border-border/30">
          <p className="text-lg font-serif mb-2">No leads found in this section.</p>
          <p className="text-sm">Click &quot;Add Lead&quot; to start building your CRM, or check the other tab.</p>
        </div>
      )}
    </div>
  );
}
