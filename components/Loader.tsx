'use client'

import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'
import { profile } from '@/lib/profile'

type Phase = 'loading' | 'complete' | 'exit' | 'gone'

const COMPLETE_BEAT_MS = 300
const EXIT_MS = 650

function statusFor(percent: number): string {
  if (percent >= 100) return 'ready'
  if (percent < 35) return 'booting olly@omarchy'
  if (percent < 70) return 'loading selected work'
  return 'warming up the terminal'
}

export default function Loader() {
  // Rendered on the server too, so the first paint is already covered by the
  // loader while hydration catches up. No-JS visits hide it via the
  // <noscript> style in app/layout.tsx; reduced-motion hides it in CSS.
  const [percent, setPercent] = useState(0)
  const [phase, setPhase] = useState<Phase>('loading')

  useEffect(() => {
    const root = document.documentElement
    // Skip paths, inherited from the old portfolio's provider: ?noloader for
    // dev/QA, and reduced-motion visitors get no theater at all. Both must
    // still release the gated hero animations.
    const params = new URLSearchParams(window.location.search)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (params.has('noloader') || reduced) {
      root.dataset.loaded = 'true'
      setPhase('gone')
      return
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Fake-but-fast ramp, like the old setProgress: tick up to 91% while the
    // window is still loading, then run to 100 once it actually arrives.
    let released = document.readyState === 'complete'
    const onLoad = () => {
      released = true
    }
    window.addEventListener('load', onLoad)

    let value = 0
    let completeTimer: number | undefined
    let exitTimer: number | undefined

    const id = window.setInterval(() => {
      const cap = released ? 100 : 91
      if (value < cap) {
        value = Math.min(cap, value + 2 + Math.floor(Math.random() * 5))
        setPercent(value)
      }
      if (value >= 100) {
        window.clearInterval(id)
        setPhase('complete')
        completeTimer = window.setTimeout(() => {
          setPhase('exit')
          // Release the hero entrance as the curtain starts to lift.
          root.dataset.loaded = 'true'
          document.body.style.overflow = prevOverflow
          exitTimer = window.setTimeout(() => setPhase('gone'), EXIT_MS)
        }, COMPLETE_BEAT_MS)
      }
    }, 50)

    return () => {
      window.clearInterval(id)
      if (completeTimer) window.clearTimeout(completeTimer)
      if (exitTimer) window.clearTimeout(exitTimer)
      window.removeEventListener('load', onLoad)
      document.body.style.overflow = prevOverflow
      delete root.dataset.loaded
    }
  }, [])

  if (phase === 'gone') return null

  // Mouse-follow glow inside the panel, from the old loader's hover blob.
  function onMouseMove(e: MouseEvent<HTMLDivElement>) {
    const target = e.currentTarget
    const rect = target.getBoundingClientRect()
    target.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
    target.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
  }

  const complete = phase !== 'loading'

  return (
    <div className={`loader${phase === 'exit' ? ' is-exit' : ''}`} aria-hidden={phase === 'exit'}>
      <div className="loader-marquee" aria-hidden="true">
        <div className="loader-marquee-track">
          {[0, 1].map((copy) => (
            <span className="loader-marquee-chunk" key={copy}>
              Software Engineer · AI Product Builder · Software Engineer · AI Product Builder ·{' '}
            </span>
          ))}
        </div>
      </div>
      <div className="loader-inner">
        <div className="loader-head">
          <span className="brand">
            olly<em>.</em>builds
          </span>
          <span className="loader-head-meta">
            <span className="loader-live-dot" aria-hidden /> system booting ·{' '}
            {profile.timezone.toLowerCase()}
          </span>
        </div>
        <div className="loader-center">
          <p className="loader-kicker">
            <span className="tag">$</span> olly@omarchy — boot sequence
          </p>
          <div className="loader-panel" onMouseMove={onMouseMove}>
            <div className="loader-panel-row">
              <span className={complete ? 'loader-welcome' : 'loader-label'} key={complete ? 'welcome' : 'loading'}>
                {complete ? 'welcome' : 'loading'}
              </span>
              <span className="loader-percent" aria-hidden="true">
                {String(percent).padStart(3, '0')}%<span className="cursor" aria-hidden />
              </span>
            </div>
            <div
              className="loader-track"
              role="progressbar"
              aria-label="Loading portfolio"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <div className="loader-fill" style={{ width: `${percent}%` }} />
            </div>
            <p className="loader-status">
              <span className="prompt" aria-hidden>
                $
              </span>{' '}
              {statusFor(percent)}
            </p>
          </div>
          <div className="loader-foot">
            <span>{profile.name.toLowerCase()}</span>
            <span>portfolio / {new Date().getFullYear()}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
