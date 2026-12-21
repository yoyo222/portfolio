import { add, css, cuboid, drawFace, ease, frustum, mix, onPlane, render, solid, stage, tones, type Colors, type Part, type V3 } from './engine';

/**
 * A block level in the spirit of Patch: a missing floor block drops into place, then the player
 * runs, jumps the spikes, climbs the step and reaches the flag. Units are blocks.
 */

const COLS = 12;
const GAP = 5;
const STEP = 8;
const SPIKES = [2, 6];
const LOOP = 7.2;
const SIZE = 0.66;

/** The player's path: [x0, x1, z0, z1, jump height] per stretch. */
const RUN: [number, number, number, number, number][] = [
  [0.6, 1.5, 0, 0, 0],
  [1.5, 3.5, 0, 0, 1.1],
  [3.5, 5.5, 0, 0, 0],
  [5.5, 7.5, 0, 0, 1.1],
  [7.5, 8.3, 0, 1, 0.7],
  [8.3, 8.8, 1, 1, 0],
  [8.8, 9.6, 1, 0, 0.35],
  [9.6, 10.3, 0, 0, 0],
];
const START = 1.3;
const SPEED = 2.4;

function player(time: number): { x: number; z: number; alpha: number } {
  const t = time % LOOP;
  const alpha = Math.min(1, t / 0.3, (LOOP - t) / 0.4);
  let x = RUN[0][0] + Math.max(0, t - START) * SPEED;
  x = Math.min(x, RUN[RUN.length - 1][1]);
  const seg = RUN.find(([a, b]) => x >= a && x <= b) ?? RUN[RUN.length - 1];
  const s = (x - seg[0]) / (seg[1] - seg[0] || 1);
  return { x, z: seg[2] + (seg[3] - seg[2]) * s + 4 * seg[4] * s * (1 - s), alpha };
}

function colors(t: ReturnType<typeof tones>): Colors {
  return {
    line: t.ink,
    soil: t.dark ? [112, 92, 72] : [184, 156, 122],
    soilAlt: t.dark ? [100, 82, 64] : [170, 142, 110],
    grass: t.dark ? [92, 128, 98] : [143, 178, 145],
    stone: t.dark ? [120, 124, 134] : [168, 172, 182],
    stoneTop: t.dark ? [140, 144, 154] : [196, 200, 208],
    spike: t.dark ? [214, 110, 90] : [200, 88, 66],
    pole: t.dark ? [180, 184, 192] : [120, 124, 134],
    flag: mix(t.paper, t.accent, t.dark ? 0.8 : 0.9),
    player: t.dark ? [232, 234, 238] : [40, 44, 52],
    new: mix(t.paper, t.accent, t.dark ? 0.55 : 0.45),
    newTop: mix(t.paper, t.accent, t.dark ? 0.45 : 0.3),
  };
}

const GROUND: Part[] = Array.from({ length: COLS }, (_, i) => i)
  .filter((i) => i !== GAP)
  .map((i) => ({ at: [i + 0.5, 1.5, -0.5] as V3, faces: cuboid([i + 0.5, 1.5, -0.5], [0.5, 1.5, 0.5], i % 2 ? 'soilAlt' : 'soil', 'grass') }));

const FIXED: Part[] = [
  { at: [STEP + 0.5, 1.5, 0.5], faces: cuboid([STEP + 0.5, 1.5, 0.5], [0.5, 1.5, 0.5], 'stone', 'stoneTop') },
  ...SPIKES.flatMap((x) => [0.5, 1.5, 2.5].map((y) => ({ at: [x + 0.5, y, 0.2] as V3, faces: frustum(x + 0.5, y, 0, 0.32, 0, 0.62, 'spike') }))),
  { at: [10.6, 1.5, 1.3], faces: cuboid([10.6, 1.5, 1.3], [0.04, 0.04, 1.3], 'pole', 'pole') },
  {
    at: [11, 1.5, 2.3],
    faces: solid(
      [
        [[10.64, 1.49, 2.6], [11.5, 1.49, 2.35], [10.64, 1.49, 2.1]],
        [[10.64, 1.51, 2.6], [10.64, 1.51, 2.1], [11.5, 1.51, 2.35]],
      ],
      'flag',
    ).map((f) => ({ ...f, both: true })),
  },
];

export function mount(root: HTMLElement) {
  const bounds: V3[] = [
    [0, 0, -1],
    [COLS, 0, -1],
    [0, 3, -1],
    [COLS, 3, -1],
    [6, 1.5, 3],
  ];
  stage(root, { yaw: 0.22, pitch: 0.58, sway: 0.2, drag: 0.4, still: 3.4, bounds, margin: 0.96 }, ({ ctx, cam, time, palette }) => {
    const t = tones(palette);
    const col = colors(t);
    const loop = time % LOOP;
    // The missing block drops in, then lifts out again before the loop restarts.
    const drop = loop < START ? ease(Math.min(1, loop / (START - 0.2))) : loop > LOOP - 0.6 ? 1 - ease((loop - (LOOP - 0.6)) / 0.6) : 1;
    const blockZ = -0.5 + (1 - drop) * 3.5;
    const p = player(time);
    const body: V3 = [p.x, 1.5, p.z + SIZE / 2];

    const parts: Part[] = [
      ...GROUND.map((g) => ({ ...g, layer: 0 })),
      { at: [GAP + 0.5, 1.5, blockZ], layer: drop > 0.95 ? 0 : 1, faces: cuboid([GAP + 0.5, 1.5, blockZ], [0.5, 1.5, 0.5], 'new', 'newTop') },
      ...FIXED,
      {
        at: body,
        draw: (g, c) => {
          for (const face of cuboid(body, [SIZE / 2, SIZE / 2, SIZE / 2], 'player', 'player')) drawFace(g, c, face, col, p.alpha);
          // Eyes on the side facing the viewer.
          const front: V3 = add(body, [-SIZE / 2, SIZE / 2 + 0.002, SIZE / 2]);
          onPlane(g, c, front, [SIZE, 0, 0], [0, 0, -SIZE], 100, 100, (s) => {
            s.globalAlpha = p.alpha;
            s.fillStyle = css(t.dark ? [40, 44, 52] : [250, 250, 252]);
            s.fillRect(52, 28, 12, 20);
            s.fillRect(74, 28, 12, 20);
          });
        },
      },
    ];
    render(ctx, cam, parts, col);
  });
}
