# olayiwolabuildsv2 — portfolio

Personal portfolio of Olayiwola Abdullah (`OlayiwolaBuilds`) — software engineer and AI product builder, branded with the Aqinode blueprint.

Next.js 16 (App Router, static export) + TypeScript + React 19, plain CSS design tokens. Editorial layout with a fixed left rail on desktop, staggered word-level hero reveal, full-width story cards with real product captures and designed blueprint schematics, and a Ctrl+K command palette.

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
  layout.tsx              metadata, fonts, palettes, rail, dynamic bar, palette, scroll effects
  page.tsx                hero, products & places, selected contributions, off the clock,
                          how I think, about, vault + dev-os demo
  globals.css             design tokens, Aqinode blueprint components, motion, responsive styles
  work/[slug]/page.tsx    one case study per project (statically generated)
  writing/page.tsx        notes index
  writing/[slug]/page.tsx individual notes (statically generated)
  writing/feed.xml/route.ts RSS
  opengraph-image.tsx, robots.ts, sitemap.ts
components/
  Rail.tsx, DynamicBar.tsx, HeroMotion.tsx, GitHubProof.tsx, WorkStrip.tsx,
  StoryCard.tsx, BlueprintShot.tsx, OffTheClock.tsx, WritingList.tsx, Vault.tsx,
  Terminal.tsx, AgentPane.tsx, CopyEmail.tsx, Footer.tsx, LocalTime.tsx,
  CommandPalette(Mount).tsx, ScrollEffects.tsx, SmoothScroll.tsx, ViewTransitionLink.tsx,
  WhatIDo.tsx, StackTable.tsx, Marquee.tsx, motion.tsx, ThemeProvider.tsx
lib/
  profile.ts              verbatim brief copy, identity, links, palettes, products & places
  projects.ts             six selected works with role, narrative and 2-3 shots each
  writing.ts              three starter notes
  journey.ts              confirmed present-tense snapshot; years added only when confirmed
  github.ts               live GitHub stats derivation (forks excluded)
  media.ts                generated abstract art assets
public/work/              real Pingix and Aqinode product captures
```

## Content

- `lib/profile.ts` — verbatim hero/about/contact copy from the brief, identity, links, palettes.
- `lib/projects.ts` — Pingix, Aqinode, Aqilink, Plorpy, Relayr, Dev OS. Each has a role label, narrative, and 2–3 shots: real captures for Pingix and Aqinode, designed Aqinode-blueprint schematics for the rest. Plorpy and Relayr are on build with no live link or pricing.
- `lib/writing.ts` — three starter notes in Olly's voice, drawn from the brief's positions.
- `lib/journey.ts` — present-tense facts only; no years or milestones invented before Olly confirms dates.

## Interaction & accessibility

- Word-level CSS stagger on the hero; Framer Motion section reveals; GSAP + ScrollTrigger parallax inside story shots (code-split).
- `Ctrl+K` / `⌘K` palette (lazy chunk) jumps to sections, projects, notes and actions; four Omarchy-inspired palettes persisted in `localStorage`.
- Terminal demo lives in the Vault; the Herdr-style agent pane (working/blocked/idle/done) cycles in Off the clock and the Vault, pausing off-screen and under reduced motion. `ViewTransitionLink` gives shared-element transitions to case studies and notes where supported.
- `prefers-reduced-motion: reduce` disables Lenis, parallax, marquee, cursor glow and transforms; no content is gated behind animation.

## Deploy

Static export (`out/`). Any static host works; canonical URL is `site` in `lib/profile.ts`.
