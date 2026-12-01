"""Per-call cost report for Dograh calls, split by line (platform, STT, LLM, TTS).

What it does:
1. Pulls the last N days of calls from the Dograh API (runs + per-call usage).
2. Pulls Dograh's billing ledger, so the platform fee is the exact amount Dograh
   charged (rounded up per call), not an estimate.
3. Prices each call's STT seconds, LLM tokens and TTS characters at the provider
   rates in RATES below. Sarvam and Deepgram don't give per-call bills, so these
   lines are usage × list price. Check the monthly total against their dashboards.
4. Writes data/cost-report/calls.csv and data/cost-report/index.html (a dashboard
   with links to each call in Dograh, its trace, and the provider dashboards).

data/ is gitignored: the report holds call details, so it never goes in git.

Usage:  python scripts/cost_report.py            (last 30 days)
        python scripts/cost_report.py --days 7
"""

import argparse
import csv
import html
import json
import math
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "cost-report"
CACHE = OUT / "cache"
API = "https://app.dograh.com/api/v1"
APP = "https://app.dograh.com"
IST = timezone(timedelta(hours=5, minutes=30))

# Rates in ₹. Update when a provider changes price. Sources: docs/pricing.md.
USD_INR = 92
RATES = {
    "platform_usd_per_min": 0.01,          # Dograh, rounded up per call (from ledger when available)
    "stt_per_min": {
        "sarvam": 0.49,                    # docs.sarvam.ai/api/pricing, 2026-11-29
        "deepgram": 0.0092 * USD_INR,      # Nova-3 streaming regular rate, unverified
    },
    "llm_per_million": {                   # (input, cached input, output)
        "sarvam-105b": (10.0, 0.25, 25.0),             # introductory until end of 2026
        "sarvam-105b-conversations": (10.0, 0.25, 25.0),
    },
    "tts_per_1k_chars": {
        "bulbul:v3": 3.0,
        "bulbul:v4-flash": 2.0,
        "aura-2": 0.030 * USD_INR,         # Deepgram, unverified
    },
    "phone_per_min": 0.45,                 # Vobiz, unverified; phone calls only
}

LINES = [  # (key, label) in chart order
    ("platform", "Dograh platform"),
    ("stt", "Speech-to-text"),
    ("llm", "LLM"),
    ("tts", "Voice (TTS)"),
    ("dograh_models", "Dograh models"),
    ("phone", "Phone line (est.)"),
]

LINKS = [
    ("Dograh billing", f"{APP}/billing"),
    ("Dograh usage", f"{APP}/usage"),
    ("Dograh reports", f"{APP}/reports"),
    ("Dograh models", f"{APP}/model-configurations"),
    ("Sarvam dashboard (Settings → Usage)", "https://indus.sarvam.ai"),
    ("Deepgram console (Usage)", "https://console.deepgram.com"),
]


