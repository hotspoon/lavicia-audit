import { asset } from '../data/invitation';
import { animateChapter } from '../motion/invitation-motion';

type Chapter = {
  title: string;
  image: string;
  text: string;
};

export function setupLoveStory(chapters: readonly Chapter[]) {
  let currentChapter = 0;

  const storyImage = document.getElementById('story-image') as HTMLImageElement;
  const storyTitle = document.getElementById('story-title')!;
  const storyCopy = document.getElementById('story-copy')!;
  const previous = document.getElementById('story-prev') as HTMLButtonElement;
  const next = document.getElementById('story-next') as HTMLButtonElement;

  function setChapter(index: number) {
    const previousChapter = currentChapter;
    currentChapter = Math.max(0, Math.min(chapters.length - 1, index));
    const chapter = chapters[currentChapter];

    storyImage.src = asset(chapter.image);
    storyTitle.textContent = chapter.title;
    storyCopy.textContent = chapter.text;

    document.querySelectorAll<HTMLButtonElement>('[data-chapter]').forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === currentChapter));
      button.tabIndex = i === currentChapter ? 0 : -1;
    });

    previous.disabled = currentChapter === 0;
    next.disabled = currentChapter === chapters.length - 1;

    if (currentChapter !== previousChapter) {
      animateChapter(currentChapter > previousChapter ? 1 : -1);
    }
  }

  previous.addEventListener('click', () => setChapter(currentChapter - 1));
  next.addEventListener('click', () => setChapter(currentChapter + 1));

  document.querySelectorAll<HTMLButtonElement>('[data-chapter]').forEach(button => {
    button.addEventListener('click', () => setChapter(Number(button.dataset.chapter)));
    button.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

      event.preventDefault();
      setChapter(currentChapter + (event.key === 'ArrowRight' ? 1 : -1));
      document.querySelector<HTMLButtonElement>(`[data-chapter="${currentChapter}"]`)?.focus();
    });
  });

  setChapter(0);
}
