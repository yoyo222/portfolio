import type { HandLandmarker } from '@mediapipe/tasks-vision';
import sign from '../data/sign.json';
import { Surface, reducedMotion, run, type Point } from './canvas';

interface Sign {
  fps: number;
  layout: { pose: number; hand: number; face: number };
  face: { triangles: number[]; outline: number[]; jaw: number[] };
  glosses: { gloss: string; start: number; end: number }[];
  frames: number[][];
}

const data = sign as Sign;

// One frame: pose points (nose, eyes, ears, shoulders, elbows, wrists, hips), the left and right hands,
// the face points, then each hand's visibility. "Left" is the signer's left, on the viewer's right.
const SH_L = 5, SH_R = 6, EL_L = 7, EL_R = 8, WR_L = 9, WR_R = 10, HIP_L = 11, HIP_R = 12;
const { pose: POSE_POINTS, hand: HAND_POINTS, face: FACE_POINTS } = data.layout;
const HAND = [POSE_POINTS, POSE_POINTS + HAND_POINTS];
const FACE = POSE_POINTS + 2 * HAND_POINTS;
const VIS = 2 * (FACE + FACE_POINTS);

const BONES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];
const PALM = [0, 1, 5, 9, 13, 17];
const TIPS = [4, 8, 12, 16, 20];
const TRAIL = 14;

const TRIANGLES: [number, number, number][] = [];
for (let i = 0; i < data.face.triangles.length; i += 3)
  TRIANGLES.push([data.face.triangles[i], data.face.triangles[i + 1], data.face.triangles[i + 2]]);
const OUTLINE: [number, number][] = [];
for (let i = 0; i < data.face.outline.length; i += 2) OUTLINE.push([data.face.outline[i], data.face.outline[i + 1]]);

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const FRAMES = data.frames.map((frame) => Float32Array.from(frame, (v) => v / 1000));
const LOOP = FRAMES.length / data.fps;
const STILL = (data.glosses[0].start + data.glosses[0].end) / 2;

const catmullRom = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3);

/** The figure at time t (seconds), interpolated between frames; the recording loops seamlessly. */
function frameAt(t: number): Float32Array {
  const n = FRAMES.length;
  const f = (((t % LOOP) + LOOP) % LOOP) * data.fps;
  const i = Math.floor(f);
  const [a, b, c, d] = [-1, 0, 1, 2].map((k) => FRAMES[(i + k + n) % n]);
  const out = new Float32Array(b.length);
  for (let k = 0; k < out.length; k++) out[k] = catmullRom(a[k], b[k], c[k], d[k], f - i);
  return out;
}

const pt = (frame: Float32Array, i: number): Point => [frame[2 * i], frame[2 * i + 1]];
const hand = (frame: Float32Array, side: number): Point[] =>
  Array.from({ length: HAND_POINTS }, (_, j) => pt(frame, HAND[side] + j));
