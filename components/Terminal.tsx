'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, KeyboardEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { profile } from '@/lib/profile'
import { projects } from '@/lib/projects'

type Line = { text: string; kind?: 'cmd' | 'out' | 'hl'; href?: string }

const boot: Line[] = [
  { text: 'whoami', kind: 'cmd' },
  { text: 'software engineer & ai product builder' },
  { text: 'cat focus', kind: 'cmd' },
  { text: 'practical ai · fast web' },
  { text: 'ls ~/shipped', kind: 'cmd' },
  { text: projects.map((p) => p.slug).slice(0, 3).join('  ') },
  { text: projects.map((p) => p.slug).slice(3).join('  ') },
  { text: '# type "help" and hit enter', kind: 'hl' },
]

const help: Line[] = [
  { text: 'whoami   who I am' },
  { text: 'ls       the shipped projects' },
  { text: 'work     project list, with links' },
  { text: 'open     open a case study: open kayla' },
  { text: 'stack    languages, tools, ai' },
  { text: 'contact  email and socials' },
  { text: 'clear    wipe the screen' },
]

export default function Terminal() {
  const router = useRouter()
  const [lines, setLines] = useState<Line[]>(boot)
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [lines])

  function exec(input: string): Line[] {
    const [cmd, ...args] = input.split(/\s+/)
    const arg = args.join(' ')

    switch (cmd) {
      case 'help':
        return help
      case 'whoami':
        return [{ text: 'software engineer & ai product builder' }]
      case 'ls':
        if (arg && !['~/shipped', 'shipped', '~', '.'].includes(arg)) {
          return [{ text: `ls: ${arg}: no such file or directory` }]
        }
        return [{ text: projects.map((p) => p.slug).join('  ') }]
      case 'cat': {
        const files: Record<string, string[]> = {
          focus: ['practical ai · fast web'],
          about: [profile.bio[0], profile.bio[1]],
          stack: profile.stack.map((row) => `${row.group.toLowerCase()}: ${row.items.join(', ')}`),
        }
        if (!arg) return [{ text: 'usage: cat <focus|about|stack>' }]
        return files[arg]?.map((text) => ({ text })) ?? [
          { text: `cat: ${arg}: no such file` },
        ]
      }
      case 'work':
        return projects.map((p, i) => ({
          text: `${String(i + 1).padStart(2, '0')}  ${p.slug.padEnd(14)} ${p.tagline}`,
          href: `/work/${p.slug}`,
        }))
      case 'open': {
        const project = projects.find((p) => p.slug === arg)
        if (!project) {
          return [{ text: arg ? `open: ${arg}: no such project` : 'usage: open <project>' }]
        }
        router.push(`/work/${project.slug}`)
        return [{ text: `opening /work/${project.slug} ...` }]
      }
      case 'stack':
        return profile.stack.map((row) => ({
          text: `${row.group.toLowerCase()}: ${row.items.join(', ')}`,
        }))
      case 'contact':
        return [
          { text: `mail    ${profile.email}`, href: `mailto:${profile.email}` },
          { text: `github  github.com/${profile.githubHandle}`, href: profile.github },
          { text: 'x       x.com/olayiwolabuilds', href: profile.x },
        ]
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
      case 'sudo':
        return [{ text: 'nice try.' }]
      case 'cd':
        return [{ text: 'cd: no such place - try "open <project>"' }]
      case 'exit':
        return [{ text: 'there is no exit. it is just a portfolio.' }]
      case 'rm':
        return [{ text: 'rm: refusing to delete anything from here.' }]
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
      return (
        <Link className="term-link" href={href} key={key}>
          {text}
        </Link>
      )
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

  return (
    <div
      className="term rise"
      style={{ '--d': '0.15s' } as CSSProperties}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) return
        inputRef.current?.focus()
      }}
    >
      <div className="term-head">
        <span className="head-name">
          <span className="lights" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          olly@omarchy
        </span>
        <span>zsh · {profile.timezone}</span>
      </div>
      <div className="term-body">
        <div className="term-log" ref={logRef} role="log" aria-live="polite">
          {lines.map((line, i) =>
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
            )
          )}
        </div>
        <form className="term-input-row" onSubmit={onSubmit}>
          <span className="prompt" aria-hidden>
            $
          </span>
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
