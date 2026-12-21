import { add, circle, css, cuboid, ease, extrude, frustum, line3, mix, onPlane, project, render, solid, stage, tones, type Colors, type Part, type V3 } from './engine';

/**
 * The macropad (nine keys, an OLED screen and a knob) next to the foot pedal. Keys press in turn;
 * every few seconds the knob turns and the screen shows the next layout. Units are centimetres.
 */

const KEYS: [number, number][] = [];
for (const y of [-1.9, 0, 1.9]) for (const x of [-4.5, -2.6, -0.7]) KEYS.push([x, y]);
const ORDER = [4, 0, 8, 2, 6, 1, 7, 3, 5];
const PRESS = 0.7;
const LAYER = 4.2;
const TOP = 1.6;

function colors(t: ReturnType<typeof tones>): Colors {
  return {
    line: t.ink,
    desk: t.ground,
    deskEdge: t.edge,
    case: t.dark ? [74, 78, 88] : [92, 98, 110],
    plate: t.dark ? [92, 96, 106] : [120, 126, 138],
    cap: t.dark ? [196, 200, 208] : [236, 238, 242],
    capTop: t.dark ? [214, 218, 226] : [250, 250, 252],
    capOn: mix(t.paper, t.accent, t.dark ? 0.75 : 0.7),
    oled: [18, 20, 26],
    knob: t.dark ? [160, 166, 176] : [190, 196, 206],
    knobTop: t.dark ? [184, 190, 200] : [214, 218, 226],
    pedal: t.dark ? [74, 78, 88] : [92, 98, 110],
    rubber: t.dark ? [96, 100, 110] : [128, 134, 146],
  };
}

const DESK = cuboid([2.6, 0.6, -0.4], [11.2, 7.6, 0.4], 'deskEdge', 'desk');
const CASE = cuboid([-1.2, 0, TOP / 2], [5.3, 3.9, TOP / 2], 'case', 'plate');
const OLED = cuboid([2.4, -1.75, TOP + 0.05], [1.5, 1.0, 0.05], 'oled', 'oled');
const KNOB = extrude(circle([2.4, 1.75, TOP], [1, 0, 0], [0, 1, 0], 1.0, 18), [0, 0, 1.3], 'knob', 'knobTop');
const PEDAL_BASE = cuboid([9.8, 1, 0.3], [2.7, 4.4, 0.3], 'pedal', 'pedal');
/** The pedal's wedge: low at the heel (near the viewer), high at the toe. */
const PEDAL = solid(
  (() => {
    const [x0, x1, y0, y1, z0, z1] = [7.4, 12.2, -3.1, 5.1, 0.6, 2.4];
    const a: V3 = [x0, y1, z0];
    const b: V3 = [x0, y0, z0];
    const c: V3 = [x0, y0, z1];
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
    [-8.6, -7, -0.8],
    [13.8, -7, -0.8],
    [-8.6, 8.2, -0.8],
    [13.8, 8.2, -0.8],
    [2.4, 1.75, TOP + 1.4],
  ];
  stage(root, { yaw: 0.22, pitch: 0.88, sway: 0.3, still: 0.25, bounds, margin: 0.95 }, ({ ctx, cam, time, palette }) => {
    const t = tones(palette);
    const col = colors(t);

    const beat = time / PRESS;
    const current = ORDER[Math.floor(beat) % ORDER.length];
    const depthOf = (i: number) => (i === current ? Math.sin(Math.min(1, (beat % 1) / 0.45) * Math.PI) : 0);
    const turn = Math.floor(time / LAYER);
    const turning = ease(Math.min(1, (time % LAYER) / 0.5));
    const knob = (turn + turning) * (Math.PI / 4);
    const layer = (turn % 3) + 1;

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
          line3(g, c, [[-1.2, -3.9, 0.4], [-1.4, -5.2, 0.15], [-2.6, -6.4, 0.1], [-3.6, -7.2, 0.1]], false);
          g.stroke();
          line3(g, c, [[9.8, -3.4, 0.3], [9.9, -5, 0.1], [9.2, -6.3, 0.1], [8.6, -7.2, 0.1]], false);
          g.stroke();
          g.lineCap = 'butt';
        },
      },
      { at: [-1.2, 0, 0.5], faces: CASE },
      { at: [9.8, 1, 0.2], faces: PEDAL_BASE },
      {
        at: [9.8, 1, 1.2],
        faces: PEDAL,
      },
      {
        at: [9.8, 1, 1.3],
        draw: (g, c) => {
          // Grip ridges across the slope.
          g.strokeStyle = css(t.ink, 0.35);
          g.lineWidth = 1;
          for (let k = 1; k < 8; k++) {
            const y = 5.1 - (8.2 * k) / 8;
            const z = 0.6 + (1.8 * k) / 8 + 0.02;
            line3(g, c, [[7.7, y, z], [11.9, y, z]]);
            g.stroke();
          }
        },
      },
      {
        at: [2.4, -1.75, TOP],
        faces: OLED,
      },
      {
        at: [2.4, -1.75, TOP + 0.2],
        draw: (g, c) => {
          onPlane(g, c, [1.0, -2.65, TOP + 0.101], [2.8, 0, 0], [0, 1.8, 0], 280, 180, (s) => {
            s.fillStyle = '#e8f0ff';
            s.font = "600 34px 'IBM Plex Mono', ui-monospace, monospace";
            s.textBaseline = 'top';
            s.fillText(`LAYER ${layer}`, 18, 16);
            for (let i = 0; i < 9; i++) {
              const x = 18 + (i % 3) * 36;
              const y = 72 + Math.floor(i / 3) * 34;
              s.globalAlpha = i === current && depthOf(i) > 0.05 ? 1 : 0.35;
              s.fillRect(x, y, 28, 26);
            }
            s.globalAlpha = 1;
            s.fillRect(150, 108, 110, 4);
            s.fillRect(150, 124, 70 + layer * 12, 4);
          });
        },
      },
      ...KEYS.map(([x, y], i): Part => {
        const press = depthOf(i);
        return {
          at: [x, y, TOP + 0.4],
          faces: frustum(x, y, TOP + 0.15 - press * 0.28, 0.86, 0.64, 0.78, 'cap', press > 0.05 ? 'capOn' : 'capTop'),
        };
      }),
      {
        at: [2.4, 1.75, TOP + 0.6],
        faces: KNOB,
      },
      {
        at: [2.4, 1.75, TOP + 1.4],
        layer: 2,
        draw: (g, c) => {
          const centre: V3 = [2.4, 1.75, TOP + 1.31];
          const tip = add(centre, [0.8 * Math.cos(knob - Math.PI / 2), 0.8 * Math.sin(knob - Math.PI / 2), 0]);
          g.strokeStyle = css(t.ink, 0.8);
          g.lineWidth = 2;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(...project(c, add(centre, [(tip[0] - centre[0]) * 0.35, (tip[1] - centre[1]) * 0.35, 0])));
          g.lineTo(...project(c, tip));
          g.stroke();
          g.lineCap = 'butt';
        },
      },
    ];
    render(ctx, cam, parts, col);
  });
}
