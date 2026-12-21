import data from '../../data/track.json';
import { css, cuboid, drawFace, hex, line3, mix, project, render, stage, tones, type Camera, type Colors, type Part, type RGB, type V3 } from './engine';

/**
 * The Thunder Hill Pro race line from tools/deepracer.py, as a band whose height and colour are the
 * estimated speed. The data come from src/data/track.json.
 */

const V_MIN = 1;
const V_MAX = 4;
const HEIGHT = 0.55; // metres of band per m/s
const STEPS = 9;
const LIGHT_RAMP = ['#a9c2e6', '#4a7bbd', '#143563'].map(hex);
const DARK_RAMP = ['#2c4466', '#5b8bd0', '#c4d8f5'].map(hex);

const inner = data.inner as [number, number][];
const outer = data.outer as [number, number][];
const center = data.center as [number, number][];
const line = data.line as [number, number, number][];

const xs = outer.map((p) => p[0]);
const ys = outer.map((p) => p[1]);
const [X0, X1, Y0, Y1] = [Math.min(...xs) - 0.8, Math.max(...xs) + 0.8, Math.min(...ys) - 0.8, Math.max(...ys) + 0.8];

function ramp(stops: RGB[], f: number): RGB {
  const x = Math.max(0, Math.min(1, f)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  return mix(stops[i], stops[i + 1], x - i);
}

const level = (v: number) => Math.round(((v - V_MIN) / (V_MAX - V_MIN)) * (STEPS - 1));

function colors(p: ReturnType<typeof tones>): Colors {
  const stops = p.dark ? DARK_RAMP : LIGHT_RAMP;
  const out: Colors = { line: p.ink, ground: p.ground, edge: p.edge };
  for (let k = 0; k < STEPS; k++) out[`v${k}`] = ramp(stops, k / (STEPS - 1));
  return out;
}

const SLAB = cuboid([(X0 + X1) / 2, (Y0 + Y1) / 2, -0.15], [(X1 - X0) / 2, (Y1 - Y0) / 2, 0.15], 'edge', 'ground');

/** One quad of the band per segment of the line. */
const BAND = line.map(([x, y, v], i) => {
  const [nx, ny, nv] = line[(i + 1) % line.length];
  const pts: V3[] = [
    [x, y, 0],
    [nx, ny, 0],
    [nx, ny, nv * HEIGHT],
    [x, y, v * HEIGHT],
  ];
  const n = [ny - y, -(nx - x), 0];
  const len = Math.hypot(n[0], n[1]) || 1;
  return { pts, normal: [n[0] / len, n[1] / len, 0] as V3, tint: `v${level((v + nv) / 2)}`, both: true };
});

export function mount(root: HTMLElement) {
  const bounds: V3[] = [
    [X0, Y0, -0.3],
    [X1, Y0, -0.3],
    [X0, Y1, -0.3],
    [X1, Y1, -0.3],
    [0, 0, V_MAX * HEIGHT + 0.6],
  ];
  stage(root, { yaw: 0.5, pitch: 0.78, spin: (2 * Math.PI) / 120, bounds, margin: 0.94 }, ({ ctx, cam, palette }) => {
    const t = tones(palette);
    const col = colors(t);
    const surface = t.dark ? mix(t.paper, t.graphite, 0.22) : mix(t.paper, [255, 255, 255], 0.7);

    const ground: Part = { at: [0, 0, 0], layer: 0, faces: SLAB };
    const markings: Part = {
      at: [0, 0, 0],
      layer: 1,
      draw: (ctx, c) => {
        // The track: outer border with the infield cut out.
        const ring = (pts: [number, number][]) => pts.map(([x, y]) => project(c, [x, y, 0]));
        ctx.beginPath();
        for (const pts of [ring(outer), ring(inner)]) {
          ctx.moveTo(...pts[0]);
          for (const p of pts.slice(1)) ctx.lineTo(...p);
          ctx.closePath();
        }
        ctx.fillStyle = css(surface);
        ctx.fill('evenodd');
        ctx.strokeStyle = css(t.graphite, 0.45);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = css(t.graphite, 0.4);
        line3(ctx, c, center.map(([x, y]) => [x, y, 0] as V3), true);
        ctx.stroke();
        ctx.setLineDash([]);
        // Start line.
        ctx.strokeStyle = css(t.ink, 0.8);
        ctx.lineWidth = 2;
        line3(ctx, c, [[...inner[0], 0], [...outer[0], 0]] as V3[]);
        ctx.stroke();
      },
    };
    const band: Part[] = BAND.map((face, i) => ({
      at: [(face.pts[0][0] + face.pts[1][0]) / 2, (face.pts[0][1] + face.pts[1][1]) / 2, 0],
      layer: 2,
      draw: (ctx: CanvasRenderingContext2D, c: Camera) => {
        drawFace(ctx, c, face, col, 0.92);
        ctx.strokeStyle = css(mix(col[face.tint], t.ink, 0.35));
        ctx.lineWidth = 1.2;
        line3(ctx, c, [face.pts[3], face.pts[2]]);
        ctx.stroke();
        if (i === 0) {
          ctx.strokeStyle = css(t.ink, 0.6);
          line3(ctx, c, [face.pts[0], face.pts[3]]);
          ctx.stroke();
        }
      },
    }));
    const labels: Part = {
      at: [0, 0, 0],
      layer: 3,
      draw: (ctx, c) => {
        ctx.font = "500 10px 'IBM Plex Mono', ui-monospace, monospace";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.lineJoin = 'round';
        data.corners.forEach((index, k) => {
          const [x, y, v] = line[index];
          const [px, py] = project(c, [x, y, v * HEIGHT + 0.15]);
          ctx.strokeStyle = css(t.paper, 0.9);
          ctx.lineWidth = 3;
          ctx.strokeText(`C${k + 1}`, px, py);
          ctx.fillStyle = css(t.ink);
          ctx.fillText(`C${k + 1}`, px, py);
        });
      },
    };
    render(ctx, cam, [ground, markings, ...band, labels], col);
  });
}
