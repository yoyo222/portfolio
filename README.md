# portfolio

Personal site of Yota Taue (田上陽太), in English and Japanese: <https://yoyo222.github.io/portfolio/> (English) and [`/ja/`](https://yoyo222.github.io/portfolio/ja/). Built with [Astro](https://astro.build) and deployed to GitHub Pages on every push to `main`.

```bash
npm install
npm run dev       # http://localhost:4321/portfolio/
npm run build     # type-check, then build to dist/
```

Requires Node.js 22.12 or newer. On Windows, run commands from the folder with its real capitalisation (`Desktop`, not `desktop`); with a mismatched path, Astro builds the stylesheet but leaves it out of the pages.

## Content

All content, in both languages, lives in [`src/data/profile.ts`](src/data/profile.ts). Each text field holds `{ ja, en }`. Interface strings, including figure labels, are in [`src/i18n.ts`](src/i18n.ts). Main projects can name a figure; an entry with `status` is shown as work in progress. Earlier projects and "Things I make for fun" are cards. Each shows one picture in the same frame: a 3D drawing (`figure.scene`), or some of the card's own media (`figure.shots`, positions in `media`) laid out as photos side by side, as prints or paper pages on the plate, or as game screens stacked like windows. `focus` sets which part of a cropped picture stays in view. The card's photos, videos or figures (`media`) open in an album from a button on the card, or from a picture at that item. Keep the visible text (`lead`, `body`, `text`) short; longer explanation goes in `more`, shown behind "Read more" (a native `<details>`, so it works without JavaScript).

Still to fill in:

- `profile.photo`: replace `public/media/photo-placeholder.svg` with a square photo (at least 288 × 288). It appears in the hero.
- Foot pedal photos for the macropad album, and Syntherra screenshots for the games album, if you want them.
- The "Outside class" row in `profile.facts`: the organization that ran the Akha village stay, and dates if you want them.
- `places`: `years` for each country you lived in, and the countries you travelled to in `travelled` (`lon`/`lat` only position the dot).
- `profile.links`: AtCoder and CV URLs. Links with an empty `href` are hidden.
- Official Japanese names of the lab and of the App Koshien, hackathon and AtCoder Junior League awards.

## Signing figure

