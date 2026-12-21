import { Surface, reducedMotion, run, type Palette } from '../canvas';

/**
 * A small renderer for the 3D drawings on the cards: orthographic projection, flat shading with a
 * light fixed to the camera, back faces culled, and painter's order per part.
 * World axes: +x right, +y towards the viewer, +z up.
 */

export type V3 = [number, number, number];
export type RGB = [number, number, number];
export type Colors = Record<string, RGB> & { line: RGB };

export interface Face {
  pts: V3[];
  normal: V3;
  tint: string;
  /** Drawn from both sides, e.g. a thin band. */
  both?: boolean;
}

/** Something drawn as one unit, in order of its anchor's depth. */
export interface Part {
  at: V3;
  /** Lower layers are drawn first, whatever their depth (ground, then markings, then objects). */
  layer?: number;
  faces?: Face[];
  draw?: (ctx: CanvasRenderingContext2D, cam: Camera) => void;
}

export interface Camera {
  cos: number;
  sin: number;
  cp: number;
  sp: number;
  scale: number;
  cx: number;
  cy: number;
}

// Vectors and colours

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const times = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (v: V3): V3 => {
  const n = Math.hypot(...v) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const centroid = (pts: V3[]): V3 => times(pts.reduce(add, [0, 0, 0]), 1 / pts.length);

export const hex = (value: string): RGB => {
  const h = value.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as RGB;
};
export const mix = (a: RGB, b: RGB, f: number): RGB => a.map((v, i) => v + (b[i] - v) * f) as RGB;
export const css = (c: RGB, alpha = 1) => `rgb(${c.map((v) => Math.round(v)).join(' ')} / ${alpha})`;

export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ease = (t: number) => t * t * (3 - 2 * t);

/** Colours every scene shares, read from the page's palette. */
export function tones(p: Palette) {
  const paper = hex(p.paper);
  const graphite = hex(p.graphite);
  const dark = paper[0] + paper[1] + paper[2] < 384;
  return {
    paper,
    graphite,
    ink: hex(p.ink),
    accent: hex(p.accent),
    dark,
    ground: mix(paper, graphite, dark ? 0.12 : 0.07),
    edge: mix(paper, graphite, dark ? 0.2 : 0.3),
  };
}

// Solids

/** Faces from polygons; each normal points away from the solid's centre (Newell's method). */
export function solid(polys: V3[][], tint: string | ((normal: V3) => string)): Face[] {
  const middle = centroid(polys.flat());
  return polys.map((pts) => {
    let n: V3 = [0, 0, 0];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      n = add(n, [(p[1] - q[1]) * (p[2] + q[2]), (p[2] - q[2]) * (p[0] + q[0]), (p[0] - q[0]) * (p[1] + q[1])]);
    });
    n = unit(n);
    if (dot(n, sub(centroid(pts), middle)) < 0) n = times(n, -1);
    return { pts, normal: n, tint: typeof tint === 'string' ? tint : tint(n) };
  });
}

/** A prism: a convex polygon and its copy moved by dir, joined by quads. */
export function extrude(base: V3[], dir: V3, tint: string, cap?: string): Face[] {
  const top = base.map((p) => add(p, dir));
  const sides = base.map((p, i) => {
    const j = (i + 1) % base.length;
    return [p, base[j], top[j], top[i]];
  });
  const n = unit(dir);
  return solid([base, top, ...sides], (normal) => (cap && Math.abs(dot(normal, n)) > 0.99 ? cap : tint));
}

/** An axis-aligned box from its centre and half sizes; `top` colours the upward face. */
export function cuboid(c: V3, half: V3, tint: string, top?: string): Face[] {
  const [x, y, z] = c;
  const [a, b, h] = half;
  const base: V3[] = [
    [x - a, y - b, z - h],
    [x + a, y - b, z - h],
    [x + a, y + b, z - h],
    [x - a, y + b, z - h],
  ];
  return solid(
    [base, base.map((p) => add(p, [0, 0, 2 * h])), ...base.map((p, i) => {
      const q = base[(i + 1) % 4];
      return [p, q, add(q, [0, 0, 2 * h]), add(p, [0, 0, 2 * h])];
    })],
    (n) => (top && n[2] > 0.99 ? top : tint),
  );
}

