import { html, type TemplateResult } from 'lit';
import { asset, invitation as data } from '../data/invitation';

const img = (name: string, alt = '', className = '') => html`
  <img
    src=${asset(name)}
    alt=${alt}
    class=${className}
    loading="lazy"
    draggable="false"
  />
`;

const heading = (title: string) => html`<h2 class="script section-title">${title}</h2>`;

const mapUrl =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(`${data.venue} ${data.address}`);

const event = (title: string, time: string) => html`
  <article class="event">
    <h3 class="script">${title}</h3>
    <p>Sunday, 17 January 2027<br />${time} s/d selesai</p>
    <p class="venue">${data.venue}</p>
    <p class="address">${data.address}</p>
    <a class="text-link" href=${mapUrl} target="_blank" rel="noopener noreferrer">
      View Location
    </a>
  </article>
`;

export function sections(): TemplateResult {
  return html`
    <section class="section couple" id="couple">
      <p class="guest-greeting">Dear Mr-Mrs-Ms,<br /><guest-name data-guest></guest-name></p>
      ${heading('Groom & Bride')}
      <p>
        By the grace of God and the blessings of our families, together with our parents we request
        the honour of your presence and your blessings on our wedding.
      </p>
      <div class="couple-photos">
        ${img('P-Eve.png', 'Azlia')}
        ${img('P-Kevin2.png', 'Hamzah Al Farisi')}
        <span class="couple-ring">${img('Ring.png')}</span>
      </div>
      <div class="couple-name">
        <h3>${data.fullNames[0]}</h3>
        <p>Putra dari<br />${data.parents[0]}</p>
      </div>
      <div class="couple-name">
        <h3>${data.fullNames[1]}</h3>
        <p>Putri dari<br />${data.parents[1]}</p>
      </div>
    </section>

    <section class="section details" id="details">
      <h2 class="details-title"><span class="script">The</span><span>Details</span></h2>
      ${img('monochrome_masjid.png', 'Illustration of the wedding venue', 'venue-art')}
      <div class="countdown" aria-label="Countdown">
        <div><strong data-count="days">000</strong><small>Day</small></div>
        <i>:</i>
        <div><strong data-count="hours">00</strong><small>Hour</small></div>
        <i>:</i>
        <div><strong data-count="minutes">00</strong><small>Minute</small></div>
        <i>:</i>
        <div><strong data-count="seconds">00</strong><small>Second</small></div>
      </div>
      <button class="text-link" id="remind-event">Remind Me</button>
      ${event('Akad Nikah', '07.00')}
      ${event('Resepsi Pernikahan', '11.00')}
    </section>

    <section class="section rundown" id="rundown">
      ${heading('Rundown')}
      <ol class="rundown-list">
        ${data.schedule.map(([time, label]) => html`
          <li><time>${time}</time><span>${label}</span></li>
        `)}
      </ol>
    </section>

    <section class="section dresscode" id="dresscode">
      ${heading('Dresscode')}
      <p>Busana formal dan sopan.</p>
      <div class="swatches" aria-label="Wedding colors">
        ${['#e7d9bb', '#beab89', '#ad9370', '#98785c', '#5a4031'].map(
          (color, index) => html`
            <span style="background:${color}" aria-label="Color ${index + 1}"></span>
          `,
        )}
      </div>
    </section>

    <section class="section story" id="story">
      ${heading('Love Story')}
      <div class="story-photo">
        <img id="story-image" src=${asset(data.chapters[0].image)} alt="Our love story" />
        <img class="story-frame" src=${asset('BulatFrame.png')} alt="" />
      </div>
      <h3 id="story-title">${data.chapters[0].title}</h3>
      <p id="story-copy">${data.chapters[0].text}</p>
      <nav class="story-nav" aria-label="Navigasi Love Story">
        <button id="story-prev" aria-label="Sebelumnya">←</button>
        <div class="chapter-tabs" role="tablist" aria-label="Chapter">
          ${data.chapters.map(
            (_, index) => html`
              <button
                role="tab"
                aria-selected=${index === 0}
                data-chapter=${index}
                aria-label="Chapter ${index + 1}"
              >
                0${index + 1}
              </button>
            `,
          )}
        </div>
        <button id="story-next" aria-label="Berikutnya">→</button>
      </nav>
    </section>

    <section class="section gallery" id="gallery">
      ${heading('Potrait of us')}
      <p>A short history of two people slowly becoming one story.</p>
      <div class="video-placeholder" aria-label="Wedding film preview">
        ${img('jpg/AZLI3452.JPG', 'Wedding film still')}
        <span>Wedding film</span>
      </div>
      <div class="gallery-grid">
        ${data.photos.map(
          (name, index) => html`
            <button data-photo=${index} aria-label="View photo ${index + 1}">
              ${img(name, `Wedding portrait ${index + 1}`)}
            </button>
          `,
        )}
      </div>
    </section>

    <section class="section gift" id="gift">
      ${heading('Wedding Gift')}
      <p>
        Doa restu Anda adalah hadiah terbaik bagi kami. Jika berkenan memberikan hadiah, silakan
        gunakan informasi rekening berikut.
      </p>
      <button class="gift-envelope" id="gift-toggle" aria-expanded="false" aria-controls="gift-content">
        <span class="gift-lines"></span>
        ${img('Stempel.png')}
        <span class="gift-caption">Tap the seal</span>
      </button>
      <div id="gift-content" hidden>
        <p>${data.gift?.bank} · ${data.gift?.account} · ${data.gift?.holder}</p>
        <button class="text-link" id="gift-close">Close</button>
      </div>
    </section>

    <section class="section quote" id="quote">
      ${img('pngwing.com-1.png', '', 'quote-mark')}
      <blockquote>
        “And one of His signs is that He created for you spouses from among yourselves so that you
        may find comfort in them. And He has placed between you compassion and mercy. Surely in this
        are signs for people who reflect.”
      </blockquote>
      <p>— QS. Ar-Rum : 21</p>
    </section>

    <section class="section wishes" id="wishes">
      ${heading('Wedding Wish')}
      <p>Kindly leave your sincere prayers and wishes to us and our families</p>
      <form id="rsvp-form">
        <label for="guest-name">Full Name *</label>
        <input id="guest-name" name="name" required maxlength="100" placeholder="Full Name *" />
        <fieldset>
          <legend>Attendance Status *</legend>
          <div class="attendance">
            <label><input type="radio" name="attendance" value="attending" required /><span>Attending</span></label>
            <label><input type="radio" name="attendance" value="not-attending" /><span>Not Attending</span></label>
          </div>
        </fieldset>
        <label for="wish">Wishes/Message</label>
        <textarea id="wish" maxlength="1000" name="wish" rows="4" placeholder="Wishes . . ."></textarea>
        <button class="rsvp-submit" type="submit">Send Confirmation</button>
        <p class="form-status" id="form-status" role="status"></p>
      </form>
    </section>

    <section class="closing" id="closing">
      <div class="closing-frame">
        ${img('Frame-4.png')}
        <div>
          <p>Our Sincere,</p>
          <h2 class="script">${data.names[0]} &amp; ${data.names[1]}</h2>
        </div>
      </div>
    </section>
    <footer>${img('Lavicia-White-1.png', 'Lavicia')}<p>Made with sincere love by lavicia</p></footer>
  `;
}
