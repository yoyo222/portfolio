interface Item {
  src: string;
  poster?: string;
  video: boolean;
  alt: string;
  caption: string;
}

interface Album {
  items: Item[];
  /** Where focus goes back to when the lightbox closes. */
  opener: HTMLElement;
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]')!;
const stage = dialog.querySelector<HTMLElement>('[data-media]')!;
const caption = dialog.querySelector<HTMLElement>('[data-caption]')!;
const count = dialog.querySelector<HTMLElement>('[data-count]')!;
const prev = dialog.querySelector<HTMLButtonElement>('[data-prev]')!;
const next = dialog.querySelector<HTMLButtonElement>('[data-next]')!;

/** The album open in the lightbox. */
let shown: Album | null = null;
let index = 0;

function render() {
  const album = shown!;
  const item = album.items[index];
  let media: HTMLImageElement | HTMLVideoElement;
  if (item.video) {
    media = document.createElement('video');
    media.src = item.src;
    if (item.poster) media.poster = item.poster;
    media.controls = true;
    media.playsInline = true;
    media.muted = true;
    media.preload = 'metadata';
    media.setAttribute('aria-label', item.alt);
    if (!reduced.matches) media.autoplay = true;
  } else {
    media = document.createElement('img');
    media.src = item.src;
    media.alt = item.alt;
    media.decoding = 'async';
  }
  stage.replaceChildren(media);
  caption.textContent = item.caption;
  const many = album.items.length > 1;
  count.textContent = many ? `${index + 1} / ${album.items.length}` : '';
  prev.hidden = next.hidden = !many;
}

function step(delta: number) {
  if (!shown || shown.items.length < 2) return;
  index = (index + delta + shown.items.length) % shown.items.length;
  render();
}

function openAlbum(items: Item[], at: number, opener: HTMLElement) {
  shown = { items, opener };
  index = at;
  render();
  dialog.showModal();
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-album]')) {
  const items = JSON.parse(button.dataset.album!) as Item[];
  button.addEventListener('click', () => openAlbum(items, 0, button));
  // Pictures on the same card open the album at their own item.
  for (const shot of button.closest('.entry')?.querySelectorAll<HTMLButtonElement>('[data-shot]') ?? []) {
    shot.addEventListener('click', () => openAlbum(items, Number(shot.dataset.shot), shot));
  }
}

prev.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close());

dialog.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') step(-1);
  else if (event.key === 'ArrowRight') step(1);
});

// Clicking the dark area around the media closes the album.
dialog.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  if (target === dialog || target.hasAttribute('data-backdrop') || target === stage) dialog.close();
});

let start: { x: number; y: number } | null = null;
stage.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse') start = { x: event.clientX, y: event.clientY };
});
stage.addEventListener('pointerup', (event) => {
  if (!start) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  start = null;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
});

dialog.addEventListener('close', () => {
  stage.replaceChildren();
  shown?.opener.focus();
  shown = null;
});

export {};
