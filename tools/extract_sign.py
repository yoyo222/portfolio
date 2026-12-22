"""Build the signing animation on the home page from video clips, one clip per sign.

    python tools/extract_sign.py \
        --clip HELLO:hello.mp4:8:37 --clip ME:me.mp4:714:722 --pause 12 \
        --spell Y-O-T-A:a.mp4:0:22 --letter y.mp4:46:62 --letter o.mp4:2:20 --letter t.mp4:2:20 --letter a.mp4:2:20 \
        --clip NICE:nice.mp4:28:64 --clip MEET:meet.mp4:21:45 --clip YOU:you.mp4:33:66

Each clip is GLOSS:VIDEO:FIRST_FRAME:LAST_FRAME, and the clips play in the order given.
MediaPipe Holistic tracks the body, both hands and the face. Every clip is scaled to the same
shoulder width, so clips of different signers line up, and the clips are joined with eased
transitions into one loop. A transition takes longer when the hands have further to travel
(elbows, wrists and fingertips, so a change of handshape counts too), keeping every move between signs at
about the same speed. --pause N holds the last frame of the clip
before it for N more frames. Start the first clip and end the last one with the hands
at rest; start the others once the hands are up, or they dip between signs.

A fingerspelled word (--spell) takes the body and face from a clip of someone holding a letter,
and the dominant hand from one --letter clip per letter. Each handshape is turned and scaled to
match that hand, and mirrored if its palm faces the other way; it is held, then eased into the
next letter. Use a few frames where the hand holds still with the palm toward the camera: the
shape is the median over them, so a moving or turning hand blurs it. WLASL has clips for most
letters but not Y; the Y here comes from the sign WRONG, made with the Y handshape held still at
the chin.

The face keeps a subset of the 478 face-mesh points (the outline plus points spread over the
face), triangulated once into a low-poly mesh that the page draws.

Needs `pip install mediapipe opencv-python numpy scipy`. Writes src/data/sign.json.
"""

import argparse
import json
import sys
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np
from scipy.spatial import Delaunay

OUT = Path(__file__).resolve().parents[1] / "src" / "data" / "sign.json"

# nose, eyes, ears, shoulders, elbows, wrists, hips (MediaPipe Pose indices; "left" is the signer's left)
POSE = [0, 2, 5, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24]
NOSE = POSE.index(0)
L_WRIST, R_WRIST = POSE.index(15), POSE.index(16)
L_SHOULDER, R_SHOULDER = POSE.index(11), POSE.index(12)
MAX_GAP = 6
FADE = 4

MESH = mp.solutions.face_mesh_connections
OUTLINE = sorted(MESH.FACEMESH_FACE_OVAL)
INNER = [1, 2, 4, 5, 6, 8, 9, 151, 168, 195, 197, 108, 337, 69, 299, 50, 280, 101, 330, 205, 425, 123, 352,
         36, 266, 187, 411, 199, 200, 33, 133, 362, 263, 105, 334, 61, 291, 0, 17, 18, 32, 262, 140, 369]
FACE = sorted({i for edge in OUTLINE for i in edge} | set(INNER))


def track(video: str, first: int, last: int):
    """Pose and hand landmarks in pixels for frames first..last; hands are None when not found."""
    cap = cv2.VideoCapture(video)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    holistic = mp.solutions.holistic.Holistic(model_complexity=2, smooth_landmarks=True)
    pose, left, right, face = [], [], [], []
    index = -1
    while index < last:
        ok, image = cap.read()
        if not ok:
            break
        index += 1
        if index < first - 10:  # a few frames before the clip let the tracker settle
            continue
        h, w = image.shape[:2]
        result = holistic.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
        if index < first:
            continue
        pts = lambda lms: np.array([[p.x * w, p.y * h] for p in lms.landmark])
        pose.append(pts(result.pose_landmarks)[POSE] if result.pose_landmarks else None)
        left.append(pts(result.left_hand_landmarks) if result.left_hand_landmarks else None)
        right.append(pts(result.right_hand_landmarks) if result.right_hand_landmarks else None)
        face.append(pts(result.face_landmarks)[FACE] if result.face_landmarks else None)
    holistic.close()
    return fps, pose, left, right, face


