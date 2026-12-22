# portfolio

My personal site, in English and Japanese: <https://yoyo222.github.io/portfolio/>

I built it with [Astro](https://astro.build) and TypeScript. Some of what went into it:

- **The signing figure** at the top says "Hi, I'm Yota, nice to meet you" in ASL. I extracted the body, face and hand points from [WLASL](https://dxli94.github.io/WLASL/) videos with MediaPipe ([`tools/extract_sign.py`](tools/extract_sign.py)). There was no clip of my name, so I put it together from the handshape of each letter.
- **The camera button** runs hand tracking in your browser. The video never leaves your device.
- **The 3D drawings** on the AR and DeepRacer cards use a small canvas renderer I wrote for this site ([`engine.ts`](src/scripts/scenes/engine.ts)).
- **The DeepRacer analysis** comes from my own script ([`tools/deepracer.py`](tools/deepracer.py)), built on Christopher Thompson's [K1999 race lines](https://github.com/cdthompson/deepracer-k1999-race-lines) (MIT).

## Running it

Needs Node.js 22.12 or newer.

```bash
npm install
npm run dev       # http://localhost:4321/portfolio/
npm run build
```

The text is all in [`src/data/profile.ts`](src/data/profile.ts). Every push to `main` deploys to GitHub Pages.
