'use client'

import { useEffect } from 'react'

/** Heavy GSAP + ScrollTrigger effects, code-split and mounted only when motion
 *  is allowed. Uses transform/opacity/clip-path only. */
export default function ScrollEffects() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cleanup = () => {}
    let cancelled = false

    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })
        gsap.utils.toArray<HTMLElement>('[data-wipe]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0 0 12% 0)', opacity: 0.85 },
            {
              clipPath: 'inset(0 0 0% 0)',
              opacity: 1,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 55%', scrub: true },
            },
          )
        })
      })
      cleanup = () => ctx.revert()
    })

    return () => {
      cancelled = true
      cleanup()
    }
  }, [])

  return null
}
