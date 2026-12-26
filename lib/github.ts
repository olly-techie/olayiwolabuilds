export type GithubRepo = {
  name: string
  html_url: string
  language: string | null
  pushed_at: string
  fork: boolean
  archived: boolean
}

export type GithubStats = {
  publicRepos: number
  lastPush: string | null
  languages: string[]
}

/** Derive honest, live stats from the public GitHub repos API.
 *  Forks are excluded so the count and language list reflect original work only. */
export function deriveGithubStats(repos: GithubRepo[]): GithubStats {
  const own = repos.filter((r) => !r.fork && !r.archived)
  const counts = new Map<string, number>()
  let lastPush: string | null = null

  for (const repo of own) {
    if (repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1)
    if (repo.pushed_at && (!lastPush || repo.pushed_at > lastPush)) lastPush = repo.pushed_at
  }

  const languages = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([language]) => language)

  return { publicRepos: own.length, lastPush, languages }
}

export function formatLastPush(iso: string | null, now = Date.now()): string {
  if (!iso) return 'unavailable'
  const then = Date.parse(iso)
  if (!Number.isFinite(then)) return 'unavailable'
  const days = Math.max(0, Math.floor((now - then) / 86_400_000))
  if (days === 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  return new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(then))
}

export type PinnedRepo = {
  name: string
  displayName?: string
  description: string | null
  url: string
  language: string | null
  stars: number
  pushedAt: string | null
  isPrivate?: boolean
}

export type LiveGithubRepoDetail = {
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  pushed_at: string | null
  private?: boolean
}

/** Keep only public repositories, preserving the exact pin order. */
export function filterPublicPinned(repos: readonly PinnedRepo[]): PinnedRepo[] {
  return repos.filter((repo) => !repo.isPrivate && Boolean(repo.name) && Boolean(repo.url))
}

/** Merge live metadata from the unauthenticated GitHub REST API onto a pinned snapshot entry. */
export function mergeLiveRepo(base: PinnedRepo, live: LiveGithubRepoDetail): PinnedRepo {
  return {
    ...base,
    description: live.description?.trim() ? live.description.trim() : base.description,
    url: live.html_url || base.url,
    language: live.language ?? base.language,
    stars: typeof live.stargazers_count === 'number' ? live.stargazers_count : base.stars,
    pushedAt: live.pushed_at ?? base.pushedAt,
    isPrivate: Boolean(live.private),
  }
}

