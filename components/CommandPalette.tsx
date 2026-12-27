'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { projects } from '@/lib/projects'
import { notes } from '@/lib/writing'
import { profile } from '@/lib/profile'

type Item = {
  label: string
  target: string
  kind: 'section' | 'project' | 'writing' | 'action'
}

const sections: Item[] = [
  { label: 'Signal', target: 'signal', kind: 'section' },
  { label: 'Work', target: 'work', kind: 'section' },
  { label: 'Off the clock', target: 'off-the-clock', kind: 'section' },
  { label: 'Vault', target: 'vault', kind: 'section' },
  { label: 'About', target: 'about', kind: 'section' },
  { label: 'Contact', target: 'contact', kind: 'section' },
]

const actions: Item[] = [
  { label: 'Email Olly', target: `mailto:${profile.email}`, kind: 'action' },
  { label: 'Aqinode', target: profile.lab, kind: 'action' },
]

const items: Item[] = [
  ...sections,
  ...projects.map((p) => ({ label: `Project: ${p.name}`, target: `/work/${p.slug}`, kind: 'project' as const })),
  ...notes.map((n) => ({ label: `Note: ${n.title}`, target: `/writing/${n.slug}`, kind: 'writing' as const })),
  ...actions,
]

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const matches = useMemo(
    () => items.filter((i) => i.label.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  )

  useEffect(() => {
    inputRef.current?.focus()
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  function go(item: Item) {
    onClose()
    if (item.kind === 'section') {
      if (window.location.pathname !== '/') {
        router.push(`/#${item.target}`)
      } else {
        document.getElementById(item.target)?.scrollIntoView({ behavior: 'smooth' })
      }
    } else if (item.kind === 'action') {
      window.open(item.target, item.target.startsWith('mailto:') ? '_self' : '_blank', 'noopener,noreferrer')
    } else {
      router.push(item.target)
    }
  }

  return (
    <div className="palette-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette">
        <input
          ref={inputRef}
          className="palette-input"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((i) => Math.min(i + 1, matches.length - 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((i) => Math.max(i - 1, 0))
            } else if (e.key === 'Enter' && matches[active]) {
              e.preventDefault()
              go(matches[active])
            }
          }}
          placeholder="Jump to a section, project or note…"
          aria-label="Search sections, projects and notes"
        />
        <ul className="palette-list" role="listbox">
          {matches.length === 0 && <li className="palette-empty">no matches</li>}
          {matches.map((item, i) => (
            <li key={`${item.kind}-${item.target}`}>
              <button
                type="button"
                role="option"
                aria-selected={i === active}
                className={`palette-option${i === active ? ' is-active' : ''}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(item)}
              >
                <span>{item.label}</span>
                <span className="palette-kind">{item.kind}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="palette-foot">↑↓ move · enter open · esc close</p>
      </div>
    </div>
  )
}
