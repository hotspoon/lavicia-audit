import { html, type TemplateResult } from 'lit';
import { invitation as data } from '../data/invitation';
import { imageSizes, optimizedImage } from '../utils/images';
import { monogram } from './shell';

const img = (name: string, alt = '', className = '') => {
  const image = optimizedImage(name, {
    alt,
    className,
    sizes: className === 'framed-photo' ? imageSizes.couple : imageSizes.section,
  });
  return html`
    <img
      class=${image.className}
      alt=${image.alt}
      width=${image.width}
      height=${image.height}
      sizes=${image.sizes}
      srcset=${image.srcset}
      src=${image.src}
      loading=${image.loading}
      fetchpriority=${image.fetchpriority}
      decoding="async"
      draggable="false"
    />
  `;
};

const heading = (title: string) => html`<h2 class="script section-title">${title}</h2>`;
const personName = (fullName: string) => {
  const comma = fullName.indexOf(',');
  if (comma < 0) return html`${fullName}`;
  return html`<span class="person-name">${fullName.slice(0, comma)}</span><span class="person-degree">${fullName.slice(comma + 1).trim()}</span>`;
};
const mapUrl =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(`${data.venue} ${data.address}`);
const event = (title: string, time: string) => html`
  <article class="event">
    <h3 class="script">${title}</h3>
    <p>${data.eventDateLabel}<br />${time} AM</p>
    <p class="venue">${data.venue}</p>
    <p class="address">${data.address}</p>
    <a class="text-link" href=${mapUrl} target="_blank" rel="noopener noreferrer">View Location</a>
  </article>
`;

const image = (name: string, options: Parameters<typeof optimizedImage>[1] = {}) => {
  const imageData = optimizedImage(name, options);
  return html`
    <img
      id=${imageData.id ?? ''}
      class=${imageData.className}
      alt=${imageData.alt}
      width=${imageData.width}
      height=${imageData.height}
      sizes=${imageData.sizes}
      srcset=${imageData.srcset}
      src=${imageData.src}
      loading=${imageData.loading}
      fetchpriority=${imageData.fetchpriority}
      decoding="async"
      draggable="false"
    />
  `;
};

