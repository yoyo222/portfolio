import type { Palette } from '../canvas';
import { css, drawFace as shadeFace, hex, mix, project, random, stage, unit, type Camera, type V3, type RGB } from './engine';

/**
 * A turntable city block for the AR Historical Viewer entry. The phone in front shows the same
 * block as an old town, drawn with the same camera so the two line up like an AR overlay.
 */

type Tint = 'wall' | 'top' | 'glass' | 'roof' | 'roofDark' | 'edge' | 'ground';

interface Face {
  pts: V3[];
  normal: V3;
  tint: Tint;
  /** Floors drawn as lines on a wall. */
  floors?: boolean;
}

interface Obj {
  x: number;
  y: number;
  faces: Face[];
  tree?: number;
}

interface Colors {
  ground: RGB;
  edge: RGB;
  road: RGB;
  wall: RGB;
  top: RGB;
  glass: RGB;
  roof: RGB;
  roofDark: RGB;
  tree: RGB;
  trunk: RGB;
  line: RGB;
}

const PITCH = 0.6;
const BLOCK = 2.3;
const ROAD = 0.55;
const HALF = (3 * BLOCK + 2 * ROAD) / 2;
const EDGE = HALF + 0.3;
const TURN = (2 * Math.PI) / 90; // one turn every 90 s

function box(x: number, y: number, w: number, d: number, z0: number, h: number, tint: Tint, top: Tint | null, floors = false): Face[] {
  const [x0, x1, y0, y1, z1] = [x - w / 2, x + w / 2, y - d / 2, y + d / 2, z0 + h];
  const faces: Face[] = [
    { pts: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], normal: [0, 1, 0], tint, floors },
    { pts: [[x1, y0, z0], [x0, y0, z0], [x0, y0, z1], [x1, y0, z1]], normal: [0, -1, 0], tint, floors },
    { pts: [[x1, y1, z0], [x1, y0, z0], [x1, y0, z1], [x1, y1, z1]], normal: [1, 0, 0], tint, floors },
    { pts: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], normal: [-1, 0, 0], tint, floors },
  ];
  if (top) faces.push({ pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], normal: [0, 0, 1], tint: top });
  return faces;
}

/** A gable roof on a w×d footprint, ridge along the longer side. */
function gable(x: number, y: number, w: number, d: number, z: number, rise: number, tint: Tint): Face[] {
  const o = 0.07;
  const zr = z + rise;
  if (w >= d) {
    const [x0, x1, y0, y1] = [x - w / 2 - o, x + w / 2 + o, y - d / 2 - o, y + d / 2 + o];
    return [
      { pts: [[x0, y1, z], [x1, y1, z], [x1, y, zr], [x0, y, zr]], normal: unit([0, rise, d / 2 + o]), tint },
      { pts: [[x1, y0, z], [x0, y0, z], [x0, y, zr], [x1, y, zr]], normal: unit([0, -rise, d / 2 + o]), tint },
      { pts: [[x + w / 2, y1 - o, z], [x + w / 2, y0 + o, z], [x + w / 2, y, zr]], normal: [1, 0, 0], tint: 'wall' },
      { pts: [[x - w / 2, y0 + o, z], [x - w / 2, y1 - o, z], [x - w / 2, y, zr]], normal: [-1, 0, 0], tint: 'wall' },
    ];
  }
  const [x0, x1, y0, y1] = [x - w / 2 - o, x + w / 2 + o, y - d / 2 - o, y + d / 2 + o];
  return [
    { pts: [[x1, y1, z], [x1, y0, z], [x, y0, zr], [x, y1, zr]], normal: unit([rise, 0, w / 2 + o]), tint },
    { pts: [[x0, y0, z], [x0, y1, z], [x, y1, zr], [x, y0, zr]], normal: unit([-rise, 0, w / 2 + o]), tint },
    { pts: [[x0 + o, y + d / 2, z], [x1 - o, y + d / 2, z], [x, y + d / 2, zr]], normal: [0, 1, 0], tint: 'wall' },
    { pts: [[x1 - o, y - d / 2, z], [x0 + o, y - d / 2, z], [x, y - d / 2, zr]], normal: [0, -1, 0], tint: 'wall' },
  ];
}

