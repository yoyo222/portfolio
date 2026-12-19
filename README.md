# portfolio

Personal site of Yota Taue, in English and Japanese: <https://yoyo222.github.io/portfolio/>. Built with [Astro](https://astro.build) and deployed to GitHub Pages on every push to `main`.

```bash
npm install
npm run dev       # http://localhost:4321/portfolio/
npm run build     # type-check, then build to dist/
```

Requires Node.js 22.12 or newer.

The site is served under `/portfolio/` (`base` in `astro.config.mjs`). Internal links and assets go through `url()` in `src/i18n.ts`, so moving the site to the root, by renaming the repository to `yoyo222.github.io`, means deleting that one `base` line.

All content, in both languages, lives in [`src/data/profile.ts`](src/data/profile.ts). Each text field holds `{ en, ja }`, so a change to one language sits next to the other. Interface strings are in [`src/i18n.ts`](src/i18n.ts).

| Path | Contents |
|---|---|
| `src/components/Home.astro` | Page sections, shared by both languages |
| `src/layouts/Base.astro` | `<head>`: metadata, `hreflang`, Open Graph, theme |
| `src/styles/global.css` | All styles; colors are CSS variables with a dark variant |
| `public/media/` | Demo media; keep animations under about 2 MB |
