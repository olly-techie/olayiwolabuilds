# olayiwolabuilds Portfolio

Single-page portfolio for **Olayiwola Abdullah** (olayiwolabuilds), a software
engineer and AI product builder.

Live: [https://olayiwolabuilds.aqinode.com.ng](https://olayiwolabuilds.aqinode.com.ng)

## Stack

- **React 18 + TypeScript + Vite**
- **GSAP**: ScrollTrigger, ScrollSmoother and SplitText (bundled in the
  standard `gsap` package since 3.12) drive the loader flow, smooth scrolling,
  split-text reveals and scroll-scrubbed section animations.
- **@react-three/fiber + drei + rapier + postprocessing** for the tech-sphere
  "pit" in `src/components/TechStack.tsx` (30 physics balls of tech logos,
  pointer-repelled while the Work section is on screen).
- **react-icons / react-fast-marquee** for UI odds and ends.

## Project structure

```text
.
├── index.html                     # SEO/OG/Twitter meta + JSON-LD
├── public/
│   ├── favicon.svg
│   ├── images/                    # portrait, project shots, sphere textures
│   ├── models/char_enviorment.hdr # environment map for the spheres
│   └── olayiwola-abdullah_CV.pdf
└── src/
    ├── App.tsx                    # LoadingProvider + lazy character/sections
    ├── context/LoadingProvider.tsx
    └── components/
        ├── Character/             # static portrait slot + load gating
        ├── MainContainer.tsx      # page composition & responsive flip
        ├── Loading.tsx            # loader screen + fake-progress ramp
        ├── Navbar.tsx             # creates the ScrollSmoother singleton
        ├── Landing, About, WhatIDo, Career, Work, Contact, TechStack
        ├── Cursor, SocialIcons, HoverLinks
        └── utils/                 # initialFX, GsapScroll, splitText
```

## Getting started

```bash
pnpm install
pnpm dev        # vite dev server (--host, local network testing)
pnpm build      # tsc + vite production build → dist/
pnpm lint       # eslint
pnpm preview    # serve dist/ locally
```

## Editing content

- **Bio / career / projects / contact**: the data lives inline at the top of
  `src/components/{About,Career,Work,Contact}.tsx`.
- **GitHub panel**: `src/components/Github.tsx` reads the public REST API
  (`/users/olly-techie`, `/repos`, `/events/public`) at runtime and caches the
  snapshot in `localStorage` for 15 minutes. Unauthenticated calls are capped at
  60 per hour per visitor IP, so a stale snapshot is shown rather than an empty
  section if GitHub throttles. Change `USER` to point it at another account.
- **SEO / social cards**: `index.html` (title, description, OG/Twitter cards,
  JSON-LD). Canonical domain: `olayiwolabuilds.aqinode.com.ng`; startup site:
  `aqinode.com.ng`.
- **CV**: source lives in `cv/olayiwola-abdullah_CV.html`. Run
  `node cv/build.mjs` to regenerate `public/olayiwola-abdullah_CV.pdf` (needs
  Chrome at `/usr/bin/google-chrome`).
- **Sphere logos**: `imageUrls` in `src/components/TechStack.tsx` (files in
  `public/images/`).
- **Design tokens**: `--accentColor` / `--backgroundColor` in
  `src/index.css`.

## Architecture notes

- The character slot is a **static portrait** (`public/images/char.webp`)
  gated by load progress. The old 3D character pipeline (GLTF/rig/decryption)
  was removed.
- `src/components/utils/GsapScroll.ts` creates the scroll-scrubbed timelines;
  it kills its own previous timelines when the character slot remounts (the
  desktop/mobile breakpoint flip), so stale ScrollTriggers never accumulate.
- `splitText.ts` only re-splits when line metrics change: webfont ready,
  window `load`, and a debounced resize. It is intentionally not bound to
  ScrollTrigger's `refresh` event, which re-ran the split on every refresh.
- The character slot's hide/show state is driven by a ScrollTrigger on
  `.whatIDO`, not a raw `scroll` listener — ScrollSmoother keeps easing after
  the last native scroll event, so a listener can miss the scroll-up case.
- `TechStack`'s canvas pauses (`frameloop="never"`) while off-screen.
- Deploy target is static hosting; the repo is pnpm-only (`pnpm-lock.yaml`,
  no `package-lock.json`).

## License

MIT. See [LICENSE](LICENSE).