The figure at the top signs "Hi, I'm Yota, nice to meet you" in ASL (HELLO, ME, Y-O-T-A fingerspelled, NICE, MEET, YOU). It replays body, face and hand landmarks from [`src/data/sign.json`](src/data/sign.json), drawn on a canvas by [`src/scripts/signer.ts`](src/scripts/signer.ts): a low-poly face mesh (80 of MediaPipe's 478 face points: the outline and a few interior points, triangulated once by the extraction tool), a torso and arms built from the pose points, and the hands. The landmarks were extracted with MediaPipe Holistic from [WLASL](https://dxli94.github.io/WLASL/) videos; only the landmark coordinates are published, no video. The camera button loads MediaPipe's hand landmarker in the browser (WebAssembly from jsDelivr, model from Google) only when clicked; video never leaves the device.

To rebuild it from other clips, one per sign (`GLOSS:VIDEO:FIRST_FRAME:LAST_FRAME`), in order:

```bash
pip install mediapipe opencv-python numpy scipy
python tools/extract_sign.py \
  --clip HELLO:hello.mp4:8:37 --clip ME:me.mp4:714:722 --pause 12 \
  --spell Y-O-T-A:a.mp4:0:22 --letter wrong.mp4:49:54 --letter o.mp4:2:20 --letter t.mp4:2:20 --letter a.mp4:2:20 \
  --clip NICE:nice.mp4:28:64 --clip MEET:meet.mp4:16:45 --clip YOU:you.mp4:28:66
```

Each clip is scaled to the same shoulder width, so clips from different signers line up. Transitions between clips take longer when the arms or hands have further to move, and `--pause N` holds a clip's last frame (ME is only a third of a second in its source video). Start the first clip and end the last with the hands at rest, so the loop closes smoothly. WLASL has no clip of the name, so `--spell` builds the fingerspelling: the body comes from a clip of someone holding a letter, and the hand takes each letter's handshape in turn from one `--letter` clip per letter, turned and scaled to match. Each letter's shape is the median over its frames, so pick a few frames where the hand holds still with the palm toward the camera. WLASL has no Y, so Y comes from a still moment of WRONG, which is signed with the Y handshape at the chin.

## Project figures

| Project | File | What it shows |
|---|---|---|
| Few-shot sign recognition | `figures/Results.astro` | Accuracy on unseen signs before and after fine-tuning, from `research/results/results_ft_transfer.json` in handy-slr |
| Handy | `figures/Demo.astro` | The app's demo recording |
| Few-shot sign spotting (in progress) | `figures/Pipeline.astro` | The kind of system studied, as a block diagram: what goes in, what comes out and the constraints, not the method |

## Card pictures

GazeSwin, FIRST Robotics and the games card show their own paper pages, photos and screenshots ([`figures/Shots.astro`](src/components/figures/Shots.astro)); the other cards show a 3D drawing on a canvas ([`figures/Scene.astro`](src/components/figures/Scene.astro)), all drawn by one small renderer ([`src/scripts/scenes/engine.ts`](src/scripts/scenes/engine.ts): orthographic projection, flat shading, painter's order). Colours come from the page's palette, so they follow the theme. Each scene turns slowly and can be dragged; with reduced motion it shows one still moment. A tag on each says whether it is an illustration or drawn from data.

| Card | Scene | What it shows |
|---|---|---|
| AR Historical Viewer | `city.ts` | A city block, with a phone showing the same block as an old town |
| AWS DeepRacer | `track.ts` | The Thunder Hill Pro race line from [`src/data/track.json`](src/data/track.json) (written by `tools/deepracer.py`); band height and colour are the estimated speed |
| Macropad | `macropad.ts` | The macropad, modelled on the photos (nine keys, a narrow OLED screen, a knob), and the foot pedal; keys press in turn and the knob changes the layout shown on the screen. Parts on the case are drawn in later layers than the case, so they never sort behind it. |

The Patch screenshots in `public/media/games/` are real frames from the game, captured by scripting a copy of it in Pyxel and saved as lossless WebP; the page scales them with `image-rendering: pixelated`.

## Albums

[`src/components/Album.astro`](src/components/Album.astro) is a button on the card that opens the entry's `media` in one shared lightbox ([`src/scripts/album.ts`](src/scripts/album.ts)) with captions, arrow keys, swipe and Escape. Videos play muted with controls. `mediaLabel` names the button.

Add photos to `public/media/<entry>/` as WebP, about 1600 px on the long side, with a 720 px `-sm` copy as `thumb`; for a video, an H.264 MP4 of at most 720 px and a poster frame as `thumb`. Strip location metadata before adding anything.

## DeepRacer analysis

The race lines were computed in 2024 with [deepracer-k1999-race-lines](https://github.com/cdthompson/deepracer-k1999-race-lines) (Christopher Thompson, MIT). [`tools/deepracer.py`](tools/deepracer.py) builds on them: from each line's curvature it estimates a speed profile (limited by braking and acceleration), the corners, braking zones and a lap time, and the steering angle along the line; k-means over steering and speed then gives an action space fitted to the track. It draws one SVG per track and language into `public/media/deepracer/`, and writes the Thunder Hill Pro line and speeds to `src/data/track.json` for the card's drawing:

```bash
python tools/deepracer.py path/to/deepracer-k1999-race-lines
```

All of it is estimated from geometry with the assumptions in the script, not measured on the car; the figures say so.

## GazeSwin paper

[`papers/gazeswin/gazeswin.tex`](papers/gazeswin/gazeswin.tex) is the revised short paper. Build it with `pdflatex` (run twice) and copy the PDF to `public/papers/gazeswin.pdf`.

## About map

[`src/components/Places.astro`](src/components/Places.astro) draws the countries in `places` on a dot-grid world map, cropped to the places shown. The grid comes from [`src/data/world.json`](src/data/world.json), made by [`tools/make_map.mjs`](tools/make_map.mjs) from Natural Earth land (via `world-atlas`); rerun it only to change the grid.

## Layout

| Path | Contents |
|---|---|
| `src/components/Hero.astro` | Greeting, photo, short profile, signing figure and camera button |
| `src/components/Home.astro` | Header, project list and other sections, shared by both languages |
| `src/layouts/Base.astro` | `<head>`: metadata, `hreflang`, Open Graph, fonts, theme script |
| `src/styles/global.css` | All styles; colours are CSS variables with a dark variant |
| `src/components/Entries.astro` | Cards: a drawing, the text and an album button |
| `src/scripts/scenes/` | The card drawings and their renderer |
| `src/components/More.astro` | The "Read more" section |
| `public/media/` | Demo media and album photos; keep each file under about 2 MB |
| `public/papers/` | Published PDFs |

The light and dark themes follow the system setting until the visitor picks one with the header button; the choice is kept in `localStorage`.

The site is served under `/portfolio/` (`base` in `astro.config.mjs`). Internal links and assets go through `url()` in `src/i18n.ts`, so moving the site to a domain root means deleting that one `base` line. The old English address `/portfolio/en/` redirects to the root.
