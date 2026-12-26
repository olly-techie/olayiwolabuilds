'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { omarchyPalettes, profile } from '@/lib/profile'
import { useTheme } from '@/components/ThemeProvider'
import LocalTime from '@/components/LocalTime'
import { FacebookIcon, GithubIcon, XIcon } from '@/components/SocialIcons'

const navItems = [
  { href: '/#work', label: 'Work', id: 'work' },
  { href: '/writing', label: 'Writing', id: 'writing' },
  { href: '/#vault', label: 'Vault', id: 'vault' },
  { href: '/#about', label: 'About', id: 'about' },
  { href: '/#contact', label: 'Contact', id: 'contact' },
] as const

export default function Rail() {
  const pathname = usePathname()
  const { palette, setPalette } = useTheme()
  const [active, setActive] = useState<string | null>(null)
  const onHome = pathname === '/'

  useEffect(() => {
    if (!onHome) return
    let frame = 0
    const update = () => {
      frame = 0
      const middle = window.innerHeight * 0.42
      let current: string | null = null
      for (const item of navItems) {
        if (item.id === 'writing') continue
        const el = document.getElementById(item.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= middle && rect.bottom > middle) {
          current = item.id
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
  }, [onHome])

  return (
    <aside className="rail" aria-label="Site navigation">
      <Link href="/" className="rail-brand" aria-label={`${profile.name}, home`}>
        <svg viewBox="0 0 28 28" width="26" height="26" fill="none" aria-hidden>
          <rect x="1" y="1" width="26" height="26" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <path d="M1 14h26M14 1v26" stroke="currentColor" strokeWidth="1" opacity="0.45" />
          <rect x="10" y="10" width="8" height="8" rx="1" fill="var(--signal)" />
        </svg>
        <span className="rail-brand-text">
          <strong>olayiwola<em>builds</em></strong>
          <small>aqinode blueprint</small>
        </span>
      </Link>

      <nav className="rail-nav" aria-label="Sections">
        {navItems.map((item) => {
          const isActive = pathname.startsWith('/writing')
            ? item.id === 'writing'
            : onHome && active === item.id
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rail-link${isActive ? ' is-active' : ''}`}
              aria-current={isActive ? 'location' : undefined}
            >
              {item.label}
              {item.id === 'contact' && <span className="rail-tag" aria-hidden>open</span>}
            </Link>
          )
        })}
      </nav>

      <div className="rail-foot">
        <a href={`mailto:${profile.email}`} className="rail-note">
          <span>drop a line</span>
          <span className="rail-email">{profile.email}</span>
        </a>

        <ul className="rail-socials">
          <li><a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><GithubIcon /></a></li>
          <li><a href={profile.x} target="_blank" rel="noreferrer" aria-label="X"><XIcon /></a></li>
          <li><a href={profile.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><FacebookIcon /></a></li>
          <li><a href={profile.lab} target="_blank" rel="noreferrer" aria-label="Aqinode">aq</a></li>
        </ul>

        <div className="rail-controls">
          <button
            type="button"
            className="rail-cmd"
            onClick={() => window.dispatchEvent(new Event('pingix:open-palette'))}
            aria-label="Open command palette"
          >
            ⌘K <span>jump</span>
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
                title={p.label}
              />
            ))}
          </div>
        </div>

        <p className="rail-clock"><LocalTime /> <span>in lagos</span></p>
      </div>
    </aside>
  )
}
