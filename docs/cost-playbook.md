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

## BYOK on Dograh Cloud: the cheapest stack without self-hosting

Rates read from docs.sarvam.ai/api/pricing and dograh.com/pricing.md on 2026-11-29 (see
docs/pricing.md). Per-minute usage is an estimate until measured: about 300 characters of
agent speech per call minute, 6 LLM turns per minute, about 2,500 input tokens per turn.

| Line (₹ per connected minute) | Today: Dograh models | BYOK step 1: Sarvam, Bulbul v3 | BYOK lean | Floor on Cloud |
|---|---|---|---|---|
| Dograh platform | 0.92 | 0.92 (*unverified that it applies with BYOK*) | 0.92 | 0.92 |
| Dograh models | ~6.40 | 0 | 0 | 0 |
| STT (Sarvam, billed per second) | included | 0.49 | 0.49 | 0.45 (Pro plan) |
| LLM (`sarvam-105b`) | included | 0.16 (no caching) | 0.04 (cached prompt) | 0.04 |
| TTS | included | 0.90 (Bulbul v3, 300 chars) | 0.40 (v4 Flash, 200 chars) | 0.24 (v4 Flash + pre-recorded fixed lines) |
| Telephony (Vobiz, *unverified*) | 0.45–1.05 | 0.45–1.05 | 0.45 | 0.40 |
| **Total** | **~7.8–8.4** | **~2.9–3.5** | **~2.3** | **~2.05** |

What this means:
- BYOK cuts cost by about 60–70% straight away. Dograh's own models are the ₹6+ line.
- About ₹1.85/min is fixed on Cloud: platform ₹0.92, STT ₹0.49, telephony ₹0.45. BYOK
  cannot move it. Only TTS and LLM are left to squeeze, so **₹2.3 is a realistic Cloud
  target and ₹2.0 is the floor**. Below that needs self-hosting (removes the ₹0.92).
- Sarvam Pro (₹9,999/month) saves only about ₹0.08/min. It pays off at about 1.25 lakh
  min/month, so stay on pay as you go.

Steps, in order:
1. Add Sarvam under Providers. Create a BYOK model config: Sarvam STT, `sarvam-105b`,
   Bulbul v3. Make it the org default so no agent or API-triggered call falls back to
   Dograh's own models.
2. Make 10 test calls and confirm a run's cost shows only the platform fee (settles the
   BYOK platform-fee question).
3. Switch TTS to **Bulbul v4 Flash** (₹2 vs ₹3 per 1K chars). Keep it if Hinglish voice
   quality scores 4/5 or better.
4. Cut agent speech to about 200 characters per minute: one short sentence plus one
   question per turn, no repeating what the caller said.
5. Keep the global prompt stable and short so Sarvam's cached-input rate (₹0.25 vs ₹10
   per 1M) applies. Put per-lead details at the end of the prompt, not the start.
6. Pre-record the greeting and closing. Sarvam offers Instant Voice Cloning (₹2 per 1K
   chars), which may meet Dograh's cloning requirement for matching voices; *unverified*
   whether Dograh supports Sarvam cloned voices, so test first.
7. Cut wasted minutes: voicemail and no-speech detection, end "not interested" at once,
   cap normal calls at about 3 minutes.
8. Get the Vobiz India rate card in writing; telephony can swing ₹0.60/min.

## Cost KPIs: how to judge that a config is really cheap

With BYOK the money lands on three bills: Dograh (platform), Sarvam (models), and the
telephony provider. Add all three; a Dograh run's cost alone will look too low.

| KPI | How to get it | Target on Cloud BYOK |
|---|---|---|
| All-in ₹ per connected minute | (Dograh + Sarvam + telephony bill) ÷ connected minutes | ≤ ₹2.5 (₹2.3 lean) |
| ₹ per minute by line | Dograh runs API (List Runs with Usage) plus the Sarvam usage console | TTS ≤ ₹0.50, LLM ≤ ₹0.10 |
| Agent characters per call minute | Count agent characters in transcripts ÷ call minutes | ≤ 200 |
| LLM input tokens per turn | Sarvam usage ÷ number of turns; share of cached tokens | ≤ 3,000; most of it cached |
| Billing waste | Billed seconds ÷ actual seconds (30 s or 60 s pulse rounding) | ≤ 1.15 |
| Wasted-minute share | Minutes on voicemail, wrong number, no speech, "not interested" ÷ all minutes | ≤ 20% |
| ₹ per connected call, per qualified lead, per site visit booked | Total cost ÷ count of each outcome | Track weekly; this is what the customer buys |

