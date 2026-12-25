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

  it('every project has role, narrative and 2-3 shots with no TODO placeholders', () => {
    for (const project of projects) {
      expect(project.slug.trim()).not.toBe('')
      expect(project.name.trim()).not.toBe('')
      expect(project.role.trim()).not.toBe('')
      expect(project.summary.trim()).not.toBe('')
      expect(project.narrative.length).toBeGreaterThan(0)
      expect(project.shots.length).toBeGreaterThanOrEqual(2)
      expect(project.shots.length).toBeLessThanOrEqual(3)
      expect(['live', 'open source', 'on build', 'side project']).toContain(project.status)
      for (const shot of project.shots) {
        expect(shot.caption).not.toMatch(/todo|placeholder|pending/i)
        expect(shot.src || shot.blueprint).toBeTruthy()
        if (shot.src) expect(shot.src).toMatch(/^\//)
      }
      for (const line of project.narrative) {
        expect(line).not.toMatch(/todo|placeholder|pending/i)
      }
    }
  })

  it('real screenshots exist for live products', () => {
    expect(projects.find((p) => p.slug === 'pingix')?.shots.filter((s) => s.src).length).toBe(2)
    expect(projects.find((p) => p.slug === 'aqinode')?.shots.filter((s) => s.src).length).toBe(1)
  })

  it('never pitches on-build projects as launched or priced', () => {
    for (const name of ['Plorpy', 'Relayr']) {
      const project = getProject(name.toLowerCase())
      expect(project?.status).toBe('on build')
      expect(project?.url).toBeUndefined()
      expect(project?.summary).not.toMatch(/\$|₦|pricing|launch/i)
      for (const line of project?.narrative ?? []) {
        expect(line).not.toMatch(/\$|₦|pricing|launch/i)
      }
    }
  })

  it('getProject returns the matching project or undefined', () => {
    expect(getProject(projects[0].slug)).toBe(projects[0])
    expect(getProject('does-not-exist')).toBeUndefined()
  })

  it('urls, when present, are https', () => {
    for (const project of projects) {
      if (project.url) expect(project.url).toMatch(/^https:\/\//)
    }
  })
})