def fill_pose(pose: list) -> np.ndarray:
    known = [i for i, p in enumerate(pose) if p is not None]
    if not known:
        raise SystemExit("no body found in clip")
    out = np.stack([pose[min(known, key=lambda k: abs(k - i))] if p is None else p for i, p in enumerate(pose)])
    for i, p in enumerate(pose):
        if p is None:
            before = max((k for k in known if k < i), default=None)
            after = min((k for k in known if k > i), default=None)
            if before is not None and after is not None:
                w = (i - before) / (after - before)
                out[i] = pose[before] * (1 - w) + pose[after] * w
    return out


def fill_hand(hand: list, wrists: np.ndarray):
    """Interpolate short gaps; elsewhere carry the nearest seen hand along the arm and fade it out."""
    n = len(hand)
    known = [i for i, p in enumerate(hand) if p is not None]
    if not known:
        return None, np.zeros(n)
    out = np.zeros((n, 21, 2))
    vis = np.zeros(n)
    for i in range(n):
        if hand[i] is not None:
            out[i], vis[i] = hand[i], 1
            continue
        before = max((k for k in known if k < i), default=None)
        after = min((k for k in known if k > i), default=None)
        if before is not None and after is not None and after - before - 1 <= MAX_GAP:
            w = (i - before) / (after - before)
            out[i], vis[i] = hand[before] * (1 - w) + hand[after] * w, 1
            continue
        near = min(known, key=lambda k: abs(k - i))
        out[i] = hand[near] - hand[near][0] + wrists[i]
        vis[i] = max(0.0, 1 - abs(near - i) / FADE)
    return out, vis


def fill_face(face: list, noses: np.ndarray) -> np.ndarray:
    """Interpolate the face through occlusions; before the first and after the last sighting, move it with the nose."""
    known = [i for i, p in enumerate(face) if p is not None]
    if not known:
        raise SystemExit("no face found in clip")
    out = np.zeros((len(face), len(FACE), 2))
    for i, p in enumerate(face):
        before = max((k for k in known if k <= i), default=None)
        after = min((k for k in known if k >= i), default=None)
        if before is not None and after is not None:
            w = 0 if after == before else (i - before) / (after - before)
            out[i] = face[before] * (1 - w) + face[after] * w
        else:
            near = before if before is not None else after
            out[i] = face[near] + (noses[i] - noses[near])
    return out


def ordered(points: np.ndarray, edges) -> np.ndarray:
    """Polygon through the points of a closed contour given as unordered edges."""
    nxt: dict[int, list[int]] = {}
    for a, b in edges:
        nxt.setdefault(a, []).append(b)
        nxt.setdefault(b, []).append(a)
    start = min(nxt)
    loop, prev = [start], None
    while True:
        cur = loop[-1]
        step = next(n for n in nxt[cur] if n != prev)
        if step == start:
            break
        prev = cur
        loop.append(step)
    return np.array([points[FACE.index(i)] for i in loop])


def inside(point: np.ndarray, polygon: np.ndarray) -> bool:
    x, y = point
    hit = False
    for (x1, y1), (x2, y2) in zip(polygon, np.roll(polygon, 1, axis=0)):
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
            hit = not hit
    return hit


def face_mesh(mean: np.ndarray) -> dict:
    """Triangulate the mean face, keeping only triangles inside the outline."""
    oval = ordered(mean, MESH.FACEMESH_FACE_OVAL)
    triangles = []
    for tri in Delaunay(mean).simplices:
        if inside(mean[tri].mean(axis=0), oval):
            triangles += [int(v) for v in tri]
    local = FACE.index
    return {
        "triangles": triangles,
        "outline": [local(i) for edge in OUTLINE for i in edge],
        "jaw": [local(i) for i in (136, 152, 365)],
    }


def smooth(x: np.ndarray, passes: int = 2) -> np.ndarray:
    for _ in range(passes):
        padded = np.concatenate([x[:1], x, x[-1:]])
        x = 0.25 * padded[:-2] + 0.5 * padded[1:-1] + 0.25 * padded[2:]
    return x


