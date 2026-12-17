import { invitation as data, coupleName, type Photo } from '../data/invitation';
import { escapeHtml as e, formatDate, safeUrl } from '../utils/presentation';

export function photoMarkup(photo: Photo | null, label: string, eager = false) {
  if (!photo) return `<div class="photo-placeholder"><span class="placeholder-monogram" aria-hidden="true">${e(data.initials.join(' · '))}</span><span>${e(label)}</span></div>`;
  const position = photo.position ? ` style="object-position:${e(photo.position)}"` : '';
  return `<img src="${safeUrl(photo.src)}" alt="${e(photo.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${position}>`;
}

export function shell(content: string) {
  const names = e(coupleName);
  const date = data.events[0] ? e(formatDate(data.events[0].start, data.timeZone)) : '';
  return `
  <main class="invitation" id="invitation">
    <section class="cover" id="cover" aria-label="Sampul undangan">
      <div class="cover-letter">
        ${data.preview ? '<p class="preview-label">Pratinjau · Data contoh</p>' : ''}
        <div class="letter-top"><span class="monogram">${e(data.initials.join(' · '))}</span><span>${date}</span></div>
        <p class="eyebrow">Undangan pernikahan</p>
        <h1>${e(data.names[0])}<em>&amp;</em>${e(data.names[1])}</h1>
        ${data.coverPhoto ? `<div class="cover-photo media-frame">${photoMarkup(data.coverPhoto, 'Foto sampul', true)}</div>` : ''}
        <div class="cover-guest"><span>Kepada Yth.</span><strong data-guest>${e(data.defaultGuest)}</strong></div>
        <button class="primary-button" id="open-invitation">Buka undangan <span aria-hidden="true">↗</span></button>
      </div>
    </section>
    <div class="reading" id="reading" hidden inert>
      <header class="hero" id="hero">
        <div class="hero-content">
          ${data.preview ? '<p class="preview-label">Pratinjau · Data contoh</p>' : ''}
          <p class="eyebrow">Undangan Pernikahan</p>
          <h1 id="hero-heading" tabindex="-1">${e(data.names[0])}<em>&amp;</em>${e(data.names[1])}</h1>
          <p class="hero-date">${date}</p>
          <p class="hero-intro">${e(data.intro)}</p>
          ${data.events.length ? '<a class="text-link" href="#details">Lihat detail acara</a>' : ''}
        </div>
        <div class="hero-portrait media-frame">${data.coverPhoto ? `<button id="hero-photo" class="photo-button" aria-label="Perbesar foto mempelai">${photoMarkup(data.coverPhoto, 'Foto sampul', true)}</button>` : photoMarkup(null, 'Foto prewedding')}</div>
      </header>
      ${content}
      <footer><span class="monogram" aria-hidden="true">${e(data.initials.join(' · '))}</span><p>${names}</p></footer>
    </div>
  </main>
  <button class="music-control" id="music-control" aria-label="Putar musik" aria-pressed="false" hidden>♪</button><audio id="music" preload="none" loop></audio>
  <dialog class="lightbox" id="lightbox" aria-label="Pratinjau foto pernikahan"><button class="lightbox-close" aria-label="Tutup foto">×</button><button class="lightbox-prev" aria-label="Foto sebelumnya">‹</button><img id="lightbox-image" alt=""><button class="lightbox-next" aria-label="Foto berikutnya">›</button><p id="lightbox-count" role="status"></p></dialog>`;
}
