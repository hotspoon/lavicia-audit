# Phase 10.1 — Scroll motion audit (18 Dec 2026)

## Verified observation
Revisited the reference invitation in the browser, scrolled through the opening,
couple, event details, rundown, gallery, gift/quote/wishes and closing, and sampled
computed style on the animated widgets. At 1280x720, after scrolling, 34 observed
Elementor widgets had declared entrance animations: 33 zoomIn and one fadeIn,
all with 2-second duration and ease timing. At 390x844, greeting, couple heading,
intro and profile widgets also used 2-second zoom entrances. These counts refer
to observed animated widgets, not a complete animation inventory for every child.
Gallery images visibly faded/grew into view; exact gallery entrance duration and
runtime trigger thresholds were not established. Rundown text gradually appeared.
Root and body computed scroll-behavior were auto; this does not prove that no
script affects scrolling, but no evidence establishes a separate smooth-scroll
library or GSAP requirement.

## Local project comparison (source inspection)
The user's manual dev server was not responding during this audit and was not
started automatically. Compared the current Phase 10 source instead:
- Standard reveal: opacity 720 ms, translate/scale 820 ms; observer threshold .08,
  rootMargin bottom -3%. Nearby items can enter together. Right-hand elements
  have 80 ms delay; other groups mostly have no stagger.
- Rundown: opacity 640 ms, translation 750 ms, threshold .30.
- Photo reveal: scale .96 to 1, relatively little visual growth.
- Quiet group: fade only; event cards reveal as an entire article, whereas
  incoming text pieces at the reference had independent entrances.
- Existing easing is strongly front-loaded, so perceived reveal can finish
  earlier than nominal duration.
- Current reveals are one-shot; native scroll is not blocked. Keep this behavior.

## Proposed original A&A refinement
Avoid reproducing reference motion exactly. Tune the A&A experience toward a
deliberate editorial rhythm instead:
- Title 1.4–1.65s, body text 1.15–1.4s, profiles/hero images 1.55–1.8s,
  gallery 1.3–1.6s, closing 1.7–1.9s. Proposed durations, not measurements.
- Use a moderate ease-in-out/settle curve rather than an aggressive early arrival.
  Introduce modest scale and opacity on photos; less motion on text.
- Give related heading, copy, photo and metadata independent reveal groups,
  with a bounded 100–180 ms stagger and no cascading long queues.
- Trigger when content is meaningfully visible (initial target 10–18%,
  tuned for tall blocks) and ensure fast scroll/keyboard targets remain readable.
- Maintain native scrolling, no scroll hijacking, no forced pauses.
- Compare slow scroll, fast flick, reverse scroll and reduced motion on desktop,
  mobile viewport, and eventually actual iOS/Android. Measure trigger-to-settle
  and dropped frames instead of inferring performance from duration alone.
- Existing opening timings can be revisited separately if requested; do not
  sacrifice loading UX simply to lengthen scrolling animations.

No implementation changes made in this audit. No external assets or code copied.