def clip_frames(video: str, first: int, last: int):
    fps, pose, left, right, face = track(video, first, last)
    pose = fill_pose(pose)
    lh, lv = fill_hand(left, pose[:, L_WRIST])
    rh, rv = fill_hand(right, pose[:, R_WRIST])
    face = fill_face(face, pose[:, NOSE])
    mid = (pose[:, L_SHOULDER] + pose[:, R_SHOULDER]) / 2
    center = mid.mean(axis=0)
    width = np.median(np.linalg.norm(pose[:, L_SHOULDER] - pose[:, R_SHOULDER], axis=1))
    norm = lambda a, passes=2: None if a is None else smooth((a - center) / width, passes)
    return fps, {"pose": norm(pose), "left": norm(lh), "right": norm(rh), "face": norm(face, 1), "lv": lv, "rv": rv}


def handshape(clip: dict, side: str) -> np.ndarray:
    """The median hand relative to its wrist, over a clip where the hand holds still."""
    hand = clip[side]
    return np.median(hand - hand[:, :1], axis=0)


def palm(shape: np.ndarray) -> tuple[float, float]:
    """Length and angle of the wrist-to-middle-knuckle vector."""
    v = shape[9] - shape[0]
    return float(np.hypot(*v)), float(np.arctan2(v[1], v[0]))


def spell_frames(base: dict, letters: list[dict], side: str, hold: int, shift: int) -> dict:
    """Body and face from the base clip (played back and forth), the side hand spelling the letters."""
    target = handshape(base, side)
    length, angle = palm(target)
    facing = lambda shape: np.sign(np.cross(shape[9] - shape[0], shape[5] - shape[17]))
    shapes = []
    for clip in letters:
        shape = handshape(clip, side)
        l, a = palm(shape)
        c, s = np.cos(angle - a), np.sin(angle - a)
        shape = shape @ np.array([[c, s], [-s, c]]) * (length / l)
        if facing(shape) != facing(target):
            # The palm faces the other way: mirror the shape across the palm's axis.
            u = np.array([np.cos(angle), np.sin(angle)])
            shape = 2 * np.outer(shape @ u, u) - shape
        shapes.append(shape)
    seq = []
    for k, shape in enumerate(shapes):
        seq += [shape] * hold
        if k + 1 < len(shapes):
            seq += [shape + (shapes[k + 1] - shape) * ease(j / (shift + 1)) for j in range(1, shift + 1)]
    n = len(seq)
    m = len(base["pose"])
    order = [i % (2 * m - 2) for i in range(n)] if m > 1 else [0] * n
    order = [i if i < m else 2 * m - 2 - i for i in order]
    out = {key: None if base[key] is None else base[key][order] for key in ("pose", "left", "right", "face", "lv", "rv")}
    wrist = out["pose"][:, R_WRIST if side == "right" else L_WRIST]
    out[side] = np.stack(seq) + wrist[:, None]
    out["rv" if side == "right" else "lv"] = np.ones(n)
    return out