const face = (frame: Float32Array): Point[] => Array.from({ length: FACE_POINTS }, (_, j) => pt(frame, FACE + j));
const visibility = (frame: Float32Array, side: number) => Math.max(0, Math.min(1, frame[VIS + side]));
const lerp = (a: Point, b: Point, w: number): Point => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w];
const offset = (a: Point, d: Point, k: number): Point => [a[0] + d[0] * k, a[1] + d[1] * k];
const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const clear = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${n >> 16} ${(n >> 8) & 255} ${n & 255} / 0)`;
};

/** Cross-sections along a limb from a to b, narrowing from width wa to wb: [left, right] at 0, 1/2 and 1. */
function limb(a: Point, b: Point, wa: number, wb: number): [Point, Point][] {
  const l = dist(a, b) || 1;
  const n: Point = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  return [0, 0.5, 1].map((t) => {
    const c = lerp(a, b, t), w = wa + (wb - wa) * t;
    return [offset(c, n, w), offset(c, n, -w)];
  });
}

/** A low-poly torso and neck between the shoulders, the hips and the jaw. */
function torso(frame: Float32Array, jaw: Point[]) {
  const sL = pt(frame, SH_L), sR = pt(frame, SH_R), hL = pt(frame, HIP_L), hR = pt(frame, HIP_R);
  const w = dist(sL, sR);
  const axis: Point = [(sL[0] - sR[0]) / w, (sL[1] - sR[1]) / w];
  const up: Point = [axis[1], -axis[0]];
  const mid = lerp(sR, sL, 0.5), hips = lerp(hR, hL, 0.5);
  const nR = offset(offset(mid, axis, -0.17 * w), up, 0.05 * w);
  const nL = offset(offset(mid, axis, 0.17 * w), up, 0.05 * w);
  const cR = offset(lerp(sR, hR, 0.45), axis, -0.03 * w);
  const cL = offset(lerp(sL, hL, 0.45), axis, 0.03 * w);
  const cC = lerp(mid, hips, 0.45);
  const tR = lerp(jaw[0], jaw[1], 0.4), tL = lerp(jaw[2], jaw[1], 0.4);
  return {
    width: w,
    triangles: [
      [sR, nR, cR], [nR, cC, cR], [nR, nL, cC], [nL, cL, cC], [nL, sL, cL],
      [cR, cC, hR], [cC, hips, hR], [cC, cL, hips], [cL, hL, hips],
    ] as Point[][],
    neck: [[tR, tL, nL], [tR, nL, nR]] as Point[][],
  };
}

interface View {
  scale: number;
  dx: number;
  dy: number;
  mirror: boolean;
}

const project = (v: View, [x, y]: Point): Point => [v.mirror ? v.dx - x * v.scale : v.dx + x * v.scale, v.dy + y * v.scale];

/** Fit the signing space (face, shoulders and visible hands over the whole loop) into the canvas; arms may run off the bottom. */
function fitFigure(width: number, height: number): View {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const add = ([x, y]: Point) => {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  };
  for (const frame of FRAMES) {
    add(pt(frame, SH_L));
    add(pt(frame, SH_R));
    face(frame).forEach(add);
    for (const side of [0, 1]) if (visibility(frame, side) > 0.5) hand(frame, side).forEach(add);
  }
  const padX = Math.min(40, width * 0.06), padTop = Math.min(24, height * 0.06), padBottom = Math.min(16, height * 0.04);
  const scale = Math.min((width - 2 * padX) / (maxX - minX), (height - padTop - padBottom) / (maxY - minY));
  return { scale, mirror: false, dx: width / 2 - ((maxX + minX) / 2) * scale, dy: padTop - minY * scale };
}

/** Fit a whole camera frame (x in 0..aspect, y in 0..1) into the canvas, mirrored like a selfie. */
function fitCamera(aspect: number, width: number, height: number): View {
  const pad = 14;
  const h = Math.min(height - 2 * pad, (width - 2 * pad) / aspect);
  return { scale: h, mirror: true, dx: (width + aspect * h) / 2, dy: (height - h) / 2 };
}

class Painter {
  private trails: Point[][][] = [TIPS.map(() => []), TIPS.map(() => [])];

  constructor(private s: Surface) {}

  clearTrails() {
    this.trails = [TIPS.map(() => []), TIPS.map(() => [])];
  }

  private mesh(triangles: Point[][], fill: string | CanvasGradient, stroke: string | CanvasGradient, alpha: number) {
    const { ctx } = this.s;
    ctx.beginPath();
    for (const [a, b, c] of triangles) {
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.lineTo(...c);
      ctx.closePath();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }

  figure(frame: Float32Array, view: View, advance: boolean) {
    const { ctx, palette } = this.s;
    const P = (p: Point) => project(view, p);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const faceAt = face(frame).map(P);
    const body = torso(frame, data.face.jaw.map((i) => face(frame)[i]));

    // Torso and neck, fading out below the chest.
    const top = Math.min(P(pt(frame, SH_L))[1], P(pt(frame, SH_R))[1]);
    const fadeTo = top + body.width * 1.3 * view.scale;
    // Fade to the same colour at zero opacity: fading to 'transparent' would pass through grey.
    const gradient = (color: string) => {
      const g = ctx.createLinearGradient(0, top - body.width * 0.4 * view.scale, 0, fadeTo);
      g.addColorStop(0, color);
      g.addColorStop(0.55, color);
      g.addColorStop(1, clear(color));
      return g;
    };
    ctx.lineWidth = 0.9;
    this.mesh([...body.triangles, ...body.neck].map((t) => t.map(P)), gradient(palette.plate), gradient(palette.graphite), 0.45);

    // Face: filled low-poly mesh with a firmer outline.
    this.mesh(TRIANGLES.map((t) => t.map((i) => faceAt[i])), palette.plate, palette.graphite, 0.3);
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (const [a, b] of OUTLINE) {
      ctx.moveTo(...faceAt[a]);
      ctx.lineTo(...faceAt[b]);
    }
    ctx.stroke();

    // Arms in front of the body, each as two tapered sections.
    ctx.lineWidth = 0.9;
    for (const side of [0, 1]) {
      const vis = visibility(frame, side);
      const w = body.width;
      const shoulder = pt(frame, side ? SH_R : SH_L), elbow = pt(frame, side ? EL_R : EL_L);
      const wrist = lerp(pt(frame, side ? WR_R : WR_L), hand(frame, side)[0], vis);
      for (const [a, b, wa, wb] of [[shoulder, elbow, 0.12, 0.085], [elbow, wrist, 0.08, 0.05]] as const) {
        const rows = limb(a, b, wa * w, wb * w).map(([l, r]) => [P(l), P(r)]);
        const tris = [0, 1].flatMap((k) => [
          [rows[k][0], rows[k][1], rows[k + 1][1]],
          [rows[k][0], rows[k + 1][1], rows[k + 1][0]],
        ]);
        this.mesh(tris, palette.plate, palette.graphite, 0.5);
      }
    }

    for (const side of [0, 1]) {
      const vis = visibility(frame, side);
      this.hand(hand(frame, side).map(P), vis, side, advance);
    }
    ctx.globalAlpha = 1;
  }

  /** Hands only, for the camera view. */
  hands(found: (Point[] | null)[], view: View, outline: { x: number; y: number; w: number; h: number }) {
    const { ctx, palette } = this.s;
    ctx.globalAlpha = 1;
    ctx.strokeStyle = palette.rule;
    ctx.lineWidth = 1;
    ctx.strokeRect(outline.x, outline.y, outline.w, outline.h);
    for (const side of [0, 1]) this.hand(found[side]?.map((p) => project(view, p)) ?? null, found[side] ? 1 : 0, side, true);
  }

  private hand(pts: Point[] | null, vis: number, side: number, advance: boolean) {
    const { ctx, palette } = this.s;
    const trails = this.trails[side];
    if (advance)
      TIPS.forEach((tip, i) => {
        if (pts && vis > 0.5) trails[i].push(pts[tip]);
        if (trails[i].length > TRAIL || ((!pts || vis <= 0.5) && trails[i].length)) trails[i].shift();
      });
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.5;
    for (const trail of trails)
      for (let k = 1; k < trail.length; k++) {
        ctx.globalAlpha = (k / trail.length) * 0.3;
        this.s.line([trail[k - 1], trail[k]]);
      }
    if (!pts || vis < 0.02) return;

    ctx.fillStyle = palette.accent;
    ctx.globalAlpha = vis * 0.1;
    ctx.beginPath();
    PALM.forEach((j, k) => (k ? ctx.lineTo(...pts[j]) : ctx.moveTo(...pts[j])));
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = vis;
    ctx.lineWidth = 1.75;
    for (const [a, b] of BONES) this.s.line([pts[a], pts[b]]);
    ctx.fillStyle = palette.paper;
    pts.forEach((p, j) => {
      this.s.dot(p, TIPS.includes(j) ? 2.6 : 1.7);
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.stroke();
    });
  }
}

interface Camera {
  stream: MediaStream;
  video: HTMLVideoElement;
  landmarker: HandLandmarker;
  hands: (Point[] | null)[];
  videoTime: number;
  lastSeen: number;
}

export function mount(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const cameraButton = root.querySelector<HTMLButtonElement>('[data-camera]')!;
  const pauseButton = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const glosses = [...root.querySelectorAll<HTMLButtonElement>('[data-gloss]')];
  const text = JSON.parse(root.dataset.text!) as Record<string, string>;
  const surface = new Surface(canvas);
  const painter = new Painter(surface);

  let camera: Camera | null = null;
  let playing = !reducedMotion();
  let clock = playing ? 0 : STILL;
  let active = -1;

  const showGloss = (t: number) => {
    const local = ((t % LOOP) + LOOP) % LOOP;
    const index = camera ? -1 : data.glosses.findIndex((g) => local >= g.start && local <= g.end + 0.12);
    if (index !== active) {
      glosses.forEach((button, i) => button.toggleAttribute('data-active', i === index));
      active = index;
    }
    if (index >= 0) {
      const g = data.glosses[index];
      glosses[index].style.setProperty('--progress', String(Math.min(1, (local - g.start) / (g.end - g.start))));
    }
  };

  const setPlaying = (value: boolean) => {
    playing = value;
    pauseButton.setAttribute('aria-pressed', String(!playing));
    pauseButton.setAttribute('aria-label', playing ? text.pause : text.play);
    loop.wake();
  };

  const loop = run(
    surface,
    (_time, dt) => {
      surface.clear();
      if (camera) {
        const { video } = camera;
        if (video.readyState >= 2 && video.currentTime !== camera.videoTime) {
          camera.videoTime = video.currentTime;
          const result = camera.landmarker.detectForVideo(video, performance.now());
          // Sort by handedness so each hand keeps its own trail; scale x so both axes share one unit.
          const aspect = video.videoWidth / video.videoHeight || 4 / 3;
          camera.hands = [null, null];
          result.landmarks.forEach((lm, i) => {
            const side = result.handedness[i]?.[0]?.categoryName === 'Left' ? 1 : 0;
            camera!.hands[side] = lm.map((p) => [p.x * aspect, p.y] as Point);
          });
          if (result.landmarks.length) camera.lastSeen = performance.now();
        }
        const aspect = video.videoWidth / video.videoHeight || 4 / 3;
        const view = fitCamera(aspect, surface.width, surface.height);
        painter.hands(camera.hands, view, { x: view.dx - aspect * view.scale, y: view.dy, w: aspect * view.scale, h: view.scale });
        status.textContent = performance.now() - camera.lastSeen > 1500 ? text.noHand : text.tracking;
        return;
      }
      clock += playing ? dt : 0;
      const view = fitFigure(surface.width, surface.height);
      painter.figure(frameAt(clock), view, playing);
      showGloss(clock);
    },
    { animate: () => playing || camera !== null },
  );

  glosses.forEach((button, i) =>
    button.addEventListener('click', () => {
      if (camera) return;
      const g = data.glosses[i];
      clock = playing ? g.start - 0.15 : (g.start + g.end) / 2;
      painter.clearTrails();
      loop.wake();
    }),
  );
  pauseButton.addEventListener('click', () => setPlaying(!playing));

  const stopCamera = () => {
    if (!camera) return;
    camera.stream.getTracks().forEach((track) => track.stop());
    camera.landmarker.close();
    camera = null;
    root.removeAttribute('data-camera-on');
    painter.clearTrails();
    cameraButton.textContent = text.start;
    status.textContent = '';
    loop.wake();
  };

  const startCamera = async () => {
    cameraButton.disabled = true;
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
        audio: false,
      });
      status.textContent = text.loading;
      const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision');
      const fileset = await FilesetResolver.forVisionTasks(WASM);
      const create = (delegate: 'GPU' | 'CPU') =>
        HandLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODEL, delegate },
          runningMode: 'VIDEO',
          numHands: 2,
        });
      const landmarker = await create('GPU').catch(() => create('CPU'));
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      await video.play();
      camera = { stream, video, landmarker, hands: [null, null], videoTime: -1, lastSeen: performance.now() };
      root.setAttribute('data-camera-on', '');
      painter.clearTrails();
      showGloss(-1);
      cameraButton.textContent = text.stop;
      loop.wake();
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      const name = error instanceof DOMException ? error.name : '';
      status.textContent =
        name === 'NotAllowedError' ? text.denied : name === 'NotFoundError' ? text.noCamera : text.failed;
    } finally {
      cameraButton.disabled = false;
    }
  };

  cameraButton.addEventListener('click', () => (camera ? stopCamera() : startCamera()));
  setPlaying(playing);
}
