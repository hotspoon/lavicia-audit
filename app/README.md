# Evelina & Kevin — Phase 6 frontend

Independent local implementation using the reference assets the user has authorized. The app does not run any copied WordPress, Elementor, or live RSVP scripts. Keep `reference-audit/` private; only the selected, hash-verified assets are copied into `app/public/assets/`. Review third-party video, music and font licenses before distribution.

## Local preview

From the repository root, with the existing local Vite executable:

```sh
npm run dev
```

Open `http://127.0.0.1:4173/?to=Team%20Lavicia`. If the port is already occupied by the existing preview server, open the URL directly. On a fresh machine, install dependencies first: `cd app && npm install` (normal network required). The app package declares Vite and TypeScript; the initial build used the preinstalled Vite 4.0.3 and TypeScript 5.3.3 available on this Mac. The declared newer versions have not been installed/tested here.

```sh
npm run build:app
npm run test:app  # while development server is running
```

The test uses the root project's Playwright 1.55.1 and installed Mac Chrome; `CHROME_PATH` or `TEST_URL` may override defaults. The sandbox prevented Chrome launch, so the automated three-viewport test is prepared but has not passed. Real browser UI was verified manually by the agent at 846×772 and 1280×720; see the Phase 6 report. Run the test in normal Mac Terminal to generate `app/test-results/`.

## Supabase RSVP setup

The RSVP form sends `guest_count` and the public wishes query reads it back.
Run `supabase/migrations/202612240001_add_guest_count.sql` against the same
Supabase project configured by `VITE_SUPABASE_URL` before deploying the
frontend. A migration file in this repository does not change the remote
database until it is applied.

In the Supabase dashboard, open **SQL Editor**, paste the migration contents,
and run it once. Restart the Vite dev server after changing `.env` so it reloads
the environment values.

## Scope

- Static section layout, cover, preloader and opened hero. Detailed source-matched motion is Phase 7.
- Local, typed invitation configuration in `src/data/invitation.ts`. The reference cover date (12|12|26) differs from event details (20 June 2027); countdown and ICS use the event date, pending confirmation. Text and timings remain draft reference content.
- Working local photo preview, chapter navigation, gallery navigation, gift disclosure, guest personalization, countdown, event calendar download (not yet manually verified), location links and form validation/preview. Form does not send data.
- No MP3, external Baskervville font files, or video binary/config were supplied in the audit yet. Existing Ibarra font provides fallback; no external hotlinks. Configure `audioUrl` with an approved local asset and `gift` with approved details in a later phase. Video currently has a static still. Do not use production gift numbers or real guest/RSVP copies from the source capture.
- The layout is a first implementation, not a measured pixel-perfect result. Additional section spacing, typography, capture at exact reference viewport sizes, and animation require Phase 7/9 verification.

### Phase 7 motion validation

With `npm run dev` running from the project root, run `npm run test:motion`
to verify the animated timeline, zoom, scroll and chapter transitions at three
viewport sizes. Run `npm run test:app` for reduced-motion functional smoke tests.
See `reference-audit/phase-7/implementation-report.md` for current evidence and remaining gaps.
