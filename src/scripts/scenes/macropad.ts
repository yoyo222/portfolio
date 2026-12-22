import { add, circle, css, cuboid, ease, extrude, frustum, line3, mix, onPlane, project, render, solid, stage, tones, type Colors, type Part, type V3 } from './engine';

/**
 * The macropad (nine keys, a narrow OLED screen and a knob, as in the photos) next to a foot
 * pedal. Keys press one at a time; every few seconds the knob turns and the screen shows the next
 * layout. Units are centimetres; +y is toward the viewer.
 *
 * Draw order is set by layers, not left to depth: everything that sits on the case is drawn after
 * the case, so a key or the screen can never sort behind the box it sits on.
 */

const TOP = 1.5;
const PITCH = 1.95;
const KEYS: [number, number][] = [];
for (const y of [-PITCH, 0, PITCH]) for (const x of [-7.55, -7.55 + PITCH, -7.55 + 2 * PITCH]) KEYS.push([x, y]);
const ORDER = [4, 0, 5, 7, 2, 3, 8, 1, 6];
const PRESS = 0.95;
const LAYER = 5.7;
const SCREEN = { x: -1.95, y: -1.55, w: 1.05, h: 2.3 };
const KNOB_AT: V3 = [-1.95, 1.85, TOP];

function colors(t: ReturnType<typeof tones>): Colors {
  return {
    line: t.ink,
    desk: t.ground,
    deskEdge: t.edge,
    case: t.dark ? [150, 154, 162] : [214, 216, 220],
    caseTop: t.dark ? [176, 180, 188] : [244, 245, 246],
    cap: t.dark ? [46, 50, 60] : [62, 68, 82],
    capTop: t.dark ? [62, 68, 80] : [84, 92, 110],
    capOn: mix(t.dark ? [62, 68, 80] : [84, 92, 110], t.accent, 0.65),
    module: [24, 26, 32],
    knob: [38, 40, 46],
    knobTop: [58, 61, 68],
    pedal: t.dark ? [70, 74, 84] : [88, 94, 106],
    rubber: t.dark ? [92, 96, 106] : [120, 126, 138],
  };
}

const DESK = cuboid([-0.4, -0.3, -0.4], [9.8, 6.6, 0.4], 'deskEdge', 'desk');
const CASE = cuboid([-4.9, 0, TOP / 2], [4.1, 3.4, TOP / 2], 'case', 'caseTop');
const MODULE = cuboid([SCREEN.x, SCREEN.y, TOP + 0.05], [SCREEN.w / 2 + 0.12, SCREEN.h / 2 + 0.22, 0.05], 'module', 'module');
const KNOB = extrude(circle(KNOB_AT, [1, 0, 0], [0, 1, 0], 0.78, 20), [0, 0, 1.15], 'knob', 'knobTop');

const PEDAL_BASE = cuboid([5.7, 0.1, 0.25], [3.3, 5.5, 0.25], 'pedal', 'pedal');
/** The pedal's wedge: low at the heel (near the viewer), high at the toe. */
const WEDGE = { x0: 2.9, x1: 8.5, heel: 5.0, toe: -4.8, low: 0.55, high: 3.0 };
const PEDAL = solid(
  (() => {
    const { x0, x1, heel, toe, low, high } = WEDGE;
    const a: V3 = [x0, heel, low];
    const b: V3 = [x0, toe, low];
    const c: V3 = [x0, toe, high];
    const shift = (p: V3): V3 => [x1, p[1], p[2]];
    return [
      [a, b, c],
      [shift(a), shift(c), shift(b)],
      [a, shift(a), shift(b), b],
      [b, shift(b), shift(c), c],
      [c, shift(c), shift(a), a],
    ];
  })(),
  (n) => (n[2] > 0.5 ? 'rubber' : 'pedal'),
);

