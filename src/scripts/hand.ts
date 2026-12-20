import type { HandLandmarker } from '@mediapipe/tasks-vision';
import sign from '../data/sign.json';

type Point = [number, number];
type Hand = Point[];

interface Sign {
  fps: number;
  aspect: number;
  frames: Hand[][];
}

const BONES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];
const PALM = [0, 1, 5, 9, 13, 17];
const TIPS = [4, 8, 12, 16, 20];
const TRAIL = 18;
const HOLD_END = 0.9;

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const catmullRom = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3);

/** Maps normalized landmark coordinates onto the canvas, mirrored like a selfie view. */
interface View {
  scale: number;
  dx: number;
  dy: number;
  aspect: number;
}

/** Fit the whole motion of a recording into the canvas. */
function fitMotion(frames: Hand[][], aspect: number, width: number, height: number, pad: number): View {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const frame of frames)
    for (const hand of frame)
      for (const [x, y] of hand) {
        minX = Math.min(minX, x * aspect);
        maxX = Math.max(maxX, x * aspect);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
  const scale = Math.min((width - 2 * pad) / (maxX - minX), (height - 2 * pad) / (maxY - minY));
  return { scale, aspect, dx: (width + (maxX + minX) * scale) / 2, dy: (height - (maxY + minY) * scale) / 2 };
}

/** Fit a whole camera frame into the canvas. */
function fitFrame(aspect: number, width: number, height: number, pad: number): View {
  const scale = Math.min((width - 2 * pad) / aspect, height - 2 * pad);
  return { scale, aspect, dx: (width + aspect * scale) / 2, dy: (height - scale) / 2 };
}

const project = (v: View, [x, y]: Point): Point => [v.dx - x * v.aspect * v.scale, v.dy + y * v.scale];

