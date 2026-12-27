'use client'

import { useEffect, useRef } from 'react'

export type ScrollShot = {
  image: string
  label: string
  line: readonly [string, string]
}

type ScrollVideoProps = {
  src: string
  poster: string
  shots: readonly ScrollShot[]
}

function swapText(el: Element, text: string) {
  if (el.textContent === text) return
  el.textContent = text
  el.classList.remove('is-swapping')
  void el.getBoundingClientRect()
  el.classList.add('is-swapping')
}

export default function ScrollVideo({ src, poster, shots }: ScrollVideoProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const shotRef = useRef<HTMLSpanElement>(null)
  const lineRef = useRef<HTMLParagraphElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const video = videoRef.current
    if (!root || !video) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // The stage is display:none below 900px and for reduced motion; fetch the
    // cut only when it can actually be scrubbed.
    if (!window.matchMedia('(min-width: 901px)').matches) return
    video.load()

    let frame = 0
    let lastShot = -1

    const render = () => {
      frame = 0
      const rect = root.getBoundingClientRect()
      const travel = Math.max(1, rect.height - window.innerHeight)
      const progress = Math.min(1, Math.max(0, -rect.top / travel))

      root.style.setProperty('--sv-progress', progress.toFixed(4))
      if (pctRef.current) {
        pctRef.current.textContent = String(Math.round(progress * 100)).padStart(2, '0')
      }

      const shotIndex = Math.min(shots.length - 1, Math.floor(progress * shots.length))
      if (shotIndex !== lastShot) {
        lastShot = shotIndex
        const shot = shots[shotIndex]
        if (labelRef.current) swapText(labelRef.current, shot.label)
        if (shotRef.current) {
          shotRef.current.textContent = `${String(shotIndex + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}`
        }
        if (lineRef.current) {
          const rows = lineRef.current.children
          if (rows[0]) swapText(rows[0], shot.line[0])
          if (rows[1]) swapText(rows[1], shot.line[1])
        }
      }

      const duration = video.duration
      if (Number.isFinite(duration) && duration > 0) {
        const target = progress * Math.max(0, duration - 0.05)
        if (Math.abs(video.currentTime - target) > 0.03) {
          try {
            video.currentTime = target
          } catch {
            // Seeking before metadata is ready is safe to skip.
          }
        }
      }
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render)
    }

    video.addEventListener('loadedmetadata', schedule)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()

    return () => {
      video.removeEventListener('loadedmetadata', schedule)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [shots])

  return (
    <div className="scroll-video" ref={rootRef}>
      <div className="scroll-video-stage">
        <video
          ref={videoRef}
          className="scroll-video-media"
          src={src}
          poster={poster}
          muted
          playsInline
          preload="none"
          tabIndex={-1}
          aria-hidden="true"
        />
        <span className="scroll-video-grain" aria-hidden="true" />
        <span className="scroll-video-vignette" aria-hidden="true" />

        <div className="art-copy">
          <p className="kicker">
            <span className="tag">▸</span> chromatic signal · <span ref={shotRef}>01 / 05</span>
          </p>
          <p className="art-band-line" ref={lineRef}>
            <span>{shots[0].line[0]}</span>
            <span>{shots[0].line[1]}</span>
          </p>
        </div>

        <div className="scroll-video-hud" aria-hidden="true">
          <span className="scroll-video-label" ref={labelRef}>
            {shots[0].label}
          </span>
          <span className="scroll-video-track">
            <i />
          </span>
          <span className="scroll-video-pct" ref={pctRef}>
            00
          </span>
        </div>
      </div>

      <div className="scroll-video-fallback">
        {shots.map((shot) => (
          <figure key={shot.image}>
            <img src={shot.image} alt={shot.label} loading="lazy" decoding="async" width={1600} height={900} />
            <figcaption>{shot.label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
