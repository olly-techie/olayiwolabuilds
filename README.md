# olayiwolabuildsv2 - portfolio

Personal portfolio of Olayiwola Abdullah (`OlayiwolaBuilds`) — software engineer and AI product builder.

Next.js 16 (App Router, static export) + TypeScript + React 19, styled with plain CSS design tokens. Framer Motion powers staggered reveals, magnetic CTAs and count-ups; GSAP + ScrollTrigger and the Ctrl+K command palette are code-split into lazy chunks.

## Requirements

- Node.js 20+
- pnpm (pinned via `packageManager` in `package.json`)

## Run it

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm typecheck
pnpm test
pnpm build      # static export in out/
```

## Structure

```
app/
  layout.tsx            metadata, fonts, theme, nav, palette, command palette, scroll effects
  page.tsx              hero, live GitHub proof, about, selected work, what I do, journey, contact
  globals.css           design tokens, Omarchy palettes, motion and responsive styles
  work/[slug]/page.tsx  one case study per project (statically generated)
  opengraph-image.tsx   generated OG card
  robots.ts, sitemap.ts
components/             DynamicBar, HeroMotion, motion, GitHubProof, ProjectCard,
                        CommandPalette(Mount), AgentPane, Marquee, CopyEmail,
                        Terminal, ThemeProvider, SmoothScroll, ViewTransitionLink,
                        ScrollEffects, WhatIDo, Footer, LocalTime, SocialIcons
lib/
  profile.ts            verbatim hero/about/contact copy, services, tools, links, palettes
  projects.ts           six selected works with verbatim summaries and real public links
  github.ts             live GitHub stats derivation (forks excluded)
  journey.ts            empty timeline until Olly confirms dates
```

## Editing content

All copy lives in `lib/`:

- `lib/profile.ts` — verbatim brief copy (`copy`), identity, links, services, tools, palettes.
- `lib/projects.ts` — one object per selected work; home grid and case-study pages both read from here. Plorpy and Relayr are `on build` and have no live link or pricing.
- `lib/github.ts` — derives public repo count, last push and languages from `https://api.github.com/users/olly-techie/repos` at runtime in the browser; failures show a plain GitHub link instead of invented numbers.

### Before publish (explicit placeholders)

- [ ] Add real screenshots for all 6 projects (`screenshot` in `lib/projects.ts`, currently `null` with `TODO` placeholders).
- [ ] Confirm Journey dates, headlines, 3 bullets and one honest line per year (`lib/journey.ts` — no milestones invented).
- [ ] Replace `profile.bookCallUrl` (`#contact`) with the real booking link.

## Motion & accessibility

- Hero stagger, magnetic CTAs and count-ups use Framer Motion; blueprint parallax, clip-path wipes, tilt and screenshot parallax use transform/opacity only.
- GSAP + ScrollTrigger (`components/ScrollEffects.tsx`) and the `Ctrl+K` / `⌘K` palette (`components/CommandPaletteMount.tsx`) load on demand.
- `prefers-reduced-motion: reduce` disables the marquee, tilt, parallax, glow, cursor-follow and blocking intro; content is never gated behind an animation.
- Theme switcher offers four Omarchy-inspired palettes (`dark`, `light`, `amber`, `nord`), persisted in `localStorage`.

## Deploy

Static export (`out/`). Any static host works; canonical URL is `site` in `lib/profile.ts`.
