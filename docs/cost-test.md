# Cost test: is a config really cheap?

A repeatable test to compare model configs on cost and quality. Same caller script,
same call mix, every time, so the only thing that changes is the config.
Rates and limits read from docs.sarvam.ai and dograh.com on 2026-11-29.

## What BYOK (Sarvam key in Dograh) fixes, and what it doesn't

With BYOK you pay Sarvam's raw API rates (speech-to-text per second, voice per
character, LLM per token), not Samvaad's ₹3.50/min package. Samvaad's rules don't apply.
Dograh and the phone company have their own rules, though.

| Samvaad problem | With Dograh + Sarvam key | What's left to watch |
|---|---|---|
| Rounds every call up to a full minute | Sarvam bills per second and per character, so no rounding | Dograh's 1¢/min fee may round (*unverified*). The phone line bills in 30 s or 60 s pulses (*unverified for Vobiz*) |
| Voicemail calls are billed | Fixable: voicemail detection ends the call in a few seconds | Ringing into voicemail still bills one phone pulse plus a few seconds of Dograh and STT |
| Only 4 calls at once | Dograh Cloud allows 10. Sarvam pay as you go allows 20 STT and 60 voice streams | `sarvam-105b` is limited to 60 requests/min. At about 6 turns a minute per call, that is about **10 calls at once**. Pro plan raises it to 200/min |
| Number released if credits run out | Numbers come from your phone provider (Vobiz), not Sarvam | Keep the Vobiz and Dograh balances topped up. If Sarvam credits run out, calls fail mid-call (error 402), so keep a buffer |

Where the key goes: add it in Dograh under Providers. That is what the calls use. Put it
in the local `.env` only if our own scripts need it. `.env` is gitignored; never commit it
and never paste a key in chat.

## Setup: keep each config's spend separate

Sarvam shows spend per workspace (Settings, then Usage), not per API key. So:

1. In the Sarvam dashboard, create one workspace per config (`cost-A`, `cost-B`, …) and
   one API key in each.
2. In Dograh, add each key as its own provider credential and build one model config per
   key (see "Test plan" in docs/cost-playbook.md for configs A to D).
3. Can't create workspaces? Then note the Sarvam credit balance before and after each
   batch, and run only one config at a time.

## The call mix (10 calls per config)

Mirrors a real campaign, where many calls are short. Use the same lines word for word.

| # | Type | Count | Caller script | Expected length |
|---|---|---|---|---|
| 1–4 | Full qualification | 4 | Script A below | 90–150 s |
| 5–6 | Busy, call later | 2 | "Haan bolo… abhi busy hoon, kal shaam 6 baje call karna." Confirm, then stay quiet | 30–45 s |
| 7–8 | Not interested | 2 | "Nahi, interested nahi hoon." | under 20 s |
| 9 | Wrong number | 1 | "Maine koi enquiry nahi ki, wrong number hai." | under 20 s |
| 10 | Silence | 1 | Answer, say nothing | under 20 s |

### Script A: full qualification (say each line after the agent finishes)

Test name only, no real lead data.

1. "Haan, bol raha hoon. Rohit."
2. "Haan, maine enquiry ki thi."
3. "2BHK chahiye."
4. "Budget around 80 lakh tak."
5. "Apne rehne ke liye, end use."
6. "Agle 2-3 mahine mein lena hai."
7. "Haan, site visit kar sakte hain. Is Saturday 11 baje?"
8. "Haan, theek hai. Thank you."

## How to run

1. **Web calls first.** Run all 10 calls per config as Dograh web calls. There's no phone
   cost, so you see the Dograh and Sarvam lines on their own.
2. **Then 3 phone calls** per config (one Script A, one not interested, one silence) to
   your own phone. These show the phone pulse rounding. Only your own number, never a
   lead.
3. Run all configs on the same day, from the same place and the same phone, so network
   and time of day don't skew latency.

## What to record

Per call, in docs/test-results.md:

| Field | Where it comes from |
|---|---|
| Dograh run ID, duration (s), Dograh cost | Dograh call logs or the List Runs with Usage API |
| Agent characters spoken | Count agent text in the transcript |
| Latency (s) | Stopwatch or Dograh tracing: you stop talking → agent starts |
| Passed? | Did it do what the "Expected" column in test-cases.md says |
| Hinglish quality, voice (1–5) | Your rating |

Per batch of 10 (per config):

| Field | Where it comes from |
|---|---|
| Sarvam spend, split into STT, voice, LLM | Sarvam Settings, then Usage, for that config's workspace |
| Phone spend and billed seconds | Vobiz call records (phone calls only) |

## How to calculate

- **Cost per minute** = (Dograh cost + Sarvam spend + phone spend) ÷ total call minutes
- **Cost per call** = the same total ÷ 10
- **Voice ₹/min, LLM ₹/min, STT ₹/min** = each Sarvam line ÷ total call minutes
- **Characters per minute** = agent characters ÷ total call minutes
- **Rounding waste** = billed seconds ÷ actual seconds (phone calls)

## Pass or fail

A config wins if it is cheapest **and** meets every line here:

| Check | Target |
|---|---|
| Cost per minute (web call, no phone) | ≤ ₹1.9 |
| Cost per minute (with phone) | ≤ ₹2.5 |
| Voice ₹/min | ≤ ₹0.50 |
| LLM ₹/min | ≤ ₹0.10 |
| Agent characters per minute | ≤ 200 |
| Short calls (#7–10) | each under 20 s |
| Latency | typical ≤ 1.5 s, worst ≤ 2.5 s |
| Hinglish quality and voice | each ≥ 4 |
| Script A | books the site visit in all 4 calls |

## Sanity check against expected costs

If a number is far off these, look for the reason before trusting it:
- STT should be about ₹0.49 × call minutes.
- Voice should be about ₹3 (v3) or ₹2 (v4 Flash) × agent characters ÷ 1,000.
- Dograh should be about ₹0.92 × call minutes. If it is much higher, a call fell back to
  Dograh's own models.
