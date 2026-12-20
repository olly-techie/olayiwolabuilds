import { describe, expect, it } from 'vitest'
import { getProject, projects } from '@/lib/projects'

describe('projects data', () => {
  it('has at least one project', () => {
    expect(projects.length).toBeGreaterThan(0)
  })

  it('has unique slugs', () => {
    const slugs = projects.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('every project has required non-empty fields', () => {
    for (const project of projects) {
      expect(project.slug.trim()).not.toBe('')
      expect(project.name.trim()).not.toBe('')
      expect(project.tagline.trim()).not.toBe('')
      expect(project.summary.trim()).not.toBe('')
      expect(project.problem.trim()).not.toBe('')
      expect(project.stack.length).toBeGreaterThan(0)
      expect(project.ships.length).toBeGreaterThan(0)
      expect(project.build.length).toBeGreaterThan(0)
      expect(['Live', 'Shipped'].includes(project.status)).toBe(true)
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
      if (project.url) {
        expect(project.url).toMatch(/^https:\/\//)
      }
    }
  })
})