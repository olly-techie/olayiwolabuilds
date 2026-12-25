'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { copy, profile } from '@/lib/profile'
import { projects } from '@/lib/projects'

type Line = { text: string; kind?: 'cmd' | 'out' | 'hl'; href?: string }

const boot: Line[] = [
  { text: 'whoami', kind: 'cmd' },
  { text: copy.hero.eyebrow },
  { text: 'stack', kind: 'cmd' },
  { text: profile.stack.map((row) => `${row.group.toLowerCase()}: ${row.items.join(', ')}`).join(' | ') },
  { text: 'contact', kind: 'cmd' },
  { text: `mail    ${profile.email}`, href: `mailto:${profile.email}` },
  { text: `github  github.com/${profile.githubHandle}`, href: profile.github },
  { text: '# type "help" and hit enter', kind: 'hl' },
]

const help: Line[] = [
  { text: 'whoami   who I am' },
  { text: 'work     selected projects, with links' },
  { text: 'open     open a case study: open pingix' },
  { text: 'stack    tools I use' },
  { text: 'contact  email and github' },
  { text: 'clear    wipe the screen' },
]

export default function Terminal() {
  const router = useRouter()
  const [lines, setLines] = useState<Line[]>([])
  const [typed, setTyped] = useState(0)
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)

  // Typing reveal for the real boot commands; instant under reduced motion.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setTyped(boot.length)
      return
    }
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setTyped(i)
      if (i >= boot.length) window.clearInterval(id)
    }, 160)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [lines, typed])

  function exec(input: string): Line[] {
    const [cmd, ...args] = input.split(/\s+/)
    const arg = args.join(' ')

    switch (cmd) {
      case 'help':
        return help
      case 'whoami':
        return [{ text: copy.hero.eyebrow }, { text: copy.about }]
      case 'stack':
        return profile.stack.map((row) => ({
          text: `${row.group.toLowerCase()}: ${row.items.join(', ')}`,
        }))
      case 'contact':
        return [
          { text: `mail    ${profile.email}`, href: `mailto:${profile.email}` },
          { text: `github  github.com/${profile.githubHandle}`, href: profile.github },
        ]
      case 'work':
        return projects.map((p, i) => ({
          text: `${String(i + 1).padStart(2, '0')}  ${p.slug.padEnd(10)} [${p.status}] ${p.summary}`,
          href: `/work/${p.slug}`,
        }))
      case 'open': {
        const project = projects.find((p) => p.slug === arg.toLowerCase())
        if (!project) return [{ text: arg ? `open: ${arg}: no such project` : 'usage: open <project>' }]
        router.push(`/work/${project.slug}`)
        return [{ text: `opening /work/${project.slug} ...` }]
      }
      case 'date':
        return [
          {
            text: new Intl.DateTimeFormat('en-GB', {
              dateStyle: 'medium',
              timeStyle: 'short',
              timeZone: profile.clockZone,
            }).format(new Date()),
          },
        ]
      case 'echo':
        return [{ text: arg }]
      case 'clear':
        setLines([])
        return []
      default:
        return [
          { text: `zsh: command not found: ${cmd}` },
          { text: 'type "help" for the commands I actually have' },
        ]
    }
  }

  function run(raw: string) {
    const input = raw.trim()
    if (!input) return
    setHistory((h) => [input, ...h].slice(0, 50))
    setCursor(-1)
    setTyped(boot.length)
    if (input === 'clear') {
      setLines([])
      return
    }
    setLines((prev) => [...prev, { text: input, kind: 'cmd' }, ...exec(input)])
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    run(value)
    setValue('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const next = Math.min(cursor + 1, history.length - 1)
      if (next >= 0) {
        setCursor(next)
        setValue(history[next])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = cursor - 1
      setCursor(next)
      setValue(next >= 0 ? history[next] : '')
    }
  }

  function link(href: string, text: string, key: number) {
    if (href.startsWith('/')) {
      return <Link className="term-link" href={href} key={key}>{text}</Link>
    }
    return (
      <a
        className="term-link"
        href={href}
        key={key}
        target={href.startsWith('mailto:') ? undefined : '_blank'}
        rel="noreferrer"
      >
        {text}
      </a>
    )
  }

  const visible = [...lines, ...boot.slice(0, typed)]

  return (
    <div
      className="term rise"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) return
        inputRef.current?.focus()
      }}
    >
      <div className="term-head">
        <span className="head-name">
          <span className="lights" aria-hidden><i /><i /><i /></span>
          olly@omarchy
        </span>
        <span>zsh · {profile.timezone}</span>
      </div>
      <div className="term-body">
        <div className="term-log" ref={logRef} role="log" aria-live="polite">
          {visible.map((line, i) =>
            line.kind === 'cmd' ? (
              <p className="term-line" key={i}>
                <span className="prompt">$</span> <span className="hl">{line.text}</span>
              </p>
            ) : (
              <p className="term-line" key={i}>
                <span className={line.kind === 'hl' ? 'hl' : 'out'}>
                  {line.href ? link(line.href, line.text, i) : line.text}
                </span>
              </p>
            ),
          )}
        </div>
        <form className="term-input-row" onSubmit={onSubmit}>
          <span className="prompt" aria-hidden>$</span>
          <input
            ref={inputRef}
            className="term-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Terminal command"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
          />
        </form>
      </div>
    </div>
  )
}
