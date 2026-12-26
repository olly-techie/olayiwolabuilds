'use client'

import { useEffect, useRef, useState } from 'react'

const states = [
  { id: 'working', label: 'working', detail: 'building → verifying the small step' },
  { id: 'blocked', label: 'blocked', detail: 'waiting on a decision before continuing' },
  { id: 'idle', label: 'idle', detail: 'ready for the next task' },
  { id: 'done', label: 'done', detail: 'task complete — verified, handoff ready' },
] as const

/** Herdr-style pane cycling working / blocked / idle / done — a UI demo, not a
 *  live agent run. Cycling pauses off-screen, in hidden tabs, and under
 *  prefers-reduced-motion, so it never competes with the main thread. */
export default function AgentPane() {
  const [index, setIndex] = useState(0)
  const [reduced, setReduced] = useState(false)
  const [visible, setVisible] = useState(false)
  const [tabHidden, setTabHidden] = useState(false)
  const paneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncReduced = () => setReduced(mq.matches)
    syncReduced()
    mq.addEventListener('change', syncReduced)
    return () => mq.removeEventListener('change', syncReduced)
  }, [])

  useEffect(() => {
    const el = paneRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? false),
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const syncVisibility = () => setTabHidden(document.hidden)
    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)
    return () => document.removeEventListener('visibilitychange', syncVisibility)
  }, [])

  useEffect(() => {
    if (reduced || !visible || tabHidden) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % states.length), 2800)
    return () => window.clearInterval(id)
  }, [reduced, visible, tabHidden])

  const currentIndex = reduced ? 0 : index
  const current = states[currentIndex]
  return (
    <div
      ref={paneRef}
      className="agent-pane"
      data-state={current.id}
      aria-label="Herdr-style agent pane demo cycling working, blocked, idle and done"
    >
      <div className="agent-head">
        <span className="agent-dot" aria-hidden /> herdr · agent pane
        <span className="agent-state" aria-hidden>{current.label}</span>
      </div>
      <div className="agent-body">
        <p className="agent-line">$ {current.detail}</p>
        <div className="agent-bars" aria-hidden>
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="agent-tabs" aria-hidden>
        {states.map((s, i) => (
          <span key={s.id} className={i === currentIndex ? 'is-current' : undefined}>
            {s.label}
          </span>
        ))}
      </div>
    </div>
  )
}
