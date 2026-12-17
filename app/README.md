# Personal wedding invitation

Vanilla TypeScript + Vite, with Supabase RSVP. The Phase 9 implementation is an independent editorial invitation in ivory and olive, with sample data clearly marked until personal content is available.

## Run locally

From the repository root:

```sh
npm ci
npm --prefix app install
npm run dev
```

Open http://127.0.0.1:4173/?to=Tamu%20Undangan. To load updated Vite metadata configuration, stop any old dev server with Ctrl+C and start it again. This Mac also has Vite 4.0.3 and TypeScript 5.3.3 available globally/in existing dependencies; the declared newer package versions require a network install.

## Personalization (Phase 10)

- Edit `src/data/invitation.ts` for names, parents, initials, dates, venues, map links, story, gift and share settings. Dates include timezone offsets; the displayed timezone is configurable.
- Place approved photos, audio and video in `public-personal/media/` and use paths like `/media/cover.webp` (URL-encode spaces in filenames). Set photo `alt` descriptions. Optional sections render only when configured; sample photo areas are labeled.
- Set `share.url` to the final HTTPS invitation URL and `share.image` to an absolute HTTPS image URL for sharing previews. Set `preview: false` only after all sample content is replaced. Robots metadata intentionally requests no indexing; it is not actual access control.
- The previous captured `public/assets/` directory is kept privately for audit purposes and excluded from Vite's public directory. Use only personal or appropriately licensed images, music, fonts and illustrations in the release.

## Build and verification

```sh
npm run build:app
npm --prefix app run typecheck
node --experimental-strip-types app/tests/presentation.mjs
node --experimental-strip-types app/tests/rsvp.mjs
```

With the dev server running, execute the automated browser tests in a normal Mac Terminal:

```sh
npm run test:app
npm run test:motion
```

Tests use Playwright and installed Chrome; `CHROME_PATH` and `TEST_URL` may override defaults. The smoke test intercepts all RSVP submissions and checks success and error handling without writing to Supabase. The managed execution environment could not launch Chrome, so browser interactions were separately verified using the isolated QA harness below. See `reference-audit/phase-9/final-qa.md` for evidence and gaps.

### Isolated browser QA

```sh
npm run build:app
node app/tests/qa-preview.mjs
```

Open http://127.0.0.1:4174/?to=Tamu%20Uji (simulated 201) or http://127.0.0.1:4174/?to=Tamu%20Uji&qa=error (simulated 503). The harness is served only on localhost and injects a fake response, captures the generated calendar content and blocks all outbound connections. It does not modify the release build. Do not use it for production hosting. Stop it with Ctrl+C.

After personal media and domain are ready, run Lighthouse against the actual production preview and check real iPhone Safari and Android Chrome. The asset-free preview's bundle size is not representative of the eventual page weight.

## Supabase RSVP

The original integration uses the Supabase Data REST API; no React or SDK dependency is needed. `app/.env` has the local URL and publishable key (ignored by Git). Use `app/.env.example` as a template and restart Vite after changes. Never put a secret or service-role key in frontend code.

The migration is `supabase/migrations/202612180001_create_wedding_rsvps.sql` from the repository root. The user already applied it to the current Supabase project and verified HTTP 201 with saved data. Do not rerun the migration against the existing table. It enables RLS with anonymous insert-only permissions for form fields. Dashboard administrators can view RSVP records. No new database changes were applied during Phase 9.

Public submissions are not authenticated and can be repeated. Add spam/duplicate protection before widely distributing the invitation. Opt-in display of wishes, if desired, would require a separate read policy or approved moderation flow; the existing public API does not expose the guest list.
