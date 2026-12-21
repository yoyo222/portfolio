"""Analyse the DeepRacer race lines computed in 2024 and draw the figures in public/media/deepracer/.

Usage: python tools/deepracer.py RACE_LINE_REPO

RACE_LINE_REPO is a checkout of deepracer-k1999-race-lines (Christopher Thompson, MIT) holding the
2024 race lines in racelines/. Each track file holds center, inner and outer border points.

On top of each K1999 line this script estimates:
  - a speed profile: v = sqrt(A_LAT * radius) capped at V_MAX, then limited by how quickly the car
    can brake and accelerate between points (a forward and a backward pass);
  - corners (speed minima) and braking zones, and a lap time from the profile;
  - the steering angle needed at each point, from a bicycle model with an assumed wheelbase;
  - an action space: k-means over (steering, speed), so the policy chooses from actions that fit
    the track instead of a generic grid.
Everything is an estimate from geometry, not a measurement on the car.

It also writes src/data/track.json (Thunder Hill Pro), which the 3D drawing on the site reads.
"""

import argparse
import json
from pathlib import Path

import numpy as np

TRACKS = {
    "thunder_hill_pro": ("Thunder Hill Pro", "thunder_hill_pro-1000-4-2024-03-12-173634.npy"),
    "dubai_open_ccw": ("Dubai Open", "dubai_open_ccw-1000-4-2024-04-30-084417.npy"),
}
V_MAX, V_MIN = 4.0, 1.0  # m/s, the speed range of a DeepRacer action space
A_LAT, A_LON = 2.5, 1.5  # m/s^2: cornering, and braking or accelerating
WHEELBASE = 0.16  # m, assumed
K = 9  # actions
SEED = 0

W, H = 1200, 800
INK, GRAPHITE, RULE, PLATE, ACCENT = "#1c1f24", "#5c6370", "#e2e4e8", "#f4f5f3", "#1f4e8c"
MUTED = "#8a919c"
RAMP = [(0.0, (0xa9, 0xc2, 0xe6)), (0.5, (0x4a, 0x7b, 0xbd)), (1.0, (0x14, 0x35, 0x63))]
FONT = "'IBM Plex Sans JP','IBM Plex Sans','Segoe UI','Hiragino Sans','Yu Gothic',system-ui,sans-serif"
MONO = "'IBM Plex Mono',Consolas,'Courier New',monospace"

TEXT = {
    "en": {
        "title": "{name}: race line analysis",
        "sub": "K1999 race line computed {date}, analysed with tools/deepracer.py",
        "map": "Race line by estimated speed",
        "speed": "Estimated speed along the lap",
        "distance": "Distance from the start line (m)",
        "ms": "m/s",
        "braking": "Braking",
        "actions": "Action space from k-means (k = {k})",
        "steer": "Steering angle (°)",
        "left": "left",
        "right": "right",
        "points": "Point on the line",
        "action": "Action (cluster centre)",
        "stats": [
            ("Race line", "{line:.1f} m"),
            ("Center line", "{center:.1f} m"),
            ("Shorter by", "{saving:.0f}%"),
            ("Est. lap time", "{lap:.1f} s"),
            ("Corners", "{corners}"),
        ],
        "note": "Estimates from geometry, not measured: top speed 4 m/s, cornering 2.5 m/s², braking and acceleration 1.5 m/s², wheelbase 0.16 m.",
        "months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        "date": "{d} {m} {y}",
        "start": "Start",
    },
    "ja": {
        "title": "{name}：走行ラインの分析",
        "sub": "K1999で計算した走行ライン（{date}）を tools/deepracer.py で分析",
        "map": "推定速度で色分けした走行ライン",
        "speed": "周回中の推定速度",
        "distance": "スタートからの距離（m）",
        "ms": "m/s",
        "braking": "減速区間",
        "actions": "k-meansで選んだ行動空間（k = {k}）",
        "steer": "ステアリング角（°）",
        "left": "左",
        "right": "右",
        "points": "ライン上の点",
        "action": "行動（クラスタの中心）",
        "stats": [
            ("走行ライン", "{line:.1f} m"),
            ("中心線", "{center:.1f} m"),
            ("短縮", "{saving:.0f}%"),
            ("推定ラップ", "{lap:.1f} 秒"),
            ("コーナー", "{corners}"),
        ],
        "note": "幾何からの推定で、実測ではありません（最高速度 4 m/s、旋回 2.5 m/s²、加減速 1.5 m/s²、ホイールベース 0.16 m）。",
        "months": None,
        "date": "{y}年{m}月{d}日",
        "start": "スタート",
    },
}


# Analysis


