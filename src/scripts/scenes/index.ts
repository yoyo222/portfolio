/** Loads each card's scene only when the page has one. */
const scenes = {
  city: () => import('./city'),
  track: () => import('./track'),
  macropad: () => import('./macropad'),
  level: () => import('./level'),
};

export function mountAll() {
  for (const root of document.querySelectorAll<HTMLElement>('[data-scene]')) {
    const load = scenes[root.dataset.scene as keyof typeof scenes];
    load?.().then((scene) => scene.mount(root));
  }
}
