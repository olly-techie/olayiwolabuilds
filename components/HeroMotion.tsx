'use client'

import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Magnetic } from '@/components/motion'

const line = {
  hidden: { opacity: 0, y: 18 },
  show: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay, ease: [0.2, 0.7, 0.2, 1] as const } }),
}

export function HeroLines({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduced = useReducedMotion()
  if (reduced) return <>{children}</>
  return (
    <motion.div custom={delay} variants={line} initial="hidden" animate="show">
      {children}
    </motion.div>
  )
}

/** Cursor glow + blueprint grid parallax via CSS vars (transform/opacity only). */
export function HeroAtmosphere() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const el = ref.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        el.style.setProperty('--glow-x', `${e.clientX - rect.left}px`)
        el.style.setProperty('--glow-y', `${e.clientY - rect.top}px`)
        el.style.setProperty('--grid-x', `${(e.clientX - rect.left - rect.width / 2) * -0.012}px`)
        el.style.setProperty('--grid-y', `${(e.clientY - rect.top - rect.height / 2) * -0.012}px`)
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [reduced])

  return <div ref={ref} className="hero-atmosphere" aria-hidden="true" data-reduced={reduced ? 'true' : undefined} />
}

export function MagneticCta({ children, className }: { children: ReactNode; className?: string }) {
  return <Magnetic className={className}>{children}</Magnetic>
}
