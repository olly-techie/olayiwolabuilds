'use client'

import { useEffect, useState } from 'react'
import { Reveal } from '@/components/motion'
import StoryCard from '@/components/StoryCard'
import {
  filterPublicPinned,
  mergeLiveRepo,
  type LiveGithubRepoDetail,
  type PinnedRepo,
} from '@/lib/github'
import { aqinodeProject, buildProjectFromRepo, pinnedRepos, projects, type Project } from '@/lib/projects'
import { profile } from '@/lib/profile'

/** Renders pinned GitHub projects in exact pin order (plus Aqinode as #7)
 *  and live-hydrates repo metadata (description, language, stars, last push, URL)
 *  from the public GitHub API. Private repos are excluded both at sync time and after live fetch. */
export default function PinnedProjects() {
  const [items, setItems] = useState<Project[]>(projects)

  useEffect(() => {
    const controller = new AbortController()
    const base = filterPublicPinned(pinnedRepos)

    Promise.all(
      base.map(async (repo): Promise<PinnedRepo | null> => {
        try {
          const res = await fetch(
            `https://api.github.com/repos/${profile.githubHandle}/${encodeURIComponent(repo.name)}`,
            {
              signal: controller.signal,
              headers: { Accept: 'application/vnd.github+json' },
            },
          )
          if (res.status === 404) return null
          if (!res.ok) return repo
          const live = (await res.json()) as LiveGithubRepoDetail
          const merged = mergeLiveRepo(repo, live)
          return merged.isPrivate ? null : merged
        } catch {
          return repo
        }
      }),
    )
      .then((results) => {
        if (controller.signal.aborted) return
        const next = results
          .filter((r): r is PinnedRepo => r !== null)
          .map((repo) => buildProjectFromRepo(repo, profile.githubHandle))
        if (next.length > 0) setItems([...next, aqinodeProject])
      })
      .catch(() => {
        // Keep build-time snapshot when offline or rate-limited.
      })

    return () => controller.abort()
  }, [])

  return (
    <div className="story-list">
      {items.map((project, i) => (
        <Reveal key={project.slug} delay={Math.min(i * 0.04, 0.16)}>
          <StoryCard project={project} index={i} />
        </Reveal>
      ))}
    </div>
  )
}
