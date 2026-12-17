import './styles/main.css';
import './styles/motion.css';
import { setupInvitationMotion, setupReadingMotion, animateChapter } from './motion/invitation-motion';
import { shell, photoMarkup } from './components/shell';
import { sections } from './components/sections';
import { invitation, coupleName, type Photo } from './data/invitation';
import { countdownParts, createCalendar } from './utils/presentation';
import { supabase } from './utils/supabase';

if (!document.title) document.title = `Undangan Pernikahan | ${coupleName}`;
const root = document.querySelector<HTMLDivElement>('#app')!;
root.innerHTML = shell(sections());
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const params = new URLSearchParams(location.search);
const guest = (params.get('to') || '').trim().slice(0, 100) || invitation.defaultGuest;
document.querySelectorAll<HTMLElement>('[data-guest]').forEach(node => { node.textContent = guest; });
if (params.has('to') && guest !== invitation.defaultGuest) el<HTMLInputElement>('guest-name').value = guest;

const music = el<HTMLAudioElement>('music');
const musicControl = el<HTMLButtonElement>('music-control');
const video = document.querySelector<HTMLVideoElement>('#wedding-film');
const updateMusic = () => {
  musicControl.setAttribute('aria-label', music.paused ? 'Putar musik' : 'Jeda musik');
  musicControl.setAttribute('aria-pressed', String(!music.paused));
  musicControl.textContent = music.paused ? '♪' : 'Ⅱ';
};
if (invitation.audioUrl) {
  music.src = invitation.audioUrl;
  musicControl.addEventListener('click', () => {
    if (music.paused) void music.play().catch(updateMusic);
    else music.pause();
  });
  music.addEventListener('play', updateMusic);
  music.addEventListener('pause', updateMusic);
  music.addEventListener('error', () => { musicControl.hidden = true; });
}
video?.addEventListener('play', () => music.pause());
video?.addEventListener('error', () => { el('video-status').hidden = false; }, true);
setupInvitationMotion(() => {
  if (invitation.audioUrl) {
    musicControl.hidden = false;
    void music.play().catch(updateMusic);
  }
});
setupReadingMotion();

if (invitation.chapters.length) {
  let chapter = 0;
  const setChapter = (index: number) => {
    const previous = chapter;
    chapter = Math.max(0, Math.min(invitation.chapters.length - 1, index));
    const item = invitation.chapters[chapter];
    el('story-photo').innerHTML = photoMarkup(item.photo, 'Foto kisah cinta');
    el('story-title').textContent = item.title;
    el('story-copy').textContent = item.text;
    el('chapter-index').textContent = `${String(chapter + 1).padStart(2, '0')} / ${String(invitation.chapters.length).padStart(2, '0')}`;
    document.querySelectorAll<HTMLButtonElement>('[data-chapter]').forEach((button, i) => button.setAttribute('aria-pressed', String(i === chapter)));
    el<HTMLButtonElement>('story-prev').disabled = chapter === 0;
    el<HTMLButtonElement>('story-next').disabled = chapter === invitation.chapters.length - 1;
    if (previous !== chapter) animateChapter();
  };
  el('story-prev').addEventListener('click', () => setChapter(chapter - 1));
  el('story-next').addEventListener('click', () => setChapter(chapter + 1));
  document.querySelectorAll<HTMLButtonElement>('[data-chapter]').forEach(button => button.addEventListener('click', () => setChapter(Number(button.dataset.chapter))));
  setChapter(0);
}

