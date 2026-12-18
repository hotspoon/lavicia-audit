import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { invitation } from '../src/data/invitation.ts';

assert.deepEqual(invitation.names, ['Azlia', 'Al Farisi']);
assert.equal(invitation.fullNames[0], 'Azlia Saraswati Pramono, S.Pd., M.Pd.');
assert.equal(invitation.fullNames[1], 'Hamzah Al Farisi, S.Tr.Kom.');
assert.match(invitation.parents[0], /^Mr\. .+ and Mrs\. /);
assert.match(invitation.parents[1], /^Mr\. .+ and Mrs\. /);
assert.deepEqual(invitation.schedule, [['07.00','Opening Ceremony'],['08.00','The Akad'],['11.00','Reception'],['14.00','Closing']]);
assert.equal(invitation.hashtag, '#ALifestartwithAZLIA');
assert.equal(new Set(invitation.chapters.map(chapter => chapter.image)).size, invitation.chapters.length);
for (const chapter of invitation.chapters) {
  await access(new URL(`../image-sources/${chapter.image}`, import.meta.url));
  assert.ok(chapter.image.startsWith('jpg/'));
}
const allPhotos = [...Object.values(invitation.media), ...invitation.chapters.map(chapter => chapter.image), ...invitation.photos];
assert.equal(new Set(allPhotos).size, 18);
for (const photo of allPhotos) {
  const match = photo.match(/^jpg\/AZLI(\d+)\.JPG$/);
  assert.ok(match && Number(match[1]) >= 3665 && Number(match[1]) <= 3719, 'Photo must be from the adat Jawa session: '+photo);
  await access(new URL(`../image-sources/${photo}`, import.meta.url));
}
const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
assert.match(html, /<title>Azlia &amp; Al Farisi/);
assert.match(html, /#ALifestartwithAZLIA/);
console.log('Wedding revision checks passed.');
