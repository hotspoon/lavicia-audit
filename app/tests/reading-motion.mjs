import assert from 'node:assert/strict';
import { readingGroups, readingPace, revealThreshold, maxStaggerMs, isQuickScroll } from '../src/motion/reading-motion-plan.ts';

assert.equal(Object.keys(readingPace).length, 8);
for (const pace of Object.values(readingPace)) {
  assert.ok(pace.duration >= 1200 && pace.duration <= 1900);
  assert.ok(pace.delay >= 0 && pace.delay <= maxStaggerMs);
}
assert.equal(readingPace.title.duration, 1900);
assert.equal(readingPace.photo.duration, 1700);
assert.equal(readingPace.closing.duration, 1800);
assert.equal(new Set(readingGroups.map(group => group.selector)).size, readingGroups.length);
assert.ok(readingGroups.some(group => group.selector.includes('.event h3')));
assert.ok(readingGroups.some(group => group.selector.includes('.event p')));
assert.ok(readingGroups.some(group => group.selector.includes('.couple-ring')));
assert.ok(readingGroups.some(group => group.selector.includes('#remind-event') && group.selector.includes('.event .text-link')));
assert.ok(readingGroups.every(group => !/rsvp-form|wish-list|guest-name|textarea/.test(group.selector)));
assert.ok(revealThreshold >= .1 && revealThreshold <= .18);
assert.equal(isQuickScroll(0, 12, 16), false);
assert.equal(isQuickScroll(100, 160, 40), false);
assert.equal(isQuickScroll(0, 320, 100), false);
assert.equal(isQuickScroll(0, 600, 60), true);
assert.equal(isQuickScroll(1600, 0, 1000), true);
assert.equal(isQuickScroll(600, 0, 16), true);
assert.equal(isQuickScroll(100, 100, 0), false);
console.log('Reading motion plan and fast-scroll handling passed.');
