'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { omarchyPalettes, profile } from '@/lib/profile'
import { useTheme } from '@/components/ThemeProvider'
import type { OmarchyPalette } from '@/lib/profile'

const sections = [
  { id: 'work', label: 'work' },
  { id: 'off-the-clock', label: 'off the clock' },
  { id: 'writing', label: 'writing' },
  { id: 'about', label: 'about' },
  { id: 'vault', label: 'vault' },
  { id: 'contact', label: 'contact' },
] as const

function PaletteIcon({ id }: { id: OmarchyPalette }) {
  const common = {
    viewBox: '0 0 24 24',
    width: 15,
    height: 15,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    'aria-hidden': true,
  }
  switch (id) {
    case 'dark':
      return (
        <svg {...common}>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )
    case 'amber':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'nord':
      return (
        <svg {...common}>
          <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      )
  }
}

/** Floating island (mobile/tablet): identity + menu trigger when collapsed;
 *  expands on hover (fine pointers) or click (pin), with a spring panel.
 *  One theme icon cycles all palettes; email is a ghost button that turns
 *  solid only while the contact section is active. */
export default function DynamicBar() {
  const { palette, setPalette } = useTheme()
  const pathname = usePathname()
  const [pinned, setPinned] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const onHome = pathname === '/'
  const expanded = pinned || hovered

  const paletteIndex = omarchyPalettes.findIndex((p) => p.id === palette)
  const currentPalette = omarchyPalettes[paletteIndex] ?? omarchyPalettes[0]
  const nextPalette = omarchyPalettes[(paletteIndex + 1) % omarchyPalettes.length]
  const cyclePalette = () => setPalette(nextPalette.id)

  const close = () => {
    setPinned(false)
    setHovered(false)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }
    function onClick(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setPinned(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [])

  useEffect(() => {
    if (!onHome) return
    let frame = 0
    const update = () => {
      frame = 0
      const middle = window.innerHeight * 0.42
      let current: string | null = null
      // At max scroll the last section's top may never reach the middle line
      // (contact block is taller than the footer space below it) — force it active.
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom) current = sections[sections.length - 1].id
      for (const s of atBottom ? [] : sections) {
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
    <div
      className="dynbar"
      ref={barRef}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setHovered(false)
      }}
    >
      <button
        type="button"
        className={`dynbar-pill${expanded ? ' is-open' : ''}`}
        aria-expanded={expanded}
        aria-controls="dynbar-panel"
        aria-label="Site control bar"
        onClick={() => setPinned((v) => !v)}
      >
        <span className="dynbar-brand">olayiwola<em>builds</em></span>
        <span className="dynbar-icon" aria-hidden>
          {expanded ? (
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

      <motion.div
        id="dynbar-panel"
        className={`dynbar-panel${expanded ? ' is-open' : ''}`}
        inert={!expanded}
        initial={false}
        animate={{ height: expanded ? 'auto' : 0, opacity: expanded ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 340, damping: 30 }}
      >
        <div className="dynbar-panel-inner">
          <nav className="dynbar-links" aria-label="Primary">
            <Link href="/" onClick={close}>home</Link>
            {sections.map((s) => (
              <Link
                key={s.id}
                href={s.id === 'writing' ? '/writing' : `/#${s.id}`}
                onClick={close}
                className={onHome && active === s.id ? 'is-active' : undefined}
              >
                {s.label}
              </Link>
            ))}
          </nav>
          <div className="dynbar-actions">
            <button
              type="button"
              className="dynbar-themebtn palette-swatch"
              data-swatch={palette}
              onClick={cyclePalette}
              aria-label={`Theme: ${currentPalette.label}. Activate to switch to ${nextPalette.label}`}
              title={`Theme: ${currentPalette.label} — switch to ${nextPalette.label}`}
            >
              <PaletteIcon id={palette} />
            </button>
            <button
              type="button"
              className="dynbar-btn"
              onClick={() => {
                close()
                window.dispatchEvent(new Event('pingix:open-palette'))
              }}
            >
              ⌘K
            </button>
            <a
              className={`dynbar-btn${active === 'contact' ? ' dynbar-cta' : ''}`}
              href={`mailto:${profile.email}`}
              onClick={close}
            >
              email <span aria-hidden>↗</span>
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
