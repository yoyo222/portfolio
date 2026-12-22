/** Handy's matching, ported from server/handy: hand landmarks -> embeddings -> partial DTW against recorded signs. */

export const POINTS = 21;
export const FRAME = 2 * POINTS * 3;
const DIM = 256;
/** Frames kept while watching, and how often they are scored. */
const WINDOW = 45;
const HOP = 4;
const HOLD = 5;
const PRESENCE_WEIGHT = 0.3;
/** A sign counts when its cost is below this multiple of the sign's own typical cost. */
export const ACCEPT = 1.15;
/** It must also beat the runner-up by this factor, and a hand must have moved this far (in frame widths) lately. */
const LEAD = 1.3;
const MOTION = 0.1;
const MOTION_FRAMES = 30;

export type Hands = [Float32Array | null, Float32Array | null];
export interface Clip {
  frames: Float32Array[];
  seen: [number, number][];
}
export type Encode = (frames: Float32Array[]) => Promise<Float32Array>;

interface Prototype {
  embedding: Float32Array;
  length: number;
  visible: [number, number];
}
interface Sign {
  name: string;
  scale: number;
  examples: Prototype[];
}

/** Keeps a lost hand in place for a few frames, then clears it. */
export class Hold {
  private last: Float32Array[] = [new Float32Array(POINTS * 3), new Float32Array(POINTS * 3)];
  private missing = [0, 0];

  push(hands: Hands): { frame: Float32Array; seen: [number, number] } {
    const frame = new Float32Array(FRAME);
    hands.forEach((hand, side) => {
      if (hand) {
        this.last[side] = hand;
        this.missing[side] = 0;
      } else if (++this.missing[side] > HOLD) this.last[side] = new Float32Array(POINTS * 3);
      frame.set(this.last[side], side * POINTS * 3);
    });
    return { frame, seen: [hands[0] ? 1 : 0, hands[1] ? 1 : 0] };
  }
}

/** The same clip signed with the other hand. */
function mirror(frame: Float32Array): Float32Array {
  const out = new Float32Array(FRAME);
  const half = POINTS * 3;
  for (let side = 0; side < 2; side++) {
    const from = frame.subarray(side * half, (side + 1) * half);
    if (!from.some((v) => v !== 0)) continue;
    const to = (1 - side) * half;
    for (let i = 0; i < half; i++) out[to + i] = i % 3 === 0 ? 1 - from[i] : from[i];
  }
  return out;
}

const visibility = (seen: [number, number][]): [number, number] => {
  const sum = seen.reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
  return [sum[0] / seen.length, sum[1] / seen.length];
};

/**
 * Lowest cost of aligning the whole prototype so that it ends in the last `tail` frames of the query,
 * plus a penalty when different hands are visible over the matched frames.
 */
function match(x: Float32Array, seen: [number, number][], proto: Prototype, tail: number): number {
  const n = seen.length;
  const m = proto.length;
  const y = proto.embedding;
  let prev = new Float64Array(m);
  let row = new Float64Array(m);
  let prevFrom = new Int32Array(m);
  let from = new Int32Array(m);
  let best = Infinity;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      let d = 0;
      for (let k = 0, a = i * DIM, b = j * DIM; k < DIM; k++, a++, b++) d += (x[a] - y[b]) ** 2;
      d = Math.sqrt(d);
      if (j === 0) {
        row[j] = d;
        from[j] = i;
      } else if (i > 0 && prev[j - 1] <= row[j - 1] && prev[j - 1] <= prev[j]) {
        row[j] = d + prev[j - 1];
        from[j] = prevFrom[j - 1];
      } else if (i === 0 || row[j - 1] < prev[j]) {
        row[j] = d + row[j - 1];
        from[j] = from[j - 1];
      } else {
        row[j] = d + prev[j];
        from[j] = prevFrom[j];
      }
    }
    if (i >= n - tail) {
      const visible = visibility(seen.slice(from[m - 1], i + 1));
      const apart = Math.abs(visible[0] - proto.visible[0]) + Math.abs(visible[1] - proto.visible[1]);
      best = Math.min(best, row[m - 1] / m + PRESENCE_WEIGHT * apart);
    }
    [prev, row] = [row, prev];
    [prevFrom, from] = [from, prevFrom];
  }
  return best;
}

