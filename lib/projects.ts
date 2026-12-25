export type ProjectStatus = 'live' | 'open source' | 'on build' | 'side project'

export type Project = {
  slug: string
  name: string
  status: ProjectStatus
  tagline?: string
  summary: string
  url?: string
  /** TODO(Olly): add a real screenshot path per project before publish. */
  screenshot: string | null
}

/** Verbatim selected-work copy from the OlayiwolaBuilds brief. Public work only.
 *  Plorpy and Relayr are on build — never presented as launched or priced. */
export const projects: Project[] = [
  {
    slug: 'pingix',
    name: 'Pingix',
    status: 'live',
    summary:
      'Checks your website the way search engines and AI assistants do, plain-English findings with proof. Free audit up to 10 pages.',
    url: 'https://pingix.aqinode.com.ng',
    screenshot: null, // TODO(Olly): real Pingix screenshot
  },
  {
    slug: 'aqinode',
    name: 'Aqinode',
    status: 'live',
    tagline: 'the AI layer, built in Nigeria',
    summary: 'Multi-product AI company site and brand system.',
    url: 'https://aqinode.com.ng',
    screenshot: null, // TODO(Olly): real Aqinode screenshot
  },
  {
    slug: 'aqilink',
    name: 'Aqilink',
    status: 'open source',
    summary: 'Connects coding-agent sessions so they can discover and collaborate.',
    url: 'https://github.com/olly-techie/aqilink',
    screenshot: null, // TODO(Olly): real Aqilink screenshot
  },
  {
    slug: 'plorpy',
    name: 'Plorpy',
    status: 'on build',
    summary: 'Plain-words brief to React site with live preview, one agent, visible phases.',
    screenshot: null, // TODO(Olly): real Plorpy screenshot
  },
  {
    slug: 'relayr',
    name: 'Relayr',
    status: 'on build',
    summary: 'OpenAI-compatible AI gateway. Pick the job, not the provider.',
    screenshot: null, // TODO(Olly): real Relayr screenshot
  },
  {
    slug: 'dev-os',
    name: 'Dev OS',
    status: 'side project',
    summary: 'A developer desktop in the browser, Omarchy-inspired.',
    url: 'https://github.com/olly-techie/dev-os',
    screenshot: null, // TODO(Olly): real Dev OS screenshot
  },
]

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}
