import pinnedData from '@/lib/pinned.json'
import { filterPublicPinned, type PinnedRepo } from '@/lib/github'

export type ProjectStatus = 'live' | 'open source' | 'on build' | 'side project'

/** A schematic frame drawn by BlueprintShot. Used where a real product capture
 *  is not yet available — always labelled with the project's own name. */
export type BlueprintFrame =
  | 'kayla-cli'
  | 'kayla-context'
  | 'julian-bridge'
  | 'julian-endpoint'
  | 'syncro-pair'
  | 'syncro-stream'
  | 'lyrics-ascii'
  | 'lyrics-sync'
  | 'battery-health'
  | 'battery-cycles'
  | 'cleanup-scan'
  | 'cleanup-report'
  | 'repo-terminal'
  | 'repo-meta'
  | 'aqinode-constellation'
  | 'aqinode-surfaces'

export type Shot = {
  /** Real product capture when available. */
  src?: string
  alt: string
  caption: string
  blueprint?: BlueprintFrame
}

export type ProjectRepoMeta = {
  owner: string
  name: string
  language: string | null
  stars: number
  pushedAt: string | null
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
  repo?: ProjectRepoMeta
  shots: Shot[]
}

type CuratedMeta = Omit<Project, 'slug' | 'url' | 'repo'> & { slug?: string }

const OWNER = pinnedData.owner || 'olly-techie'

const curatedByRepo: Record<string, CuratedMeta> = {
  'kayla-the-assistant': {
    slug: 'kayla',
    name: 'Kayla',
    status: 'open source',
    role: 'Author · voice-controlled Python CLI',
    tagline: 'voice-controlled AI assistant in your terminal',
    summary: 'Voice-controlled AI assistant that lives in your terminal.',
    narrative: [
      'Switching to a browser tab just to ask a quick question breaks focus fast. Kayla is a voice-controlled AI assistant that lives right inside your terminal where the code, logs, and shell already live.',
      'Built in Python as an open-source daily driver on Linux — speak a command, stay hands-free, and keep working without leaving the shell.',
    ],
    shots: [
      {
        blueprint: 'kayla-cli',
        alt: 'Terminal preview of Kayla listening for a voice command inside the shell',
        caption: '01 / kayla — voice-controlled assistant in your terminal',
      },
      {
        blueprint: 'kayla-context',
        alt: 'Terminal schematic showing Kayla voice input and shell workflow',
        caption: '02 / workflow — speak a command, stay in the shell',
      },
    ],
  },
  'julian-proxy': {
    slug: 'julian-proxy',
    name: 'Julian Proxy',
    status: 'open source',
    role: 'Author · zero-dependency Node bridge',
    tagline: 'OkeyMeta/Julian for OpenAI Responses API clients',
    summary: 'Zero-dependency bridge for OkeyMeta/Julian to OpenAI Responses API clients.',
    narrative: [
      'Julian Proxy is a zero-dependency Node bridge that makes OkeyMeta/Julian usable by OpenAI Responses API clients — chief among them Codex CLI.',
      'No extra runtime dependencies, no heavy framework: one small HTTP bridge that translates the wire format cleanly so existing tools work out of the box.',
    ],
    shots: [
      {
        blueprint: 'julian-bridge',
        alt: 'Schematic of Julian Proxy bridging OpenAI Responses API clients to OkeyMeta/Julian',
        caption: '01 / bridge — zero dependencies, plain Node',
      },
      {
        blueprint: 'julian-endpoint',
        alt: 'Terminal output of a Responses API request flowing through Julian Proxy',
        caption: '02 / responses api — works with Codex CLI',
      },
    ],
  },
  syncro: {
    slug: 'syncro',
    name: 'Syncro',
    status: 'open source',
    role: 'Author · Linux wireless mirroring',
    tagline: 'wireless Android-to-Linux screen mirroring over Wi-Fi',
    summary: 'Wireless Android-to-Linux screen mirroring over Wi-Fi, powered by scrcpy.',
    narrative: [
      'Plugging in a USB cable every time you need to test or view your phone gets old fast. Syncro wraps scrcpy and wireless ADB into a lightweight Linux workflow for mirroring Android screens over Wi-Fi.',
      'Fast to connect, shell-native, and built for everyday Linux desktops.',
    ],
    shots: [
      {
        blueprint: 'syncro-pair',
        alt: 'Terminal schematic of Syncro wireless Android pairing over Wi-Fi',
        caption: '01 / pair — wireless ADB over Wi-Fi',
      },
      {
        blueprint: 'syncro-stream',
        alt: 'Terminal schematic of Syncro launching scrcpy screen mirroring',
        caption: '02 / mirror — powered by scrcpy',
      },
    ],
  },
  'lyrics-tui': {
    slug: 'lyrics-tui',
    name: 'lyrics-tui',
    status: 'open source',
    role: 'Author · Python terminal UI',
    tagline: 'synced lyrics as big ASCII art in your terminal',
    summary: 'Synced lyrics as big ASCII art in your terminal.',
    narrative: [
      'lyrics-tui watches what is currently playing and renders synced lyrics as oversized ASCII art right inside your terminal.',
      'A small Python TUI built for people who keep a terminal open on every workspace and like their desktop to have a bit of personality.',
    ],
    shots: [
      {
        blueprint: 'lyrics-ascii',
        alt: 'Terminal preview of lyrics-tui rendering big ASCII art lyrics',
        caption: '01 / display — big ASCII art lyrics',
      },
      {
        blueprint: 'lyrics-sync',
        alt: 'Terminal schematic showing synced playback progress in lyrics-tui',
        caption: '02 / sync — follows the playing track',
      },
    ],
  },
  'battery-report-linux': {
    slug: 'battery-report-linux',
    name: 'battery-report-linux',
    status: 'open source',
    role: 'Author · Shell utility for Linux',
    tagline: 'a powercfg /batteryreport for Linux',
    summary: 'A powercfg /batteryreport for Linux. Fedora-first, distro-portable.',
    narrative: [
      'Windows ships powercfg /batteryreport out of the box; on Linux you usually end up piecing together sysfs files and upower output by hand. battery-report-linux turns that into one clean report.',
      'Fedora-first and distro-portable, written in shell so it runs cleanly without pulling in a pile of dependencies.',
    ],
    shots: [
      {
        blueprint: 'battery-health',
        alt: 'Terminal preview of battery-report-linux design vs full charge capacity report',
        caption: '01 / report — design vs full capacity',
      },
      {
        blueprint: 'battery-cycles',
        alt: 'Terminal schematic showing Linux battery cycle count and wear readout',
        caption: '02 / health — cycle count & wear',
      },
    ],
  },
  'mad-cleanup': {
    slug: 'mad-cleanup',
    name: 'mad-cleanup',
    status: 'open source',
    role: 'Author · Linux maintenance tool',
    tagline: 'safe Linux cleanup and maintenance',
    summary: 'Safe Linux cleanup and maintenance utility for reclaiming disk space without breaking your system.',
    narrative: [
      'Disk space disappears quietly into package caches, old logs, and stale temp files. mad-cleanup gives you a safe, structured way to inspect and reclaim that space without nuking anything important.',
      'Written in shell for Linux desktops with a dry-run-first mindset: see what will go before anything gets deleted.',
    ],
    shots: [
      {
        blueprint: 'cleanup-scan',
        alt: 'Terminal preview of mad-cleanup scanning caches, logs, and temp files',
        caption: '01 / scan — caches, logs & temp files',
      },
      {
        blueprint: 'cleanup-report',
        alt: 'Terminal schematic showing safe dry-run summary for mad-cleanup',
        caption: '02 / dry run — reclaim space safely',
      },
    ],
  },
}

