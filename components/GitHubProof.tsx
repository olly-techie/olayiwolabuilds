'use client'

import { useEffect, useState } from 'react'
import { copy, profile } from '@/lib/profile'
import { deriveGithubStats, formatLastPush, type GithubRepo, type GithubStats } from '@/lib/github'
import { CountUp } from '@/components/motion'

const ENDPOINT = `https://api.github.com/users/${profile.githubHandle}/repos?per_page=100&type=owner&sort=updated`

export default function GitHubProof() {
  const [stats, setStats] = useState<GithubStats | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetch(ENDPOINT, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`)
        return res.json() as Promise<GithubRepo[]>
      })
      .then((repos) => {
        if (!Array.isArray(repos)) throw new Error('Unexpected GitHub response')
        setStats(deriveGithubStats(repos))
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [])

  return (
    <div className="proof-strip" aria-label="Live GitHub activity">
      <span className="proof-item">
        <span className="proof-label">public repos</span>
        <strong className="proof-value">
          {stats ? <CountUp value={stats.publicRepos} /> : error ? '—' : '···'}
        </strong>
      </span>
      <span className="proof-item">
        <span className="proof-label">last push</span>
        <strong className="proof-value">{stats ? formatLastPush(stats.lastPush) : error ? '—' : '···'}</strong>
      </span>
      <span className="proof-item proof-langs">
        <span className="proof-label">languages</span>
        <strong className="proof-value">
          {stats ? (stats.languages.length ? stats.languages.join(' · ') : '—') : error ? '—' : '···'}
        </strong>
      </span>
      <a className="proof-live" href="https://pingix.aqinode.com.ng" target="_blank" rel="noreferrer">
        <svg className="proof-wave" viewBox="0 0 14 10" width="14" height="10" fill="none" aria-hidden="true">
          <path d="M0.5 5H3.5L5 1.5L7.5 8.5L9.5 5H13.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {copy.proofNote}
      </a>
      {error && (
        <a className="proof-fallback" href={profile.github} target="_blank" rel="noreferrer">
          stats unavailable · github.com/{profile.githubHandle} ↗
        </a>
      )}
    </div>
  )
}
