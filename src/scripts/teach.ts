import type { HandLandmarker } from '@mediapipe/tasks-vision';
import { Surface, type Point } from './canvas';
import { BONES, cameraError, loadHands, openCamera } from './hands';
import { FRAME, Hold, Recognizer, trim, type Clip, type Encode, type Hands } from './recognizer';

const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.2/dist/';
/** The recordings the presets come from run at about 25 to 30 frames per second. */
const FRAME_MS = 36;
const RECORD_MS = 2000;
const MIN_FRAMES = 10;
const MAX_WORDS = 6;

interface Preset {
  name: string;
  scale: number;
  clips: { frames: number[][]; seen: [number, number][] }[];
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function loadEncoder(url: string): Promise<Encode> {
  const ort = await import(/* @vite-ignore */ `${ORT}ort.wasm.min.mjs`);
  ort.env.wasm.wasmPaths = ORT;
  ort.env.wasm.numThreads = 1;
  const session = await ort.InferenceSession.create(url);
  // The session runs one input at a time.
  let last: Promise<unknown> = Promise.resolve();
  return (frames) => {
    const x = new Float32Array(frames.length * FRAME);
    frames.forEach((frame, i) => x.set(frame, i * FRAME));
    const result = last.then(async () => {
      const { y } = await session.run({ x: new ort.Tensor('float32', x, [1, frames.length, 42, 3]) });
      return y.data as Float32Array;
    });
    last = result.catch(() => {});
    return result;
  };
}

async function loadRecognizer(models: string): Promise<Recognizer> {
  const [encode, presets] = await Promise.all([
    loadEncoder(`${models}/handy-encoder.onnx`),
    fetch(`${models}/handy-signs.json`).then((r) => {
      if (!r.ok) throw new Error(`Presets: ${r.status}`);
      return r.json() as Promise<Preset[]>;
    }),
  ]);
  const recognizer = new Recognizer(encode);
  for (const { name, scale, clips } of presets) {
    const read = clips.map(({ frames, seen }) => ({ frames: frames.map((f) => Float32Array.from(f, (v) => v / 1000)), seen }));
    await recognizer.add(name, read, scale);
  }
  return recognizer;
}

export function mount(root: HTMLElement) {
  const text = JSON.parse(root.dataset.text!) as Record<string, string>;
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const toggle = $<HTMLButtonElement>('try');
  const status = $('status');
  const words = $('words');
  const count = $('count');
  const list = $('signs');
  const form = $<HTMLFormElement>('teach');
  const input = form.querySelector('input')!;
  const record = form.querySelector('button')!;

  let recognizer: Recognizer | null = null;
  let camera: { stream: MediaStream; video: HTMLVideoElement; loaded: HandLandmarker } | null = null;
  let surface: Surface | null = null;
  let hold = new Hold();
  let recording: Clip | null = null;
  let paused = false;
  let scoring = false;
  let said: string[] = [];

  const say = (word: string) => {
    said = [...said, word].slice(-MAX_WORDS);
    words.textContent = said.join(' ');
    const chip = [...list.children].find((el) => (el as HTMLElement).dataset.sign === word);
    chip?.toggleAttribute('data-hit', true);
    setTimeout(() => chip?.removeAttribute('data-hit'), 1200);
  };

  const draw = (video: HTMLVideoElement, hands: Point[][]) => {
    const { ctx, palette, width, height } = surface!;
    // Cover the frame, mirrored like a mirror would show it.
    const k = Math.max(width / video.videoWidth, height / video.videoHeight);
    const [w, h] = [video.videoWidth * k, video.videoHeight * k];
    const [x0, y0] = [(width - w) / 2, (height - h) / 2];
    ctx.save();
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, x0, y0, w, h);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = palette.accent;
    for (const hand of hands) {
      const pts = hand.map(([x, y]): Point => [x0 + x * w, y0 + y * h]);
      for (const [a, b] of BONES) surface!.line([pts[a], pts[b]]);
      for (const p of pts) {
        surface!.dot(p, 2.5);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  const tick = async () => {
    let previous = 0;
    while (camera) {
      await new Promise(requestAnimationFrame);
      const now = performance.now();
      if (!camera || now - previous < FRAME_MS || camera.video.readyState < 2) continue;
      previous = now;
      const { video, loaded } = camera;
      const { landmarks, handedness } = loaded.detectForVideo(video, now);
      const hands: Hands = [null, null];
      landmarks.forEach((points, i) => {
        // The browser's tracker names hands the other way round from the one the encoder was trained with.
        let side = handedness[i]?.[0]?.categoryName === 'Right' ? 0 : 1;
        if (hands[side]) side = 1 - side;
        hands[side] = Float32Array.from(points.flatMap((p) => [p.x, p.y, p.z]));
      });
      draw(video, landmarks.map((points) => points.map((p): Point => [p.x, p.y])));

      const { frame, seen } = hold.push(hands);
      if (recording) {
        recording.frames.push(frame);
        recording.seen.push(seen);
      } else if (!paused && !scoring) {
        scoring = true;
        recognizer!
          .push(frame, seen)
          .then((word) => word && !paused && say(word))
          .catch(() => (status.textContent = text.failed))
          .finally(() => (scoring = false));
      }
    }
  };

  const addChip = (name: string) => {
    const chip = document.createElement('li');
    chip.dataset.sign = name;
    const label = document.createElement('b');
    label.textContent = name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `${text.remove}: ${name}`);
    remove.addEventListener('click', () => {
      recognizer?.remove(name);
      recognizer?.reset();
      chip.remove();
      input.focus();
    });
    chip.append(label, remove);
    list.append(chip);
  };

  /** Counts down, then records for two seconds. Null when the camera was stopped or no hands were seen. */
  const capture = async (take: number): Promise<Clip | null> => {
    for (const n of [3, 2, 1]) {
      if (!camera) return null;
      status.textContent = `${text.getReady} (${take}/2)`;
      count.textContent = String(n);
      await wait(700);
    }
    count.textContent = '';
    if (!camera) return null;
    status.textContent = `${text.recording} (${take}/2)`;
    hold = new Hold();
    root.toggleAttribute('data-recording', true);
    recording = { frames: [], seen: [] };
    await wait(RECORD_MS);
    const clip = trim(recording);
    recording = null;
    root.removeAttribute('data-recording');
    return clip.frames.length >= MIN_FRAMES ? clip : null;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = input.value.trim().toUpperCase();
    if (!name || !camera || !recognizer || paused) return;
    if (recognizer.signs.some((sign) => sign.name === name)) {
      status.textContent = text.exists;
      return;
    }
    paused = true;
    record.disabled = true;
    try {
      const first = await capture(1);
      const second = first && (await capture(2));
      if (!camera) return;
      if (!first || !second) {
        status.textContent = text.noHands;
        return;
      }
      await recognizer.add(name, [first, second]);
      addChip(name);
      input.value = '';
      status.textContent = text.learned;
    } catch {
      status.textContent = text.failed;
    } finally {
      recognizer.reset();
      hold = new Hold();
      paused = false;
      record.disabled = false;
    }
  });

  const stop = () => {
    camera?.stream.getTracks().forEach((track) => track.stop());
    camera?.loaded.close();
    camera = null;
    recognizer?.reset();
    said = [];
    words.textContent = status.textContent = count.textContent = '';
    root.removeAttribute('data-on');
    toggle.textContent = text.try;
  };

  toggle.addEventListener('click', async () => {
    if (camera) return stop();
    toggle.disabled = true;
    status.textContent = text.loadingDemo;
    try {
      camera = await openCamera(async () => {
        const [hands, loaded] = await Promise.all([loadHands(), recognizer ?? loadRecognizer(root.dataset.models!)]);
        recognizer = loaded;
        return hands;
      });
      root.toggleAttribute('data-on', true);
      surface ??= new Surface(root.querySelector('canvas')!);
      surface.resize();
      hold = new Hold();
      status.textContent = text.signNow;
      toggle.textContent = text.stop;
      tick().catch(() => {
        stop();
        status.textContent = text.failed;
      });
    } catch (error) {
      status.textContent = cameraError(error, text as Record<'denied' | 'noCamera' | 'failed', string>);
    } finally {
      toggle.disabled = false;
    }
  });

  addEventListener('resize', () => camera && surface?.resize());
}
