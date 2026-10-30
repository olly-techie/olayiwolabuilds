# olayiwolabuilds Portfolio

Single-page portfolio for **Olayiwola Abdullah** (olayiwolabuilds), a software
engineer and AI product builder.

Live: [https://olayiwolabuilds.aqinode.com.ng](https://olayiwolabuilds.aqinode.com.ng)

## Stack

- **React 18 + TypeScript + Vite**
- **GSAP**: ScrollTrigger, ScrollSmoother and SplitText (bundled in the
  standard `gsap` package since 3.12) drive the loader flow, smooth scrolling,
  split-text reveals and scroll-scrubbed section animations.
- **@react-three/fiber + three** for the tech section's sphere pit in
  `src/components/TechStack.tsx` (default look; `?yard` playground and
  `?icosa` — the icosahedron whose 20 facets carry the stack logos from a
  single runtime-painted texture atlas — ride behind flags). The chunk is
  ~230 KB gzipped of three.js core, deferred to idle; the physics is
  hand-rolled, no runtime. The environment map is baked at runtime
  from three's `RoomEnvironment`, no HDR asset. Rust left the stack; the
  techs are 12.
- **react-icons / react-fast-marquee** for UI odds and ends.
- **Go and Bash** for services, scripts and tooling where they fit better than
  the web stack.
- **No mail SDK, no provider**: the contact form hands its composed message to
  the visitor's own email client via `mailto:`, so nothing can be lost in a
  provider or spam filter.

## Project structure

```text
.
├── api/
│   └── contact.ts                 # Vercel function: SMTP contact form
├── index.html                     # SEO/OG/Twitter meta + JSON-LD
├── public/
│   ├── favicon.svg
│   ├── images/                    # portrait, project shots, sphere textures
│   ├── olayiwola-abdullah_CV.pdf   # full-stack
│   └── olayiwola-abdullah-ai_CV.pdf
└── src/
    ├── App.tsx                    # LoadingProvider + lazy character/sections
    ├── data/                      # site, projects, changelog, CV variants
    ├── utils/                     # lite mode, dialog stack, clipboard
    ├── context/LoadingProvider.tsx
    └── components/
        ├── Character/             # static portrait slot + load gating
        ├── MainContainer.tsx      # page composition & responsive flip
        ├── Loading.tsx            # loader screen + fake-progress ramp
        ├── Navbar.tsx             # creates the ScrollSmoother singleton
        ├── Landing, About, WhatIDo, Career, Work, Contact, TechStack
        ├── Work, ProjectDrawer, Lightbox, Changelog
        ├── CvModal, Shortcuts, Availability, ContactForm, Github
        ├── ContributionHeatmap.tsx # self-updating GitHub calendar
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

- **Identity, availability, location**: `src/data/site.ts`. The "nth year in
  tech" line is derived from `careerStartYear` (2024), so it rolls over on its
  own; never hard-code the year. The availability strip reads the same file.
- **Projects and case studies**: `src/data/projects.ts`. Each entry drives a
  carousel slide and its drawer at `#work/<slug>`.
- **Changelog**: `src/data/changelog.ts` (hand-curated, newest first).
- **CV variants**: `src/data/cv.ts` points at the two PDFs. Both are generated
  from `cv/olayiwola-abdullah_CV.html` by `node cv/build.mjs`; the AI-targeted
  one is rendered with `?variant=ai`. The script needs Chrome at
  `/usr/bin/google-chrome`.
- **GitHub panel**: `src/components/Github.tsx` reads the public REST API
  (`/users/olly-techie`, `/repos`, `/events/public`) at runtime and caches the
  snapshot in `localStorage` for 15 minutes. Unauthenticated calls are capped at
  60 per hour per visitor IP, so a stale snapshot is shown rather than an empty
  section if GitHub throttles. Change `USER` to point it at another account.
- **Contribution heatmap**: `src/components/ContributionHeatmap.tsx` fetches the
  calendar from `github-contributions-api.jogruber.de` (the REST API does not
  expose it), caches it for 30 minutes, and refreshes on an interval and when
  the tab becomes visible. It renders independently of the REST stats, so it
  still appears when GitHub rate-limits the other calls.
- **SEO / social cards**: `index.html` (title, description, OG/Twitter cards,
  inline JSON-LD graph: Person + WebSite + ProfilePage). Canonical domain:
  `olayiwolabuilds.aqinode.com.ng`; startup site: `aqinode.com.ng`.
  `public/robots.txt` + `public/sitemap.xml` cover crawlers (the hash-routed
  case studies are fragments, not URLs, so one canonical entry is right).
  **The CSP allow-lists the inline JSON-LD with a sha256 hash** — editing the
  structured data without updating that hash would make browsers drop it
  silently, so `npm run build` now runs `scripts/verify-seo.mjs` (postbuild),
  which re-hashes the built HTML, checks it appears in `vercel.json`,
  validates the JSON-LD graph and the core meta/limits, and fails the build
  otherwise.
- **Sphere logos**: `imageUrls` in `src/components/TechStack.tsx` (files in
  `public/images/`).
- **Design tokens**: `--accentColor` / `--backgroundColor` in
  `src/index.css`.

## Contact form (mailto)

`ContactForm.tsx` validates the fields (same rules the old server function
enforced: name 2–80 chars, email format, message 20–2000 chars), composes a
`mailto:` URL to `site.email` with subject `Portfolio enquiry from <name>` and
the message in the body, and navigates to it. The visitor's email client does
the actual sending, so there is nothing to deploy, no API keys and no
deliverability dependency.

- A honeypot field stays for bots; a copy button duplicates the composed
  message for visitors whose browser has no default mail client (webmail users
  paste it into the plain `mailto:` link shown in the status line).
- `mailto:` URLs are capped under ~1900 characters, so oversized messages get
  a friendly error instead of a truncated email.
- No Vercel function is involved anymore (`api/contact.ts` was removed).

## Motion, shortcuts and accessibility

- **Lite mode** resolves `?lite` / `?lite=0` first, then the saved choice in
  `localStorage` (`olly-motion-v2`). It is opt-in: the OS
  `prefers-reduced-motion` setting is not allowed to turn the whole site static
  (individual CSS animations still respect it). Lite skips the loader,
  ScrollSmoother, the custom cursor, the 3D tech pit and GSAP
  entrances. A toggle lives in the shortcuts panel (`?`).
- **The sphere pit (tech section, default)**: the techstack section is
  round one's pit — 30 glossy logo-textured spheres in a weightless cluster
  (`PitSection` in `src/components/TechStack.tsx`). The physics is the
  tuned hand-rolled sim (centripetal pull scaled by 1/scale³, pairwise
  bounce, pointer-as-repeller, scheduled stirs) — no physics runtime, no
  WASM. The cluster wakes when the Work section reaches the viewport
  midpoint; the render loop pauses off-screen and the chunk is deferred to
  browser-idle (~230 KB gz of three.js) so it never fights the loader.
- **The bento grid (lite mode only)**: `src/components/TechBento.tsx` is the
  static fallback — four hero tiles for the stack's backbone (TypeScript,
  React, JavaScript, Python), eight compacts, and a splash tile pointing at
  Work. Pure markup + CSS. Tile spans pack hole-free at 6/4/2 columns by
  DOM order, and wordmark lockups (see `WORDMARK_LOGOS` in
  `src/data/site.ts`) render without a caption so the name never shows
  twice. The 3D experiments stay behind flags.
