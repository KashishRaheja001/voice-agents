# Cost playbook: getting to ₹2 per minute or less

Goal: sell at ₹3–4/min, so all-in cost must stay at or under about ₹2/min. Numbers come
from docs/pricing.md and are estimates until a real test call is measured.
Last updated 2026-11-29. "Unverified" means not yet confirmed from a primary source.

## Where the money goes (per minute, estimate)

| Line | Cloud now | Target | Lever |
|---|---|---|---|
| TTS (voice) | ₹0.80–1.20 | ₹0.40–0.70 | 1, 4, 5 |
| Telephony | ₹0.45–1.05 | ₹0.40 | 7 |
| Platform | ₹0.92 | ₹0.25–0.50 | 2 |
| STT | ₹0.50 | ₹0.50 | 3 |
| LLM | ₹0.10–0.30 | ₹0.10 | 6 |

## Levers, biggest first

1. **Bring your own provider keys (BYOK).** The ₹6/min seen on Dograh's own models is
   likely a markup. Add Sarvam (STT, LLM, TTS) under Providers and make it the default.
   Dograh lists Sarvam as a supported TTS. Do this first; it needs no code.
2. **Self-host Dograh.** The platform fee drops from about ₹0.92 to a server cost. Dograh
   ships as two Docker images plus Postgres, Redis and MinIO (docs: deployment). Switch at
   about 2 paying customers or 10k min/month.
3. **Short calls.** Billing is per 30 s pulse, so 31 s bills as 60 s. End "not
   interested", wrong number, voicemail and no-speech calls immediately. Cap a normal call
   at about 3 minutes by script design. A hard duration cap in Dograh is unverified.
4. **Pre-recorded audio for fixed lines** (greeting, standard questions, closing).
   Recordings play without TTS charges and lower latency. Catch: Dograh's guide requires a
   voice-cloning TTS (Cartesia, ElevenLabs, Deepgram) so dynamic replies match the
   recordings. Whether Sarvam Bulbul can do this is unverified, so test before building.
5. **Short replies.** TTS bills per character. One or two sentences, one question at a
   time, no filler ("Great question!"). Already in the agent prompt; enforce in testing.
6. **Smaller LLM.** `sarvam-105b` is cheap per token. Keep the prompt tight; long prompts
   are paid for on every turn. Per-call model overrides exist (API trigger or pre-call
   hook) if a cheaper model works for simple customers.
7. **Telephony rate.** Vobiz India rate is either ₹0.45 or about ₹1.05 per minute
   (unverified). Get the rate card in writing. Compare Plivo (₹0.38, unverified).
8. **Fewer wasted calls (already in the app).** Max 3 calls per lead, calling hours
   9am–9pm IST, do-not-call blocking, dedupe on import, monthly minute cap per customer.
9. **Call at the right time.** More answered calls per dial means lower cost per useful
   call. Use the retry suggestions (3 h after no answer, next morning for follow-ups).
10. **Local TTS later.** Dograh supports self-hosted TTS through Speaches (OpenAI-
    compatible). Only worth it at high volume and with Hindi voice quality checked.

## How to measure (do this before trusting any number)

1. Make 10 test calls to your own phone per config (Dograh baseline, Sarvam BYOK,
   Deepgram STT variant).
2. Read cost and duration from the Dograh run for each call.
3. Fill the table in docs/test-results.md: cost per minute, latency, Hinglish quality.
4. Compute cost per *useful* call too (answered, qualified), not only per minute.

## Decision rules

- Do not sell at ₹3 while on Dograh Cloud unless measured cost is at or under ₹2.
- Pilots at ₹4/min on Cloud with BYOK are the safe start.
- Self-hosting plus a ₹0.45 line is the only path where ₹3 clearly works.

## What Dograh already provides (don't rebuild)

Call transfer to a human, campaigns, knowledge base, pre-recorded audio, Vobiz and
WhatsApp telephony, per-call model overrides, tracing, and call logs. Use these instead
of building our own.
