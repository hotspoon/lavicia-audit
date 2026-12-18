import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import manifest from '../src/data/image-manifest.ts';
import { invitation } from '../src/data/invitation.ts';
const sha = data => createHash('sha256').update(data).digest('hex');
const files = [...Object.values(invitation.media), ...invitation.chapters.map(ch => ch.image), ...invitation.photos, 'BG-D2-2.jpg', 'Ring.png','Bunga.png','Flwers-Lily.png','Surat2.png','Detail-Acara.png','Frame-4.png','BulatFrame.png','pngwing.com-1.png'];
assert.equal(new Set(files).size, Object.keys(manifest).length);
let before = 0, after = 0, total = 0, count = 0;
for (const name of files) {
  const image = manifest[name];
  assert.ok(image, name);
  const original = await readFile(new URL('../image-sources/'+name,import.meta.url));
  assert.equal(sha(original),image.sourceHash,'Regenerate after replacing '+name);
  assert.equal(original.length,image.originalBytes);
  before += image.originalBytes;
  const last = image.variants.at(-1);
  assert.equal(last.width,image.width);
  assert.equal(last.height,image.height);
  if(name.startsWith('jpg/')) assert.ok(image.height>image.width,'Selected portrait is rotated incorrectly: '+name);
  after += last.bytes;
  let prev = 0;
  for (const v of image.variants) {
    assert.ok(v.width>prev && v.width<=image.width && v.height<=image.height);
    const file = await readFile(new URL('../public'+v.src,import.meta.url));
    assert.equal(file.length,v.bytes);
    assert.equal(file.subarray(0,4).toString(),'RIFF');
    assert.equal(file.subarray(8,12).toString(),'WEBP');
    assert.ok(v.src.includes(sha(file).slice(0,12)));
    assert.equal((await stat(new URL('../dist'+v.src,import.meta.url))).size,v.bytes);
    prev=v.width; total+=v.bytes; count++;
  }
}
assert.ok(after < before*.5, 'Full-size optimized assets should save more than half');
console.log(JSON.stringify({images:files.length,variants:count,originalBytes:before,fullSizeBytes:after,allVariantBytes:total,savingsPercent:Math.round((1-after/before)*100)},null,2));
