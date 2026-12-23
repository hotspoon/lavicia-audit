import { readingGroups, readingPace, revealThreshold, revealBottomMargin, maxStaggerMs, isQuickScroll } from './reading-motion-plan';

const byId = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const layoutViewportHeight = () => document.documentElement.clientHeight || window.innerHeight;
const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

// Await the actual finite CSS animation rather than chaining fixed delays.
// The timeout protects against interrupted animations or background tabs.
async function settle(element: HTMLElement, fallback: number) {
  if (reduced()) return;
  const animations = element.getAnimations().filter(animation =>
    Number.isFinite(animation.effect?.getComputedTiming().endTime));
  if (!animations.length) return;
  await Promise.race([Promise.allSettled(animations.map(animation => animation.finished)), wait(fallback)]);
}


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
      wait(1400),
    ]);
    if (!reduced()) {
      preloader.classList.add('intro-play');
      await settle(byId('preloader').querySelector<HTMLElement>('.intro-names')!, 2700);
    }
    root.classList.add('portrait-ready');
    cover.classList.add('cover-play');
    setState('cover-entering');
    preloader.classList.add('intro-exit');
    await Promise.all([settle(preloader, 750), settle(trigger, 2000)]);
    preloader.hidden = true;
    cover.inert = false;
    trigger.disabled = false;
    setState('cover-ready');
  }

  trigger.addEventListener('click', async event => {
    if (root.dataset.invitationState !== 'cover-ready') return;
    setState('opening');
    onOpen();
    const keyboard = event.detail === 0;
    trigger.disabled = true;
    cover.inert = true;
    cover.classList.add('cover-press');
    await settle(trigger.querySelector<HTMLElement>('.stamp-motion')!, 380);
    reading.hidden = false;
    window.scrollTo(0, 0);
    cover.classList.add('cover-closing');
    reading.classList.add('hero-play');
    await settle(cover, 1050);
    cover.hidden = true;
    reading.inert = false;
    document.body.classList.remove('locked');
    setState('opened');
    await settle(heroPhoto, 1400);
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
    const scale = Math.min(stage.clientWidth * .72 / photo.offsetWidth,
      stage.clientHeight * .54 / photo.offsetHeight);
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
    photo.setAttribute('aria-label', next ? 'Close enlarged photo' : 'Enlarge wedding photo');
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
  let lastScroll = window.scrollY;
  let lastScrollAt = performance.now();
  let fastUntil = 0;
  const updateScrollSpeed = () => {
    const now = performance.now();
    if (isQuickScroll(lastScroll, window.scrollY, now - lastScrollAt)) fastUntil = now + 180;
    lastScroll = window.scrollY;
    lastScrollAt = now;
  };
  window.addEventListener('scroll', updateScrollSpeed, {passive: true});

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const item = entry.target as HTMLElement;
      // The small fallback threshold handles a tall element without leaving it hidden.
      const tall = entry.boundingClientRect.height > (entry.rootBounds?.height ?? layoutViewportHeight()) * 1.5;
      if (!entry.isIntersecting || (!tall && entry.intersectionRatio < revealThreshold)) continue;
      if (performance.now() < fastUntil) item.classList.add('reveal-quick');
      item.classList.add('revealed');
      reveal.unobserve(item);
    }
  }, {threshold: [0, revealThreshold], rootMargin: `0px 0px ${revealBottomMargin} 0px`});

  const observed = new Set<HTMLElement>();
  readingGroups.forEach(({selector, role, stagger = 0}) => {
    const groupPositions = new Map<Element, number>();
    document.querySelectorAll<HTMLElement>(selector).forEach(item => {
      if (observed.has(item)) return;
      const parent = item.closest('.event, .couple-name, .couple-photos, .gallery-grid, .section, footer') ?? item;
      const index = groupPositions.get(parent) ?? 0;
      groupPositions.set(parent, index + 1);
      const pace = readingPace[role];
      // Stagger within a related block, not across the entire page.
      const offset = role === 'gallery' ? index % 2 : index;
      item.dataset.reveal = role;
      item.style.setProperty('--reveal-duration', `${pace.duration}ms`);
      item.style.setProperty('--reveal-delay', `${Math.min(maxStaggerMs, pace.delay + offset * stagger)}ms`);
      item.classList.add('reveal-item');
      observed.add(item);
      reveal.observe(item);
    });
  });
  // Focus is never held invisible, even when navigating directly to a section.
  document.addEventListener('focusin', event => {
    if (!(event.target instanceof HTMLElement)) return;
    const item = event.target.closest<HTMLElement>('.reveal-item');
    if (item) {
      item.classList.add('revealed', 'reveal-immediate');
      reveal.unobserve(item);
    }
  });
  document.querySelectorAll<HTMLElement>('.swatches span').forEach((item, index) =>
    item.style.setProperty('--swatch-index', String(index)));
  // Only spend animation time on the hero while it is visible.
  const hero = document.querySelector<HTMLElement>('.opened-hero')!;
  const couplePhotos = document.querySelector<HTMLElement>('.couple-photos')!;
  const ambient = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === hero) hero.classList.toggle('hero-offscreen', entry.intersectionRatio === 0);
      else couplePhotos.classList.toggle('couple-visible', entry.intersectionRatio > 0);
    }
  }, {threshold: [0, .01]});
  ambient.observe(hero);
  ambient.observe(couplePhotos);
  const updateVisibility = () => document.documentElement.classList.toggle('motion-paused', document.hidden);
  document.addEventListener('visibilitychange', updateVisibility);
  updateVisibility();
  const list = document.querySelector<HTMLElement>('.rundown-list')!;
  const cells = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      if (performance.now() < fastUntil) entry.target.classList.add('reveal-quick');
      entry.target.classList.add('revealed');
      cells.unobserve(entry.target);
    }
  }, {threshold: .18, rootMargin: '0px 0px -6% 0px'});
  list.querySelectorAll('li').forEach(li => {
    li.classList.add('rundown-reveal');
    cells.observe(li);
  });
  let frame = 0;
  const update = () => {
    frame = 0;
    if (!list.offsetHeight) return;
    const rect = list.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (layoutViewportHeight() * .68 - rect.top) / rect.height));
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
  chapterAnimations = ['story-image', 'story-title', 'story-copy'].map((id, index) =>
    byId(id).animate([
      {opacity: 0, transform: index === 0 ? 'scale(.975)' : `translateX(${direction * 12}px)`},
      {opacity: 1, transform: index === 0 ? 'scale(1)' : 'translateX(0)'},
    ], {duration: index === 0 ? 850 : 680, delay: index * 95, fill: 'backwards', easing: 'cubic-bezier(.32,.12,.28,1)'})
  );
}
