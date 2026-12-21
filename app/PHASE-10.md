# Phase 10 — A&A Motion Refinement

## Scope
Original motion and interaction polish for Azlia and Al Farisi, using the earlier audit
to identify functional gaps rather than reproduce another invitation frame for frame.
No GSAP or new dependency was added. The wedding content, selected 18 images,
event schedule, Supabase RSVP and calendar data are unchanged.

## Implementation
- Intro: shorter two-part title sequence, desktop image and caption arrival.
  Image/font readiness has a bounded 1.4s wait. Finite CSS animations are awaited
  via Web Animations API with timeout fallbacks. The cover is interactive after
  the entrance completes, not before.
- Cover: distinct paper entrance, layered print rise, gentle A&A seal breathing,
  press feedback and continuous overlapping transition to the hero. The cover
  stays above the reading stage until its exit animation completes.
- Hero: independently staggered envelope, photo, card, flowers and seal;
  slow, low-amplitude ambient movement. Ambient hero animations pause when
  outside the viewport, and decorative animation pauses in background tabs.
- Photo zoom: decorative layers no longer intercept pointer input; larger
  center-stage zoom, reversible with tap, backdrop or Escape. Card name sizing
  adjusted to keep long names within the paper.
- Scroll reveal: differentiated title, photo, quiet text, directional gallery
  and alternating rundown motions, with one IntersectionObserver for main
  reveals. Swatches receive small staggered entrances.
- Love Story: warm remaining chapter images after opening; independently
  stagger photo and text transitions with cancellation on rapid navigation.
- Gallery: photo preview entry and directional slide transition using decoded
  images; hover feedback where hover is supported.
- Gift: seal press transformation and content reveal. Closing: staggered
  frame/name appearance. All interactive labels and links preserved.
- Accessibility: reduced-motion media query bypasses decorative waits and
  effects; keyboard focus and modal lifecycle preserved.

## QA results (18 Dec 2026)
- Production build: passed (available Vite 4.0.3).
- TypeScript noEmit: passed (available TypeScript 5.3.3).
- Revision/data/18-image checks: passed.
- Desktop 1280x720: confirmed print-emerge and hero-arrive CSS animation names;
  cover completion, photo zoom, chapter navigation, no horizontal overflow;
  hero paused after scrolling offscreen.
- Mobile viewport 390x844: confirmed cover/hero appearance, no horizontal
  overflow, photo zoom, gallery navigation and gift reveal.
- Tablet viewport 768x1024: confirmed cover button enabled, no horizontal
  overflow, transition to hero.
- Standalone Playwright timing suite updated for the new original sequence.
  Chrome headless launch blocked by managed environment (SIGABRT/EPERM),
  so it did not execute. Direct browser checks above are separate, not a
  replacement for all automated assertions.
- Native iOS Safari, Android device performance, actual frame rate, and
  reduced-motion runtime test remain pending. No live RSVP submission was made.

## Preview
Verified fresh Vite dev server on port 5174:
http://127.0.0.1:5174/?to=Guest
Port 5173 was serving a stale transform cache from an earlier session.

To run standalone tests in a normal Mac terminal with a current dev server:
TEST_URL=http://127.0.0.1:5174/ npm run test:motion
TEST_URL=http://127.0.0.1:5174/ npm run test:app
