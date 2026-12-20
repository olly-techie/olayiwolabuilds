import { describe, expect, it } from 'vitest'
import { profile, site } from '@/lib/profile'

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
})