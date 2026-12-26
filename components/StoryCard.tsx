'use client'

import { useRef } from 'react'
import type { PointerEvent } from 'react'
import ViewTransitionLink from '@/components/ViewTransitionLink'
import BlueprintShot from '@/components/BlueprintShot'
import type { Project } from '@/lib/projects'

export default function StoryCard({ project, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLElement>(null)

  function onMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--shot-x', `${(px * -10).toFixed(1)}px`)
    el.style.setProperty('--shot-y', `${(py * -8).toFixed(1)}px`)
  }

  function onLeave() {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--shot-x', '0px')
    el.style.setProperty('--shot-y', '0px')
  }

  return (
    <article
      className="story-card"
      ref={ref}
      data-status={project.status}
      style={{ viewTransitionName: `project-${project.slug}` }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="story-head">
        <span className="story-index">{String(index + 1).padStart(2, '0')}</span>
        <span className="story-role">{project.role}</span>
        <span className="story-status">{project.status}</span>
      </div>

      <div className="story-layout">
        <div className="story-copy">
          <div className="story-intro">
            <h3 className="story-name">
              <ViewTransitionLink href={`/work/${project.slug}`} className="story-link">
                {project.name}
              </ViewTransitionLink>
            </h3>
            {project.tagline && <p className="story-tagline">{project.tagline}.</p>}
            {project.narrative.map((paragraph) => (
              <p className="story-narrative" key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="story-actions">
            <ViewTransitionLink href={`/work/${project.slug}`} className="story-read">
              Read story <span aria-hidden>→</span>
            </ViewTransitionLink>
            {project.url && (
              <a href={project.url} target="_blank" rel="noreferrer" className="story-open">
                Open project <span aria-hidden>↗</span>
              </a>
            )}
          </div>
        </div>

        <div className="story-shots">
          {project.shots.map((shot, i) => (
            <figure className={`story-shot${i === 0 ? ' story-shot-lead' : ''}`} key={shot.caption}>
              <div className="story-shot-frame">
                <BlueprintShot shot={shot} projectName={project.name} index={i} />
              </div>
              <figcaption>{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </article>
  )
}
