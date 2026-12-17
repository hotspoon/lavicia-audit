const byId = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** Cover lifecycle. The reading stage mounts beneath the departing cover. */
export function setupInvitationMotion(onOpen: () => void) {
  const root = document.documentElement;
  const preloader = byId('preloader');
  const cover = byId('cover');
  const reading = byId('reading');
  const trigger = byId<HTMLButtonElement>('open-invitation');
  const heroPhoto = byId<HTMLButtonElement>('hero-photo');
  const setState = (state: string) => { root.dataset.invitationState = state; };
  root.classList.add('motion-enabled');
  document.body.classList.add('locked');
  trigger.disabled = true;
  heroPhoto.disabled = true;
  cover.inert = true;
  setState('loading');

  async function boot() {
    await Promise.race([
      Promise.all([document.fonts.ready, ...Array.from(cover.querySelectorAll('img'), image => image.decode().catch(() => {}))]),
      wait(2000),
    ]);
    if (!reduced()) {
      preloader.classList.add('intro-play');
      await wait(4600);
      preloader.classList.add('intro-exit');
      await wait(900);
    }
    preloader.hidden = true;
    cover.inert = false;
    if (!reduced()) await wait(200);
    cover.classList.add('cover-play');
    setState('cover-entering');
    if (!reduced()) await wait(2550);
    trigger.disabled = false;
    setState('cover-ready');
  }

  trigger.addEventListener('click', async event => {
    if (root.dataset.invitationState !== 'cover-ready') return;
    setState('opening');
    // Start audio in the original trusted gesture, not after a delay.
    onOpen();
    const keyboard = event.detail === 0;
    cover.inert = true;
    trigger.disabled = true;
    cover.classList.add('cover-closing');
    reading.hidden = false;
    reading.inert = false;
    window.scrollTo(0, 0);
    if (!reduced()) await wait(100);
    reading.classList.add('hero-play');
    if (!reduced()) await wait(650);
    cover.hidden = true;
    document.body.classList.remove('locked');
    setState('opened');
    if (!reduced()) await wait(750);
    heroPhoto.disabled = false;
    if (keyboard) heroPhoto.focus({preventScroll: true});
  });
  void boot();
}

/** Inline stage zoom, separate from the gallery's full-screen dialog. */
export function setupHeroZoom() {
  const photo = byId<HTMLButtonElement>('hero-photo');
  const backdrop = byId<HTMLButtonElement>('hero-backdrop');
  const stage = photo.closest<HTMLElement>('.hero-stage')!;
  let zoomed = false;
  const updateTransform = () => {
    const scale = Math.min(stage.clientWidth * .62 / photo.offsetWidth,
      stage.clientHeight * .52 / photo.offsetHeight);
    const x = (stage.clientWidth - photo.offsetWidth) / 2 - photo.offsetLeft;
    const y = (stage.clientHeight - photo.offsetHeight) / 2 - photo.offsetTop;
    photo.style.setProperty('--zoom-transform', `translate(${x}px, ${y}px) scale(${scale}) rotate(0deg)`);
  };
  const setZoom = (next: boolean) => {
    zoomed = next;
    if (next) updateTransform();
    stage.classList.toggle('photo-zoomed', next);
    backdrop.hidden = !next;
    photo.setAttribute('aria-pressed', String(next));
    photo.setAttribute('aria-label', next ? 'Tutup perbesaran foto' : 'Perbesar foto mempelai');
    if (!next) photo.focus({preventScroll: true});
  };
  photo.addEventListener('click', () => setZoom(!zoomed));
  backdrop.addEventListener('click', () => setZoom(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && zoomed) setZoom(false);
  });
  window.addEventListener('resize', () => { if (zoomed) updateTransform(); });
}

/** One-shot viewport reveals; never hide content without observer support. */
export function setupReadingMotion() {
  if (reduced() || !('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll<HTMLElement>(
    '.section-title, .guest-greeting, .couple-photos, .couple-name, .details-title, .venue-art, .countdown, .event, .swatches, .story-photo, .gallery-grid button, .gift-envelope, .quote blockquote, .closing-frame'
  );
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      reveal.unobserve(entry.target);
    }
  }, {threshold: .12, rootMargin: '0px 0px -5% 0px'});
  items.forEach(item => { item.classList.add('reveal-item'); reveal.observe(item); });
  const list = document.querySelector<HTMLElement>('.rundown-list')!;
  const cells = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      cells.unobserve(entry.target);
    }
  }, {threshold: .3, rootMargin: '0px 0px -8% 0px'});
  list.querySelectorAll('li').forEach(li => {
    li.classList.add('rundown-reveal');
    cells.observe(li);
  });
  let frame = 0;
  const update = () => {
    frame = 0;
    if (!list.offsetHeight) return;
    const rect = list.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (innerHeight * .68 - rect.top) / rect.height));
    list.style.setProperty('--rundown-progress', `${progress * 100}%`);
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule, {passive: true});
  schedule();
}

let chapterAnimations: Animation[] = [];
export function animateChapter(direction: 1 | -1) {
  chapterAnimations.forEach(animation => animation.cancel());
  if (reduced()) return;
  chapterAnimations = ['story-image', 'story-title', 'story-copy'].map(id =>
    byId(id).animate([
      {opacity: 0, transform: `translateX(${direction * 18}px)`},
      {opacity: 1, transform: 'translateX(0)'},
    ], {duration: 600, easing: 'cubic-bezier(.22,.61,.36,1)'})
  );
}