const dialog = el<HTMLDialogElement>('lightbox');
const dialogImage = el<HTMLImageElement>('lightbox-image');
const previousPhoto = dialog.querySelector<HTMLButtonElement>('.lightbox-prev')!;
const nextPhoto = dialog.querySelector<HTMLButtonElement>('.lightbox-next')!;
let photoIndex = 0;
let photoList: Photo[] = [];
let returnFocus: HTMLElement | null = null;
function showPhoto() {
  const photo = photoList[photoIndex];
  dialogImage.src = photo.src;
  dialogImage.alt = photo.alt;
  el('lightbox-count').textContent = photoList.length > 1 ? `${photoIndex + 1} / ${photoList.length}` : '';
  previousPhoto.hidden = nextPhoto.hidden = photoList.length < 2;
}
function openPhoto(list: Photo[], index: number) {
  returnFocus = document.activeElement as HTMLElement;
  photoList = list;
  photoIndex = index;
  showPhoto();
  dialog.showModal();
  document.body.classList.add('modal-open');
  dialog.querySelector<HTMLButtonElement>('.lightbox-close')?.focus();
}
function changePhoto(delta: number) {
  photoIndex = (photoIndex + delta + photoList.length) % photoList.length;
  showPhoto();
}
dialog.querySelector('.lightbox-close')!.addEventListener('click', () => dialog.close());
previousPhoto.addEventListener('click', () => changePhoto(-1));
nextPhoto.addEventListener('click', () => changePhoto(1));
dialog.addEventListener('keydown', event => {
  if (photoList.length < 2) return;
  if (event.key === 'ArrowRight') changePhoto(1);
  if (event.key === 'ArrowLeft') changePhoto(-1);
});
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  document.body.classList.remove('modal-open');
  dialogImage.removeAttribute('src');
  returnFocus?.focus({ preventScroll: true });
});
document.querySelectorAll<HTMLButtonElement>('[data-photo]').forEach(button => button.addEventListener('click', () => openPhoto(invitation.photos, Number(button.dataset.photo))));
if (invitation.coverPhoto) {
  const coverPhoto = invitation.coverPhoto;
  el('hero-photo').addEventListener('click', () => openPhoto([coverPhoto], 0));
}

if (invitation.gift) {
  const gift = invitation.gift;
  const toggle = el<HTMLButtonElement>('gift-toggle');
  const content = el('gift-content');
  toggle.addEventListener('click', () => {
    content.hidden = !content.hidden;
    toggle.setAttribute('aria-expanded', String(!content.hidden));
    toggle.textContent = content.hidden ? 'Lihat rekening' : 'Tutup rekening';
  });
  el('gift-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(gift.account);
      el('gift-status').textContent = 'Nomor rekening disalin.';
    } catch {
      el('gift-status').textContent = 'Tidak dapat menyalin otomatis. Pilih nomor rekening di atas untuk menyalinnya.';
    }
  });
}

if (invitation.events.length) {
  const first = invitation.events.reduce((earliest, event) => Date.parse(event.start) < Date.parse(earliest.start) ? event : earliest);
  let timer: ReturnType<typeof setInterval> | undefined;
  function updateCountdown() {
    const values = countdownParts(first.start);
    for (const [name, value] of Object.entries(values)) {
      const node = document.querySelector(`[data-count="${name}"]`);
      if (node) node.textContent = String(value).padStart(2, '0');
    }
    if (Date.now() >= Date.parse(first.start)) {
      el('countdown-status').hidden = false;
      clearInterval(timer);
    }
  }
  if (Date.now() < Date.parse(first.start)) timer = setInterval(updateCountdown, 1000);
  updateCountdown();
}
document.querySelectorAll<HTMLButtonElement>('[data-calendar]').forEach(button => button.addEventListener('click', () => {
  const event = invitation.events[Number(button.dataset.calendar)];
  const contents = createCalendar(event, invitation.names);
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `wedding-${Number(button.dataset.calendar) + 1}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}));

const rsvpForm = el<HTMLFormElement>('rsvp-form');
const rsvpStatus = el('form-status');
const rsvpButton = rsvpForm.querySelector<HTMLButtonElement>('button[type=submit]')!;
rsvpForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (rsvpButton.disabled) return;
  if (!supabase) {
    rsvpStatus.textContent = 'Mode pratinjau. Konfirmasi belum dikirim.';
    return;
  }
  const form = new FormData(rsvpForm);
  const guestName = String(form.get('name') ?? '').trim();
  const attendance = form.get('attendance');
  const wish = String(form.get('wish') ?? '').trim();
  if (!guestName || guestName.length > 100 || wish.length > 1000 || (attendance !== 'attending' && attendance !== 'not-attending')) {
    rsvpStatus.textContent = 'Isi nama dan pilih status kehadiran.';
    return;
  }
  rsvpButton.disabled = true;
  rsvpForm.setAttribute('aria-busy', 'true');
  rsvpStatus.textContent = 'Mengirim konfirmasi…';
  try {
    await supabase.submit({ guest_name: guestName, attendance, wish });
    rsvpStatus.textContent = 'Terima kasih! Konfirmasi Anda sudah diterima.';
    rsvpForm.reset();
    el<HTMLInputElement>('guest-name').value = guestName;
  } catch {
    rsvpStatus.textContent = 'Konfirmasi belum dapat dipastikan. Silakan coba lagi nanti.';
  } finally {
    rsvpButton.disabled = false;
    rsvpForm.removeAttribute('aria-busy');
  }
});
