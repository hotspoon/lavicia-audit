import './styles/main.css';
import './styles/motion.css';
import {
  setupHeroZoom,
  setupInvitationMotion,
  setupReadingMotion,
} from './motion/invitation-motion';
import { InvitationApp } from './components/invitation-app';
import { invitation } from './data/invitation';
import { setupGift } from './features/gift';
import { setupGallery } from './features/gallery';
import { setupLoveStory } from './features/love-story';
import { setupRsvp } from './features/rsvp';
import { downloadCalendar } from './utils/calendar';
import { startCountdown } from './utils/countdown';
import { getGuestName, hasGuestName } from './utils/guest';
import { supabase } from './utils/supabase';

async function bootstrap() {
  const root = document.querySelector<HTMLDivElement>('#app')!;
  const app = new InvitationApp();
  root.replaceChildren(app);
  await app.updateComplete;

  const element = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const guest = getGuestName(location.search);

  if (hasGuestName(location.search)) {
    element<HTMLInputElement>('guest-name').value = guest;
  }

  const music = element<HTMLAudioElement>('music');
  const musicControl = element<HTMLButtonElement>('music-control');

  if (invitation.audioUrl) {
    music.src = invitation.audioUrl;
    musicControl.addEventListener('click', () => {
      if (music.paused) {
        void music.play().catch(() => {});
      } else {
        music.pause();
      }
    });
    music.addEventListener('play', () => {
      musicControl.setAttribute('aria-label', 'Pause music');
      musicControl.textContent = '♫';
    });
    music.addEventListener('pause', () => {
      musicControl.setAttribute('aria-label', 'Play music');
      musicControl.textContent = '♪';
    });
  }

  setupHeroZoom();
  setupReadingMotion();
  setupInvitationMotion(() => {
    if (invitation.audioUrl) {
      musicControl.hidden = false;
      void music.play().catch(() => {});
    }
  });

  setupLoveStory(invitation.chapters);
  setupGallery(invitation.photos);
  setupGift(invitation.gift);
  setupRsvp(supabase);

  startCountdown(invitation.eventDate);
  element<HTMLButtonElement>('remind-event').addEventListener('click', () => {
    downloadCalendar(invitation.eventDate, invitation.venue);
  });
}

void bootstrap();
