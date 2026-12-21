import { asset } from '../data/invitation';

export function setupGallery(photos: readonly string[]) {
  const dialog = document.getElementById('lightbox') as HTMLDialogElement;
  const dialogImage = document.getElementById('lightbox-image') as HTMLImageElement;
  const count = document.getElementById('lightbox-count')!;
  const previous = dialog.querySelector<HTMLButtonElement>('.lightbox-prev')!;
  const next = dialog.querySelector<HTMLButtonElement>('.lightbox-next')!;
  let photoIndex = 0;
  let returnFocus: HTMLElement | null = null;

  function showPhoto() {
    dialogImage.src = asset(photos[photoIndex]);
    count.textContent = photos.length > 1 ? `${photoIndex + 1} / ${photos.length}` : '';
    previous.hidden = next.hidden = photos.length < 2;
  }

  function changePhoto(delta: number) {
    photoIndex = (photoIndex + delta + photos.length) % photos.length;
    showPhoto();
  }

  function closePhoto() {
    dialog.close();
  }

  document.querySelectorAll<HTMLButtonElement>('[data-photo]').forEach(button => {
    button.addEventListener('click', () => {
      returnFocus = document.activeElement as HTMLElement;
      photoIndex = Number(button.dataset.photo);
      showPhoto();
      dialog.showModal();
      document.body.classList.add('modal-open');
      dialog.querySelector<HTMLButtonElement>('.lightbox-close')?.focus();
    });
  });

  dialog.querySelector('.lightbox-close')!.addEventListener('click', closePhoto);
  previous.addEventListener('click', () => changePhoto(-1));
  next.addEventListener('click', () => changePhoto(1));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closePhoto();
  });
  dialog.addEventListener('keydown', event => {
    if (photos.length < 2) return;
    if (event.key === 'ArrowRight') changePhoto(1);
    if (event.key === 'ArrowLeft') changePhoto(-1);
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    returnFocus?.focus({ preventScroll: true });
  });
}
