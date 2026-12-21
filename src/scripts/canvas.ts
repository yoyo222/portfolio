export type Point = [number, number];

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface Palette {
  ink: string;
  graphite: string;
  rule: string;
  paper: string;
  plate: string;
  accent: string;
}

export function readPalette(el: Element): Palette {
  const style = getComputedStyle(el);
  const get = (name: string) => style.getPropertyValue(name).trim();
  return { ink: get('--ink'), graphite: get('--graphite'), rule: get('--rule'), paper: get('--paper'), plate: get('--plate'), accent: get('--accent') };
}

/** A canvas kept at device resolution, with its palette refreshed when the theme changes. */
export class Surface {
  ctx: CanvasRenderingContext2D;
  width = 0;
  height = 0;
  palette: Palette;

  constructor(readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.palette = readPalette(canvas);
  }

  resize() {
    const ratio = window.devicePixelRatio || 1;
    const { width, height } = this.canvas.getBoundingClientRect();
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.palette = readPalette(this.canvas);
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  line(points: Point[], close = false) {
    if (points.length < 2) return;
    const { ctx } = this;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    if (close) ctx.closePath();
    ctx.stroke();
  }

  dot(p: Point, r: number) {
    this.ctx.beginPath();
    this.ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
  }
}

/**
 * Calls frame(seconds, dt) on every animation frame while the element is on screen.
 * With reduced motion, or while paused, it draws once whenever something changes.
 */
export function run(
  surface: Surface,
  frame: (time: number, dt: number) => void,
  options: { animate?: () => boolean } = {},
) {
  const animate = options.animate ?? (() => !reducedMotion());
  let visible = false;
  let last = 0;
  let time = 0;
  let raf = 0;

  const loop = (now: number) => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (animate()) time += dt;
    frame(time, animate() ? dt : 0);
    if (animate()) raf = requestAnimationFrame(loop);
  };
  const wake = () => {
    last = 0;
    if (!raf) raf = requestAnimationFrame(loop);
  };
  const layout = () => {
    surface.resize();
    wake();
  };

  new ResizeObserver(layout).observe(surface.canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(surface.canvas);
  document.addEventListener('visibilitychange', wake);
  document.addEventListener('themechange', () => {
    surface.palette = readPalette(surface.canvas);
    wake();
  });
  return { wake };
}
