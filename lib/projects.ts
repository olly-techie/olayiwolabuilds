export type ProjectStatus = 'live' | 'open source' | 'on build' | 'side project'

/** A schematic frame drawn by BlueprintShot. Used where a real product capture
 *  is not yet available — always labelled with the project's own name. */
export type BlueprintFrame =
  | 'audit'
  | 'constellation'
  | 'cli'
  | 'broker'
  | 'session-graph'
  | 'brief'
  | 'phases'
  | 'preview'
  | 'gateway'
  | 'router'
  | 'endpoint'
  | 'surfaces'
  | 'desktop'
  | 'shell'
  | 'panes'

export type Shot = {
  /** Real product capture when available. */
  src?: string
  alt: string
  caption: string
  blueprint?: BlueprintFrame
}

export type Project = {
  slug: string
  name: string
  status: ProjectStatus
  role: string
  tagline?: string
  summary: string
  narrative: string[]
  url?: string
  shots: Shot[]
}

/** Public work only. Plorpy and Relayr are on build — never presented as
 *  launched or priced. Shots mix real product captures with designed
 *  Aqinode-blueprint schematics; no placeholder copy. */
export const projects: Project[] = [
  {
    slug: 'pingix',
    name: 'Pingix',
    status: 'live',
    role: 'Aqinode · product & engineering',
    tagline: 'make your site hard to miss',
    summary:
      'Checks your website the way search engines and AI assistants do, plain-English findings with proof. Free audit up to 10 pages.',
    narrative: [
      'Search engines and AI assistants do not see a website the way its owner does. Pingix visits a site the way they do, then reports what makes it harder to find — robots.txt, redirects, HTTP responses, content, links, structured data — with the evidence attached and a suggested fix.',
      'It also exposes an MCP surface so a coding agent can scan a site, apply the fixes and show the score delta back to you. Free audit up to 10 pages; the first product out of Aqinode, live today.',
    ],
    url: 'https://pingix.aqinode.com.ng',
    shots: [
      {
        src: '/work/aqinode-pingix.png',
        alt: 'Pingix landing page: Make your site hard to miss, with a crawlability diagram',
        caption: '01 / landing — make your site hard to miss',
      },
      {
        src: '/work/pingix-og.png',
        alt: 'Pingix MCP: scan, fix and rescan with a score delta from 68 to 84',
        caption: '02 / pingix mcp — evidence-backed agent fixes',
      },
      {
        blueprint: 'audit',
        alt: 'Blueprint schematic of a Pingix audit report',
        caption: '03 / findings — proof, then suggested fix',
      },
    ],
  },
  {
    slug: 'aqinode',
    name: 'Aqinode',
    status: 'live',
    role: 'Founder · brand, site & product',
    tagline: 'the AI layer, built in Nigeria',
    summary: 'Multi-product AI company site and brand system.',
    narrative: [
      "Aqinode is the multi-product AI company I build from Nigeria — the products, tools and infrastructure people use to create with AI, from Nigeria, for everywhere. It's a-ki-node, not 'qui'; the 'qui' is a typo we keep meeting :-).",
      'One product live today, Pingix, with Relayr on build. The site and brand system are deliberately plain: one clear line, a grid, and a red rule marking where the next product lands.',
    ],
    url: 'https://aqinode.com.ng',
    shots: [
      {
        src: '/work/aqinode-og.jpg',
        alt: 'Aqinode homepage: The AI layer, built in Nigeria',
        caption: '01 / homepage — the AI layer, built in Nigeria',
      },
      {
        blueprint: 'constellation',
        alt: 'Blueprint schematic of the Aqinode product constellation',
        caption: '02 / constellation — one live, more on build',
      },
      {
        blueprint: 'surfaces',
        alt: 'Blueprint schematic of Aqinode product surfaces',
        caption: '03 / surfaces — products, tools, infrastructure',
      },
    ],
  },
  {
    slug: 'aqilink',
    name: 'Aqilink',
    status: 'open source',
    role: 'Author · Go CLI & broker',
    summary: 'Connects coding-agent sessions so they can discover and collaborate.',
    narrative: [
      'Running several coding agents in different terminals means each one is blind to the others. Aqilink is a Go CLI and local broker daemon that discovers running sessions (Claude Code, opencode, Codex, Gemini CLI, Aider) and lets them message each other while working.',
      'Start the daemon, wrap an agent with aqilink wrap, list sessions with aqilink ls, and inject a message with aqilink send. Injected messages wait until the session looks idle, and if the daemon is down the wrapped agent still runs normally — fail open. Early scaffold, open source.',
    ],
    url: 'https://github.com/olly-techie/aqilink',
    shots: [
      {
        blueprint: 'cli',
        alt: 'Blueprint schematic of Aqilink CLI session discovery',
        caption: '01 / aqilink ls — discover running sessions',
      },
      {
        blueprint: 'broker',
        alt: 'Blueprint schematic of the Aqilink local broker daemon',
        caption: '02 / aqilink daemon — local broker, fail open',
      },
      {
        blueprint: 'session-graph',
        alt: 'Blueprint schematic of connected agent sessions',
        caption: '03 / aqilink send — 2 to N agents collaborating',
      },
    ],
  },
  {
    slug: 'plorpy',
    name: 'Plorpy',
    status: 'on build',
    role: 'Solo build · in progress',
    summary: 'Plain-words brief to React site with live preview, one agent, visible phases.',
    narrative: [
      'Plorpy turns a plain-words brief into a React site with a live preview. One agent, visible phases — so you can see what is being decided and what is being built instead of staring at a spinner.',
      'On build. The interesting part is making the phases legible while the agent works, without hiding the rough edges.',
    ],
    shots: [
      {
        blueprint: 'brief',
        alt: 'Blueprint schematic of a plain-words Plorpy brief',
        caption: '01 / brief — say it in plain words',
      },
      {
        blueprint: 'phases',
        alt: 'Blueprint schematic of Plorpy visible build phases',
        caption: '02 / phases — one agent, visible steps',
      },
      {
        blueprint: 'preview',
        alt: 'Blueprint schematic of a Plorpy live React preview',
        caption: '03 / preview — React site, live as it builds',
      },
    ],
  },
  {
    slug: 'relayr',
    name: 'Relayr',
    status: 'on build',
    role: 'Aqinode · on build',
    summary: 'OpenAI-compatible AI gateway. Pick the job, not the provider.',
    narrative: [
      'Different models are good at different jobs, and switching providers usually means rewriting the wiring. Relayr is an OpenAI-compatible AI gateway at Aqinode: pick the job, not the provider.',
      'On build. The shape is intentionally boring — one compatible endpoint, routing behind it, and room to change the model without changing the app.',
    ],
    shots: [
      {
        blueprint: 'gateway',
        alt: 'Blueprint schematic of the Relayr gateway',
        caption: '01 / gateway — one compatible front door',
      },
      {
        blueprint: 'router',
        alt: 'Blueprint schematic of Relayr job-based routing',
        caption: '02 / router — pick the job, not the provider',
      },
      {
        blueprint: 'endpoint',
        alt: 'Blueprint schematic of an OpenAI-compatible endpoint',
        caption: '03 / endpoint — swap models, keep the app',
      },
    ],
  },
  {
    slug: 'dev-os',
    name: 'Dev OS',
    status: 'side project',
    role: 'Side project · browser desktop',
    summary: 'A developer desktop in the browser, Omarchy-inspired.',
    narrative: [
      'A keyboard-first browser desktop for developers: four workspaces, draggable windows, a simulated shell over a virtual filesystem, an autosaving editor, notes and previews. Layout, files and settings persist across reloads in IndexedDB.',
      'Built as a playground for what Agent OS could be — working, blocked and idle agent panes included. Try a slice of it in the Vault below.',
    ],
    url: 'https://github.com/olly-techie/dev-os',
    shots: [
      {
        blueprint: 'desktop',
        alt: 'Blueprint schematic of the Dev OS browser desktop',
        caption: '01 / desktop — four workspaces, draggable windows',
      },
      {
        blueprint: 'shell',
        alt: 'Blueprint schematic of the Dev OS devsh terminal',
        caption: '02 / devsh — shell over a virtual filesystem',
      },
      {
        blueprint: 'panes',
        alt: 'Blueprint schematic of Dev OS agent panes',
        caption: '03 / agent panes — working, blocked, idle',
      },
    ],
  },
]

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}
