# portfolio

Personal site of Yota Taue (田上陽太), in Japanese and English: <https://yoyo222.github.io/portfolio/> (Japanese) and [`/en/`](https://yoyo222.github.io/portfolio/en/). Built with [Astro](https://astro.build) and deployed to GitHub Pages on every push to `main`.

```bash
npm install
npm run dev       # http://localhost:4321/portfolio/
npm run build     # type-check, then build to dist/
```

Requires Node.js 22.12 or newer. On Windows, run commands from the folder with its real capitalisation (`Desktop`, not `desktop`); with a mismatched path, Astro builds the stylesheet but leaves it out of the pages.

## Content

All content, in both languages, lives in [`src/data/profile.ts`](src/data/profile.ts). Each text field holds `{ ja, en }`; the Japanese is written first. Interface strings are in [`src/i18n.ts`](src/i18n.ts).

Still to fill in:

- `profile.photo`: replace `public/media/photo-placeholder.svg` with a square photo (at least 240 × 240).
- `profile.links`: AtCoder, LinkedIn and CV URLs. Links with an empty `href` are hidden.
- Official Japanese names of the lab and of the App Koshien, hackathon and AtCoder Junior League awards.

## Hand animation

The hand at the top replays MediaPipe hand landmarks from [`src/data/sign.json`](src/data/sign.json), drawn on a canvas by [`src/scripts/hand.ts`](src/scripts/hand.ts). The camera button loads MediaPipe's hand landmarker in the browser (WebAssembly from jsDelivr, model from Google) only when clicked; video never leaves the device.

To replay a different recording:

```bash
pip install mediapipe opencv-python
python tools/extract_sign.py my_sign.mp4 --start 1.0 --end 4.5 --hands 1
```

## Layout

| Path | Contents |
|---|---|
| `src/components/Hero.astro` | Name, hand stage and camera button |
| `src/components/Home.astro` | Page sections, shared by both languages |
| `src/layouts/Base.astro` | `<head>`: metadata, `hreflang`, Open Graph, fonts |
| `src/styles/global.css` | All styles; colours are CSS variables with a dark variant that follows the system setting |
| `public/media/` | Demo media; keep animations under about 2 MB |

The site is served under `/portfolio/` (`base` in `astro.config.mjs`). Internal links and assets go through `url()` in `src/i18n.ts`, so moving the site to a domain root means deleting that one `base` line.
