import "server-only";

export type DemoAlert = {
  name: string;
  company: string;
  email: string;
  phone: string;
  monthly_leads: string;
  use_case: string;
  message: string;
  adminUrl: string;
};

const RESEND_URL = process.env.RESEND_API_URL || "https://api.resend.com/emails";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

// Emails the team when someone submits the demo form. Best effort: a failure is logged
// and never affects the visitor. Needs RESEND_API_KEY and ALERT_EMAIL_FROM; recipients
// come from ALERT_EMAIL_TO, falling back to ADMIN_EMAILS.
export async function notifyDemoRequest(r: DemoAlert) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ALERT_EMAIL_FROM;
  const to = (process.env.ALERT_EMAIL_TO || process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  if (!key || !from || to.length === 0) {
    console.warn("demo alert skipped: set RESEND_API_KEY, ALERT_EMAIL_FROM and ALERT_EMAIL_TO");
    return;
  }

  const rows: [string, string][] = [
    ["Name", r.name],
    ["Company", r.company],
    ["Email", r.email],
    ["Phone", r.phone],
    ["Use case", r.use_case || "-"],
    ["Calls per month", r.monthly_leads || "-"],
    ["Message", r.message || "-"],
  ];
  const lines = rows.map(([k, v]) => `${k}: ${v}`);
  const text = `${lines.join("\n")}\n\nOpen in admin: ${r.adminUrl}`;
  const html =
    `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">` +
    rows.map(([k, v]) => `<tr><td><b>${k}</b></td><td>${escapeHtml(v)}</td></tr>`).join("") +
    `</table><p><a href="${escapeHtml(r.adminUrl)}">Open in admin</a></p>`;

  try {
    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, reply_to: r.email, subject: `New demo request: ${oneLine(r.company)}`, text, html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("demo alert failed", res.status, (await res.text()).slice(0, 200));
  } catch (err) {
    console.error("demo alert error", err);
  }
}
