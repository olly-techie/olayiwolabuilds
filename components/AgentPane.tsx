'use client'

import { useEffect, useState } from 'react'

const states = [
  { id: 'working', label: 'working', detail: 'orient → plan → small verified step' },
  { id: 'blocked', label: 'blocked', detail: 'waiting on a decision before continuing' },
  { id: 'idle', label: 'idle', detail: 'ready for the next task' },
] as const

/** Honest UI demo of agent states — not a live agent run. */
export default function AgentPane() {
  const [index, setIndex] = useState(0)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    if (mq.matches) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % states.length), 3200)
    return () => window.clearInterval(id)
  }, [])

  const current = states[reduced ? 0 : index]
  return (
    <div className="agent-pane" data-state={current.id} aria-label="Agent pane state demo">
      <div className="agent-head">
        <span className="agent-dot" aria-hidden /> agent-pane demo
        <span className="agent-state">{current.label}</span>
      </div>
      <div className="agent-body">
        <p className="agent-line">$ {current.detail}</p>
        <div className="agent-bars" aria-hidden>
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="agent-tabs" aria-hidden>
        {states.map((s, i) => (
          <span key={s.id} className={i === index || reduced ? 'is-current' : undefined}>
            {s.label}
          </span>
        ))}
      </div>
    </div>
  )
}
