# Handoff: what was built, how to run it, how to deploy it

Written 2026-12-23 so anyone can continue without the original chat. Contains no secrets.

## 1. Accounts and rules

- **GitHub account to use: `sachin-3110` only.** Never push or open PRs as any other account.
- Owner repo: https://github.com/KashishRaheja001/voice-agents (the `origin` remote).
- Working fork: https://github.com/sachin-3110/voice-agents (the `fork` remote). `sachin-3110` has no write access to the owner repo, so work is pushed to the fork and merged through pull requests.
- **No Claude attribution** in commits or PRs (no `Co-Authored-By`, no "Generated with" lines). Commits `313ccfb` and `c0eb027` already in `main` carry one and cannot be changed without rewriting the owner's history.
- Windows Git Credential Manager is signed in as `sachin-3110` for the fork. If push is refused with 403, check which account git is using.

## 2. Pull request status

| PR | State |
|---|---|
| #1 Marketing site, demo dashboard, admin | Merged |
| #2 Hardening and Vercel fix | Merged |
| #3 Auth flows, team invites, demo email alerts | **Open**, mergeable. Branch `demo-email-alerts` on the fork. |

To open a PR by hand (signed in as `sachin-3110`):
https://github.com/KashishRaheja001/voice-agents/compare/main...sachin-3110:voice-agents:demo-email-alerts?expand=1