def load_key():
    for name in (".env.local", ".env"):
        path = ROOT / name
        if path.exists():
            for line in path.read_text(encoding="utf-8").splitlines():
                if line.startswith("DOGRAH_API_KEY="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
    sys.exit("DOGRAH_API_KEY missing in .env.local")


def get(session, path, **params):
    r = session.get(f"{API}/{path}", params=params, timeout=30)
    r.raise_for_status()
    return r.json()


def fetch_runs(session, start):
    runs, page = [], 1
    while True:
        d = get(session, "organizations/usage/runs", start_date=start.isoformat(),
                page=page, limit=50)
        runs += d.get("runs", [])
        if page >= (d.get("total_pages") or 1) or not d.get("runs"):
            return runs
        page += 1


def fetch_ledger(session, start):
    """run_id -> {metric_code: credits charged}. 1 credit = $0.01."""
    by_run, page = {}, 1
    while True:
        d = get(session, "organizations/billing/credits", start_date=start.date().isoformat(),
                page=page, limit=50)
        for e in d.get("ledger_entries", []):
            if e.get("workflow_run_id") and e.get("entry_type") == "debit":
                m = by_run.setdefault(e["workflow_run_id"], {})
                m[e["metric_code"]] = m.get(e["metric_code"], 0) - e["credits_delta"]
        if page >= (d.get("total_pages") or 1):
            return by_run
        page += 1


def fetch_detail(session, run):
    path = CACHE / f"{run['id']}.json"
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    d = get(session, f"workflow/{run['workflow_id']}/runs/{run['id']}")
    if d.get("is_completed"):
        path.write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")
    return d


def split_key(k):
    """'DeepgramSTTService#0|||nova-3-general' -> ('deepgram', 'nova-3-general')."""
    service, _, model = k.partition("|||")
    name = service.split("#")[0].lower()
    for p in ("sarvam", "deepgram", "dograh"):
        if name.startswith(p):
            return p, model
    return name, model


def price_call(run, detail, ledger):
    usage = detail.get("usage_info") or {}
    secs = run.get("call_duration_seconds") or 0
    minutes = secs / 60
    cost = {k: 0.0 for k, _ in LINES}
    notes = []

    charged = ledger.get(run["id"], {})
    if "platform_usage" in charged:
        cost["platform"] = charged["platform_usage"] / 100 * USD_INR
    elif run.get("mode") == "textchat":
        pass  # text chats have no platform charge in the ledger
    else:
        cost["platform"] = math.ceil(secs / 60) * RATES["platform_usd_per_min"] * USD_INR
        notes.append("platform estimated")
    cost["dograh_models"] = charged.get("voice_minutes", 0) / 100 * USD_INR

    for k, v in (usage.get("stt") or {}).items():
        prov, model = split_key(k)
        rate = RATES["stt_per_min"].get(prov)
        if prov == "dograh":
            continue  # billed by Dograh, already in dograh_models
        if rate is None:
            notes.append(f"no STT rate for {prov}")
        else:
            cost["stt"] += v / 60 * rate

    llm_tokens = 0
    for k, v in (usage.get("llm") or {}).items():
        prov, model = split_key(k)
        rate = RATES["llm_per_million"].get(model)
        prompt = v.get("prompt_tokens") or 0
        cached = v.get("cache_read_input_tokens") or 0
        out = v.get("completion_tokens") or 0
        llm_tokens += prompt + out
        if prov == "dograh":
            continue
        if rate is None:
            notes.append(f"no LLM rate for {model}")
        else:
            cost["llm"] += ((prompt - cached) * rate[0] + cached * rate[1] + out * rate[2]) / 1e6

    tts_chars = 0
    for k, v in (usage.get("tts") or {}).items():
        prov, model = split_key(k)
        tts_chars += v
        rate = RATES["tts_per_1k_chars"].get(model)
        if prov == "dograh":
            continue
        if rate is None:
            notes.append(f"no TTS rate for {model}")
        else:
            cost["tts"] += v / 1000 * rate

    if run.get("mode") not in ("smallwebrtc", "textchat"):
        cost["phone"] = minutes * RATES["phone_per_min"]

    rc = (detail.get("initial_context") or {}).get("runtime_configuration") or {}
    config = " / ".join(
        f"{rc.get(f'{s}_provider', '?')} {rc.get(f'{s}_model', '')}".strip()
        for s in ("stt", "llm", "tts")
    ) if rc else ""
    ctx = detail.get("gathered_context") or {}
    total = sum(cost.values())
    return {
        "run_id": run["id"],
        "workflow_id": run["workflow_id"],
        "agent": run.get("workflow_name") or "",
        "time_ist": datetime.fromisoformat(run["created_at"]).astimezone(IST).strftime("%d %b %H:%M"),
        "type": "web" if run.get("mode") == "smallwebrtc" else ("chat" if run.get("mode") == "textchat" else "phone"),
        "seconds": round(secs),
        "config": config,
        "outcome": ctx.get("mapped_call_disposition") or ctx.get("call_disposition") or "",
        "visit_slot": ctx.get("visit_slot") or "",
        **{f"inr_{k}": round(v, 2) for k, v in cost.items()},
        "inr_total": round(total, 2),
        "inr_per_min": round(total / minutes, 2) if minutes else 0,
        "tts_chars_per_min": round(tts_chars / minutes) if minutes else 0,
        "llm_tokens": llm_tokens,
        "notes": "; ".join(notes),
        "dograh_url": f"{APP}/workflow/{run['workflow_id']}/run/{run['id']}",
        "trace_url": ctx.get("trace_url") or "",
        "recording_url": run.get("recording_public_url") or "",
    }


def money(x):
    return f"₹{x:,.2f}"


def render_html(rows, failed, days):
    calls = [r for r in rows if r["seconds"] > 0 and r["type"] != "chat"]
    total = sum(r["inr_total"] for r in calls)
    mins = sum(r["seconds"] for r in calls) / 60
    line_tot = {k: sum(r[f"inr_{k}"] for r in calls) for k, _ in LINES}
    used_lines = [(k, lbl) for k, lbl in LINES if line_tot[k] > 0]
    max_rate = max([r["inr_per_min"] for r in calls] + [1])
    slot = {k: i + 1 for i, (k, _) in enumerate(LINES)}

    def bar(r):
        mins_r = r["seconds"] / 60
        segs = []
        for k, lbl in used_lines:
            per_min = r[f"inr_{k}"] / mins_r if mins_r else 0
            if per_min <= 0:
                continue
            w = per_min / max_rate * 100
            segs.append(
                f'<span class="seg s{slot[k]}" style="width:{w:.2f}%" '
                f'data-tip="{html.escape(lbl)}: {money(per_min)}/min ({money(r[f"inr_{k}"])} this call)"></span>')
        return "".join(segs)

    def link(url, text):
        return f'<a href="{html.escape(url)}" target="_blank" rel="noopener">{text}</a>' if url else "—"

    body_rows = "\n".join(
        f"<tr><td>{html.escape(r['time_ist'])}</td><td>{html.escape(r['agent'])}</td>"
        f"<td>{r['type']}</td><td class=num>{r['seconds']}s</td>"
        f"<td class=cfg>{html.escape(r['config'])}</td>"
        f"<td>{html.escape(r['outcome'])}{(' · ' + html.escape(r['visit_slot'])) if r['visit_slot'] else ''}</td>"
        f"<td class=num>{money(r['inr_total'])}</td><td class=num><b>{money(r['inr_per_min'])}</b></td>"
        f"<td class=barcell><div class=bar>{bar(r)}</div></td>"
        f"<td class=num>{r['tts_chars_per_min']}</td>"
        f"<td class=links>{link(r['dograh_url'], 'Dograh')} {link(r['trace_url'], 'Trace')} "
        f"{link(r['recording_url'], 'Audio')}</td></tr>"
        for r in calls
    )
    legend = "".join(f'<span class=key><i class="sw s{slot[k]}"></i>{html.escape(lbl)} '
                     f'<b>{money(line_tot[k] / mins if mins else 0)}/min</b></span>'
                     for k, lbl in used_lines)
    tiles = [
        ("Calls", f"{len(calls)}"),
        ("Call minutes", f"{mins:.1f}"),
        ("Total cost", money(total)),
        ("Cost per minute", money(total / mins) if mins else "—"),
        ("Cost per call", money(total / len(calls)) if calls else "—"),
        ("Calls that never started", f"{failed}"),
    ]
    tiles_html = "".join(f'<div class=tile><div class=tl>{a}</div><div class=tv>{b}</div></div>' for a, b in tiles)
    links_html = " ".join(link(u, html.escape(t)) for t, u in LINKS)
    generated = datetime.now(IST).strftime("%d %b %Y, %H:%M IST")

    return f"""<!doctype html><html lang=en><head><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1">
<title>Call Cost Report</title>
<style>
:root{{color-scheme:light;--bg:#f6f5f2;--surface:#fcfcfb;--line:#e4e2dc;--text:#0b0b0b;--muted:#52514e;
--s1:#2a78d6;--s2:#eb6834;--s3:#1baf7a;--s4:#eda100;--s5:#e87ba4;--s6:#008300;--link:#2a62b8}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{color-scheme:dark;--bg:#111110;--surface:#1a1a19;
--line:#2e2d2a;--text:#f0efec;--muted:#c3c2b7;--s1:#3987e5;--s2:#d95926;--s3:#199e70;--s4:#c98500;--s5:#d55181;--s6:#0ca30c;--link:#7fb0f0}}}}
:root[data-theme="dark"]{{color-scheme:dark;--bg:#111110;--surface:#1a1a19;--line:#2e2d2a;--text:#f0efec;--muted:#c3c2b7;
--s1:#3987e5;--s2:#d95926;--s3:#199e70;--s4:#c98500;--s5:#d55181;--s6:#0ca30c;--link:#7fb0f0}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--text);font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}}
main{{max-width:1280px;margin:0 auto;padding:24px 16px}}h1{{font-size:22px;margin:0 0 4px}}.sub{{color:var(--muted);margin:0 0 16px}}
a{{color:var(--link)}}.quick{{display:flex;flex-wrap:wrap;gap:8px 16px;margin:0 0 20px}}
.tiles{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px}}
.tile{{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:12px 14px}}
.tl{{color:var(--muted);font-size:12px}}.tv{{font-size:22px;font-weight:600;margin-top:2px}}
.card{{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:14px;overflow-x:auto}}
.legend{{display:flex;flex-wrap:wrap;gap:6px 18px;margin:0 0 10px;color:var(--muted);font-size:13px}}.legend b{{color:var(--text);font-weight:600}}
.sw{{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}}
table{{border-collapse:collapse;width:100%;min-width:1000px}}th,td{{text-align:left;padding:8px 8px;border-bottom:1px solid var(--line);vertical-align:middle}}
th{{color:var(--muted);font-weight:500;font-size:12px}}.num{{text-align:right;white-space:nowrap}}.cfg{{color:var(--muted);font-size:12px;max-width:220px}}
.barcell{{width:200px}}.bar{{display:flex;gap:2px;height:12px}}.seg{{height:100%;border-radius:2px}}.seg:last-child{{border-radius:2px 4px 4px 2px}}
.s1{{background:var(--s1)}}.s2{{background:var(--s2)}}.s3{{background:var(--s3)}}.s4{{background:var(--s4)}}.s5{{background:var(--s5)}}.s6{{background:var(--s6)}}
.links a{{margin-right:8px}}.foot{{color:var(--muted);font-size:12px;margin-top:14px}}
#tip{{position:fixed;pointer-events:none;background:var(--text);color:var(--bg);padding:5px 8px;border-radius:6px;font-size:12px;display:none;z-index:9}}
</style></head><body><main>
<h1>Call cost report</h1>
<p class=sub>Last {days} days · generated {generated} · voice calls only (text chats left out)</p>
<nav class=quick>{links_html}</nav>
<section class=tiles>{tiles_html}</section>
<section class=card>
<div class=legend>{legend}</div>
<table><thead><tr><th>Time (IST)</th><th>Agent</th><th>Type</th><th class=num>Length</th><th>Models (STT / LLM / TTS)</th>
<th>Outcome</th><th class=num>Cost</th><th class=num>₹/min</th><th>₹/min by line</th><th class=num>Voice chars/min</th><th>Open</th></tr></thead>
<tbody>{body_rows or '<tr><td colspan=11>No completed voice calls in this period.</td></tr>'}</tbody></table>
</section>
<p class=foot>Dograh platform and Dograh-model lines are the exact amounts from Dograh's billing ledger.
Speech-to-text, LLM and voice are usage × list price (rates in scripts/cost_report.py), so check the monthly total
against the Sarvam and Deepgram dashboards. Phone line is an estimate at ₹{RATES['phone_per_min']}/min (unverified).
"Trace" opens Dograh's Langfuse trace, which needs access to that Langfuse project; the "Dograh" link opens the
same call in Dograh with its Traces tab.</p>
</main><div id=tip></div>
<script>
const tip=document.getElementById('tip');
document.querySelectorAll('[data-tip]').forEach(el=>{{
 el.addEventListener('mousemove',e=>{{tip.textContent=el.dataset.tip;tip.style.display='block';
  tip.style.left=Math.min(e.clientX+12,innerWidth-tip.offsetWidth-8)+'px';tip.style.top=(e.clientY+14)+'px';}});
 el.addEventListener('mouseleave',()=>tip.style.display='none');}});
</script></body></html>"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=30)
    args = ap.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    CACHE.mkdir(parents=True, exist_ok=True)
    session = requests.Session()
    session.headers["X-API-Key"] = load_key()
    start = datetime.now(timezone.utc) - timedelta(days=args.days)

    runs = fetch_runs(session, start)
    ledger = fetch_ledger(session, start)
    rows, failed = [], 0
    for run in runs:
        if not run.get("call_duration_seconds"):
            failed += run.get("mode") != "textchat"
            continue
        rows.append(price_call(run, fetch_detail(session, run), ledger))

    with open(OUT / "calls.csv", "w", newline="", encoding="utf-8-sig") as f:
        if rows:
            w = csv.DictWriter(f, fieldnames=list(rows[0]))
            w.writeheader()
            w.writerows(rows)
    (OUT / "index.html").write_text(render_html(rows, failed, args.days), encoding="utf-8")

    for r in rows:
        print(f"{r['time_ist']}  {r['run_id']}  {r['type']:<5} {r['seconds']:>4}s  "
              f"{money(r['inr_total']):>8}  {money(r['inr_per_min']):>7}/min  {r['config']}  {r['notes']}")
    print(f"\n{len(rows)} calls priced, {failed} never started. Dashboard: {OUT / 'index.html'}")


if __name__ == "__main__":
    main()