/** A hipped roof: a square frustum from half-size b at z to half-size t at z + rise. */
function hip(x: number, y: number, b: number, t: number, z: number, rise: number, tint: Tint): Face[] {
  const zt = z + rise;
  const s = b - t;
  return [
    { pts: [[x - b, y + b, z], [x + b, y + b, z], [x + t, y + t, zt], [x - t, y + t, zt]], normal: unit([0, rise, s]), tint },
    { pts: [[x + b, y - b, z], [x - b, y - b, z], [x - t, y - t, zt], [x + t, y - t, zt]], normal: unit([0, -rise, s]), tint },
    { pts: [[x + b, y + b, z], [x + b, y - b, z], [x + t, y - t, zt], [x + t, y + t, zt]], normal: unit([rise, 0, s]), tint },
    { pts: [[x - b, y - b, z], [x - b, y + b, z], [x - t, y + t, zt], [x - t, y - t, zt]], normal: unit([-rise, 0, s]), tint },
    { pts: [[x - t, y - t, zt], [x + t, y - t, zt], [x + t, y + t, zt], [x - t, y + t, zt]], normal: [0, 0, 1], tint },
  ];
}

/** Lot centres: a 3×3 grid of blocks, each split into 2×2 lots. */
function lots() {
  const out: { x: number; y: number; ring: number; landmark: boolean }[] = [];
  for (let bi = 0; bi < 3; bi++)
    for (let bj = 0; bj < 3; bj++)
      for (let li = 0; li < 2; li++)
        for (let lj = 0; lj < 2; lj++) {
          const x = -HALF + bi * (BLOCK + ROAD) + (li + 0.5) * (BLOCK / 2);
          const y = -HALF + bj * (BLOCK + ROAD) + (lj + 0.5) * (BLOCK / 2);
          // The landmark sits where the phone sees it in the first frame.
          const landmark = bi === 2 && bj === 1 && li === 0 && lj === 0;
          out.push({ x, y, ring: Math.max(Math.abs(bi - 1), Math.abs(bj - 1)), landmark });
        }
  return out;
}

function present(): Obj[] {
  const rand = random(7);
  return lots().flatMap(({ x, y, ring, landmark }): Obj[] => {
    if (landmark) return [{ x, y, faces: box(x, y, 0.9, 0.9, 0, 3.2, 'glass', 'top', true) }];
    if (rand() < 0.13) return [{ x: x - 0.2, y, faces: [], tree: 0.26 }, { x: x + 0.22, y: y + 0.15, faces: [], tree: 0.22 }];
    const w = 0.68 + rand() * 0.27;
    const d = 0.68 + rand() * 0.27;
    const h = 0.5 + rand() * 1.1 + (ring === 0 ? 1.1 : ring === 1 ? 0.3 : 0) + (rand() < 0.15 ? 0.9 : 0);
    return [{ x, y, faces: box(x, y, w, d, 0, h, 'wall', 'top', h > 0.9) }];
  });
}

function past(): Obj[] {
  const rand = random(11);
  return lots().flatMap(({ x, y, landmark }): Obj[] => {
    if (landmark) {
      // A three-tier pagoda where the tower stands today.
      const faces: Face[] = [...box(x, y, 0.62, 0.62, 0, 0.1, 'edge', 'top')];
      let z = 0.1;
      for (const [b, h] of [[0.27, 0.34], [0.22, 0.3], [0.17, 0.28]]) {
        faces.push(...box(x, y, 2 * b, 2 * b, z, h, 'wall', null), ...hip(x, y, b + 0.17, b * 0.35, z + h, 0.15, 'roofDark'));
        z += h + 0.15;
      }
      faces.push(...box(x, y, 0.03, 0.03, z, 0.35, 'roofDark', 'roofDark'));
      return [{ x, y, faces }];
    }
    if (rand() < 0.22) return [{ x: x + (rand() - 0.5) * 0.3, y: y + (rand() - 0.5) * 0.3, faces: [], tree: 0.24 + rand() * 0.08 }];
    const long = rand() < 0.5;
    const w = long ? 0.85 : 0.6;
    const d = long ? 0.55 : 0.8;
    const h = 0.3 + rand() * 0.12;
    return [{ x, y, faces: [...box(x, y, w, d, 0, h, 'wall', null), ...gable(x, y, w, d, h, 0.26, 'roof')] }];
  });
}