class Painter {
  private ctx: CanvasRenderingContext2D;
  private trails: Point[][] = TIPS.map(() => []);
  private accent = '';
  private paper = '';
  private rule = '';
  width = 0;
  height = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
  }

  resize() {
    const ratio = window.devicePixelRatio || 1;
    const { width, height } = this.canvas.getBoundingClientRect();
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.readColors();
  }

  readColors() {
    const style = getComputedStyle(this.canvas);
    this.accent = style.getPropertyValue('--accent').trim();
    this.paper = style.getPropertyValue('--paper').trim();
    this.rule = style.getPropertyValue('--rule').trim();
  }

  clearTrails() {
    this.trails = TIPS.map(() => []);
  }

  draw(hands: Hand[], view: View, options: { alpha?: number; paths?: Point[][]; frame?: boolean } = {}) {
    const { ctx } = this;
    const { alpha = 1, paths, frame } = options;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (frame) {
      ctx.globalAlpha = 1;
      ctx.strokeStyle = this.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(view.dx - view.aspect * view.scale, view.dy, view.aspect * view.scale, view.scale);
    }

    ctx.strokeStyle = this.accent;
    if (paths) {
      ctx.globalAlpha = alpha * 0.25;
      ctx.lineWidth = 1.25;
      for (const path of paths) this.polyline(path.map((p) => project(view, p)));
    }

    const lead = hands[0];
    TIPS.forEach((tip, i) => {
      const trail = this.trails[i];
      if (lead) trail.push(project(view, lead[tip]));
      if (trail.length > TRAIL || (!lead && trail.length)) trail.shift();
      ctx.lineWidth = 1.5;
      for (let k = 1; k < trail.length; k++) {
        ctx.globalAlpha = alpha * (k / trail.length) * 0.35;
        this.polyline([trail[k - 1], trail[k]]);
      }
    });

    for (const hand of hands) {
      const pts = hand.map((p) => project(view, p));
      ctx.globalAlpha = alpha * 0.08;
      ctx.fillStyle = this.accent;
      ctx.beginPath();
      PALM.forEach((j, k) => (k ? ctx.lineTo(...pts[j]) : ctx.moveTo(...pts[j])));
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 2.25;
      for (const [a, b] of BONES) this.polyline([pts[a], pts[b]]);

      ctx.fillStyle = this.paper;
      ctx.lineWidth = 1.5;
      for (const [x, y] of pts) {
        ctx.beginPath();
        ctx.arc(x, y, 3.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  private polyline(points: Point[]) {
    if (points.length < 2) return;
    this.ctx.beginPath();
    this.ctx.moveTo(...points[0]);
    for (const p of points.slice(1)) this.ctx.lineTo(...p);
    this.ctx.stroke();
  }
}

/** Pose of the recorded sign at time t (seconds), interpolated between frames, with fades at each loop. */
function poseAt(data: Sign, t: number): { hands: Hand[]; alpha: number } {
  const { frames, fps } = data;
  const cycle = (frames.length - 1) / fps + HOLD_END;
  const local = t % cycle;
  const alpha = Math.max(0, Math.min(1, local / 0.25, (cycle - local) / 0.25));
  const f = Math.min(local * fps, frames.length - 1);
  const i = Math.floor(f);
  const at = (k: number) => frames[Math.max(0, Math.min(frames.length - 1, k))];
  const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  if (![p0, p2, p3].every((frame) => frame.length === p1.length)) return { hands: p1, alpha };
  const hands = p1.map((hand, h) =>
    hand.map((pt, j) => [0, 1].map((c) => catmullRom(p0[h][j][c], pt[c], p2[h][j][c], p3[h][j][c], f - i)) as Point),
  );
  return { hands, alpha };
}

interface Camera {
  stream: MediaStream;
  video: HTMLVideoElement;
  landmarker: HandLandmarker;
  hands: Hand[];
  videoTime: number;
  lastSeen: number;
}

export function mount(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const button = root.querySelector<HTMLButtonElement>('[data-camera]')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const text = JSON.parse(root.dataset.text!) as Record<string, string>;
  const data = sign as Sign;
  const painter = new Painter(canvas);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let camera: Camera | null = null;
  let visible = true;
  let start = performance.now();
  let replayView: View;

  const drawStill = () => {
    const paths = TIPS.map((tip) => data.frames.filter((f) => f[0]).map((f) => f[0][tip]));
    painter.clearTrails();
    painter.draw(data.frames[Math.floor(data.frames.length * 0.6)], replayView, { paths });
  };

  const layout = () => {
    painter.resize();
    replayView = fitMotion(data.frames, data.aspect, painter.width, painter.height, 28);
    if (reduced && !camera) drawStill();
  };

  const tick = (now: number) => {
    requestAnimationFrame(tick);
    if (!visible || document.hidden) return;
    if (camera) {
      const { video } = camera;
      if (video.readyState < 2) return;
      if (video.currentTime !== camera.videoTime) {
        camera.videoTime = video.currentTime;
        const result = camera.landmarker.detectForVideo(video, now);
        camera.hands = result.landmarks.map((hand) => hand.map((p) => [p.x, p.y] as Point));
        if (camera.hands.length) camera.lastSeen = now;
      }
      const view = fitFrame(video.videoWidth / video.videoHeight, painter.width, painter.height, 12);
      painter.draw(camera.hands, view, { frame: true });
      status.textContent = now - camera.lastSeen > 1500 ? text.noHand : '';
    } else if (!reduced) {
      const { hands, alpha } = poseAt(data, (now - start) / 1000);
      if (alpha < 0.05) painter.clearTrails();
      painter.draw(hands, replayView, { alpha });
    }
  };

  const stopCamera = () => {
    if (!camera) return;
    camera.stream.getTracks().forEach((track) => track.stop());
    camera.landmarker.close();
    camera = null;
    start = performance.now();
    painter.clearTrails();
    button.textContent = text.start;
    status.textContent = '';
    if (reduced) drawStill();
  };

  const startCamera = async () => {
    button.disabled = true;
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
      camera = { stream, video, landmarker, hands: [], videoTime: -1, lastSeen: performance.now() };
      painter.clearTrails();
      button.textContent = text.stop;
      status.textContent = '';
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      const name = error instanceof DOMException ? error.name : '';
      status.textContent =
        name === 'NotAllowedError' ? text.denied : name === 'NotFoundError' ? text.noCamera : text.failed;
    } finally {
      button.disabled = false;
    }
  };

  button.addEventListener('click', () => (camera ? stopCamera() : startCamera()));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    painter.readColors();
    if (reduced && !camera) drawStill();
  });
  layout();
  new ResizeObserver(layout).observe(canvas);
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(canvas);
  requestAnimationFrame(tick);
}