def signed_curvature(line: np.ndarray, step: int = 3, window: int = 9) -> np.ndarray:
    """Curvature through each point and its neighbours `step` away, positive turning left,
    smoothed with a circular moving average of `window` points (about a metre)."""
    a, b, c = np.roll(line, step, axis=0), line, np.roll(line, -step, axis=0)
    cross = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    ab, bc, ca = (np.linalg.norm(x - y, axis=1) for x, y in ((b, a), (c, b), (a, c)))
    kappa = 2 * cross / (ab * bc * ca)
    padded = np.concatenate([kappa[-window:], kappa, kappa[:window]])
    return np.convolve(padded, np.ones(window) / window, mode="same")[window:-window]


def speed_profile(line: np.ndarray, kappa: np.ndarray) -> np.ndarray:
    n = len(line)
    with np.errstate(divide="ignore"):
        v = np.clip(np.sqrt(A_LAT / np.abs(kappa)), V_MIN, V_MAX)
    step = np.linalg.norm(np.roll(line, -1, axis=0) - line, axis=1)
    for _ in range(2):  # twice around, so the limits carry across the start line
        for i in range(n):
            v[(i + 1) % n] = min(v[(i + 1) % n], np.sqrt(v[i] ** 2 + 2 * A_LON * step[i]))
        for i in range(n - 1, -1, -1):
            v[i] = min(v[i], np.sqrt(v[(i + 1) % n] ** 2 + 2 * A_LON * step[i]))
    return v


def corners(v: np.ndarray, distance: np.ndarray, gap: float = 2.5, drop: float = 0.35) -> list[int]:
    """Indices of speed minima at least `gap` metres apart, where the car slows by at least
    `drop` m/s from the fastest point within `gap` metres on both sides."""
    n = len(v)
    reach = int(gap / (distance[-1] / n))
    idx = np.arange(-reach, reach + 1)

    def prominent(i: int) -> bool:
        before, after = v[(i + idx[idx < 0]) % n], v[(i + idx[idx > 0]) % n]
        return min(before.max(), after.max()) - v[i] >= drop

    lows = [i for i in range(n) if v[i] <= v[i - 1] and v[i] < v[(i + 1) % n] and prominent(i)]
    lows.sort(key=lambda i: v[i])
    chosen: list[int] = []
    total = distance[-1]
    for i in lows:
        if all(min(abs(distance[i] - distance[j]), total - abs(distance[i] - distance[j])) > gap for j in chosen):
            chosen.append(i)
    return sorted(chosen)


def kmeans(x: np.ndarray, k: int, seed: int = SEED, iters: int = 100) -> np.ndarray:
    rng = np.random.default_rng(seed)
    centres = [x[rng.integers(len(x))]]
    for _ in range(k - 1):  # k-means++ initialisation
        d2 = np.min(((x[:, None] - np.array(centres)[None]) ** 2).sum(-1), axis=1)
        centres.append(x[rng.choice(len(x), p=d2 / d2.sum())])
    c = np.array(centres)
    for _ in range(iters):
        label = np.argmin(((x[:, None] - c[None]) ** 2).sum(-1), axis=1)
        new = np.array([x[label == j].mean(0) if np.any(label == j) else c[j] for j in range(k)])
        if np.allclose(new, c):
            break
        c = new
    return c


def analyse(track: np.ndarray, line: np.ndarray) -> dict:
    kappa = signed_curvature(line)
    v = speed_profile(line, kappa)
    seg = np.linalg.norm(np.roll(line, -1, axis=0) - line, axis=1)
    distance = np.concatenate([[0], np.cumsum(seg)[:-1]])
    steer = np.degrees(np.arctan(WHEELBASE * kappa))
    scale = np.array([max(1.0, np.abs(steer).max()), V_MAX])
    actions = kmeans(np.column_stack([steer, v]) / scale, K) * scale
    actions = actions[np.lexsort((actions[:, 0], actions[:, 1]))]
    dv = (np.roll(v, -1) - v) / np.maximum(seg, 1e-6)
    center = track[:, 0:2]
    return {
        "v": v,
        "steer": steer,
        "distance": distance,
        "length": float(seg.sum()),
        "center": float(np.linalg.norm(np.roll(center, -1, axis=0) - center, axis=1).sum()),
        "lap": float((seg / ((v + np.roll(v, -1)) / 2)).sum()),
        "corners": corners(v, distance),
        "braking": dv * v < -0.6,  # deceleration above 0.6 m/s^2
        "actions": actions,
    }


# Drawing


