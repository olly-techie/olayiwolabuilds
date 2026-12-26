'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { omarchyPalettes, profile } from '@/lib/profile'
import { useTheme } from '@/components/ThemeProvider'

const sections = [
  { id: 'work', label: 'work' },
  { id: 'off-the-clock', label: 'off the clock' },
  { id: 'writing', label: 'writing' },
  { id: 'about', label: 'about' },
  { id: 'vault', label: 'vault' },
  { id: 'contact', label: 'contact' },
] as const

export default function DynamicBar() {
  const { theme, toggle, palette, setPalette } = useTheme()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const onHome = pathname === '/'

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    function onClick(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  useEffect(() => {
    if (!onHome) return
    let frame = 0
    const update = () => {
      frame = 0
      const middle = window.innerHeight * 0.42
      let current: string | null = null
      for (const s of sections) {
        const el = document.getElementById(s.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= middle && rect.bottom > middle) {
          current = s.id
          break
        }
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [onHome])

  return (
    <div className="dynbar" ref={barRef}>
      <button
        type="button"
        className={`dynbar-pill${open ? ' is-open' : ''}`}
        aria-expanded={open}
        aria-controls="dynbar-panel"
        aria-label="Site control bar"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="dynbar-glyph" aria-hidden="true">
          
        </span>
        <span className="dynbar-brand">olayiwola<em>builds</em></span>
        {active && <span className="dynbar-chip" aria-hidden>§ {active}</span>}
        <span className="dynbar-icon" aria-hidden>
          {open ? (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </span>
      </button>

      <div id="dynbar-panel" ref={panelRef} className={`dynbar-panel${open ? ' is-open' : ''}`} inert={!open}>
        <div className="dynbar-panel-inner">
          <nav className="dynbar-links" aria-label="Primary">
            <Link href="/" onClick={() => setOpen(false)}>home</Link>
            {sections.map((s) => (
              <Link
                key={s.id}
                href={s.id === 'writing' ? '/writing' : `/#${s.id}`}
                onClick={() => setOpen(false)}
                className={onHome && active === s.id ? 'is-active' : undefined}
              >
                {s.label}
              </Link>
            ))}
          </nav>
          <div className="dynbar-actions">
            <button type="button" className="dynbar-btn" onClick={toggle}>
              {theme === 'dark' ? '☀ light' : '☾ dark'}
            </button>
            <div className="palette-row" role="group" aria-label="Colour palettes">
              {omarchyPalettes.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`palette-swatch${palette === p.id ? ' is-active' : ''}`}
                  data-swatch={p.id}
                  onClick={() => setPalette(p.id)}
                  aria-label={p.label}
                  aria-pressed={palette === p.id}
                />
              ))}
            </div>
            <button
              type="button"
              className="dynbar-btn"
              onClick={() => {
                setOpen(false)
                window.dispatchEvent(new Event('pingix:open-palette'))
              }}
            >
              ⌘K
            </button>
            <a className="dynbar-btn dynbar-cta" href={`mailto:${profile.email}`} onClick={() => setOpen(false)}>
              email <span aria-hidden>↗</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
