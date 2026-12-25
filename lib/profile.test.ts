import { describe, expect, it } from 'vitest'
import { copy, profile, site } from '@/lib/profile'

describe('profile data', () => {
  it('site is a valid https url', () => {
    expect(site).toMatch(/^https:\/\//)
    expect(() => new URL(site)).not.toThrow()
  })

  it('has a name and handle', () => {
    expect(profile.name.trim()).not.toBe('')
    expect(profile.handle.trim()).not.toBe('')
  })

  it('email looks like an email', () => {
    expect(profile.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)
  })

  it('social links are https', () => {
    for (const url of [profile.github, profile.x, profile.facebook, profile.lab]) {
      expect(url).toMatch(/^https:\/\//)
    }
  })

  it('bio has two entries', () => {
    expect(profile.bio).toHaveLength(2)
    for (const line of profile.bio) {
      expect(line.trim()).not.toBe('')
    }
  })

  it('stack groups are non-empty', () => {
    expect(profile.stack.length).toBeGreaterThan(0)
    for (const row of profile.stack) {
      expect(row.group.trim()).not.toBe('')
      expect(row.items.length).toBeGreaterThan(0)
    }
  })

  it('status is one of the known values', () => {
    expect(['Available for freelance', 'Open to work', 'Not available']).toContain(profile.status)
  })

  it('keeps the brief hero and contact copy verbatim', () => {
    expect(copy.hero.eyebrow).toBe('software engineer / ai product builder / lagos-ife, nigeria')
    expect(copy.hero.h1).toBe("I'm Olly. I build AI products, and the infrastructure under them.")
    expect(copy.hero.sub).toBe(
      "From Nigeria, on Linux, with a swarm of free coding agents. Fast interfaces, practical AI, systems that stay up when the network doesn't.",
    )
    expect(copy.proofNote).toBe('Pingix live today.')
    expect(copy.contact).toBe(
      'Have an idea worth shipping? Fast sites, practical AI, or something in between. Available for freelance and product engineering roles.',
    )
  })

  it('has the four "what I do" services in order', () => {
    expect(profile.services.map((s) => s.title)).toEqual([
      'Web apps',
      'AI products',
      'Backend & APIs',
      'Linux & CLI',
    ])
  })
})