/** A square frustum on the ground plane at height z: half size b at the bottom, t at the top. */
export function frustum(x: number, y: number, z: number, b: number, t: number, h: number, tint: string, top?: string): Face[] {
  const ring = (s: number, zz: number): V3[] => [
    [x - s, y - s, zz],
    [x + s, y - s, zz],
    [x + s, y + s, zz],
    [x - s, y + s, zz],
  ];
  const lo = ring(b, z);
  const hi = ring(Math.max(t, 1e-3), z + h);
  return solid([lo, hi, ...lo.map((p, i) => [p, lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]])], (n) =>
    top && n[2] > 0.99 ? top : tint,
  );
}

/** Points on a circle of radius r around c, in the plane spanned by u and v. */
export function circle(c: V3, u: V3, v: V3, r: number, n: number): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return add(c, add(times(u, r * Math.cos(a)), times(v, r * Math.sin(a))));
  });
}

/** Turn faces by `angle` about the vertical axis through the origin, then move them by `offset`. */
export function place(faces: Face[], angle: number, offset: V3): Face[] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const turn = ([x, y, z]: V3): V3 => [x * c - y * s, x * s + y * c, z];
  return faces.map((f) => ({ ...f, pts: f.pts.map((p) => add(turn(p), offset)), normal: turn(f.normal) }));
}

// Camera and drawing

export function camera(yaw: number, pitch: number, scale: number, cx: number, cy: number): Camera {
  return { cos: Math.cos(yaw), sin: Math.sin(yaw), cp: Math.cos(pitch), sp: Math.sin(pitch), scale, cx, cy };
}

export const rotate = (c: Camera, [x, y, z]: V3): V3 => [x * c.cos - y * c.sin, x * c.sin + y * c.cos, z];

export function project(c: Camera, p: V3): [number, number] {
  const [xr, yr, z] = rotate(c, p);
  return [c.cx + c.scale * xr, c.cy + c.scale * (yr * c.sp - z * c.cp)];
}

/** Larger is nearer the viewer. */
export function depth(c: Camera, p: V3) {
  const [, yr, z] = rotate(c, p);
  return yr * c.cp + z * c.sp;
}

const LIGHT = unit([-0.55, 0.45, 1]);

export function path(ctx: CanvasRenderingContext2D, pts: [number, number][], close = true) {
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
  if (close) ctx.closePath();
}

/** Draws a face if it faces the camera; returns whether it did. */
export function drawFace(ctx: CanvasRenderingContext2D, c: Camera, face: Face, colors: Colors, alpha = 1): boolean {
  let n = rotate(c, face.normal);
  if (n[1] * c.cp + n[2] * c.sp <= 0.001) {
    if (!face.both) return false;
    n = times(n, -1);
  }
  const light = Math.max(0, dot(n, LIGHT));
  const fill = mix([0, 0, 0], colors[face.tint], 0.72 + 0.28 * light);
  path(ctx, face.pts.map((p) => project(c, p)));
  ctx.fillStyle = css(fill, alpha);
  ctx.fill();
  ctx.strokeStyle = css(mix(fill, colors.line, 0.18), alpha);
  ctx.lineWidth = 0.6;
  ctx.stroke();
  return true;
}

export function render(ctx: CanvasRenderingContext2D, c: Camera, parts: Part[], colors: Colors) {
  const order = parts
    .map((part) => ({ part, d: depth(c, part.at) }))
    .sort((a, b) => (a.part.layer ?? 1) - (b.part.layer ?? 1) || a.d - b.d);
  for (const { part } of order) {
    if (part.draw) part.draw(ctx, c);
    if (!part.faces) continue;
    const faces = part.faces.map((f) => ({ f, d: depth(c, centroid(f.pts)) })).sort((a, b) => a.d - b.d);
    for (const { f } of faces) drawFace(ctx, c, f, colors);
  }
}

