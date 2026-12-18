# Phase 10.1 — Motion inventory and editorial scroll pacing

## Audit
Re-ran source inventory with `python3 audit-phase10-1.py`. The result is stored at
`reference-audit/phase-10/widget-motion-inventory.json` (local audit folder).
42 static widgets: 41 zoom entrances, 1 fade. All had the slow-animation class.
The captured stylesheet confirms 2 seconds. Captured completed events:
mobile 39 zoom + 1 fade; tablet 43 zoom + 1 fade; desktop 43 zoom + 1 fade,
all two seconds. Runtime starts may exceed the HTML count; some starts did not
complete during capture. Widget types: 32 headings, 4 buttons, 2 image boxes,
2 icon boxes, 1 countdown and 1 date widget.
The original custom rundown has an 800 ms transition; Love Story uses a
separate slider transition; full gallery trigger thresholds remain unknown.
Earlier audit findings for opening/hero remain in Phase 4. No third-party
code or assets were imported in this phase.

## Original A&A pacing
`app/src/motion/reading-motion-plan.ts` is the single configuration for 8 roles.
50 reading elements now receive individual motion, including event headings
and metadata, separate profile images and ring, story text, gallery and closing.
The four rundown rows are managed separately.

| Role | Duration |
|---|---:|
| Title | 1600 ms |
| Copy | 1350 ms |
| Metadata | 1300 ms |
| Photo | 1700 ms |
| Gallery | 1500 ms |
| Detail | 1450 ms |
| Closing | 1800 ms |
| Footer | 1450 ms |
| Rundown | 1250 / 1400 ms opacity / translation |

Stagger capped at 180 ms; gradual settle easing, gentle scaling on photo
elements, readable text movement, native scrolling without scroll interception.
Entrance threshold 14% with tall-block fallback. A deliberate fast jump
uses 850 ms with no extra stagger to avoid keeping new content invisible.
Reverse scrolling does not replay completed entrance animations.
Ring animation is synced with the profile reveal; hero and ring ambient motion
pause offscreen. Focused interactive items reveal immediately. CSS
prefers-reduced-motion preserves content without entrance effects.
Story chapter transition now has 850/680 ms image/text durations with 95 ms
stagger; opening and interactive gallery/gift motion otherwise remain Phase 10.

## Verification
- Build passed (available Vite 4.0.3); strict TypeScript passed (5.3.3).
- Revision and photo checks passed; reading motion plan and quick-scroll unit
  assertions passed.
- Browser at 1280x720: verified all 8 roles, 50 elements, four independent fields
  per event; title duration 1.6s, native scroll behavior, reverse scroll keeps
  revealed heading visible, Chapter 2 and gallery navigation still work.
- Mobile viewport 390x844: verified title 1.6s and photographs 1.7s; no
  horizontal overflow and settled couple photos fully visible. Ring reveal
  fix subsequently verified at desktop.
- Final build desktop: two 180px scrolls preserve normal 1.6s title duration;
  a 720px jump triggers 850ms fallback; ring enters with profile photos.
- Actual physical iOS/Android, measured FPS and complete reduced-motion
  browser regression remain pending. Standalone Playwright had previously
  failed to launch Chrome in this managed environment; not rerun in this
  phase. RSVP was not submitted and no production data was changed.
- Preview used temporary port 5181; stopped after testing. Ports 5173/5174
  were not started or modified. User can run `npm run dev` from project root.

No commit/push performed.