def ease(t: float) -> float:
    return t * t * (3 - 2 * t)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--clip", action="append", default=[], help="GLOSS:VIDEO:FIRST:LAST (frame numbers)")
    parser.add_argument("--spell", action="append", default=[], help="WORD:VIDEO:FIRST:LAST, a clip holding a letter")
    parser.add_argument("--letter", action="append", default=[], help="VIDEO:FIRST:LAST, one per letter of the last --spell")
    parser.add_argument("--hand", choices=("right", "left"), default="right", help="the hand that fingerspells")
    parser.add_argument("--hold", type=int, default=9, help="frames each letter is held")
    parser.add_argument("--shift", type=int, default=4, help="frames between letters")
    parser.add_argument("--blend", type=int, default=8, help="fewest frames of transition between clips")
    parser.add_argument("--reach", type=float, default=0.075, help="most a hand point moves per transition frame, in shoulder widths")
    parser.add_argument("--pause", type=int, action="append", default=[], help="hold the last frame of the clip before it this many frames")
    parser.add_argument("--rest", type=int, default=14, help="frames held at rest before the loop restarts")
    parser.add_argument("--fps", type=float, default=15.0, help="frame rate of the output")
    parser.add_argument("--out", type=Path, default=OUT)
    args = parser.parse_args()

    # Keep the order of --clip and --spell as typed; each --letter belongs to the --spell before it.
    steps, argv = [], sys.argv[1:]
    pauses = {}
    for flag, value in zip(argv, argv[1:]):
        if flag == "--clip":
            steps.append(("clip", value, []))
        elif flag == "--spell":
            steps.append(("spell", value, []))
        elif flag == "--letter":
            steps[-1][2].append(value)
        elif flag == "--pause":
            pauses[len(steps) - 1] = int(value)

    def load(spec: str):
        video, first, last = spec.rsplit(":", 2)
        return clip_frames(video, int(first), int(last))

    clips = []
    for kind, spec, letters in steps:
        gloss, rest = spec.split(":", 1)
        fps, clip = load(rest)
        if kind == "spell":
            clip = spell_frames(clip, [load(letter)[1] for letter in letters], args.hand, args.hold, args.shift)
        if pauses.get(len(clips)):
            clip = {key: None if v is None else np.concatenate([v, np.repeat(v[-1:], pauses[len(clips)], axis=0)]) for key, v in clip.items()}
        clips.append((gloss, fps, clip))
        print(f"{gloss}: {len(clip['pose'])} frames, left hand {clip['lv'].mean():.0%}, right hand {clip['rv'].mean():.0%}")

    # A side never seen in a clip borrows the shape from a clip where it was, held at the wrist and hidden.
    for side, wrist in (("left", L_WRIST), ("right", R_WRIST)):
        donor = next((c[side][0] for _, _, c in clips if c[side] is not None), None)
        for _, _, c in clips:
            if c[side] is None and donor is not None:
                c[side] = donor[None] - donor[0][None] + c["pose"][:, wrist][:, None]

    fps = clips[0][1]
    pack = lambda c, i: np.concatenate(
        [c["pose"][i].ravel(), c["left"][i].ravel(), c["right"][i].ravel(), c["face"][i].ravel(), [c["lv"][i], c["rv"][i]]]
    )
    hands = {"lv": 2 * len(POSE), "rv": 2 * len(POSE) + 42}

    def steps_between(a, b, least):
        # The furthest an elbow, a wrist or a point of a hand visible at both ends has to travel.
        arms = np.array([POSE.index(i) for i in (13, 14, 15, 16)])
        d = (b[: 2 * len(POSE)] - a[: 2 * len(POSE)]).reshape(-1, 2)[arms]
        travel = np.hypot(d[:, 0], d[:, 1]).max()
        for flag, (start, seen) in zip(("lv", "rv"), ((hands["lv"], -2), (hands["rv"], -1))):
            if a[seen] > 0.5 and b[seen] > 0.5:
                d = (b[start:start + 42] - a[start:start + 42]).reshape(21, 2)
                travel = max(travel, np.hypot(d[:, 0], d[:, 1]).max())
        return max(least, int(np.ceil(travel / args.reach)))

    frames, glosses = [], []
    for k, (gloss, _, clip) in enumerate(clips):
        if k:
            a, b = frames[-1], pack(clip, 0)
            n = steps_between(a, b, args.blend)
            print(f"  -> {gloss}: {n} frames of transition")
            frames += [a + (b - a) * ease(j / (n + 1)) for j in range(1, n + 1)]
        start = len(frames)
        frames += [pack(clip, i) for i in range(len(clip["pose"]))]
        glosses.append({"gloss": gloss, "start": start / fps, "end": (len(frames) - 1) / fps})
    frames += [frames[-1]] * args.rest
    a, b = frames[-1], frames[0]
    n = steps_between(a, b, args.blend + 1)
    frames += [a + (b - a) * ease(j / (n + 1)) for j in range(1, n + 1)]

    seq = np.stack(frames)
    times = np.arange(0, (len(seq) - 1) / fps, 1 / args.fps)
    resampled = np.stack([np.interp(times, np.arange(len(seq)) / fps, seq[:, d]) for d in range(seq.shape[1])], axis=1)
    faces = np.concatenate([c["face"] - c["face"][:, :1] for _, _, c in clips])
    data = {
        "fps": args.fps,
        "layout": {"pose": len(POSE), "hand": 21, "face": len(FACE)},
        "face": face_mesh(faces.mean(axis=0)),
        "glosses": [{**g, "start": round(g["start"], 3), "end": round(g["end"], 3)} for g in glosses],
        "frames": np.round(resampled * 1000).astype(int).tolist(),
    }
    args.out.write_text(json.dumps(data, separators=(",", ":")))
    print(f"{len(resampled)} frames at {args.fps:g} fps ({len(resampled) / args.fps:.1f} s); wrote {args.out}")


if __name__ == "__main__":
    main()