const SCENES = { present: present(), past: past() };
const SLAB = box(0, 0, 2 * EDGE, 2 * EDGE, -0.28, 0.28, 'edge', 'ground');

function colors(p: Palette, scene: 'present' | 'past'): Colors {
  const paper = hex(p.paper);
  const graphite = hex(p.graphite);
  const dark = paper[0] + paper[1] + paper[2] < 384;
  if (scene === 'present')
    return {
      ground: mix(paper, graphite, dark ? 0.12 : 0.07),
      edge: mix(paper, graphite, dark ? 0.2 : 0.3),
      road: mix(paper, graphite, dark ? 0.05 : 0.17),
      wall: mix(paper, graphite, dark ? 0.26 : 0.17),
      top: mix(paper, graphite, dark ? 0.42 : 0.04),
      glass: mix(paper, hex(p.accent), dark ? 0.45 : 0.4),
      roof: mix(paper, graphite, 0.5),
      roofDark: mix(paper, graphite, 0.6),
      tree: dark ? [92, 128, 98] : [143, 178, 145],
      trunk: graphite,
      line: hex(p.ink),
    };
  return dark
    ? {
        ground: [64, 55, 42],
        edge: [46, 39, 30],
        road: [80, 68, 51],
        wall: [122, 104, 80],
        top: [138, 119, 92],
        glass: [122, 104, 80],
        roof: [150, 98, 64],
        roofDark: [118, 74, 50],
        tree: [112, 128, 76],
        trunk: [86, 66, 44],
        line: [236, 222, 196],
      }
    : {
        ground: [236, 223, 196],
        edge: [204, 182, 140],
        road: [222, 204, 166],
        wall: [244, 234, 213],
        top: [248, 241, 226],
        glass: [244, 234, 213],
        roof: [139, 94, 60],
        roofDark: [104, 68, 44],
        tree: [143, 157, 99],
        trunk: [107, 81, 52],
        line: [90, 70, 48],
      };
}

function drawFace(ctx: CanvasRenderingContext2D, c: Camera, face: Face, col: Colors) {
  if (!shadeFace(ctx, c, face, col as unknown as Record<string, RGB> & { line: RGB })) return;
  if (!face.floors) return;
  const [a, b] = face.pts;
  const top = face.pts[2][2];
  const inset = 0.08;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const ux = (dx / len) * inset;
  const uy = (dy / len) * inset;
  ctx.strokeStyle = css(col.line, face.tint === 'glass' ? 0.2 : 0.13);
  ctx.beginPath();
  for (let z = a[2] + 0.26; z < top - 0.12; z += 0.26) {
    ctx.moveTo(...project(c, [a[0] + ux, a[1] + uy, z]));
    ctx.lineTo(...project(c, [b[0] - ux, b[1] - uy, z]));
  }
  ctx.stroke();
}

function drawTree(ctx: CanvasRenderingContext2D, c: Camera, obj: Obj, col: Colors) {
  const r = obj.tree! * c.scale;
  const [bx, by] = project(c, [obj.x, obj.y, 0]);
  const [tx, ty] = project(c, [obj.x, obj.y, 0.32]);
  ctx.strokeStyle = css(col.trunk);
  ctx.lineWidth = Math.max(1, c.scale * 0.05);
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  const [cx, cy] = project(c, [obj.x, obj.y, 0.32 + obj.tree! * 0.9]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.92, 0, 0, Math.PI * 2);
  ctx.fillStyle = css(col.tree);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.3, cy - r * 0.3, r * 0.45, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = css(mix(col.tree, [255, 255, 255], 0.18));
  ctx.fill();
}