- **The Yard (behind `?yard`)**: the Bruno-Simon-style playable tech world
  in `src/components/TechWorld.tsx`, parked off the main path. Click the
  yard (or Drive) to take the kart; WASD/arrows drive, Shift boosts, Esc
  hops out, and approaching a kiosk opens that tech's panel with project
  chips that deep-link into `#work/<slug>`. The live kiosk also spins its
  projects in 3D — screenshot planes orbit the kiosk and click straight
  into their case studies. Rolling into a kiosk radius softly brakes so
  the panel reads. Touch devices get an on-screen pad (hold to
  steer/gas/boost) or tap a kiosk to glide there. Engine/chime/bump audio
  is synthesized in WebAudio (no files), starts only once you drive, and a
  corner toggle mutes it (kept in localStorage).
- **`?icosa`**: the white icosahedron variant — 20 faces signed with one
  runtime-painted atlas — stays reviewable behind the flag. Rust left the
  stack in 2026-10 (12 techs).
- **Keyboard**: arrows step the Work carousel while it is in view, `Home`/`End`
  jump to the first/last project, `?` opens the shortcuts sheet and `Esc` closes
  the topmost overlay.
- **Touch**: at ≤1024px the Work section behaves exactly like desktop —
  vertical scrolling pins the section and scrubs the carousel sideways. Lite
  mode keeps a swipeable scroll container. Arrows and dots remain available
  everywhere.
- **Deep links**: `#work/<slug>` opens a case study directly and survives a
  refresh; back/forward work without a router.

## Deploy

The site is static (Vite) plus one API function, so Vercel's default build
works with no rewrites:

- Build command: `pnpm build`
- Output directory: `dist`
- Functions: `api/`
- Add the contact-form environment variables (above) to the project.
- Hash routing (`#work/...`) means there is no server-side route to rewrite.

## Security

Security headers are set in [`vercel.json`](vercel.json) and apply to every
route:

| Header | Value |
| --- | --- |
| `Content-Security-Policy` | `script-src 'self'` + Sabilytics analytics; styles/fonts from Google Fonts; `connect-src` limited to `api.github.com`, the contributions API and Sabilytics; `object-src 'none'`; `frame-ancestors 'self'` |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `SAMEORIGIN` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | camera, microphone, geolocation, payment and USB disabled |
| `Cross-Origin-Opener-Policy` / `Resource-Policy` | `same-origin` |

The CSP intentionally has no `'unsafe-inline'` or `'unsafe-eval'` for scripts,
and `'wasm-unsafe-eval'` was dropped when the old rapier physics WASM left the
bundle. If you add a new third-party script, font or API call, add its origin
to the relevant directive instead of loosening `script-src`.

The contact form is a static `mailto:` handoff — the browser composes the
email, so there is no endpoint to harden. The honeypot exists so bots that
submit the form silently "succeed" instead of poisoning your inbox.

Report vulnerabilities to `ollyphel@gmail.com` (also published at
`/.well-known/security.txt`). `pnpm audit` should be clean for production and
dev dependencies before each deploy.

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
- Deploy target is Vercel (static Vite output; no server functions); the repo
  is pnpm-only (`pnpm-lock.yaml`, no `package-lock.json`).

## License

MIT. See [LICENSE](LICENSE).
