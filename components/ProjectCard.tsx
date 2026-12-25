'use client'

import { useRef } from 'react'
import type { MouseEvent } from 'react'
import ViewTransitionLink from '@/components/ViewTransitionLink'
import type { Project } from '@/lib/projects'

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLElement>(null)

  function onMove(e: MouseEvent<HTMLElement>) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--tilt-x', `${(-py * 7).toFixed(2)}deg`)
    el.style.setProperty('--tilt-y', `${(px * 7).toFixed(2)}deg`)
    el.style.setProperty('--shot-x', `${(px * -14).toFixed(1)}px`)
    el.style.setProperty('--shot-y', `${(py * -14).toFixed(1)}px`)
  }

  function onLeave() {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
    el.style.setProperty('--shot-x', '0px')
    el.style.setProperty('--shot-y', '0px')
  }

  return (
    <article
      ref={ref}
      className="project-card"
      data-status={project.status}
      style={{ viewTransitionName: `project-${project.slug}` }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="project-shot" aria-label={project.screenshot ? `${project.name} screenshot` : 'Screenshot pending'}>
        {project.screenshot ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.screenshot}
            alt={`${project.name} screenshot`}
            loading="lazy"
            decoding="async"
            className="project-shot-img"
          />
        ) : (
          <div className="shot-placeholder">
            <span className="shot-placeholder-tag">TODO / screenshot</span>
            <span className="shot-placeholder-name">{project.name}</span>
          </div>
        )}
      </div>
      <div className="project-body">
        <div className="project-top">
          <span className="project-index">{String(index + 1).padStart(2, '0')}</span>
          <span className="project-status">{project.status}</span>
        </div>
        <h3 className="project-name">
          <ViewTransitionLink href={`/work/${project.slug}`} className="project-link">
            {project.name}
          </ViewTransitionLink>
        </h3>
        {project.tagline && <p className="project-tagline">{project.tagline}.</p>}
        <p className="project-summary">{project.summary}</p>
        <div className="project-actions">
          <ViewTransitionLink href={`/work/${project.slug}`} className="project-more">
            case study <span aria-hidden>→</span>
          </ViewTransitionLink>
          {project.url && (
            <a href={project.url} target="_blank" rel="noreferrer" className="project-live">
              live link <span aria-hidden>↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
