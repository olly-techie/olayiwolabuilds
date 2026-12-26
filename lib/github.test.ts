import { describe, expect, it } from 'vitest'
import {
  deriveGithubStats,
  filterPublicPinned,
  formatLastPush,
  mergeLiveRepo,
  type GithubRepo,
  type PinnedRepo,
} from '@/lib/github'

const repo = (overrides: Partial<GithubRepo>): GithubRepo => ({
  name: 'repo',
  html_url: 'https://github.com/olly-techie/repo',
  language: 'TypeScript',
  pushed_at: '2026-12-20T12:00:00Z',
  fork: false,
  archived: false,
  ...overrides,
})

describe('GitHub stats derivation', () => {
  it('excludes forks and archived repos, finds latest push and top languages', () => {
    const stats = deriveGithubStats([
      repo({ name: 'a', language: 'TypeScript', pushed_at: '2026-12-20T12:00:00Z' }),
      repo({ name: 'b', language: 'TypeScript', pushed_at: '2026-12-25T12:00:00Z' }),
      repo({ name: 'c', language: 'Go', pushed_at: '2026-12-10T12:00:00Z' }),
      repo({ name: 'fork', language: 'Rust', fork: true, pushed_at: '2026-12-26T12:00:00Z' }),
      repo({ name: 'old', language: 'PHP', archived: true, pushed_at: '2026-12-27T12:00:00Z' }),
    ])
    expect(stats.publicRepos).toBe(3)
    expect(stats.lastPush).toBe('2026-12-25T12:00:00Z')
    expect(stats.languages).toEqual(['TypeScript', 'Go'])
  })

  it('handles empty responses without inventing numbers', () => {
    expect(deriveGithubStats([])).toEqual({ publicRepos: 0, lastPush: null, languages: [] })
  })

  it('formats last push relative to now', () => {
    const now = Date.parse('2026-12-25T12:00:00Z')
    expect(formatLastPush('2026-12-25T06:00:00Z', now)).toBe('today')
    expect(formatLastPush('2026-12-24T06:00:00Z', now)).toBe('yesterday')
    expect(formatLastPush('2026-12-20T06:00:00Z', now)).toBe('5 days ago')
    expect(formatLastPush(null, now)).toBe('unavailable')
  })

  it('filters out private repos while preserving pin order', () => {
    const items: PinnedRepo[] = [
      { name: 'first', description: null, url: 'https://github.com/olly-techie/first', language: 'Shell', stars: 1, pushedAt: null, isPrivate: false },
      { name: 'secret', description: null, url: 'https://github.com/olly-techie/secret', language: 'Go', stars: 9, pushedAt: null, isPrivate: true },
      { name: 'second', description: null, url: 'https://github.com/olly-techie/second', language: 'Python', stars: 2, pushedAt: null, isPrivate: false },
    ]
    expect(filterPublicPinned(items).map((r) => r.name)).toEqual(['first', 'second'])
  })

  it('merges live GitHub API metadata onto a snapshot entry without clobbering fallback description', () => {
    const base: PinnedRepo = {
      name: 'kayla-the-assistant',
      description: 'AI assistant that lives in your terminal',
      url: 'https://github.com/olly-techie/kayla-the-assistant',
      language: 'Python',
      stars: 2,
      pushedAt: '2026-10-21T08:56:05Z',
      isPrivate: false,
    }
    const merged = mergeLiveRepo(base, {
      name: 'kayla-the-assistant',
      description: null,
      html_url: 'https://github.com/olly-techie/kayla-the-assistant',
      language: 'Python',
      stargazers_count: 5,
      pushed_at: '2026-12-25T10:00:00Z',
      private: false,
    })
    expect(merged.description).toBe('AI assistant that lives in your terminal')
    expect(merged.stars).toBe(5)
    expect(merged.pushedAt).toBe('2026-12-25T10:00:00Z')
  })
})
