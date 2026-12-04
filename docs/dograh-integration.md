# Dograh <-> web app integration

The web app (`apps/web`) is the branded product. Dograh is the calling engine behind
it. Customers never see Dograh.

## Routes (changed 2026-12-04)

Everything of the real estate product lives under `/real-estate/`: pages `/real-estate/dashboard`,
`/real-estate/leads`, `/real-estate/visits`, `/real-estate/properties`, `/real-estate/settings`, and APIs
`/real-estate/api/call`, `/real-estate/api/webhook/dograh`, `/real-estate/api/properties/search`,
`/real-estate/api/export/calls`. Login and signup stay at `/login` and `/signup`; the public callback
form stays at `/callback/<slug>` with `/api/callback` and `/api/cron/callbacks`. Update the webhook
and tool URLs in Dograh to the new paths. The old paths no longer exist.

## Flow

1. User clicks **Call AI** on a lead -> `POST /real-estate/api/call` (signed-in users only).
2. The route calls Dograh `POST {DOGRAH_API_URL}/public/agent/{trigger_uuid}` with
   `phone_number` and `initial_context` (see below), using our `DOGRAH_API_KEY`.
3. The lead is marked "Calling..." and a call row is stored with the Dograh run id.
4. When the call ends, a Dograh **webhook node** POSTs to
   `https://<app-domain>/real-estate/api/webhook/dograh`. The route stores transcript, summary,
   recording and extracted fields, and updates the lead status.
5. Optional: the agent calls the **property search tool**
   (`POST /real-estate/api/properties/search`) mid-call to quote only the customer's own projects.

## Per-customer setup (the part you do in Dograh)

For each customer:

1. Create or clone the agent (Priya, Hinglish) in Dograh, publish it.
2. Add an **API Trigger** node. Copy its trigger UUID into the customer's
   **Settings -> Agent Trigger ID** in the web app.
3. Use these template variables in prompts (all come from `initial_context`):
   `{{lead_name}}`, `{{company_name}}`, `{{agent_name}}`, `{{budget}}`,
   `{{property_type}}`, `{{preferred_location}}`, `{{timeline}}`. They replace the
   hardcoded "3 BHK Gurgaon" text in the old Sam agent.
4. Add extraction variables to the agent: `interest`, `budget`, `configuration`,
   `location`, `timeline`, `purpose`, `visit_slot`, `do_not_call`.
5. Add a **webhook node**:
   - URL: `https://<app-domain>/real-estate/api/webhook/dograh`, method POST
   - Auth: custom header `X-Webhook-Secret: <DOGRAH_WEBHOOK_SECRET>`
   - Payload template:

```json
{
  "run_id": "{{workflow_run_id}}",
  "lead_id": "{{initial_context.lead_id}}",
  "interest": "{{gathered_context.interest}}",
  "budget": "{{gathered_context.budget}}",
  "configuration": "{{gathered_context.configuration}}",
  "location": "{{gathered_context.location}}",
  "timeline": "{{gathered_context.timeline}}",
  "purpose": "{{gathered_context.purpose}}",
  "visit_slot": "{{gathered_context.visit_slot}}",
  "do_not_call": "{{gathered_context.do_not_call}}",
  "recording": "{{recording_url}}",
  "transcript_url": "{{transcript_url}}",
  "duration": "{{cost_info.call_duration_seconds}}"
}
```

6. (Optional) Property search tool: HTTP tool pointing at
   `https://<app-domain>/real-estate/api/properties/search` with the same `X-Webhook-Secret`
   header and body `{ "org_id": "{{initial_context.org_id}}", "location": ..., "configuration": ... }`.

## Unverified, check before relying on it

- `DOGRAH_API_URL` default is `https://api.dograh.com/api/v1` (from the Dograh skill
  docs). The Dograh MCP uses `https://app.dograh.com/api/v1`. Confirm which one the
  public trigger endpoint answers on.
- Whether the webhook node supports a custom auth header and whether the tool can
  template `initial_context.org_id` into its body.
- The `cost_info.call_duration_seconds` variable name.
- Whether `{{transcript_url}}` is a public/downloadable URL without extra auth.

## Security notes

- The webhook and tool routes reject requests without the shared secret. The
  organization is always taken from the lead row, not the payload.
- Dashboard data is isolated by Postgres Row Level Security, not just app code.
- The service-role key is used only in the webhook, tool route and signup.
- Leads flagged `do_not_call` cannot be called from the app. This only covers calls
  placed through this app; campaigns started inside Dograh bypass it.

## Launch hardening (added 2026-11-17)

- **Calling hours:** `/real-estate/api/call` refuses calls outside 9am to 9pm IST (env-tunable, see
  `apps/web/.env.example`). The exact TRAI window for enquiry callbacks is unverified.
- **Double-call guard:** a lead with a call "Calling..." younger than 15 min can't be
  called again. Older ones are treated as lost and can be retried. Two truly
  simultaneous requests can still race; the UI disables the button while pending.
- **Timeout:** the Dograh request aborts after 15 s instead of hanging.
- **No Answer:** a webhook with duration under 8 s and nothing gathered marks the lead
  "No Answer" instead of "Contacted".
