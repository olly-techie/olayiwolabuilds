import { describe, expect, it } from 'vitest'
import { deriveGithubStats, formatLastPush, type GithubRepo } from '@/lib/github'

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
})
