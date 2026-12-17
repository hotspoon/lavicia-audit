import { invitation as data, coupleName, type WeddingEvent } from '../data/invitation';
import { escapeHtml as e, formatDate, formatTime, safeUrl } from '../utils/presentation';
import { photoMarkup } from './shell';

function eventMarkup(event: WeddingEvent, index: number) {
  const date = formatDate(event.start, data.timeZone);
  const time = formatTime(event.start, data.timeZone) + (event.end ? ` – ${formatTime(event.end, data.timeZone)}` : '');
  return `<article class="event"><h3>${e(event.title)}</h3><p class="event-date">${e(date)}</p><p class="event-time">${e(time)}</p><div class="event-location"><strong>${e(event.venue)}</strong><p>${e(event.address)}</p></div><div class="event-actions">${event.mapUrl ? `<a class="text-link" href="${safeUrl(event.mapUrl)}" target="_blank" rel="noopener noreferrer">Lihat lokasi</a>` : ''}<button class="text-link" data-calendar="${index}">Simpan ke kalender</button></div></article>`;
}

export function sections() {
  return `
  <section class="section couple" id="couple">
    <div class="section-heading"><p class="eyebrow">Mempelai</p><h2>Hari Bahagia Kami</h2></div>
    <div class="couple-grid">${data.fullNames.map((name, i) => `<article class="couple-person"><div class="media-frame couple-photo">${photoMarkup(data.couplePhotos[i], `Foto mempelai ${i + 1}`)}</div><h3>${e(name)}</h3><p>${e(data.parents[i])}</p></article>`).join('')}</div>
  </section>
  ${data.events.length ? `<section class="section details" id="details">
    <div class="section-heading"><p class="eyebrow">Save the date</p><h2>Detail Acara</h2></div>
    <div class="countdown" aria-label="Hitung mundur menuju acara">${[['days','Hari'],['hours','Jam'],['minutes','Menit'],['seconds','Detik']].map(([unit, label]) => `<div><strong data-count="${unit}">00</strong><span>${label}</span></div>`).join('')}</div>
    <p id="countdown-status" class="countdown-status" hidden>Hari pernikahan kami telah tiba.</p>
    <div class="event-grid">${data.events.map(eventMarkup).join('')}</div>
  </section>` : ''}
  ${data.schedule.length ? `<section class="section rundown" id="rundown"><div class="section-heading"><h2>Rangkaian Acara</h2></div><ol class="rundown-list">${data.schedule.map(item => `<li><time>${e(item.time)}</time><span>${e(item.label)}</span></li>`).join('')}</ol></section>` : ''}
  ${data.dresscode ? `<section class="section dresscode" id="dresscode"><h2>Dress Code</h2><p>${e(data.dresscode)}</p></section>` : ''}
  ${data.chapters.length ? `<section class="section story" id="story"><div class="section-heading"><p class="eyebrow">Perjalanan kami</p><h2>Kisah Cinta</h2></div><div class="story-layout"><div id="story-photo" class="media-frame story-photo">${photoMarkup(data.chapters[0].photo, 'Foto kisah cinta')}</div><div class="story-text" aria-live="polite"><p class="chapter-index" id="chapter-index">01 / ${String(data.chapters.length).padStart(2, '0')}</p><h3 id="story-title">${e(data.chapters[0].title)}</h3><p id="story-copy">${e(data.chapters[0].text)}</p><nav class="story-nav" aria-label="Navigasi kisah cinta"><button id="story-prev" aria-label="Sebelumnya">‹</button><div class="chapter-tabs" aria-label="Pilih bab">${data.chapters.map((chapter, i) => `<button aria-pressed="${i === 0}" data-chapter="${i}" aria-label="${e(chapter.title)}">${String(i + 1).padStart(2, '0')}</button>`).join('')}</div><button id="story-next" aria-label="Berikutnya">›</button></nav></div></div></section>` : ''}
  ${data.video || data.photos.length || data.preview ? `<section class="section gallery" id="gallery"><div class="section-heading"><h2>Galeri</h2></div>${data.video ? `<video id="wedding-film" controls playsinline preload="none"${data.video.poster ? ` poster="${safeUrl(data.video.poster)}"` : ''}><source src="${safeUrl(data.video.src)}">${data.video.captions ? `<track kind="captions" srclang="id" src="${safeUrl(data.video.captions)}" label="Bahasa Indonesia">` : ''}Browser Anda tidak mendukung video.</video><p id="video-status" role="status" hidden>Video tidak dapat diputar. Silakan coba lagi.</p>` : ''}${data.photos.length ? `<div class="gallery-grid">${data.photos.map((photo, i) => `<button class="media-frame photo-button" data-photo="${i}" aria-label="Lihat foto ${i + 1}">${photoMarkup(photo, '')}</button>`).join('')}</div>` : data.preview ? '<div class="gallery-empty">Foto dan video pernikahan akan ditambahkan pada tahap personalisasi.</div>' : ''}</section>` : ''}
  ${data.gift ? `<section class="section gift" id="gift"><h2>Wedding Gift</h2><p>Doa restu Anda adalah hadiah terbaik bagi kami. Jika berkenan memberikan hadiah, berikut informasi rekening kami.</p><button id="gift-toggle" class="text-link" aria-expanded="false" aria-controls="gift-content">Lihat rekening</button><div id="gift-content" hidden><p>${e(data.gift.bank)}</p><strong id="gift-account">${e(data.gift.account)}</strong><p>${e(data.gift.holder)}</p><button id="gift-copy" class="text-link">Salin nomor rekening</button><p id="gift-status" role="status"></p></div></section>` : ''}
  <section class="section wishes" id="wishes"><div class="section-heading"><p class="eyebrow">RSVP</p><h2>Konfirmasi Kehadiran</h2><p>Beritahu kami apakah Anda dapat hadir dan titipkan ucapan Anda.</p></div>
    <form id="rsvp-form"><label for="guest-name">Nama lengkap</label><input id="guest-name" name="name" required maxlength="100" autocomplete="name" placeholder="Nama lengkap"><fieldset><legend>Status kehadiran</legend><div class="attendance"><label><input type="radio" name="attendance" value="attending" required><span>Hadir</span></label><label><input type="radio" name="attendance" value="not-attending"><span>Tidak hadir</span></label></div></fieldset><label for="wish">Ucapan (opsional)</label><textarea id="wish" maxlength="1000" name="wish" rows="4" placeholder="Tulis ucapan dan doa"></textarea><p class="privacy-note">Nama, kehadiran, dan ucapan Anda disimpan untuk membantu kami mempersiapkan acara.</p><button class="primary-button rsvp-submit" type="submit">Kirim konfirmasi</button><p class="form-status" id="form-status" role="status" aria-live="polite"></p></form>
  </section>
  <section class="closing section" id="closing"><p>${e(data.closing)}</p><h2>${e(coupleName)}</h2><p>Terima kasih</p></section>`;
}
