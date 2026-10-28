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
- **Go and Bash** for services, scripts and tooling where they fit better than
  the web stack.
- **No mail SDK**: `api/contact.ts` talks to Senviok's REST API with `fetch`.

## Project structure

```text
.
├── api/
│   └── contact.ts                 # Vercel function: SMTP contact form
├── index.html                     # SEO/OG/Twitter meta + JSON-LD
├── public/
│   ├── favicon.svg
│   ├── images/                    # portrait, project shots, sphere textures
│   ├── models/char_enviorment.hdr # environment map for the spheres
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
  JSON-LD). Canonical domain: `olayiwolabuilds.aqinode.com.ng`; startup site:
  `aqinode.com.ng`.
- **Sphere logos**: `imageUrls` in `src/components/TechStack.tsx` (files in
  `public/images/`).
- **Design tokens**: `--accentColor` / `--backgroundColor` in
  `src/index.css`.

## Contact form (Vercel + Senviok REST API)

`api/contact.ts` is a Vercel Node function. It validates the submission, uses a
honeypot and a small in-memory rate limit, then sends mail through **Senviok's
REST API** (docs: [senviok.live/docs](https://www.senviok.live/docs) → Send
Email, `POST /v1/emails`). There is no Resend/Forms platform and no SMTP in the
path.

Copy `.env.example` to `.env.local` (or add the values in the Vercel project's
environment settings):

```bash
SENVIOK_API_KEY=svk_live_...
CONTACT_TO=ollyphel@gmail.com
CONTACT_FROM=portfolio@mail.aqinode.com.ng
CONTACT_FROM_NAME="Olayiwola Abdullah"
```

The `CONTACT_FROM` address must belong to a domain verified in the Senviok
dashboard (**Domains** tab). In this project that is `mail.aqinode.com.ng`;
`onboarding@senviok.live` only works for workspace members. `CONTACT_TO` can
stay on Gmail. `CONTACT_FROM` also accepts the `Name <address>` form.

Vite's dev server does not run `/api`, so test the form with Vercel's CLI:

```bash
pnpm build
vercel dev        # runs the Vite app + api/contact.ts together
```

Without `SENVIOK_API_KEY` the function returns `503` and the UI falls back to
email/WhatsApp links, so the rest of the site still works.

## Motion, shortcuts and accessibility

- **Lite mode** resolves `?lite` / `?lite=0` first, then the saved choice in
  `localStorage` (`olly-motion-v2`). It is opt-in: the OS
  `prefers-reduced-motion` setting is not allowed to turn the whole site static
  (individual CSS animations still respect it). Lite skips the loader,
  ScrollSmoother, the custom cursor, the WebGL tech pit and GSAP entrances. A
  toggle lives in the shortcuts panel (`?`).
- **Keyboard**: arrows step the Work carousel while it is in view, `Home`/`End`
  jump to the first/last project, `?` opens the shortcuts sheet and `Esc` closes
  the topmost overlay.
- **Touch**: the Work carousel responds to a horizontal swipe (≥40px) on mobile
  and in lite mode; vertical drags still scroll the page. Arrows and dots remain
  available everywhere.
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
| `Content-Security-Policy` | `script-src 'self' 'wasm-unsafe-eval'`; styles/fonts from Google Fonts; `connect-src` limited to `api.github.com` + the contributions API; `object-src 'none'`; `frame-ancestors 'self'` |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `SAMEORIGIN` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | camera, microphone, geolocation, payment and USB disabled |
| `Cross-Origin-Opener-Policy` / `Resource-Policy` | `same-origin` |

The CSP intentionally has no `'unsafe-inline'` for scripts. `'wasm-unsafe-eval'`
is the narrow exception required by Rapier's WebAssembly module in the tech
stack; it does not enable JavaScript `eval`. If you add a new third-party
script, font or API call, add its origin to the relevant directive instead of
loosening `script-src`.

The contact function (`api/contact.ts`) also:

- accepts `POST` only, same-origin browser requests, and `application/json`;
- rejects bodies over 16 KB before parsing;
- strips control characters and bidi overrides and length-checks every field;
- uses a honeypot and a per-IP limit of 5 messages per 10 minutes.

The rate limit lives in module memory, so on Vercel it is **per warm function
instance** — it slows casual abuse but is not a global quota. For a hard limit,
put Vercel Firewall/WAF in front of `/api/contact` or move the counter to
Upstash/Redis.

Report vulnerabilities to `ollyphel@gmail.com` (also published at
`/.well-known/security.txt`). Rotate `SENVIOK_API_KEY` in the Senviok dashboard
if it is ever exposed, then update the Vercel environment variable and redeploy.
`pnpm audit` should be clean for production and dev dependencies before each
deploy.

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
- Deploy target is Vercel (static Vite output + the Senviok function in `api/`);
  the repo is pnpm-only (`pnpm-lock.yaml`, no `package-lock.json`).

## License

MIT. See [LICENSE](LICENSE).