SonarCloud (owner's account, project `KashishRaheja001_voice-agents`) scans every PR automatically. Its quality gate fails on **duplicated lines above 3%** in new code and on reliability issues. Keep new code free of copy-pasted blocks and of buttons without `type`. The owner's `main` already fails the gate on its own older code (heavy duplication in `setup-all.sql`), which is not caused by our changes.

## 3. What exists in the app (`apps/web`, Next.js 16 / React 19 / Supabase / Tailwind)

**Public marketing site**
`/` home, `/services`, `/solutions`, `/agents` (prebuilt vs custom), `/real-estate`, `/platform`, `/demo` (interactive animated sample dashboard, sample data only), `/how-we-work`, `/about`, `/pricing`, `/faq`, `/contact` (demo request form), `/privacy`, `/terms`. Also robots.txt, sitemap, social image, 404 and error pages, security headers.

**Customer app (needs login)**
Dashboard, Leads (CSV import, search, filter, single and bulk "Call AI"), lead detail, Hot leads, Site visits, Properties, Settings (company, agent name, language, Dograh trigger ID, **Team**), calls CSV export.

**Safety and cost controls**
Calling-hours guard (IST), automatic do-not-call, retry scheduling, per-lead attempt cap, monthly minute limits.

**Auth**
Signup (creates a workspace), login, **forgot password / reset password**, email-confirmation links that return to the site, **team invites** (owner creates a one-time link in Settings, valid 7 days).

**Admin (`/admin`)**
Overview, demo requests (status: New, Contacted, Pilot, Won, Lost), customers (users, leads, minutes, editable monthly minute cap). Only emails in `ADMIN_EMAILS` **with a confirmed email** get in; everyone else sees a 404.

**Email alerts**
Every demo request emails the team through Resend. Best effort: failures are logged and never block the form.

**Calling backend**
Dograh makes the calls. `POST /api/call` triggers a call; Dograh posts results to `/api/webhook/dograh`; `/api/properties/search` is a tool the agent calls mid-call. Details: `docs/dograh-integration.md`.

## 4. Environment variables

Set these in Vercel (Production and Preview) or `apps/web/.env.local` locally. Never commit them.

| Variable | Needed for | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | login, app | Supabase project settings > API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | login, app | Public by design |
| `SUPABASE_SECRET_KEY` | signup, webhook, admin, invites | **Server only, mark sensitive** |
| `DOGRAH_API_KEY` | placing calls | **Sensitive** |
| `DOGRAH_WEBHOOK_SECRET` | webhook and tool routes | **At least 32 characters** (`openssl rand -hex 32`), sensitive. Shorter values are rejected. Same value goes in the Dograh webhook header. |
| `DOGRAH_API_URL` | optional | Only for self-hosted Dograh |
| `NEXT_PUBLIC_SITE_URL` | links, sitemap, auth emails | Your real domain |
| `ADMIN_EMAILS` | `/admin` | Comma separated, must have confirmed accounts |
| `RESEND_API_KEY`, `ALERT_EMAIL_FROM`, `ALERT_EMAIL_TO` | demo-request email alerts | All three needed. Sender must be verified in Resend. `ALERT_EMAIL_TO` defaults to `ADMIN_EMAILS`. |
| `CALLING_HOURS_*`, `PRICE_PER_MIN`, `COST_PER_MIN`, `MAX_ATTEMPTS_PER_LEAD`, `MONTHLY_MINUTES_LIMIT` | optional | See `apps/web/.env.example` |

## 5. Run it locally

```powershell
cd apps\web
copy .env.example .env.local     # then fill in the values above
npm install
npm run dev                      # http://localhost:3000
```

Checks before pushing:

```powershell
npx tsc --noEmit
npx eslint src
npx next build
```

The public pages work with no environment variables at all. Login, dashboard, signup, admin and the demo form need Supabase.

## 6. Set up Supabase (once)

1. Create a Supabase project and copy the URL, publishable key and secret key into the env vars.
2. In the SQL editor run **`apps/web/supabase/setup-all.sql`** (covers migrations 001 to 004), then run **`apps/web/supabase/005_team_invites.sql`** (invites are not in `setup-all.sql`).
3. Authentication > URL Configuration:
   - **Site URL** = your deployed domain
   - **Redirect URLs** = add `https://<your-domain>/auth/callback`
4. Authentication > Providers > Email: keep **email confirmation on**. `/admin` depends on it.

## 7. Deploy on Vercel

1. Import the repo (the owner's, or the fork) into Vercel.
2. **Root Directory = `apps/web`.** Without it the build fails or builds the wrong thing. Framework: Next.js, default build command.
3. Add the environment variables from section 4, then deploy. Variables added later need a **redeploy**.
4. Sign up at `/signup`, confirm the email, put that email in `ADMIN_EMAILS`, redeploy, open `/admin`.
5. In Settings, paste the Dograh agent **trigger ID**. In Dograh, set the webhook node URL to `https://<domain>/api/webhook/dograh` with header `X-Webhook-Secret: <your secret>`.
6. Test one call to your own phone and confirm the transcript appears.

If every page shows "Internal Server Error", a Supabase variable is missing: open the deployment's Runtime Logs and look for the `Error:` line. (Public marketing pages no longer depend on Supabase, so they stay up.)

## 8. Known gaps and decisions still open

- **Company name.** The site still says "EstateFlow" (`src/lib/brand.ts`). Also set the real support email there (currently `tech@calxmap.in`).
- **Pricing** on `/pricing` and in `src/lib/site.ts` is the unverified draft from `docs/pricing.md`. Confirm before publishing.
- **Privacy Policy and Terms** are starter text. Get a lawyer to review them.
- **No real proof content**: no client logos, testimonials, case studies, team page or audio demo. None were invented. Add real ones.
- **Prebuilt agents**: only the real-estate qualifier is built. The other five are marked "Coming soon" in `PREBUILT_AGENTS` (`src/lib/site.ts`). Change a status to "Live" only after the agent exists and is tested.
- **WhatsApp follow-up** is advertised only as an add-on. It is **not built**. Do not promise it until it is.
- **Invites** produce a link to copy; no invite emails are sent yet.
- Signup has no CAPTCHA or rate limiting. No error monitoring (e.g. Sentry) and no automated tests yet.
- Compliance: calling needs consent and DLT clearance. See `docs/compliance.md`.

## 9. Suggested next work

1. Merge PR #3, run `005`, set the Resend variables, redeploy.
2. Admin upgrades: create a customer manually, view-as-customer for support, activity log.
3. Edit and test the agent script inside the app instead of switching to Dograh.
4. Usage report and invoices per customer.
5. Invite emails, then WhatsApp follow-up after calls.
6. Tests for `classify`, `phone`, `retry`, `calling-hours`, `csv`, plus Sentry.

## 10. Security notes

- No secrets are in the repo or its history (checked 2026-12-23). `.env*` is gitignored.
- The webhook secret lives only in the host's env vars and in the Dograh webhook header. Anyone with access to that Dograh workflow can read it. Rotate it (host and Dograh together) if it was ever pasted or shared.
- `SUPABASE_SECRET_KEY` is only used in server-only code and is not in the browser bundle.
- Local test scripts use a 32+ character test secret; never use it in production.