export function sections(): TemplateResult {
  return html`
    <section class="section couple" id="couple">
      <p class="guest-greeting">Dear <span data-guest>Our Guest</span></p>
      ${heading('Bride & Groom')}
      <p>By the grace of Allah and the blessings of our families, together with our parents we request the honour of your presence and your blessings on our wedding.</p>
      <div class="couple-photos">
        <figure class="couple-portrait">
          ${img(data.media.bride, 'Azlia', 'framed-photo')}
          <figcaption>${data.names[0]}</figcaption>
        </figure>
        <figure class="couple-portrait">
          ${img(data.media.groom, 'Hamzah Al Farisi', 'framed-photo')}
          <figcaption>${data.names[1]}</figcaption>
        </figure>
        <span class="couple-ring">${img('Ring.png')}</span>
      </div>
      <div class="couple-name"><h3 aria-label=${data.fullNames[0]}>${personName(data.fullNames[0])}</h3><p>Daughter of<br />${data.parents[0]}</p></div>
      <div class="couple-name"><h3 aria-label=${data.fullNames[1]}>${personName(data.fullNames[1])}</h3><p>Son of<br />${data.parents[1]}</p></div>
    </section>

    <section class="section details" id="details">
      <h2 class="details-title"><span class="script">The</span><span>Details</span></h2>
      <img src="/assets/monochrome_masjid.png" alt="Illustration of the wedding venue" class="venue-art" loading="lazy" draggable="false" />
      <div class="countdown" aria-label="Countdown">
        <div><strong data-count="days">000</strong><small>Day</small></div><i>:</i>
        <div><strong data-count="hours">00</strong><small>Hour</small></div><i>:</i>
        <div><strong data-count="minutes">00</strong><small>Minute</small></div><i>:</i>
        <div><strong data-count="seconds">00</strong><small>Second</small></div>
      </div>
      <button class="text-link" id="remind-event">Remind Me</button>
      ${event(data.schedule[1][1], data.schedule[1][0])}
      ${event(data.schedule[2][1], data.schedule[2][0])}
    </section>

    <section class="section rundown" id="rundown">
      ${heading('Rundown')}
      <ol class="rundown-list">${data.schedule.map(([time, label]) => html`<li><time>${time}</time><span>${label}</span></li>`)}</ol>
    </section>

    <section class="section dresscode" id="dresscode">
      ${heading('Dress Code')}<p>Formal and modest attire is kindly requested.</p>
    </section>

    <section class="section story" id="story">
      ${heading('Love Story')}
      <div class="story-photo">
        ${image(data.chapters[0].image, { id: 'story-image', alt: 'Our love story', sizes: imageSizes.story, placeholder: true })}
        ${img('BulatFrame.png', '', 'story-frame')}
      </div>
      <h3 id="story-title">${data.chapters[0].title}</h3><p id="story-copy">${data.chapters[0].text}</p>
      <nav class="story-nav" aria-label="Love story navigation">
        <button id="story-prev" aria-label="Previous chapter">←</button>
        <div class="chapter-tabs" role="tablist" aria-label="Chapter">${data.chapters.map((_, i) => html`<button role="tab" aria-selected=${i === 0} data-chapter=${i} aria-label="Chapter ${i + 1}">0${i + 1}</button>`)}</div>
        <button id="story-next" aria-label="Next chapter">→</button>
      </nav>
    </section>

    <section class="section gallery" id="gallery">
      ${heading('Portraits of Us')}<p>A short history of two people slowly becoming one story.</p>
      <div class="video-placeholder" aria-label="Wedding portrait preview">${img(data.media.filmStill, 'Wedding photo preview')}</div>
      <div class="gallery-grid">${data.photos.map((name, i) => html`<button data-photo=${i} aria-label="View photo ${i + 1}">${image(name, { alt: `Wedding portrait ${i + 1}`, sizes: imageSizes.gallery, placeholder: true })}</button>`)}</div>
    </section>

    <section class="section gift" id="gift">
      ${heading('Wedding Gift')}<p>Your presence and blessings are the greatest gifts to us. Should you wish to send a wedding gift, our bank details and delivery address are available below.</p>
      <button class="gift-envelope" id="gift-toggle" aria-expanded="false" aria-controls="gift-content"><span class="gift-lines"></span>${monogram()}<span class="gift-caption">Tap the seal</span></button>
      <div id="gift-content" hidden>
        <div id="gift-bank"></div>
        <div class="gift-delivery"><h3>Gift Delivery</h3><p class="gift-location">${data.giftAddress.name}</p><address>${data.giftAddress.address}</address><a class="text-link" href=${data.giftAddress.mapUrl} target="_blank" rel="noopener noreferrer">View on Google Maps</a><button type="button" class="text-link" id="copy-gift-address">Copy address</button></div>
        <button type="button" class="text-link" id="gift-close">Close</button>
      </div>
    </section>

    <section class="section quote" id="quote">
      ${img('pngwing.com-1.png', '', 'quote-mark')}
      <blockquote>“And one of His signs is that He created for you spouses from among yourselves so that you may find comfort in them. And He has placed between you compassion and mercy. Surely in this are signs for people who reflect.”</blockquote>
      <p>— Qur’an, Ar-Rum 30:21</p>
    </section>

    <section class="section wishes" id="wishes">
      ${heading('Wedding Wish')}<p>Kindly leave your sincere prayers and wishes to us and our families</p>
      <form id="rsvp-form">
        <div hidden aria-hidden="true"><label for="rsvp-website">Website</label><input id="rsvp-website" name="website" tabindex="-1" autocomplete="off" /></div>
        <label class="visually-hidden" for="guest-name">Full Name *</label><input id="guest-name" name="name" required maxlength="100" placeholder="Full Name *" />
        <fieldset><legend>Attendance Status <span class="required-mark" aria-hidden="true">*</span></legend><div class="attendance"><label><input type="radio" name="attendance" value="attending" required /><span>Attending</span></label><label><input type="radio" name="attendance" value="not-attending" /><span>Unable to attend</span></label></div></fieldset>
        <fieldset class="guest-count"><legend>Number of guests (max. 2 guests) <span class="required-mark" aria-hidden="true">*</span></legend><div class="guest-count-options"><label><input type="radio" name="guest_count" value="1" required /><span><strong>1 guest</strong><small>Attending alone</small></span></label><label><input type="radio" name="guest_count" value="2" /><span><strong>2 guests</strong><small>Attending with a plus one</small></span></label></div></fieldset>
        <label class="visually-hidden" for="wish">Wishes/Message</label><textarea id="wish" maxlength="1000" name="wish" rows="4" placeholder="Wishes . . ."></textarea>
        <label class="wish-consent"><input type="checkbox" name="publish_wish" /><span>Share my name, attendance and wish on this invitation.</span></label>
        <button class="rsvp-submit" type="submit">Send Confirmation</button><p class="form-status" id="form-status" role="status"></p>
      </form>
      <div class="wish-board"><h3 class="visually-hidden">Messages from our guests</h3><p id="wish-list-status" role="status">Loading wedding wishes…</p><ol id="wish-list" aria-label="Wedding wishes"></ol><button type="button" id="wish-more" class="text-link" hidden>More wishes</button></div>
    </section>

    <section class="closing" id="closing" data-background=${data.media.closing}><div class="closing-frame">${img('Frame-4.png')}<div><p>With love,</p><h2 class="script">${data.names[0]} &amp; ${data.names[1]}</h2></div></div></section>
    <footer><div class="footer-monogram">${monogram()}</div><p class="wedding-hashtag">${data.hashtag}</p></footer>
  `;
}
