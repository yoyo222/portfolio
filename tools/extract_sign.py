"""Extract hand landmarks from a video for the hand animation on the home page.

    python tools/extract_sign.py my_sign.mp4                    # writes src/data/sign.json
    python tools/extract_sign.py my_sign.mp4 --start 1.0 --end 4.5

Needs `pip install mediapipe opencv-python`. Record yourself facing the camera;
the page mirrors the output like a selfie view.
"""

import argparse
import json
from pathlib import Path

import cv2
import mediapipe as mp

OUT = Path(__file__).resolve().parents[1] / "src" / "data" / "sign.json"


def fill_gaps(frames: list[list], max_gap: int) -> None:
    """Linearly interpolate runs of up to max_gap empty frames between frames with the same hand count."""
    i = 0
    while i < len(frames):
        if frames[i] or i == 0:
            i += 1
            continue
        j = i
        while j < len(frames) and not frames[j]:
            j += 1
        before, after = frames[i - 1], frames[j] if j < len(frames) else []
        if j - i <= max_gap and before and len(before) == len(after):
            for k in range(i, j):
                w = (k - i + 1) / (j - i + 1)
                frames[k] = [
                    [[round(a[0] + (b[0] - a[0]) * w, 4), round(a[1] + (b[1] - a[1]) * w, 4)] for a, b in zip(ha, hb)]
                    for ha, hb in zip(before, after)
                ]
        i = j


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("video")
    parser.add_argument("--start", type=float, default=0.0, help="seconds")
    parser.add_argument("--end", type=float, default=None, help="seconds")
    parser.add_argument("--max-gap", type=int, default=3, help="frames without hands to interpolate over")
    parser.add_argument("--hands", type=int, choices=(1, 2), default=2, help="1 keeps only the hand closest to the last one")
    parser.add_argument("--out", type=Path, default=OUT)
    args = parser.parse_args()

    cap = cv2.VideoCapture(args.video)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    width, height = cap.get(cv2.CAP_PROP_FRAME_WIDTH), cap.get(cv2.CAP_PROP_FRAME_HEIGHT)
    hands = mp.solutions.hands.Hands(static_image_mode=False, max_num_hands=2, min_detection_confidence=0.5)

    frames: list[list] = []
    index = -1
    while True:
        ok, image = cap.read()
        if not ok:
            break
        index += 1
        t = index / fps
        if t < args.start or (args.end is not None and t > args.end):
            continue
        result = hands.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
        found = [[[round(p.x, 4), round(p.y, 4)] for p in h.landmark] for h in result.multi_hand_landmarks or []]
        if args.hands == 1 and len(found) > 1:
            last = next((f[0] for f in reversed(frames) if f), found[0])
            found = [min(found, key=lambda h: (h[0][0] - last[0][0]) ** 2 + (h[0][1] - last[0][1]) ** 2)]
        frames.append(found)

    fill_gaps(frames, args.max_gap)
    while frames and not frames[0]:
        frames.pop(0)
    while frames and not frames[-1]:
        frames.pop()

    data = {"fps": round(fps, 3), "aspect": round(width / height, 4), "frames": frames}
    args.out.write_text(json.dumps(data, separators=(",", ":")))
    detected = sum(1 for f in frames if f)
    print(f"{len(frames)} frames at {fps:.1f} fps, hands in {detected}; wrote {args.out}")


if __name__ == "__main__":
    main()