export function mount(root: HTMLElement) {
  const bounds: V3[] = [
    [-10.2, -6.9, -0.8],
    [9.4, -6.9, -0.8],
    [-10.2, 6.3, -0.8],
    [9.4, 6.3, -0.8],
    [2.9, -4.8, 3.1],
    [8.5, -4.8, 3.1],
    add(KNOB_AT, [0, 0, 1.2]),
  ];
  stage(root, { yaw: 0.25, pitch: 0.9, sway: 0.28, drag: 0.4, still: 0.3, bounds, margin: 0.95 }, ({ ctx, cam, time, palette }) => {
    const t = tones(palette);
    const col = colors(t);

    // One key at a time: down quickly, a short hold, then back up.
    const beat = time / PRESS;
    const current = ORDER[Math.floor(beat) % ORDER.length];
    const phase = beat % 1;
    const pressOf = (i: number) => {
      if (i !== current) return 0;
      if (phase < 0.12) return ease(phase / 0.12);
      if (phase < 0.3) return 1;
      if (phase < 0.5) return 1 - ease((phase - 0.3) / 0.2);
      return 0;
    };
    // At the end of each period the knob turns one detent and the screen changes layout.
    const turn = Math.floor(time / LAYER);
    const turning = ease(Math.min(1, Math.max(0, ((time % LAYER) - (LAYER - 0.6)) / 0.6)));
    const knob = (turn + turning) * (Math.PI / 4);
    const layer = ((turn + (turning > 0.5 ? 1 : 0)) % 3) + 1;

    const parts: Part[] = [
      { at: [0, 0, -1], layer: 0, faces: DESK },
      {
        at: [0, 0, 0],
        layer: 1,
        draw: (g, c) => {
          // Cables off the back of the desk.
          g.strokeStyle = css(t.graphite, 0.75);
          g.lineWidth = 2.5;
          g.lineCap = 'round';
          line3(g, c, [[-4.9, -3.4, 0.5], [-5, -4.6, 0.12], [-5.9, -5.9, 0.1], [-6.5, -6.9, 0.1]], false);
          g.stroke();
          line3(g, c, [[5.7, -5.4, 0.3], [5.8, -6.1, 0.1], [5.3, -6.6, 0.1], [5, -6.9, 0.1]], false);
          g.stroke();
          g.lineCap = 'butt';
        },
      },
      { at: [-4.9, 0, 0], layer: 2, faces: CASE },
      { at: [5.7, 0.2, 0], layer: 2, faces: PEDAL_BASE },
      { at: [5.7, 0.2, 1.5], layer: 3, faces: PEDAL },
      { at: [SCREEN.x, SCREEN.y, TOP], layer: 4, faces: MODULE },
      ...KEYS.map(([x, y], i): Part => {
        const press = pressOf(i);
        return {
          at: [x, y, TOP + 0.4],
          layer: 4,
          faces: frustum(x, y, TOP + 0.05 - press * 0.3, 0.86, 0.68, 0.75, 'cap', press > 0.02 ? 'capOn' : 'capTop'),
        };
      }),
      { at: add(KNOB_AT, [0, 0, 0.6]), layer: 4, faces: KNOB },
      {
        at: [5.7, 0.2, 3],
        layer: 5,
        draw: (g, c) => {
          // Grip ridges across the slope.
          const { x0, x1, heel, toe, low, high } = WEDGE;
          g.strokeStyle = css(t.ink, 0.3);
          g.lineWidth = 1;
          for (let k = 1; k < 9; k++) {
            const f = k / 9;
            const y = heel + (toe - heel) * f;
            const z = low + (high - low) * f + 0.02;
            line3(g, c, [[x0 + 0.35, y, z], [x1 - 0.35, y, z]]);
            g.stroke();
          }
        },
      },
      {
        at: [SCREEN.x, SCREEN.y, TOP + 0.2],
        layer: 5,
        draw: (g, c) => {
          const { x, y, w, h } = SCREEN;
          onPlane(g, c, [x - w / 2, y - h / 2, TOP + 0.101], [w, 0, 0], [0, h, 0], 105, 230, (s) => {
            s.fillStyle = '#dbe8ff';
            s.font = "600 30px 'IBM Plex Mono', ui-monospace, monospace";
            s.textBaseline = 'top';
            s.fillText(`L${layer}`, 14, 12);
            for (let i = 0; i < 9; i++) {
              s.globalAlpha = pressOf(i) > 0.02 ? 1 : 0.3;
              s.fillRect(14 + (i % 3) * 27, 70 + Math.floor(i / 3) * 27, 21, 21);
            }
            for (let k = 0; k < 3; k++) {
              s.globalAlpha = k + 1 === layer ? 1 : 0.3;
              s.fillRect(14 + k * 27, 168, 21, 5);
            }
            s.globalAlpha = 1;
          });
        },
      },
      {
        at: add(KNOB_AT, [0, 0, 1.2]),
        layer: 5,
        draw: (g, c) => {
          const centre = add(KNOB_AT, [0, 0, 1.16]);
          const towards = (r: number): V3 => add(centre, [r * Math.cos(knob - Math.PI / 2), r * Math.sin(knob - Math.PI / 2), 0]);
          g.strokeStyle = 'rgb(230 232 236 / 0.9)';
          g.lineWidth = 2;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(...project(c, towards(0.25)));
          g.lineTo(...project(c, towards(0.62)));
          g.stroke();
          g.lineCap = 'butt';
        },
      },
    ];
    render(ctx, cam, parts, col);
  });
}