def ramp(x: float) -> str:
    x = min(1.0, max(0.0, x))
    for (x0, c0), (x1, c1) in zip(RAMP, RAMP[1:]):
        if x <= x1:
            f = (x - x0) / (x1 - x0)
            return "#%02x%02x%02x" % tuple(round(a + (b - a) * f) for a, b in zip(c0, c1))
    return "#%02x%02x%02x" % RAMP[-1][1]


def text(x, y, s, size=14, fill=INK, anchor="start", weight=400, family=None, extra=""):
    fam = f' font-family="{family}"' if family else ""
    w = f' font-weight="{weight}"' if weight != 400 else ""
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}"{w}{fam}{extra}>{s}</text>'


def date(stamp: str, lang: str) -> str:
    y, m, d = (int(part) for part in stamp.split("-"))
    t = TEXT[lang]
    return t["date"].format(d=d, m=t["months"][m - 1] if t["months"] else m, y=y)


def draw(name: str, stamp: str, track: np.ndarray, line: np.ndarray, a: dict, lang: str) -> str:
    t = TEXT[lang]
    out: list[str] = []
    v, distance, steer = a["v"], a["distance"], a["steer"]
    n = len(line)

    out.append(text(36, 50, t["title"].format(name=name), 24, weight=600))
    out.append(text(36, 76, t["sub"].format(date=date(stamp, lang)), 15, GRAPHITE))

    # Panel A: the track, the race line coloured by speed, corners numbered.
    ax0, ay0, aw, ah = 36, 128, 560, 520
    out.append(text(ax0, ay0 - 14, t["map"], 15, weight=600))
    inner, outer, center = track[:, 2:4], track[:, 4:6], track[:, 0:2]
    allp = np.vstack([inner, outer])
    lo, hi = allp.min(0), allp.max(0)
    s = min(aw / (hi[0] - lo[0]), ah / (hi[1] - lo[1]))
    ox = ax0 + (aw - (hi[0] - lo[0]) * s) / 2
    oy = ay0 + (ah - (hi[1] - lo[1]) * s) / 2

    def xy(p: np.ndarray) -> np.ndarray:
        q = (p - lo) * s
        return np.column_stack([ox + q[:, 0], oy + (hi[1] - lo[1]) * s - q[:, 1]])

    def path(points: np.ndarray) -> str:
        return "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in xy(points)) + "Z"

    out.append(f'<path d="{path(outer)} {path(inner)}" fill="#ffffff" fill-rule="evenodd" stroke="#c3c8cf" stroke-width="1.2"/>')
    out.append(f'<path d="{path(center)}" fill="none" stroke="#b4bac3" stroke-width="1" stroke-dasharray="4 5"/>')
    pts = xy(line)
    vmin, vmax = float(v.min()), float(v.max())
    segs = []
    for i in range(n):
        j = (i + 1) % n
        f = ((v[i] + v[j]) / 2 - vmin) / max(vmax - vmin, 1e-6)
        segs.append(f'<line x1="{pts[i][0]:.1f}" y1="{pts[i][1]:.1f}" x2="{pts[j][0]:.1f}" y2="{pts[j][1]:.1f}" stroke="{ramp(f)}"/>')
    out.append(f'<g stroke-width="4.5" stroke-linecap="round">{"".join(segs)}</g>')

    si, so = xy(inner[:1])[0], xy(outer[:1])[0]
    out.append(f'<line x1="{si[0]:.1f}" y1="{si[1]:.1f}" x2="{so[0]:.1f}" y2="{so[1]:.1f}" stroke="{INK}" stroke-width="2.5"/>')
    c = xy(center)
    direction = (c[1] - c[0]) / np.linalg.norm(c[1] - c[0])
    normal = np.array([-direction[1], direction[0]])
    tip = c[0] + direction * 24
    arrow = [tip, tip - direction * 10 + normal * 5.5, tip - direction * 10 - normal * 5.5]
    out.append(f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in arrow)}" fill="{INK}"/>')

    centroid = pts.mean(0)
    for k, i in enumerate(a["corners"], 1):
        p = pts[i]
        away = p - centroid
        away = away / (np.linalg.norm(away) + 1e-9)
        # Push the label outward from the line, past the track edge.
        q = p + away * 22
        out.append(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="3.2" fill="{INK}"/>')
        out.append(text(q[0], q[1] + 5, f"C{k}", 13, INK, "middle", 600, MONO, ' paint-order="stroke" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"'))

    # Speed legend under the map.
    ly = ay0 + ah + 34
    stops = "".join(f'<stop offset="{x:.2f}" stop-color="{ramp(x)}"/>' for x in np.linspace(0, 1, 6))
    out.append(f'<defs><linearGradient id="ramp">{stops}</linearGradient></defs>')
    out.append(f'<rect x="{ax0}" y="{ly - 10}" width="220" height="10" rx="2" fill="url(#ramp)"/>')
    out.append(text(ax0, ly + 16, f"{vmin:.1f} {t['ms']}", 13, GRAPHITE, family=MONO))
    out.append(text(ax0 + 220, ly + 16, f"{vmax:.1f} {t['ms']}", 13, GRAPHITE, "end", family=MONO))

    # Panel B: speed along the lap, braking zones shaded, corners marked.
    bx0, by0, bw, bh = 676, 128, 488, 190
    out.append(text(bx0 - 40, by0 - 14, t["speed"], 15, weight=600))
    out.append(text(bx0 - 34, by0 + bh / 2, t["ms"], 12, GRAPHITE, "middle", family=MONO, extra=f' transform="rotate(-90 {bx0 - 34} {by0 + bh / 2})"'))
    total = a["length"]

    def bx(d: float) -> float:
        return bx0 + d / total * bw

    def by(speed: float) -> float:
        return by0 + bh - (speed / V_MAX) * bh

    run_start = None
    braking = a["braking"]
    for i in range(n + 1):
        on = i < n and braking[i]
        if on and run_start is None:
            run_start = i
        if not on and run_start is not None:
            x0, x1 = bx(distance[run_start]), bx(distance[i - 1])
            out.append(f'<rect x="{x0:.1f}" y="{by0}" width="{max(1.5, x1 - x0):.1f}" height="{bh}" fill="{GRAPHITE}" fill-opacity="0.1"/>')
            run_start = None
    for speed in (0, 1, 2, 3, 4):
        y = by(speed)
        out.append(f'<line x1="{bx0}" y1="{y:.1f}" x2="{bx0 + bw}" y2="{y:.1f}" stroke="{RULE}" stroke-width="1"/>')
        out.append(text(bx0 - 10, y + 4.5, str(speed), 12, GRAPHITE, "end", family=MONO))
    for d in range(0, int(total) + 1, 10):
        x = bx(d)
        out.append(f'<line x1="{x:.1f}" y1="{by0 + bh}" x2="{x:.1f}" y2="{by0 + bh + 5}" stroke="{MUTED}"/>')
        out.append(text(x, by0 + bh + 21, str(d), 12, GRAPHITE, "middle", family=MONO))
    out.append(text(bx0 + bw / 2, by0 + bh + 44, t["distance"], 13, GRAPHITE, "middle"))
    poly = " ".join(f"{bx(d):.1f},{by(sp):.1f}" for d, sp in zip(distance, v))
    out.append(f'<polyline points="{poly}" fill="none" stroke="{ACCENT}" stroke-width="2" stroke-linejoin="round"/>')
    for k, i in enumerate(a["corners"], 1):
        x, y = bx(distance[i]), by(v[i])
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.2" fill="{INK}"/>')
        out.append(text(x, y + 18, f"C{k}", 12, INK, "middle", 600, MONO, ' paint-order="stroke" stroke="#f4f5f3" stroke-width="4" stroke-linejoin="round"'))
    out.append(f'<rect x="{bx0 + bw - 96}" y="{by0 - 27}" width="12" height="12" fill="{GRAPHITE}" fill-opacity="0.18"/>')
    out.append(text(bx0 + bw - 78, by0 - 17, t["braking"], 13, GRAPHITE))

    # Panel C: the action space.
    cx0, cy0, cw, ch = 676, 450, 488, 196
    out.append(text(cx0 - 40, cy0 - 44, t["actions"].format(k=K), 15, weight=600))
    out.append(text(cx0 - 34, cy0 + ch / 2, t["ms"], 12, GRAPHITE, "middle", family=MONO, extra=f' transform="rotate(-90 {cx0 - 34} {cy0 + ch / 2})"'))
    smax = max(10, int(np.ceil(np.abs(steer).max() / 5) * 5))

    def cxp(angle: float) -> float:
        return cx0 + (angle + smax) / (2 * smax) * cw

    def cyp(speed: float) -> float:
        return cy0 + ch - (speed - V_MIN) / (V_MAX - V_MIN) * ch

    for speed in (1, 2, 3, 4):
        y = cyp(speed)
        out.append(f'<line x1="{cx0}" y1="{y:.1f}" x2="{cx0 + cw}" y2="{y:.1f}" stroke="{RULE}"/>')
        out.append(text(cx0 - 10, y + 4.5, str(speed), 12, GRAPHITE, "end", family=MONO))
    for angle in range(-smax, smax + 1, 5):
        x = cxp(angle)
        stroke = MUTED if angle == 0 else RULE
        out.append(f'<line x1="{x:.1f}" y1="{cy0}" x2="{x:.1f}" y2="{cy0 + ch}" stroke="{stroke}" stroke-width="{1 if angle == 0 else 0.8}"/>')
        out.append(text(x, cy0 + ch + 20, str(angle), 12, GRAPHITE, "middle", family=MONO))
    out.append(text(cx0, cy0 + ch + 44, f"← {t['right']}", 13, GRAPHITE))
    out.append(text(cx0 + cw / 2, cy0 + ch + 44, t["steer"], 13, GRAPHITE, "middle"))
    out.append(text(cx0 + cw, cy0 + ch + 44, f"{t['left']} →", 13, GRAPHITE, "end"))
    dots = "".join(f'<circle cx="{cxp(a_):.1f}" cy="{cyp(sp):.1f}" r="2"/>' for a_, sp in zip(steer[::2], v[::2]))
    out.append(f'<g fill="{MUTED}" fill-opacity="0.45">{dots}</g>')
    for angle, speed in a["actions"]:
        out.append(f'<circle cx="{cxp(angle):.1f}" cy="{cyp(speed):.1f}" r="7" fill="{ACCENT}" stroke="{PLATE}" stroke-width="2.5"/>')
    lx = cx0 - 40
    out.append(f'<circle cx="{lx + 3}" cy="{cy0 - 20}" r="3" fill="{MUTED}"/>')
    out.append(text(lx + 13, cy0 - 15.5, t["points"], 13, GRAPHITE))
    out.append(f'<circle cx="{lx + 168}" cy="{cy0 - 20}" r="6" fill="{ACCENT}"/>')
    out.append(text(lx + 180, cy0 - 15.5, t["action"], 13, GRAPHITE))

    # Bottom strip: numbers and assumptions.
    sy = H - 66
    out.append(f'<line x1="36" y1="{sy - 30}" x2="{W - 36}" y2="{sy - 30}" stroke="{RULE}"/>')
    values = {
        "line": a["length"],
        "center": a["center"],
        "saving": 100 * (1 - a["length"] / a["center"]),
        "lap": a["lap"],
        "corners": len(a["corners"]),
    }
    x = 36
    for label, fmt in t["stats"]:
        out.append(text(x, sy - 4, label, 13, GRAPHITE))
        out.append(text(x, sy + 18, fmt.format(**values), 17, INK, weight=600, family=MONO))
        x += 170
    out.append(text(W - 36, H - 16, t["note"], 12.5, GRAPHITE, "end"))

    body = "\n".join(out)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="{FONT}">
<rect width="{W}" height="{H}" fill="{PLATE}"/>
{body}
</svg>
"""


def export(track: np.ndarray, line: np.ndarray, a: dict, path: Path, step: int = 2) -> None:
    """The track, race line and speeds for the 3D drawing on the site, in metres around the centre."""
    centre = track[:, 0:2].mean(axis=0)
    r = lambda pts: np.round(pts - centre, 3).tolist()
    keep = np.arange(0, len(line), step)
    data = {
        "inner": r(track[::2, 2:4]),
        "outer": r(track[::2, 4:6]),
        "center": r(track[::2, 0:2]),
        "line": [[*xy, round(float(v), 2)] for xy, v in zip(r(line[keep]), a["v"][keep])],
        "corners": [int(np.argmin(np.abs(keep - c))) for c in a["corners"]],
    }
    path.write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("repo", type=Path)
    args = parser.parse_args()
    out = Path(__file__).resolve().parent.parent / "public" / "media" / "deepracer"
    out.mkdir(parents=True, exist_ok=True)
    for key, (name, file) in TRACKS.items():
        track = np.load(args.repo / "tracks" / f"{key}.npy")
        line = np.load(args.repo / "racelines" / file)
        a = analyse(track, line)
        stamp = "-".join(file.split("-")[3:6])
        for lang in ("en", "ja"):
            (out / f"{key}.{lang}.svg").write_text(draw(name, stamp, track, line, a, lang), encoding="utf-8")
        if key == "thunder_hill_pro":
            export(track, line, a, Path(__file__).resolve().parent.parent / "src" / "data" / "track.json")
        actions = ", ".join(f"({s:+.0f}°, {v:.1f})" for s, v in a["actions"])
        print(f"{name}: line {a['length']:.1f} m, center {a['center']:.1f} m, lap {a['lap']:.1f} s, "
              f"{len(a['corners'])} corners, steering {a['steer'].min():+.1f}..{a['steer'].max():+.1f}°")
        print(f"  actions: {actions}")


if __name__ == "__main__":
    main()
