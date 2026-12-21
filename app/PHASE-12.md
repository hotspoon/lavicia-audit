# Phase 12 — Image optimization

## Architecture
- Original selected JPEG and PNG assets are preserved byte-for-byte in `image-sources/`, outside Vite's public directory. The manifest checks their SHA-256 hashes.
- `scripts/optimize-images.mjs` generates WebP variants and 24px photo placeholders at build-preparation time. It normalizes JPEG EXIF orientation using a PNG intermediate before stripping metadata. The script requires `cwebp`, `webpinfo`, and macOS `sips`. Generated WebP filenames use content hashes; the outputs and generated manifest are checked in, so ordinary Vite development/builds need no image encoder.
- `src/utils/images.ts` provides responsive HTML markup, runtime image changes, intrinsic sizes, priority loading, and density-based CSS backgrounds.
- Cover photo is eager and high priority. Hero images warm only when the invitation is opened. Stories, gallery thumbnails and decorative images load lazily; the lightbox chooses its own responsive image and the closing image is deferred until near the viewport.
- Two unused legacy decoration assets are archived with the originals but are not deployed. Static hosting requires only `dist/`. Cache hashed images with a long immutable TTL; the deployment server configuration is not changed here.

## Replacing photos
Put the replacement source in `image-sources/jpg/` and update the filename in `src/data/invitation.ts` if needed. Run:
```sh
npm run images:optimize
npm run build
node --experimental-strip-types tests/images.mjs
```
On macOS use `brew install webp` if the encoder is unavailable. Commit source, manifest and output variants together. Never edit generated assets manually.

## Measured results (bytes)
| Metric | Before | After |
| --- | ---: | ---: |
| 27 active original images vs full-resolution WebP | 6,780,674 | 2,160,058 |
| All 76 deployable WebP variants | — | 3,510,584 |
| Three cover assets at 390px, DPR 1, selected candidates | 621,096 | 72,714 |

The full-resolution saving is 68%; matched cover assets save 88%. These are encoded file sizes, not total page traffic or Lighthouse metrics. Browser preview confirmed mobile and desktop orientation, responsive selection, no hidden reading images loaded before opening, opening hero, chapter navigation, gallery next slide and deferred closing background. Build, typecheck, revision checks, reading motion and image integrity pass. AVIF trial at quality 75 produced 76,757 bytes for the opening photograph versus approximately 54 KiB for WebP quality 85; encoder quality settings are not equivalent, so WebP was selected for this release, without claiming an apples-to-apples codec comparison.

Photo selection, copy, typography, motion choreography, and Supabase integration remain unchanged. Existing decorative assets and font licensing should still be reviewed before publication.
