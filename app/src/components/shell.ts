import { html, type TemplateResult } from 'lit';
import { asset, invitation as data } from '../data/invitation';

const img = (name: string, alt = '', className = '') => html`
  <img src=${asset(name)} alt=${alt} class=${className} draggable="false" />
`;

export function shell(content: TemplateResult) {
  const coupleName = `${data.names[0]} & ${data.names[1]}`;

  return html`
    <div class="preloader" id="preloader" role="status" aria-label="Loading invitation">
      <div class="intro-copy">
        <p class="intro-eyebrow">The Wedding Of</p>
        <p class="intro-names"><span>${coupleName}</span></p>
      </div>
    </div>

    <div class="invitation-shell">
      <aside class="portrait" aria-label="Wedding portrait">
        <div class="portrait-copy">
          <p class="script">${coupleName}</p>
          <p>Find someone who knows that you are<br />not perfect but treats you as if you are.</p>
        </div>
      </aside>

      <main class="invitation" id="invitation">
        <section class="cover" id="cover" aria-label="Wedding invitation cover">
          <div class="cover-content">
            <p class="cover-eyebrow">The Wedding Of</p>
            <h1 class="script">${coupleName}</h1>
            <div class="cover-stage">
              <div class="cover-layer cover-back">${img('belakang-frame.png')}</div>
              <div class="cover-layer cover-photo">${img('Frame-2-Foto.png', 'Wedding portrait')}</div>
              <div class="cover-layer cover-front">${img('Depan-Frame.png')}</div>
              <button class="cover-layer cover-stamp" id="open-invitation" aria-label="Buka undangan">
                <span class="stamp-motion">${img('Stempel.png')}<span class="script">EK</span></span>
              </button>
            </div>
            <p class="cover-guest">Dear Mr/Mrs/Ms,<br /><guest-name data-guest></guest-name></p>
            <p class="cover-instruction">Open the envelope, step into our day</p>
          </div>
        </section>

        <div class="reading" id="reading" hidden inert>
          <section class="opened-hero" aria-label="The wedding of ${data.names[0]} and ${data.names[1]}">
            <div class="hero-stage">
              <div class="hero-layer hero-envelope">${img('Surat-buka.png')}</div>
              <button class="hero-layer hero-photo" id="hero-photo" aria-label="Perbesar foto mempelai" aria-pressed="false">
                ${img('Frame-2-Foto.png', 'Wedding portrait')}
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
              <div class="hero-layer hero-stamp">${img('Stempel.png')}</div>
              <button class="hero-backdrop" id="hero-backdrop" aria-label="Tutup foto" hidden></button>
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
      <img id="lightbox-image" alt="Wedding photo preview" />
      <button class="lightbox-next" aria-label="Next slide">›</button>
      <p id="lightbox-count"></p>
    </dialog>
  `;
}
