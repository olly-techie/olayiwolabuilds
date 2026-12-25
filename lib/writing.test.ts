import { describe, expect, it } from 'vitest'
import { getNote, notes } from '@/lib/writing'

describe('writing notes', () => {
  it('has three starter posts with unique slugs', () => {
    expect(notes.length).toBe(3)
    expect(new Set(notes.map((n) => n.slug)).size).toBe(notes.length)
  })

  it('every note has a title, dek and body', () => {
    for (const note of notes) {
      expect(note.title.trim()).not.toBe('')
      expect(note.dek.trim()).not.toBe('')
      expect(note.body.length).toBeGreaterThan(1)
      expect(`${note.title} ${note.dek} ${note.body.join(' ')}`).not.toMatch(/todo|placeholder/i)
    }
  })

  it('getNote resolves known and unknown slugs', () => {
    expect(getNote(notes[0].slug)).toBe(notes[0])
    expect(getNote('nothing-here')).toBeUndefined()
  })
})
