const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setupInvitationMotion(onOpen: () => void) {
  const root = document.documentElement;
  const cover = document.getElementById('cover')!;
  const reading = document.getElementById('reading')!;
  const trigger = document.getElementById('open-invitation') as HTMLButtonElement;
  root.dataset.invitationState = 'cover-ready';
  trigger.addEventListener('click', () => {
    if (root.dataset.invitationState !== 'cover-ready') return;
    root.dataset.invitationState = 'opening';
    onOpen();
    trigger.disabled = true;
    cover.inert = true;
    reading.hidden = false;
    reading.inert = false;
    window.scrollTo(0, 0);
    const finish = () => {
      cover.hidden = true;
      root.dataset.invitationState = 'opened';
      document.getElementById('hero-heading')?.focus({ preventScroll: true });
    };
    if (reduced()) finish();
    else {
      cover.classList.add('cover-closing');
      reading.classList.add('hero-play');
      cover.addEventListener('animationend', event => {
        if (event.target === cover && event.animationName === 'letter-depart') finish();
      });
      setTimeout(() => { if (root.dataset.invitationState === 'opening') finish(); }, 950);
    }
  });
}

export function setupReadingMotion() {
  if (reduced() || !('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll<HTMLElement>('.section-heading, .couple-person, .event, .story-layout, .closing');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (typeof entry.target.animate === 'function') {
        entry.target.animate([{ opacity: .35, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 480, easing: 'ease-out' });
      }
      observer.unobserve(entry.target);
    }
  }, { threshold: .1 });
  items.forEach(item => observer.observe(item));
}

export function animateChapter() {
  if (reduced()) return;
  const content = document.querySelector('.story-text');
  if (content && typeof content.animate === 'function') content.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
}