- **CSV import:** Leads page, Import CSV. Requires a consent confirmation and a source
  label, stored in `leads.consent_source`. Dedupes by phone, max 1000 rows.
- **Status matching** now uses whole words, so "casino" no longer reads as "no".
- **Cost controls:** max 3 calls per lead (`MAX_ATTEMPTS_PER_LEAD`) and an optional
  monthly billable-minute cap per customer (`organizations.monthly_minutes_limit`,
  run `apps/web/supabase/002_usage_limits.sql`; env default `MONTHLY_MINUTES_LIMIT`).
  The dashboard shows this month's billable minutes (30 s pulse) and billed amount.
- **Retry suggestions:** after "No Answer" (+3 h) or "Follow Up" (next day 10:00 IST) the
  webhook stores `leads.next_call_at`, clamped to 9am to 9pm IST. The dashboard lists
  leads whose time has passed; a person still clicks Call. Optional: run
  `apps/web/supabase/003_retry_scheduling.sql`. Without it the webhook still works.
- **Calls CSV:** `/real-estate/api/export/calls` (link on the dashboard) gives date, lead, status,
  billable seconds and amount, for invoicing. Cells starting with = + - @ are escaped.
- **Leads table:** search by name or phone, status filter, and "Call again" for No Answer
  and Follow Up leads. Select several callable leads and "Call selected" starts them one
  by one (1.5 s apart, max 25 per run). A run stops on calling hours, usage limit or a
  setup error; leads already called, in progress or do-not-call are skipped.
- **Site Visits page:** every lead the agent booked, with the slot, budget, area and a
  tap-to-call link.

## Two workspace types and the callback form (added 2026-12-01)

Run `apps/web/supabase/004_workspace_kind.sql` in Supabase first. Until it is run, the app
behaves exactly as before (every workspace is real estate, Settings shows a note).

**Workspace type** (Settings, owner only):

| Type | Agent | Booked outcome | Lead status | Page |
|---|---|---|---|---|
| Real estate | `real-estate-v1` (Priya) | site visit | Site Visit | Site Visits |
| Agency | `agency-sales-v1` | 20-minute meeting | Meeting | Meetings |

The type only changes wording and the booked status. Calling, cost limits, calling hours,
do-not-call, retries and the webhook are shared. All call starts go through
`src/lib/start-call.ts`, which applies `src/lib/call-guards.ts`.

**Extra `initial_context` variables** (sent on every call): `workspace_kind`,
`lead_company`, `service`, `problem`, and `project_facts` (real estate only: the
workspace's five newest Properties as plain text, for the agent to quote).

**Extra webhook fields** (agency agent): `service`, `company`, `problem`, `meeting_slot`.
`meeting_slot` is stored as the booked slot, same as `visit_slot`.

**Demo workspace** (real estate): tick "Demo workspace" in Settings. The dashboard then
shows **Reset demo data**, which deletes every lead and call in that workspace and reloads
the fictional samples from `src/lib/demo-data.ts`. Sample phone numbers start with 0 so the
app can never dial them. To demo a call, add a lead with the visitor's own number, with
their consent, then click Call.

**Callback form** (agency workspace): set a Form Address and tick "Accept callback requests"
in Settings. The public page is `/callback/<address>`. Link to it from the agency website.
- Needs a consent tick, a valid Indian mobile number, and an empty hidden spam-trap field.
- Limits: 3 submissions per visitor per hour, 1 per phone number per day, 30 per workspace
  per day. A repeated number or a do-not-call number gets the normal success message and no
  call, so the form cannot be used to probe numbers.
- Inside 9am-9pm IST the lead is called at once. Outside, a daily job (`vercel.json`, 10:00 IST)
  calls it: `GET /api/cron/callbacks` with `Authorization: Bearer <CRON_SECRET>`.
- Env: `CRON_SECRET`, `CALLBACK_IP_SALT` (see `.env.example`). Vercel's project root must be
  `apps/web` for `vercel.json` to apply.
- Not built: OTP check on the phone number. Add it if spam appears.

## Public home page (added 2026-12-04)

`/` is the 121Labs Voice site (styled after 121labs.in: near-black and paper, Inter Tight, Instrument Sans, JetBrains Mono); the EstateFlow real estate page moved to `/real-estate`.
Content is in `src/app/(marketing)/page.tsx`. Pricing is deliberately not shown (packages
only); every name and number in the sample call and sample dashboard is made up and says so.

Env (all optional, see `.env.example`):
- `DEMO_CALLBACK_SLUG`: slug of our own agency workspace's callback form. When that workspace
  has "Accept callback requests" on, the page shows "Get a call from our AI" and the form
  (same public endpoint and abuse protections as `/callback/<slug>`). Otherwise the page shows
  "Talk to us" with the contact options and promises no call.
- `CONTACT_WHATSAPP` (digits with country code) and `CONTACT_BOOKING_URL` (https only) add a
  WhatsApp link and a booking link. Nothing is shown until they are set.

The page re-checks the demo form every 5 minutes (`revalidate = 300`).
