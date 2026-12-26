import { describe, expect, it } from 'vitest'
import { buildProjectFromRepo, getProject, projects } from '@/lib/projects'

describe('projects data', () => {
  it('matches the six featured public projects in exact pin order plus Aqinode as #7', () => {
    expect(projects.map((p) => p.name)).toEqual([
      'Kayla',
      'Julian Proxy',
      'Syncro',
      'lyrics-tui',
      'battery-report-linux',
      'mad-cleanup',
      'Aqinode',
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
      if (project.slug === 'aqinode') {
        expect(project.status).toBe('live')
        expect(project.url).toBe('https://aqinode.com.ng')
      } else {
        expect(project.status).toBe('open source')
        expect(project.repo?.owner).toBe('olly-techie')
        expect(project.url).toMatch(/^https:\/\/github\.com\/olly-techie\//)
      }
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

  it('builds a clean fallback card for any newly pinned public repo', () => {
    const project = buildProjectFromRepo({
      name: 'new-linux-tool',
      description: 'Fast little utility for Linux desktops.',
      url: 'https://github.com/olly-techie/new-linux-tool',
      language: 'Go',
      stars: 4,
      pushedAt: '2026-12-20T12:00:00Z',
      isPrivate: false,
    })
    expect(project.slug).toBe('new-linux-tool')
    expect(project.name).toBe('new-linux-tool')
    expect(project.summary).toBe('Fast little utility for Linux desktops.')
    expect(project.repo?.language).toBe('Go')
    expect(project.repo?.stars).toBe(4)
    expect(project.shots.length).toBe(2)
    expect(project.shots[0].blueprint).toBe('repo-terminal')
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