/** A line through 3D points. */
export function line3(ctx: CanvasRenderingContext2D, c: Camera, pts: V3[], close = false) {
  path(ctx, pts.map((p) => project(c, p)), close);
}

/**
 * Draw flat content on a plane: local (0, 0)..(w, h) maps to origin..origin + u + v.
 * Orthographic projection keeps parallelograms, so the mapping is exact.
 */
export function onPlane(
  ctx: CanvasRenderingContext2D,
  c: Camera,
  origin: V3,
  u: V3,
  v: V3,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const o = project(c, origin);
  const pu = project(c, add(origin, u));
  const pv = project(c, add(origin, v));
  ctx.save();
  ctx.transform((pu[0] - o[0]) / w, (pu[1] - o[1]) / w, (pv[0] - o[0]) / h, (pv[1] - o[1]) / h, o[0], o[1]);
  draw(ctx);
  ctx.restore();
}

// Mounting

export interface View {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Seconds of animation; with reduced motion, the scene's still moment. */
  time: number;
  yaw: number;
  palette: Palette;
  /** A camera fitted so the bounds stay inside the canvas at every yaw the scene can reach. */
  cam: Camera;
}

export interface StageOptions {
  yaw: number;
  pitch: number;
  /** Radians per second of continuous turning. */
  spin?: number;
  /** Amplitude of a slow back-and-forth turn, in radians. */
  sway?: number;
  /** Points that must stay in view. */
  bounds: V3[];
  margin?: number;
  /** How far a drag can turn a swaying scene either way, in radians. */
  drag?: number;
  /** The moment shown, unmoving, when motion is reduced. */
  still?: number;
}

export function stage(root: HTMLElement, o: StageOptions, draw: (view: View) => void) {
  const canvas = root.querySelector('canvas')!;
  const surface = new Surface(canvas);
  const free = Boolean(o.spin);
  const drag = o.drag ?? 0.9;
  let offset = 0;
  let dragging = false;
  let lastX = 0;
  let fitted = { w: 0, h: 0, scale: 1, cx: 0, cy: 0 };

  const fit = (w: number, h: number) => {
    const reach = (o.sway ?? 0) + drag;
    const yaws = Array.from({ length: 24 }, (_, i) => (free ? (i / 24) * Math.PI * 2 : o.yaw - reach + (2 * reach * i) / 23));
    let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const yaw of yaws) {
      const c = camera(yaw, o.pitch, 1, 0, 0);
      for (const p of o.bounds) {
        const [x, y] = project(c, p);
        [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)];
      }
    }
    const m = o.margin ?? 0.9;
    const scale = Math.min((w * m) / (x1 - x0), (h * m) / (y1 - y0));
    fitted = { w, h, scale, cx: w / 2 - (scale * (x0 + x1)) / 2, cy: h / 2 - (scale * (y0 + y1)) / 2 };
  };

  const frame = (seconds: number) => {
    const time = reducedMotion() ? (o.still ?? 0) : seconds;
    const { ctx, width: w, height: h } = surface;
    if (w !== fitted.w || h !== fitted.h) fit(w, h);
    surface.clear();
    const yaw = o.yaw + offset + (reducedMotion() ? 0 : o.spin ? o.spin * time : (o.sway ?? 0) * Math.sin(time * 0.3));
    const cam = camera(yaw, o.pitch, fitted.scale, fitted.cx, fitted.cy);
    draw({ ctx, w, h, time, yaw, palette: surface.palette, cam });
  };

  const { wake } = run(surface, frame);

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    offset += (event.clientX - lastX) * 0.008;
    if (!free) offset = Math.max(-drag, Math.min(drag, offset));
    lastX = event.clientX;
    wake();
  });
  const release = () => (dragging = false);
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
}
