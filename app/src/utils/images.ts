import rawManifest from '../data/image-manifest';

type Variant = { src: string; width: number; height: number; bytes: number };
type ImageEntry = { width: number; height: number; variants: Variant[]; placeholder?: string };
const manifest: Record<string, ImageEntry> = rawManifest;
function entry(name: string): ImageEntry {
  const image = manifest[name];
  if (!image) throw new Error('Missing optimized image: '+name);
  return image;
}
const variantAt = (image: ImageEntry, width: number) =>
  image.variants.find(variant => variant.width >= width) ?? image.variants[image.variants.length - 1];
const srcset = (image: ImageEntry) => image.variants.map(v => v.src+' '+v.width+'w').join(', ');
export const imageSizes = {
  // These sizes match the invitation's narrow content column.
  // Lightbox uses a separate, larger source policy.
  cover: '200px',
  hero: '320px',
  couple: '(max-width: 767px) 44vw, (max-width: 1024px) 190px, clamp(160px, 12vw, 235px)',
  story: '(max-width: 767px) 72vw, (max-width: 1024px) 300px, clamp(250px, 20vw, 370px)',
  gallery: '(max-width: 767px) 47vw, (max-width: 1024px) 190px, clamp(165px, 12vw, 240px)',
  section: '(max-width: 767px) 90vw, (max-width: 1024px) 380px, clamp(320px, 24vw, 455px)',
  lightbox: '(max-width: 767px) calc(100vw - 78px), 85vw',
};

type Options = { alt?: string; className?: string; id?: string; sizes?: string; priority?: boolean; placeholder?: boolean };
export type OptimizedImage = {
  alt: string;
  className: string;
  id?: string;
  width: number;
  height: number;
  sizes: string;
  src: string;
  srcset: string;
  loading: 'eager' | 'lazy';
  fetchpriority: 'high' | 'auto';
  placeholder?: string;
};

export function optimizedImage(name: string, options: Options = {}) {
  const image = entry(name);
  const sizes = options.sizes ?? imageSizes.section;
  const fallback = variantAt(image, 640);
  return {
    alt: options.alt ?? '',
    className: `${options.className ?? ''}${options.placeholder ? ' image-placeholder' : ''}`,
    id: options.id,
    width: image.width,
    height: image.height,
    sizes,
    src: fallback.src,
    srcset: srcset(image),
    loading: options.priority ? 'eager' : 'lazy',
    fetchpriority: options.priority ? 'high' : 'auto',
    placeholder: options.placeholder ? image.placeholder : undefined,
  } satisfies OptimizedImage;
}

export function updateImage(element: HTMLImageElement, name: string, sizes: string, priority = false) {
  const image = entry(name);
  element.width = image.width;
  element.height = image.height;
  element.sizes = sizes;
  element.loading = priority ? 'eager' : 'lazy';
  element.setAttribute('fetchpriority', priority ? 'high' : 'auto');
  element.decoding = 'async';
  element.srcset = srcset(image);
  element.src = variantAt(image, priority ? 960 : 640).src;
  element.classList.remove('image-loaded');
  bindImageLoadState(element);
  if (image.placeholder && element.classList.contains('image-placeholder')) {
    element.style.setProperty('--image-placeholder', `url('${image.placeholder}')`);
  }
}

export function bindImageLoadState(element: HTMLImageElement) {
  const markLoaded = () => element.classList.add('image-loaded');
  if (element.complete) {
    markLoaded();
  } else {
    element.addEventListener('load', markLoaded, { once: true });
  }
}

// Density variants for CSS background layers. The width is tailored
// to each layer; the largest original is never upscaled.
export function backgroundImage(name: string, normalWidth: number, retinaWidth: number) {
  const image = entry(name);
  const normal = variantAt(image, normalWidth);
  const retina = variantAt(image, retinaWidth);
  if (normal.src === retina.src) return `url('${normal.src}')`;
  return `image-set(url('${normal.src}') 1x, url('${retina.src}') 2x)`;
}

export function loadDeferredBackgrounds() {
  const targets = document.querySelectorAll<HTMLElement>('[data-background]');
  function load(element: HTMLElement) {
    const key = element.dataset.background;
    if (key) element.style.setProperty('--closing-photo', backgroundImage(key, 640, 1280));
  }
  if (!('IntersectionObserver' in window)) { targets.forEach(load); return; }
  const observer = new IntersectionObserver(entries => {
    for (const item of entries) if (item.isIntersecting) {
      load(item.target as HTMLElement);
      observer.unobserve(item.target);
    }
  }, { rootMargin: '600px 0px' });
  targets.forEach(target => observer.observe(target));
}
