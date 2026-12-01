# Pricing and unit economics

Last checked 2026-10-20. ₹ figures assume ~₹92/$. Anything marked *unverified*
must be confirmed before quoting a customer.

## Provider rates

| Item | Rate | Source |
|---|---|---|
| Dograh Cloud platform fee | 1¢/min (~₹0.92), $5 min top-up, 10 concurrent calls | dograh.com/pricing |
| Dograh Cloud own models | "about $0.07/min" (~₹6.4) on top of the platform fee | dograh.com/pricing.md, read 2026-11-29 |
| Dograh Cloud with BYOK | 1¢/min platform fee only, rounded up to the next whole minute per call; no model charge | Dograh billing ledger, run 804505, 2026-11-29 |
| Dograh self-hosted | Free (BSD-2 confirmed in github.com/dograh-hq/dograh LICENSE, 2026-11-03) | dograh.com/pricing |
| Sarvam STT | ₹0.49/min pay as you go, billed per second (₹0.45 on Pro plan) | docs.sarvam.ai/api/pricing, read 2026-11-29 |
| Sarvam TTS Bulbul v3 | ₹3.00 per 1K characters (₹30 per 10K) | docs.sarvam.ai/api/pricing, read 2026-11-29 |
| Sarvam TTS Bulbul v4 Flash | ₹2.00 per 1K characters (one third cheaper than v3) | docs.sarvam.ai/api/pricing, read 2026-11-29 |
| Sarvam LLM `sarvam-105b` | ₹10 input / ₹0.25 cached / ₹25 output per 1M tokens, introductory until end of 2026 | docs.sarvam.ai/api/pricing, read 2026-11-29 |
| Sarvam plans | Pay as you go has no monthly fee; Pro ₹9,999/month lowers STT and TTS ~5% | docs.sarvam.ai/api/pricing, read 2026-11-29 |
| Deepgram Nova-3 Multilingual streaming | $0.0058/min "current" promo, $0.0092 regular (~₹0.53–0.85) | *unverified, third-party summaries of deepgram.com/pricing* |
| Smallest AI Lightning v3.1 TTS | ~$0.0135 per 1K characters (~₹1.24) | *unverified, third-party; Hindi quality untested* |
| Gemini 2.5 Flash-Lite | $0.10 input / $0.40 output per 1M tokens | *unverified, third-party summaries of ai.google.dev/pricing* |
| Vobiz outbound | Plan says ₹0.45/min; review sites list $0.0115/min (~₹1.05) | *unverified, get India rate card* |
| Vobiz number | ~$1/month + one-time setup of one month's rent | *unverified* |
| Plivo India (comparison) | ₹0.38/min, 30 s pulse | *unverified, third-party guide* |

## Cost per minute

| Item | Dograh Cloud now | Self-hosted, cheap line | Self-hosted, ₹1 line |
|---|---|---|---|
| Platform | ₹0.92 | ₹0.25–0.50 (server) | ₹0.25–0.50 |
| STT | ₹0.50 | ₹0.50 | ₹0.50 |
| TTS | ₹0.80–1.20 | ₹0.80–1.20 | ₹0.80–1.20 |
| LLM | ₹0.10–0.30 | ₹0.10–0.20 | ₹0.10–0.20 |
| Telephony | ₹0.45–1.05 | ₹0.40 | ₹1.05 |
| **Total** | **₹2.8–4.0** | **₹2.05–2.80** | **₹2.70–3.45** |

TTS is the biggest line. Ways to cut it:
- pre-recorded audio for fixed lines (greeting, standard questions, closing)
- agent replies under 2 sentences
- end "not interested" calls at once

Observed 2026-10-20: user saw about ₹6/min on a web call using Dograh's own models
(*unverified*, breakdown not yet read). This is well above the ₹2.8–4.0 estimate.
Dograh's pricing page (read 2026-11-29) explains it: its own models cost about $0.07/min
on top of the 1¢ platform fee, about ₹7.4/min together. Switching to BYOK (Sarvam) is
the first fix. See docs/cost-playbook.md, "BYOK on Dograh Cloud".

Replace these estimates with real numbers from the Dograh runs API once test calls run.

## Alternative checked: Sarvam Samvaad (managed voice agents)

Source: docs.sarvam.ai/voice-agents/pricing, read 2026-11-29. ₹, excluding GST.
(indus.sarvam.ai/samvaad/pricing needs a login.)

| Plan | Agent rate | Monthly minimum (returned as credits) | Concurrent calls |
|---|---|---|---|
| Pay as you go | ₹3.50/min | none | 4 |
| Pro | ₹3.25/min | ₹9,999 | 10 |
| Growth | ₹3.15/min | ₹49,999 | 30 |
| Business | ₹3.00/min | ₹1,99,999 | 200 |
| Enterprise | custom | from 2 lakh min/month | custom |

- Agent rate is all-in for STT, LLM, TTS and platform. Which models are used is not named,
  and bringing your own LLM key is not mentioned.
- Agent minutes are billed in **60 s pulses** (45 s bills as 1 min, 61 s as 2 min).
- Telephony is extra: own provider free (Exotel, Plivo, Twilio, Vobiz and others), Sarvam's
  Vobiz line ₹0.20 per 30 s pulse (₹0.40/min), forwarding to a phone ₹0.40 per 30 s pulse,
  number rental ₹59 per 30 days.
- Unanswered and busy calls are free; calls answered by voicemail are billed.
- Simulated test runs cost ₹2 each.

Verdict: about ₹3.90/min all-in on pay as you go, more with 60 s rounding on short calls.
That is above our ₹3 sell price and leaves almost no margin at ₹4. Dograh Cloud with
Sarvam BYOK (~₹2.3–3.5) stays cheaper. Samvaad is useful as a price benchmark and as a
fallback if Dograh quality fails.

## Price sheet (draft)

| Item | Price |
|---|---|
| One-time setup / flow build | ₹10–15k |
| AI calling | ₹3/min, billed per 30 s |
| Telephony | Passed through at cost |
| Monthly minimum | ₹10k (~3,300 min included) |
| Pilot, first 2 weeks | ₹4/min on Dograh Cloud |

## Decision rules

- Don't sell at ₹3/min while on Dograh Cloud; margin is zero or negative.
- Move to self-hosting at 2 paying customers or ~10k min/month.
- Don't accept ₹3 flat with no setup fee and no minimum.
