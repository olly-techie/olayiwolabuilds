import { describe, expect, it } from 'vitest'
import { getProject, projects } from '@/lib/projects'

describe('projects data', () => {
  it('matches the six selected works in the brief', () => {
    expect(projects.map((p) => p.name)).toEqual([
      'Pingix',
      'Aqinode',
      'Aqilink',
      'Plorpy',
      'Relayr',
      'Dev OS',
    ])
  })

  it('has unique slugs', () => {
    const slugs = projects.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('every project has required non-empty fields and an explicit screenshot placeholder', () => {
    for (const project of projects) {
      expect(project.slug.trim()).not.toBe('')
      expect(project.name.trim()).not.toBe('')
      expect(project.summary.trim()).not.toBe('')
      expect(project.screenshot).toBeNull()
      expect(['live', 'open source', 'on build', 'side project']).toContain(project.status)
    }
  })

  it('never pitches on-build projects as launched or priced', () => {
    for (const name of ['Plorpy', 'Relayr']) {
      const project = getProject(name.toLowerCase())
      expect(project?.status).toBe('on build')
      expect(project?.url).toBeUndefined()
      expect(project?.summary).not.toMatch(/\$|₦|pricing|launch/i)
    }
  })

  it('getProject returns the matching project', () => {
    const first = projects[0]
    expect(getProject(first.slug)).toBe(first)
  })

  it('getProject returns undefined for unknown slug', () => {
    expect(getProject('does-not-exist')).toBeUndefined()
  })

  it('urls, when present, are https', () => {
    for (const project of projects) {
      if (project.url) expect(project.url).toMatch(/^https:\/\//)
    }
  })
})
