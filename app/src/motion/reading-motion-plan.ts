/** Original A&A scroll rhythm. Values are intentionally tuned by content role. */
export const readingPace = {
  title: {duration: 1900, delay: 0},
  copy: {duration: 1800, delay: 70},
  meta: {duration: 1800, delay: 90},
  photo: {duration: 1700, delay: 80},
  gallery: {duration: 1500, delay: 40},
  detail: {duration: 1800, delay: 80},
  closing: {duration: 1800, delay: 0},
  footer: {duration: 1450, delay: 100},
} as const;

export type ReadingRole = keyof typeof readingPace;

// Keep related elements separate without applying two reveal transforms to the same node.
// Do not animate individual form inputs or other essential controls.
export const readingGroups: ReadonlyArray<{
  selector: string;
  role: ReadingRole;
  stagger?: number;
}> = [
  {selector: '.section-title, .details-title, .event h3', role: 'title'},
  {selector: '.guest-greeting, .section > p, .couple-name p, #story-copy, .quote blockquote', role: 'copy'},
  {selector: '.couple-name h3, .event p, #story-title, .quote > p', role: 'meta', stagger: 60},
  {selector: '.couple-photos > img, .story-photo, .venue-art, .video-placeholder', role: 'photo', stagger: 110},
  {selector: '.countdown, .swatches, .gift-envelope, #remind-event, .event .text-link', role: 'detail'},
  {selector: '.couple-ring', role: 'photo'},
  {selector: '.gallery-grid button', role: 'gallery', stagger: 120},
  {selector: '.closing-frame', role: 'closing'},
  {selector: '.footer-monogram, .wedding-hashtag', role: 'footer', stagger: 100},
];

export const revealThreshold = 0.14;
export const revealBottomMargin = '-5%';
export const maxStaggerMs = 180;

/** A single jump after an idle period still counts as a quick scroll. */
export function isQuickScroll(previousY: number, nextY: number, elapsedMs: number): boolean {
  return Math.abs(nextY - previousY) / Math.max(16, Math.min(100, elapsedMs)) > 4.5;
}
