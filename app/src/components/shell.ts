import { html, type TemplateResult } from 'lit';
import { invitation as data } from '../data/invitation';
import { backgroundImage, imageSizes, optimizedImage } from '../utils/images';

export const monogram = () => html`
  <span class="aa-seal" aria-hidden="true">
    <span class="aa-letter aa-first">A</span>
    <span class="aa-amp">&amp;</span>
    <span class="aa-letter aa-last">A</span>
  </span>
`;

const img = (name: string, alt = '', className = '', sizes = '280px', priority = false) => {
  const image = optimizedImage(name, { alt, className, sizes, priority });
  return html`
    <img
      id=${image.id ?? ''}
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

export function shell(content: TemplateResult) {
  const coupleName = `${data.names[0]} & ${data.names[1]}`;

  return html`
    <div class="preloader" id="preloader" role="status" aria-label="Loading invitation">
      <div class="intro-copy">
        <p class="intro-eyebrow">The Wedding Of</p>
        <p class="intro-names"><span>${coupleName}</span></p>
      </div>
    </div>

    <button class="language-toggle" id="language-toggle" type="button" aria-label="Switch to Bahasa Indonesia" title="Switch to Bahasa Indonesia">ID</button>

    <div class="invitation-shell">
      <aside
        class="portrait"
        style=${`--desktop-photo:${backgroundImage(data.media.desktop, 1280, 2400)}`}
        aria-label="Wedding portrait"
      >
        <div class="portrait-copy">
          <p class="script">${coupleName}</p>
          <p>Find someone who knows that you are<br />not perfect but treats you as if you are.</p>
        </div>
      </aside>

      <main
        class="invitation"
        id="invitation"
        style=${`--paper-image:${backgroundImage('BG-D2-2.jpg', 540, 1080)}`}
      >
        <section
          class="cover"
          style=${`--cover-photo:${backgroundImage(data.media.cover, 640, 1280)}`}
          id="cover"
          aria-label="Wedding invitation cover"
        >
          <div class="cover-content">
            <p class="cover-eyebrow">The Wedding Of</p>
            <h1 class="script">${coupleName}</h1>
            <div class="cover-stage">
              <div class="cover-layer cover-back"><span class="paper-envelope-back" aria-hidden="true"></span></div>
              <div class="cover-layer cover-photo">
                ${img(data.media.portrait, 'Wedding portrait', 'framed-photo', imageSizes.cover, true)}
              </div>
              <div class="cover-layer cover-front"><span class="paper-envelope-front" aria-hidden="true"></span></div>
              <button class="cover-layer cover-stamp" id="open-invitation" aria-label="Open invitation">
                <span class="stamp-motion">${monogram()}</span>
              </button>
            </div>
            <p class="cover-guest">Dear <span data-guest>Our Guest</span></p>
            <p class="cover-instruction">Open the envelope, step into our day</p>
          </div>
        </section>

        <div class="reading" id="reading" hidden inert>
          <section class="opened-hero" aria-label="The wedding of ${data.names[0]} and ${data.names[1]}">
            <div class="hero-stage">
              <div class="hero-layer hero-envelope"><span class="paper-envelope-back opened-paper" aria-hidden="true"></span></div>
              <button class="hero-layer hero-photo" id="hero-photo" aria-label="Enlarge wedding photo" aria-pressed="false">
                ${img(data.media.portrait, 'Wedding portrait', 'framed-photo', imageSizes.hero)}
              </button>
              <div class="hero-layer hero-flower">${img('Bunga.png')}</div>
              <div class="hero-layer hero-card">
                ${img('Surat2.png')}
                <div class="card-text">
                  <p class="card-eyebrow">The Wedding Of</p>
                  <p class="card-names script">${data.names[0]}<br />&amp; ${data.names[1]}</p>
                  <p class="card-date">${data.coverDate}</p>
                </div>
              </div>
              <div class="hero-layer hero-lily">${img('Flwers-Lily.png')}</div>
              <div class="hero-layer hero-stamp">${monogram()}</div>
              <button class="hero-backdrop" id="hero-backdrop" aria-label="Close photo" hidden></button>
              <p class="photo-hint">Tap the photo<br />for a closer look</p>
            </div>
          </section>
          ${content}
        </div>
      </main>
    </div>

    <button class="music-control" id="music-control" aria-label="Play music" hidden>
      <span aria-hidden="true">♫</span>
    </button>
    <audio id="music" preload="none" loop></audio>

    <dialog class="lightbox" id="lightbox" aria-label="Wedding photo preview">
      <button class="lightbox-close" aria-label="Close preview">×</button>
      <button class="lightbox-prev" aria-label="Previous slide">‹</button>
      <img id="lightbox-image" alt="Wedding photo preview" decoding="async" />
      <button class="lightbox-next" aria-label="Next slide">›</button>
      <p id="lightbox-count"></p>
    </dialog>
  `;
}
