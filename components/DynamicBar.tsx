'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { profile } from '@/lib/profile'
import { useTheme } from '@/components/ThemeProvider'

export default function DynamicBar() {
  const { theme, toggle } = useTheme()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    function onClick(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [])

  const onHome = pathname === '/'

  return (
    <div className="dynbar" ref={barRef}>
      <button
        type="button"
        className={`dynbar-pill${open ? ' is-open' : ''}`}
        aria-expanded={open}
        aria-label="Site control bar"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="dynbar-dot" aria-hidden />
        <span className="dynbar-brand">olayiwola<em>builds</em></span>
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

      <div className={`dynbar-panel${open ? ' is-open' : ''}`} role="dialog" aria-label="Site controls">
        <nav className="dynbar-links" aria-label="Primary">
          <Link href="/" scroll={false} onClick={() => setOpen(false)}>
            home
          </Link>
          <Link href="/#services" scroll={false} onClick={() => setOpen(false)}>
            what i do
          </Link>
          <Link href="/#work" scroll={false} onClick={() => setOpen(false)}>
            work
          </Link>
          <Link href="/#stack" scroll={false} onClick={() => setOpen(false)}>
            stack
          </Link>
          <Link href="/#contact" scroll={false} onClick={() => setOpen(false)}>
            contact
          </Link>
        </nav>
        <div className="dynbar-actions">
          <button type="button" className="dynbar-btn" onClick={toggle} aria-label="Toggle theme">
            {theme === 'dark' ? 'light mode' : 'dark mode'}
          </button>
          <a className="dynbar-btn dynbar-cta" href={`mailto:${profile.email}`} onClick={() => setOpen(false)}>
            say hello
          </a>
        </div>
        {!onHome && (
          <p className="dynbar-meta">you are on a case study</p>
        )}
      </div>
    </div>
  )
}