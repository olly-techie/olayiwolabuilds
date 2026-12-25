'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { profile } from '@/lib/profile'
import { useTheme } from '@/components/ThemeProvider'

const sections = [
  { id: 'about', label: 'about' },
  { id: 'services', label: 'what i do' },
  { id: 'work', label: 'work' },
  { id: 'stack', label: 'stack' },
  { id: 'contact', label: 'contact' },
] as const

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />
    </svg>
  )
}

export default function DynamicBar() {
  const { theme, toggle } = useTheme()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const [tucked, setTucked] = useState(false)
  const barRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const keyboardOpen = useRef(false)

  const onHome = pathname === '/'

  // Escape closes and returns focus to the pill; a click outside dismisses.
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        pillRef.current?.focus()
      }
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

  // Move focus into the panel for keyboard users; mouse clicks keep focus
  // on the pill so no focus ring flashes where the pointer went.
  useEffect(() => {
    if (!open || !keyboardOpen.current) return
    panelRef.current?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true })
  }, [open])

  // One rAF-throttled scroll handler: tracks the section crossing the
  // viewport middle (the pill chip) and tucks the bar while scrolling down.
  // Reading the DOM each time keeps it correct even if sections stream in
  // after this component mounts.
  useEffect(() => {
    let last = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      const delta = y - last
      if (Math.abs(delta) > 6) {
        setTucked(!open && y > 320 && delta > 0)
        last = y
      }
      if (!onHome) {
        setActive(null)
        return
      }
      const middle = window.innerHeight * 0.45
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
    window.addEventListener('resize', onScroll)
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [open, onHome])

  const activeLabel = onHome ? sections.find((s) => s.id === active)?.label : undefined

  return (
    <div className={`dynbar${tucked ? ' is-tucked' : ''}`} ref={barRef}>
      <button
        ref={pillRef}
        type="button"
        className={`dynbar-pill${open ? ' is-open' : ''}`}
        aria-expanded={open}
        aria-controls="dynbar-panel"
        aria-label="Site control bar"
        onClick={(e) => {
          keyboardOpen.current = e.detail === 0
          setOpen((v) => !v)
        }}
      >
        <span className="dynbar-dot" aria-hidden />
        <span className="dynbar-brand">
          olayiwola<em>builds</em>
        </span>
        {activeLabel && (
          <span className="dynbar-chip" aria-hidden>
            § {activeLabel}
          </span>
        )}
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
            <Link href="/" scroll={false} onClick={() => setOpen(false)}>
              home
            </Link>
            {sections.map((s) => (
              <Link
                key={s.id}
                href={`/#${s.id}`}
                scroll={false}
                onClick={() => setOpen(false)}
                className={onHome && active === s.id ? 'is-active' : undefined}
                aria-current={onHome && active === s.id ? 'location' : undefined}
              >
                {s.label}
              </Link>
            ))}
          </nav>
          <div className="dynbar-actions">
            <button
              type="button"
              className="dynbar-btn dynbar-theme"
              onClick={toggle}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              {theme === 'dark' ? 'light' : 'dark'} mode
            </button>
            <a className="dynbar-btn dynbar-cta" href={`mailto:${profile.email}`} onClick={() => setOpen(false)}>
              say hello <span aria-hidden>↗</span>
            </a>
          </div>
          <p className="dynbar-meta">
            {onHome ? (
              <>
                <span className="dynbar-meta-dot" aria-hidden /> {profile.status.toLowerCase()} · {profile.timezone}
              </>
            ) : (
              'case study · navigate above'
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