function drawScene(ctx: CanvasRenderingContext2D, c: Camera, objs: Obj[], col: Colors) {
  for (const face of SLAB) drawFace(ctx, c, face, col);
  ctx.fillStyle = css(col.road);
  for (const at of [-1, 1].map((k) => k * (BLOCK / 2 + ROAD / 2))) {
    for (const quad of [
      [[at - ROAD / 2, -EDGE, 0], [at + ROAD / 2, -EDGE, 0], [at + ROAD / 2, EDGE, 0], [at - ROAD / 2, EDGE, 0]],
      [[-EDGE, at - ROAD / 2, 0], [EDGE, at - ROAD / 2, 0], [EDGE, at + ROAD / 2, 0], [-EDGE, at + ROAD / 2, 0]],
    ] as V3[][]) {
      const pts = quad.map((p) => project(c, p));
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (const p of pts.slice(1)) ctx.lineTo(...p);
      ctx.closePath();
      ctx.fill();
    }
  }
  const order = objs
    .map((obj) => ({ obj, depth: obj.x * c.sin + obj.y * c.cos }))
    .sort((a, b) => a.depth - b.depth);
  for (const { obj } of order) {
    if (obj.tree) drawTree(ctx, c, obj, col);
    else for (const face of obj.faces) drawFace(ctx, c, face, col);
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function mount(root: HTMLElement) {
  const corner = EDGE * Math.SQRT2;
  const bounds: V3[] = [
    [-corner, 0, -0.28],
    [corner, 0, -0.28],
    [0, -corner, 3.4],
    [0, corner, -0.28],
    [0, -corner, -0.28],
    [0, corner, 3.4],
  ];
  stage(root, { yaw: 0.55, pitch: PITCH, spin: TURN, bounds, margin: 0.94 }, ({ ctx, w, h, cam, palette }) => {
    drawScene(ctx, cam, SCENES.present, colors(palette, 'present'));
    phone(ctx, cam, w, h, palette);
  });
}

/** The phone held in front of the block, showing the past through the same camera. */
function phone(ctx: CanvasRenderingContext2D, camera: Camera, w: number, h: number, palette: Palette) {
  const ph = h * 0.84;
  const pw = ph * 0.52;
  const px = w * 0.62 - pw / 2;
  const py = (h - ph) / 2;
  const bezel = Math.max(3, pw * 0.05);
  const sx = px + bezel;
  const sy = py + bezel;
  const sw = pw - 2 * bezel;
  const sh = ph - 2 * bezel;
  const pastColors = colors(palette, 'past');

  ctx.save();
  ctx.shadowColor = 'rgb(0 0 0 / 0.28)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, px, py, pw, ph, pw * 0.14);
  ctx.fillStyle = '#16181c';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgb(255 255 255 / 0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.save();
  roundRect(ctx, sx, sy, sw, sh, pw * 0.1);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, sy, 0, sy + sh);
  sky.addColorStop(0, css(mix(pastColors.ground, [255, 255, 255], 0.35)));
  sky.addColorStop(1, css(pastColors.ground));
  ctx.fillStyle = sky;
  ctx.fillRect(sx, sy, sw, sh);
  drawScene(ctx, camera, SCENES.past, pastColors);
  // Camera UI: a mode label and the shutter.
  ctx.fillStyle = 'rgb(16 19 24 / 0.55)';
  roundRect(ctx, sx + 6, sy + 8, 22, 13, 6.5);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = "600 8px 'IBM Plex Mono', ui-monospace, monospace";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AR', sx + 17, sy + 14.5);
  ctx.beginPath();
  ctx.arc(sx + sw / 2, sy + sh - 16, 8, 0, Math.PI * 2);
  ctx.fillStyle = 'rgb(255 255 255 / 0.4)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fff';
  ctx.stroke();
  ctx.restore();
}