Quality guardrails. A cheaper config only wins if it still passes these, measured on the
same 10-call test set:
- Latency (caller stops to agent starts): p50 ≤ 1.5 s, p90 ≤ 2.5 s
- Hinglish quality and voice: each ≥ 4/5
- Site-visit booking rate no lower than the previous config
- All cases in agents/real-estate-v1/test-cases.md pass

Margin check: at the ₹4 pilot price, ₹2.3 cost leaves about 42% margin; at ₹3, about 23%.

## How to measure (do this before trusting any number)

Full repeatable procedure, call mix and caller script: docs/cost-test.md.

1. Make 10 test calls to your own phone per config (Dograh baseline, Sarvam BYOK,
   Deepgram STT variant).
2. Read cost and duration from the Dograh run for each call.
3. Fill the table in docs/test-results.md: cost per minute, latency, Hinglish quality.
4. Compute cost per *useful* call too (answered, qualified), not only per minute.

## Decision rules

- Do not sell at ₹3 while on Dograh Cloud unless measured cost is at or under ₹2.
- Pilots at ₹4/min on Cloud with BYOK are the safe start.
- Self-hosting plus a ₹0.45 line is the only path where ₹3 clearly works.

## Model options to compare (all supported by Dograh, per its docs)

Dograh lists these providers. Prices other than Sarvam's are unverified: read each
provider's pricing page before testing.

| Part | Options in Dograh | Cost notes |
|---|---|---|
| LLM | Sarvam, Groq, Google AI Studio (Gemini Flash), OpenRouter, OpenAI, Hugging Face, MiniMax; self-hosted Ollama or vLLM | Sarvam `sarvam-105b` ₹10 in / ₹0.25 cached / ₹25 out per 1M tokens (introductory until end of 2026). Groq and Gemini Flash are the usual fast, cheap fallbacks. On OpenRouter set Provider order (for example `groq`) so calls do not land on a slow provider |
| STT | Sarvam Saarika, Deepgram, Soniox, AssemblyAI, Speechmatics, Gladia, Cartesia, ElevenLabs; self-hosted Speaches | Sarvam ₹0.49/min, billed per second. Deepgram Nova-3 Multilingual about ₹0.53–0.85/min (*unverified*), so Sarvam is cheaper. Deepgram has a Hindi plus English multilingual model; compare its per-minute price |
| TTS | Sarvam Bulbul v3, Cartesia, ElevenLabs, Deepgram, Rime, Smallest AI, Google, Azure, Inworld; self-hosted Speaches | Sarvam Bulbul v3 ₹3 per 1K characters; Bulbul v4 Flash ₹2 per 1K. Smallest AI Lightning about ₹1.24 per 1K (*unverified*, Hindi quality untested). TTS is the biggest line, so test cheaper voices and shorter replies |

## Test plan (steps)

1. Create keys: Sarvam (dashboard.sarvam.ai), Groq (console.groq.com), Google AI Studio
   (aistudio.google.com), Deepgram (console.deepgram.com). Do not paste keys in chat.
2. Dograh: Providers, Add Provider, one per service. Dograh checks each key on save.
3. Dograh: Models, Add Configuration, mode BYOK. Make these four:
   - A: Sarvam STT + `sarvam-105b` + Bulbul v3
   - B: Deepgram STT + `sarvam-105b` + Bulbul v3
   - C: Sarvam STT + Groq or Gemini Flash LLM + Bulbul v3 (if A is slow)
   - D: best of A to C with Bulbul v4 Flash TTS (₹2 vs ₹3 per 1K chars)
4. Make one config the org default, run 10 test web calls, then read cost and duration from
   each run. Repeat per config.
5. Record cost per minute, latency (seconds from caller stop to agent start), and Hinglish
   quality in docs/test-results.md. Pick the cheapest config that passes the quality bar.
6. Later: sell tiers (Standard cheap config, Premium better voice). Dograh can switch the
   model config per call through the API trigger, so our app can pick it per customer.

## What Dograh already provides (don't rebuild)

Call transfer to a human, campaigns, knowledge base, pre-recorded audio, Vobiz and
WhatsApp telephony, per-call model overrides, tracing, and call logs. Use these instead
of building our own.
