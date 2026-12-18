# Phase 16 — RSVP and wedding wish spam protection

## Stage 1 — protect the existing site now

Apply `supabase/migrations/202612190001_rsvp_spam_guard.sql` in the
Supabase SQL Editor, after confirming the two earlier migrations have been
applied. It is compatible with the already-deployed direct form and preserves
existing RSVP records and opted-in guestbook reading.

- Identical normalized name, attendance, message, and publication preference
  within 24 hours: HTTP 409.
- Same normalized name within 60 seconds, or three accepted confirmations
  within ten minutes: HTTP 429.
- Transaction-scoped advisory locking serializes competing submissions for
  the same normalized name. Index supports the time-window lookup.
- Names are not verified identities; different guests with identical names
  and identical responses may be rejected. A guest can submit a correction
  after the cooldown if the response is different.
- This is interim protection: a bot can use many different names until the
  protected route is activated and the old write path is removed.

## Stage 2 — configure the protected server route

1. Run `supabase/migrations/202612190002_secure_rsvp_submission.sql` in the
   same database. It introduces a server-only RPC, stores a keyed SHA-256
   IP fingerprint (not raw IP), and limits accepted writes to five per
   source IP per ten minutes. Never expose the fingerprint to guests.
2. Create a Cloudflare Turnstile Managed widget. Add hostnames
   `alifestartwithazlia.my.id`, `www.alifestartwithazlia.my.id` and
   `jawa.alifestartwithazlia.my.id` (and a test hostname if needed).
   Turnstile does not require Cloudflare-proxied DNS.
3. Add these environment variables to Vercel Settings → Environment Variables.
   Configure Production AND Preview for the two branches. If using two
   Vercel projects, both need the same settings and the same fingerprint secret.

   | Variable | Value |
   | --- | --- |
   | VITE_TURNSTILE_SITE_KEY | Public widget site key |
   | TURNSTILE_SECRET_KEY | Private widget secret |
   | SUPABASE_URL | Same Supabase project URL as the client |
   | SUPABASE_SECRET_KEY | Supabase server-only secret key (or legacy service_role JWT) |
   | RSVP_IP_HASH_SECRET | Random 32+ character secret, same for both branches |
   | RSVP_ALLOWED_HOSTNAMES | Comma-separated permitted hostnames |

   Generate the IP hash secret with `openssl rand -hex 32`. Never add
   `VITE_` to a private key. Do not commit secrets or send them in chat.
   Ensure Vercel Root Directory is `app`, with Node.js helpers enabled.
4. Commit and cherry-pick the Phase 16 files to the other branch. Deploy
   both branches with the variables above. Enabling the public site key
   switches submission to `/api/rsvp`; requests never fall back to direct
   INSERT if verification fails. Without the public key, the existing
   direct form continues during rollout.
5. Test both production domains with a consenting test guest, a valid
   Turnstile challenge and a changed response after cooldown; confirm
   reading the guestbook remains possible. An invalid token must be
   rejected without a database write. No test writes were done here.
6. **Only after both live domains pass,** execute
   `supabase/cutover/close-direct-inserts.sql` in SQL Editor. This is outside
   the migrations directory deliberately: running it before the new
   frontend is live would break the old RSVP form. Verify the anon role
   cannot insert directly or execute the RPC, while the protected function
   can insert. Old cached clients will need a reload.

The function uses Vercel's ingress-set x-forwarded-for, validates the
Turnstile token server-side including action and allowed hostname, and
passes the HMAC fingerprint to the service-only RPC. Shared households/IPs
may hit the five-confirmation limit, so the UI tells them to wait. This cap
limits accepted submissions, not the cost of every invalid HTTP request;
distributed abuse is still possible. Consider a Vercel firewall rate-limit
rule on /api/rsvp if sustained attacks occur. The stage-1 rules do not
moderate content; public wishes remain opt-in. IP fingerprints are not
anonymous in the legal/privacy sense; remove old ones after the event
when no longer needed.

## Verification and limitations

- `node --experimental-strip-types app/tests/rsvp-security.mjs` uses
  fake Turnstile/Supabase responses; checks validation, error handling,
  server-only routing, hostname/action checks, and no raw IP forwarded to DB.
- `node --experimental-strip-types app/tests/wishes.mjs` checks legacy
  submission/read compatibility.
- `supabase/tests/rsvp-spam-guard.sql` is a disposable DB regression test,
  not a production migration. PostgreSQL 14 initdb was blocked by the
  sandbox's shared-memory permission, so SQL and concurrency were not
  executed here. Validate migrations in a test project before cutover.
- No live secrets were configured or production rules changed. The
  protection is not active until you apply the relevant migrations and
  perform the deployment/cutover above.
