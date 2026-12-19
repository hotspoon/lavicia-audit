# Phase 16 — simplified RSVP protection

Both invitation variants use the original direct Supabase REST submission.
There is no Turnstile widget, Vercel RSVP function or IP-hash configuration
required by the client. The guestbook still shows only explicitly opted-in
messages. Existing RSVP data and designs are unchanged.

## Deployment

1. In the Supabase SQL Editor, ensure the two original schema migrations and
   `202612190001_rsvp_spam_guard.sql` have been applied.
2. Run `supabase/migrations/202612190003_restore_direct_rsvp.sql` to restore
   the original limited anonymous INSERT grant and RLS policy if they were
   removed during the previous rollout. This SQL is safe to repeat.
3. Deploy the simplified client to both main and adat-jawa.
4. Keep `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and optionally
   `VITE_WEDDING_AUDIO_URL` in Production and Preview. Once both variants
   work, remove the unused RSVP-specific public and server-only variables.
5. Test with a valid guest name and an opted-in wish if desired; do not
   submit real guests' data in diagnostic tests.

Do not run the previous `supabase/cutover/close-direct-inserts.sql`:
it would disable the direct form. The previously applied server-only RPC,
IP fingerprint column and historical migrations are left intact for data
preservation and compatibility with previous deployments; the current
client no longer uses them.

## Basic safeguards

- Duplicate same-name, attendance, wish and publication choice within 24h
  return HTTP 409.
- Same normalized name within 60 seconds, or three accepted confirmations
  in ten minutes, returns HTTP 429.
- The database trigger serializes overlapping same-name submissions.
- A disabled submit button and a hidden form field help prevent accidental
  repeated submissions and simple automated form fills.
- Anonymous guests cannot update/delete RSVPs or read private wishes.

These are basic safeguards, not bot verification or IP-based rate limiting.
A determined bot can vary names and send direct requests. Name collisions
can also temporarily block different guests with the same name.

Run the client regression checks using
`node --experimental-strip-types app/tests/wishes.mjs`. The SQL migration
and live database behavior must still be verified after deployment.