/** How far a wrist or index fingertip has travelled in the last frames, so that resting hands are ignored. */
function motion({ frames, seen }: Clip): number {
  let most = 0;
  for (const side of [0, 1])
    for (const point of [0, 8])
      for (const axis of [0, 1]) {
        let [low, high] = [Infinity, -Infinity];
        for (let i = Math.max(0, frames.length - MOTION_FRAMES); i < frames.length; i++) {
          if (!seen[i][side]) continue;
          const v = frames[i][(side * POINTS + point) * 3 + axis];
          low = Math.min(low, v);
          high = Math.max(high, v);
        }
        most = Math.max(most, high - low);
      }
  return most;
}

/** Drops the frames before the hands appear and after they leave. */
export function trim({ frames, seen }: Clip): Clip {
  const active = seen.flatMap((s, i) => (s[0] || s[1] ? [i] : []));
  if (!active.length) return { frames: [], seen: [] };
  const [from, to] = [active[0], active[active.length - 1] + 1];
  return { frames: frames.slice(from, to), seen: seen.slice(from, to) };
}

export class Recognizer {
  signs: Sign[] = [];
  private clip: Clip = { frames: [], seen: [] };
  private since = 0;
  private empty = 0;
  private run: { name: string | null; length: number } = { name: null, length: 0 };
  private emitted: string | null = null;

  private encode: Encode;

  constructor(encode: Encode) {
    this.encode = encode;
  }

  /** Adds recordings of a sign. Without a given scale, it comes from how much the recordings differ. */
  async add(name: string, clips: Clip[], scale?: number) {
    const examples: Prototype[] = [];
    for (const clip of clips)
      examples.push({
        embedding: await this.encode(clip.frames),
        length: clip.frames.length,
        visible: visibility(clip.seen),
      });
    if (scale === undefined) {
      const costs = examples.flatMap((a, i) =>
        examples.filter((b) => b !== a).map((b) => match(a.embedding, clips[i].seen, b, a.length)),
      );
      scale = Math.min(0.5, Math.max(0.25, ...costs));
    }
    this.signs = [...this.signs.filter((s) => s.name !== name), { name, scale, examples }];
  }

  remove(name: string) {
    this.signs = this.signs.filter((s) => s.name !== name);
  }

  reset() {
    this.clip = { frames: [], seen: [] };
    this.since = this.empty = 0;
    this.run = { name: null, length: 0 };
    this.emitted = null;
  }

  /** Each sign's cost relative to its scale, for signs that end within the last `tail` frames; best first. */
  async score({ frames, seen }: Clip, tail = frames.length): Promise<{ name: string; score: number }[]> {
    const views: [Float32Array, [number, number][]][] = [
      [await this.encode(frames), seen],
      [await this.encode(frames.map(mirror)), seen.map(([l, r]) => [r, l])],
    ];
    return this.signs
      .map((sign) => ({
        name: sign.name,
        score:
          Math.min(...views.flatMap(([x, v]) => sign.examples.map((p) => match(x, v, p, tail)))) /
          sign.scale,
      }))
      .sort((a, b) => a.score - b.score);
  }

  /** Feeds one camera frame; returns a sign's name once, when it has just been made. */
  async push(frame: Float32Array, seen: [number, number]): Promise<string | null> {
    if (seen[0] || seen[1]) this.empty = 0;
    else if (++this.empty > 8) {
      if (this.clip.frames.length) this.reset();
      return null;
    }
    this.clip.frames.push(frame);
    this.clip.seen.push(seen);
    if (this.clip.frames.length > WINDOW) {
      this.clip.frames.shift();
      this.clip.seen.shift();
    }
    if (++this.since < HOP || this.clip.frames.length < 12 || !this.signs.length) return null;
    this.since = 0;
    const moved = motion(this.clip) >= MOTION;
    const [best, second] = await this.score({ frames: this.clip.frames.slice(), seen: this.clip.seen.slice() }, HOP * 2);
    const clear = !second || second.score >= LEAD * best.score;
    const name = moved && clear && best.score <= ACCEPT ? best.name : null;
    this.run = name === this.run.name ? { name, length: this.run.length + 1 } : { name, length: 1 };
    if (this.run.length < 2) return null;
    if (name === null) this.emitted = null;
    else if (name !== this.emitted) return (this.emitted = name);
    return null;
  }
}
