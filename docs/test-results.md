# Test results

One row per test run. Latency = gap between you finishing speaking and the agent
starting. Cost from the Dograh runs/usage page.

| Date | Agent | Config (STT / LLM / TTS) | Test # | Pass? | Latency (s) | Hinglish quality (1–5) | Voice (1–5) | Cost/min (₹) | Notes |
|---|---|---|---|---|---|---|---|---|---|
| 2026-10-20 | live agent 11216 (Sam, not real-estate-v1) | Dograh models (assumed, unverified) | web call 746195, 113 s | Partial | not measured | 2 (switched to Hindi only after caller asked; hallucinated lead details; garbled "Hindu token हिंदी") | not rated | ~6 (user reports ₹6/min on Dograh models; unverified, not yet read from the run's usage page) | Agent never asked for the name's purpose, assumed hardcoded lead details as fact. Ended on caller's request, no visit booked. |
| | real-estate-v1 | Dograh models (baseline) | | | | | | | |
| | real-estate-v1 | Sarvam / sarvam-105b / Bulbul v3 | | | | | | | |
| | real-estate-v1 | Deepgram / sarvam-105b / Bulbul v3 | | | | | | | |

## Decisions

Record which config you chose and why.

## Speech-to-text: Sarvam vs Deepgram (2026-11-29)

Script: `scripts/stt_compare.py`. 13 Hinglish caller lines (name, BHK, budget, visit day
and time, busy, not interested, wrong number, price, phone number, project name).
Audio made with Sarvam Bulbul v3 at 8 kHz (phone) and 16 kHz (web call), so it is clean
and comes from Sarvam's own voice: a possible bias toward Sarvam. REST APIs, so latency is
not live-call latency. Test cost about ₹5.

| Engine | Phone audio (8 kHz): key words | Web audio (16 kHz): key words | Avg response (REST) | ₹/min |
|---|---|---|---|---|
| Sarvam saarika:v2.5 | 26/27 | 26/27 | 1.1 s | 0.49 |
| Sarvam saaras:v3 | 26/27 | 26/27 | 1.2 s | 0.49 |
| Deepgram nova-3, language `hi` | 26/27 | 27/27 | 2.2 s | ~0.53–0.85 (*unverified*) |
| Deepgram nova-3, language `multi` | 25/27 | 24/27 | 2.2–2.3 s | ~0.53–0.85 (*unverified*) |

Mistakes seen:
- Sarvam, phone audio: "Price" heard as "गाइस" (guys). Web audio: "site" heard as
  "साइड" (side).
- Deepgram `hi`, phone audio: "wrong number" heard as "wrong member".
- Deepgram `multi`, phone audio: "नहीं, interested नहीं हूँ" heard as "Interested in
  whom." The meaning is flipped, so the agent could keep pitching. Also dropped "Budget"
  and "Saturday" on web audio.
- Output style differs: Sarvam writes English words in Devanagari ("टू बीएच के",
  "इंटरेस्टेड"); Deepgram writes them in English ("2 BHK", "interested"). Both are
  readable by the LLM.

Decision: Sarvam saarika:v2.5 as default STT. Same accuracy as Deepgram `hi` on phone
audio, about half the response time, and cheaper. Never use Deepgram `multi` for Hindi
callers. Re-run with 10 real voice recordings (replace the .wav files in
data/stt-test/) before final sign-off.

## First BYOK web call (2026-11-29)

Problem found: every web audio call with **Sarvam STT inside Dograh** never started (no
transcript, no cost, runs 804439–804510). Text chat with Sarvam worked. Sarvam's live
STT and TTS websockets both work with our key outside Dograh, and Dograh mode works.
Test configs isolated it: Deepgram STT + Sarvam LLM + Sarvam TTS works (run 804505);
Sarvam STT + Deepgram TTS fails. So the fault is Dograh's Sarvam STT integration.
Root cause (from Dograh's open-source code, 2026-11-29): Dograh upgraded Pipecat to v1.16.0 on
2026-11-15. Its Sarvam STT service now accepts only `saaras:v3` and `saaras:v4` and raises
"Unsupported model" for `saarika:v2.5`, but Dograh's model editor still defaults to and offers
`saarika:v2.5`. The error happens while the call is being set up, so the call never starts.
Fix: pick `saaras:v3`. Report the stale default to Dograh support. Workaround: `full-sarwam` now uses Deepgram `nova-3-general`,
language `hi`, for STT.

Run 804505, real-estate-v1, config Deepgram STT / `sarvam-105b-conversations` / Bulbul v3
Ishita, 111 s, Script-A style call. Passed: greeting, all 4 questions, site visit booked
(Saturday 11 am), ended cleanly. Extraction correct.

| Line | Usage | Cost (₹) | ₹ per call minute |
|---|---|---|---|
| Dograh platform | 111 s billed as 2 min ($0.02, `ceil_minute`) | 1.84 | 0.99 |
| Deepgram STT | 107 s streamed | 0.96–1.51 (promo vs regular, *unverified*) | 0.52–0.82 |
| Sarvam LLM | 17,324 input tokens (12,992 cached), 199 output | 0.05 | 0.03 |
| Sarvam TTS Bulbul v3 | 697 characters (377 per minute) | 2.09 | 1.13 |
| **Total (web call, no phone line)** | | **4.94–5.49** | **2.67–2.97** |

Findings:
- Confirmed from Dograh's billing ledger: with BYOK, Dograh charges only the platform fee
  ($0.01/min), **rounded up to the next whole minute** per call. Dograh mode added $0.07/min.
- Prompt caching works: 75% of LLM input was cached, so the LLM costs almost nothing.
- TTS is the biggest line: 377 characters per minute, above the 200 target. Fixes:
  Bulbul v4 Flash (-33%), shorter replies, pre-recorded or cached greeting (the greeting
  alone is ~130 characters every call; Dograh has a `tts_cache_enabled` setting, off now).
- Response delay is fine (corrected 2026-11-29; the first reading used the end-of-speech
  timestamp by mistake): caller stops → agent starts speaking, median 0.74 s, worst 1.55 s
  (on node changes). Time to first byte: STT 0.27 s, LLM 0.31 s, TTS 0.36 s (medians).
- Bug at the end of the call: the End Call node asks the LLM for a closing line with no
  tools, but the history still holds tool messages. Sarvam's API rejects that (400 "Tool
  messages found but no tools provided"), so the goodbye is never spoken and the call is
  marked `pipeline_error` instead of `end_call`. Extraction still worked. Fix options: an
  LLM fallback (Groq or Gemini) in the model config, and report it to Dograh.
