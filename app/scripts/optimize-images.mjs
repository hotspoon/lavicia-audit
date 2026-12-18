import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile, mkdir, mkdtemp, rm, rename, stat } from 'node:fs/promises';
import { join, relative, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('../', import.meta.url));
const source = join(app, 'image-sources');
const destination = join(app, 'public/assets/optimized');
const staging = await mkdtemp(join(app, '.image-build-'));
const manifest = {};
const excluded = new Set(['Lavicia-White-1.png', 'Stempel.png']);
const hash = data => createHash('sha256').update(data).digest('hex');
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
async function paths(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const result = [];
  for (const e of entries) {
    const path = join(dir, e.name);
    if (e.isDirectory()) result.push(...await paths(path));
    else if (/\.(jpe?g|png)$/i.test(e.name)) result.push(path);
  }
  return result.sort();
}
function dimensions(path) {
  const info = run('webpinfo', [path]).toString();
  const width = Number(info.match(/Width:\s*(\d+)/)?.[1]);
  const height = Number(info.match(/Height:\s*(\d+)/)?.[1]);
  if (!width || !height) throw new Error('Could not inspect '+path);
  return { width, height };
}
// JPEG EXIF orientation can differ from the encoded pixel layout.
// Normalize it before stripping metadata, using a lossless PNG intermediate.
function orientation(data) {
  let offset = 2;
  while (offset + 4 < data.length && data[offset] === 0xff) {
    const marker = data[offset + 1];
    if (marker === 0xda || marker === 0xd9) break;
    const length = data.readUInt16BE(offset + 2);
    if (length < 2 || offset + 2 + length > data.length) break;
    if (marker === 0xe1 && data.subarray(offset + 4, offset + 10).toString() === 'Exif\0\0') {
      const start = offset + 10;
      const little = data.subarray(start,start+2).toString() === 'II';
      const u16 = at => little ? data.readUInt16LE(at) : data.readUInt16BE(at);
      const u32 = at => little ? data.readUInt32LE(at) : data.readUInt32BE(at);
      const ifd = start + u32(start+4);
      if (ifd + 2 > data.length) break;
      for (let i=0; i<u16(ifd); i++) {
        const tag = ifd+2+12*i;
        if (tag+12 > data.length) break;
        if (u16(tag) === 0x112) return u16(tag+8);
      }
    }
    offset += 2 + length;
  }
  return 1;
}
async function normalize(input) {
  if (!/\.jpe?g$/i.test(input)) return input;
  const value = orientation(await readFile(input));
  if (value === 1) return input;
  const png = join(staging, 'normalized.png');
  const transformed = join(staging, 'transformed.png');
  run('sips', ['-s','format','png',input,'--out',png]);
  const transforms = {2:['-f','horizontal'],3:['-r','180'],4:['-f','vertical'],5:['-f','horizontal','-r','270'],6:['-r','90'],7:['-f','horizontal','-r','90'],8:['-r','270']};
  if (!transforms[value]) throw new Error('Unknown EXIF orientation: '+value);
  run('sips', [...transforms[value],png,'--out',transformed]);
  await rm(png);
  return transformed;
}
async function encode(input, args, name) {
  const scratch = join(staging, 'temp.webp');
  run('cwebp', ['-quiet', '-m', '4', '-metadata', 'none', ...args, input, '-o', scratch]);
  const data = await readFile(scratch);
  const { width, height } = dimensions(scratch);
  const file = name+'-'+width+'-'+hash(data).slice(0,12)+'.webp';
  await rename(scratch, join(staging, file));
  return { src: '/assets/optimized/'+file, width, height, bytes: data.length };
}
try {
  for (const input of await paths(source)) {
    const key = relative(source, input).split('/').join('/');
    if (excluded.has(key)) continue;
    const photo = /^jpg\//.test(key);
    const png = extname(input).toLowerCase() === '.png';
    const name = basename(input, extname(input)).toLowerCase();
    const args = png ? ['-q','88','-alpha_q','100','-sharp_yuv'] : ['-q',photo?'85':'88','-sharp_yuv'];
    const normalized = await normalize(input);
    const full = await encode(normalized, args, name);
    const widths = photo ? [320,640,960,1280] : [320,540];
    const variants = [];
    for (const width of widths.filter(w => w < full.width * .9)) {
      variants.push(await encode(normalized, [...args, '-resize',String(width),'0'], name));
    }
    variants.push(full);
    let placeholder;
    if (photo) {
      const scratch = join(staging, 'blur.webp');
      run('cwebp', ['-quiet','-q','30','-resize','24','0','-metadata','none',normalized,'-o',scratch]);
      placeholder = 'data:image/webp;base64,'+(await readFile(scratch)).toString('base64');
      await rm(scratch);
    }
    if (normalized !== input) await rm(normalized);
    manifest[key] = { width:full.width, height:full.height, originalBytes:(await stat(input)).size,
      sourceHash:hash(await readFile(input)), variants, ...(placeholder ? { placeholder } : {}) };
    console.log(key, Math.round(full.bytes/1024)+' KiB', variants.length+' variants');
  }
  await mkdir(join(app,'src/data'), {recursive:true});
  await rm(destination,{recursive:true,force:true});
  await rename(staging,destination);
  await writeFile(join(app,'src/data/image-manifest.ts'), '// Generated by npm run images:optimize. Do not edit.\nexport default '+JSON.stringify(manifest,null,2)+';\n');
  console.log('Generated', Object.keys(manifest).length, 'images.');
} finally { await rm(staging,{recursive:true,force:true}); }
