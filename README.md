# olayiwolabuildsv2 - portfolio

Personal portfolio of Olayiwola Abdullah: software engineer and AI product builder.

Next.js (App Router) + TypeScript, styled with plain CSS design tokens. No UI framework, no Tailwind - the look is a custom "instrument panel" design language: ink ground, warm paper text, phosphor amber signal, mono for the machine and a serif for the human voice.

## Requirements

- Node.js 20+
- pnpm (the project pins `pnpm@12.29.0` via `packageManager`)

## Run it

```sh
pnpm install
pnpm dev        # http://localhost:3000
```

Production:

```sh
pnpm build
pnpm start
```

## Structure

```
app/
  layout.tsx            fonts, metadata, theme
  page.tsx              home: hero, about, work, stack, contact
  globals.css           the whole design system
  work/[slug]/page.tsx  one case study per project (statically generated)
  opengraph-image.tsx   generated OG card
  robots.ts, sitemap.ts
components/             Loader, Nav, Terminal, WorkList, StackTable, LocalTime, Footer
lib/
  profile.ts            name, links, bio, stack groups
  projects.ts           project + case-study content
public/favicon.svg
```

## Editing content

All copy lives in `lib/`:

- `lib/profile.ts` - identity, bio, links, stack groups, timezone.
- `lib/projects.ts` - one entry per project: summary, stack chips, problem, build notes, highlights. The home list and the case-study pages both read from here, so adding a project is a single object and a rebuild.

## Deploy

Any Node host that runs `pnpm build` / `pnpm start`, or a platform with first-class Next.js support. The canonical URL is set in `lib/profile.ts` (`site`) and used by metadata, the sitemap and robots.