/** Build a Project from any pinned public GitHub repo. Curated repos get rich
 *  narrative + custom terminal blueprints; newly pinned repos work automatically
 *  without code changes. */
export function buildProjectFromRepo(repo: PinnedRepo, owner = OWNER): Project {
  const curated = curatedByRepo[repo.name]
  const repoMeta: ProjectRepoMeta = {
    owner,
    name: repo.name,
    language: repo.language,
    stars: repo.stars,
    pushedAt: repo.pushedAt,
  }

  if (curated) {
    return {
      ...curated,
      slug: curated.slug ?? repo.name,
      summary: curated.summary,
      url: repo.url,
      repo: repoMeta,
    }
  }

  const displayName = repo.displayName || repo.name
  const description = repo.description?.trim() || `${displayName} — public open-source repository on GitHub.`
  const langLabel = repo.language ? `${repo.language} · open source` : 'Open source · GitHub'

  return {
    slug: repo.name,
    name: displayName,
    status: 'open source',
    role: `Author · ${langLabel}`,
    summary: description,
    narrative: [
      description,
      `Synced automatically from github.com/${owner}/${repo.name} — pin a repo on GitHub and it appears here.`,
    ],
    url: repo.url,
    repo: repoMeta,
    shots: [
      {
        blueprint: 'repo-terminal',
        alt: `Terminal preview for ${displayName}`,
        caption: `01 / ${repo.name} — public repository`,
      },
      {
        blueprint: 'repo-meta',
        alt: `Blueprint overview for ${displayName}`,
        caption: `02 / meta — ${repo.language ?? 'source'} · synced from GitHub`,
      },
    ],
  }
}

/** Seventh featured card: Aqinode (live multi-product AI company). */
export const aqinodeProject: Project = {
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
      blueprint: 'aqinode-constellation',
      alt: 'Blueprint schematic of the Aqinode product constellation',
      caption: '02 / constellation — one live, more on build',
    },
    {
      blueprint: 'aqinode-surfaces',
      alt: 'Blueprint schematic of Aqinode product surfaces',
      caption: '03 / surfaces — products, tools, infrastructure',
    },
  ],
}

export const pinnedRepos: PinnedRepo[] = filterPublicPinned(pinnedData.repos as PinnedRepo[])

/** Public pinned projects from github.com/olly-techie in exact pin order,
 *  followed by Aqinode (aqinode.com.ng) as the seventh project.
 *  Synced via scripts/sync-pinned.mjs and hydrated live from the GitHub API on the client. */
export const projects: Project[] = [
  ...pinnedRepos.map((repo) => buildProjectFromRepo(repo, OWNER)),
  aqinodeProject,
]

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}
