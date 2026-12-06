export type ChangelogEntry = {
  date: string;
  title: string;
  detail: string;
  kind: "feature" | "fix" | "content" | "change";
};

/**
 * Curated shipping log. This is deliberately hand-written: a raw `git log`
 * produces noise, and the point is to show what changed for visitors.
 */
export const changelog: ChangelogEntry[] = [
  {
    date: "2026-12-06",
    title: "How I work, not what I use",
    detail:
      "The logo gallery is gone. The old tech section showed a stack of tools; now it shows the four rules behind the work — idea to live alone, AI that earns its place, speed as a feature, and small tools that get used. The sphere pit, constellation, bento, icosahedron and Yard are retired, and three.js is out of the bundle.",
    kind: "change",
  },
  {
    date: "2026-10-30",
    title: "Wired for search",
    detail:
      "Search engines and link unfurls get the full picture now: a tighter title and description, a machine-readable profile graph (who I am, what I build with, where the work lives), robots and sitemap files, and a build check so the structured data can't silently drop out of the security policy.",
    kind: "feature",
  },
  {
    date: "2026-10-29",
    title: "Back to the original spheres",
    detail:
      "The tech section returns to where it started: thirty glossy spheres wearing the stack logos, drifting in the pointer-repel field. The sticker round and the bento experiment are retired — the bento grid now only helps out in lite mode.",
    kind: "fix",
  },
  {
    date: "2026-10-29",
    title: "Tech section went bento",
    detail:
      "Out with the floating balls, in with honest tiles: the stack now lays out as a bento grid — the backbone techs get real estate, the rest stack up clean, and the page downloads none of the 3D weight anymore. The yard still sits at ?yard for whenever the game-dev era starts.",
    kind: "change",
  },
  {
    date: "2026-10-29",
    title: "The balls are back, and legible",
    detail:
      "The tech section returns to the floating pit — but this time each ball wears a sticker card that always faces you, so the logos stay readable at every angle instead of wrapping around a spinning sphere. The yard is still parked at ?yard for when the game-dev era arrives.",
    kind: "feature",
  },
  {
    date: "2026-10-29",
    title: "The kiosks grew screens",
    detail:
      "When you roll up to a tech now, its projects lift off the yard and orbit the kiosk as little screens — click one to jump into the case study. Boost with Shift (⚡ on touch), reel the audio in with the corner toggle, and the kart eases to a stop at the kiosk so the panel is readable.",
    kind: "feature",
  },
  {
    date: "2026-10-29",
    title: "The Yard went live",
    detail:
      "Driving the tech section: a kart, twelve kiosks, and the stack laid out across the yard. Approach a kiosk to see where the tech shows up, with direct jumps into the case studies. Touch got its own pad; the kart steered the right way once I stopped confusing myself with the math.",
    kind: "feature",
  },
  {
    date: "2026-10-29",
    title: "Every facet signed",
    detail:
      "The icosahedron's blank faces are gone — all 20 now carry a logo (the core eight get one twin apiece, placed on the opposite hemisphere so they never share an edge). The heavy facet outlines got a much lighter touch.",
    kind: "fix",
  },
  {
    date: "2026-10-29",
    title: "The icosahedron owns mobile too",
    detail:
      "Phones now get the same draggable white shape desktop does (spin with a horizontal swipe — vertical scroll stays yours). The static logo grid remains only as what lite mode shows.",
    kind: "feature",
  },
  {
    date: "2026-10-28",
    title: "One shape, twenty faces, no Rust",
    detail:
      "The logo balls made way for a white, fully draggable icosahedron — every facet signed with a tech from the stack. Rust left the list; the remaining 12 logos come from the same assets the mobile grid already uses.",
    kind: "feature",
  },
  {
    date: "2026-10-28",
    title: "Mobile finally sees the stack",
    detail:
      "The tech-stack section was desktop-only — phones got nothing. A static logo grid now shows the same 13 techs on mobile and lite mode, without downloading the 3D chunk.",
    kind: "feature",
  },
  {
    date: "2026-10-28",
    title: "The pit lost 60% of its weight",
    detail:
      "The tech-sphere physics now runs on a hand-rolled velocity sim instead of a WASM engine — the chunk dropped from 1.1MB to 220KB gzipped, with no runtime env-map file.",
    kind: "feature",
  },
  {
    date: "2026-10-28",
    title: "The heatmap greets you at today",
    detail:
      "Scrolling to the contribution panel now lands the calendar on the most recent weeks, eased in and never fighting your own scroll.",
    kind: "feature",
  },
  {
    date: "2026-10-28",
    title: "Case studies and shareable project links",
    detail:
      "Every project opens a case study with the problem, the build and what it runs on. #work/kayla links straight to one.",
    kind: "feature",
  },
  {
    date: "2026-10-28",
    title: "CV variants, in-page preview and a contact form",
    detail:
      "Full-stack and AI-targeted PDFs from one source, previewed in place, plus a form that lands in the inbox.",
    kind: "feature",
  },
  {
    date: "2026-10-28",
    title: "Lite mode, keyboard controls and a lightbox",
    detail:
      "A motion-free mode for slow devices, arrow-key carousel control, a shortcuts overlay and zoomable screenshots.",
    kind: "feature",
  },
  {
    date: "2026-10-27",
    title: "Live GitHub panel",
    detail:
      "Repo count, followers, stars and recent public activity pulled from the REST API, cached for 15 minutes.",
    kind: "feature",
  },
  {
    date: "2026-10-27",
    title: "Work scroller at every desktop width",
    detail:
      "The pinned horizontal carousel re-measures on resize instead of drifting off its track.",
    kind: "fix",
  },
  {
    date: "2026-10-27",
    title: "Loader and scroll runtime fixes",
    detail:
      "Timers moved out of render, duplicate GSAP timelines killed, rAF loops disposed on unmount.",
    kind: "fix",
  },
  {
    date: "2026-10-26",
    title: "Tech stack pit and rotating hero title",
    detail:
      "A physics-driven pit of tech logos, and a hero that alternates between AI builder and products engineer.",
    kind: "content",
  },
  {
    date: "2026-10-25",
    title: "Portrait, projects and the Linux-first story",
    detail:
      "Replaced the 3D character pipeline with a static portrait and rewrote the content around shipped work.",
    kind: "content",
  },
];
