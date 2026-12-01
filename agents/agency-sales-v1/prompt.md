# agency-sales-v1

Outbound Hinglish agent for our own agency. It calls people who asked for a callback on
our website form, finds out what they need, and books a 20-minute call with our team.

Status: draft, not yet tested, not yet created in Dograh. The structure and prompts are in
`workflow.ts`, which is the source of truth (same as `real-estate-v1`).

## Who it calls

Only people who submitted the callback form (`/callback/<slug>` in the web app) and ticked
the consent box. No cold calling. The form's consent text is stored on the lead
(`leads.consent_source`). See `docs/compliance.md`; the DLT question for AI calls is still
open, so test calls go to our own phones only until Vobiz answers in writing.

## Use case (paste into Dograh when creating the agent)

> Outbound Hinglish calling agent for [Agency name], an AI and automation agency in India.
> Call people who asked for a callback on our website. Introduce yourself as [Agent name],
> an AI assistant, and confirm they asked for the call. Find out their business, what they
> need (voice AI calling, WhatsApp or workflow automation, a website or store, SEO, a
> chatbot), what is hard about it today, and when they want to start. Book a 20-minute
> call with our team (day and time) and confirm it back. If they say they did not ask for
> a call or are not interested, apologise once and end the call right away. Never quote a
> price, timeline or guarantee; say "our team will go through this on the call".

## Must be filled in before this goes live

These are marked `[SET BEFORE LIVE]` in `workflow.ts`. Until they are filled, the agent
mentions no past results and offers no fixed meeting hours.

- [ ] Agency name and agent name (set in the web app: Settings, Company Name and Agent Name)
- [ ] Services the agent may mention (the list in the global node is taken from
      `claude ka folder/lead-engine/PROJECT.md`; confirm it is right)
- [ ] One or two real results it may mention, true ones only, or leave empty
- [ ] Meeting days and hours, and who takes the calls
- [ ] Whether it may say any price range. Default: no price at all.

## Variables from the web app

`lead_name`, `company_name`, `agent_name`, `lead_company`, `service`, `problem`, plus
`org_id` and `lead_id` (used by the results webhook).

## Nodes

1. **Greeting**: introduce, confirm they asked for a callback, ask if now is a good time.
2. **Discovery**: business, need, pain, timeline. One question per turn.
3. **Book Meeting**: offer two slots, confirm day and time back.
4. **End Call**: closing line, extraction.

## Webhook payload

`run_id`, `lead_id`, `interest`, `service`, `company`, `problem`, `timeline`,
`meeting_slot`, `do_not_call`, `recording`, `transcript_url`, `duration`. The web app
stores `meeting_slot` as the booked slot and sets the lead to "Meeting".
A caller who says they did not ask for the call is marked do-not-call.

## Change log

| Date | Change | Tested? |
|---|---|---|
| 2026-12-01 | First draft | No |
