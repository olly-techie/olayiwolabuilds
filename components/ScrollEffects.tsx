'use client'

import { useEffect } from 'react'

/** Parallax + subtle section wipes, code-split and mounted only when motion is
 *  allowed. Animates transform/opacity/custom properties only, never layout. */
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
        gsap.utils.toArray<HTMLElement>('[data-parallax-shot]').forEach((el) => {
          gsap.fromTo(
            el,
            { '--scroll-y': '-10px' },
            {
              '--scroll-y': '10px',
              ease: 'none',
              scrollTrigger: {
                trigger: el.closest('figure') ?? el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          )
        })
        gsap.utils.toArray<HTMLElement>('[data-wipe]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0 0 8% 0)', opacity: 0.9 },
            {
              clipPath: 'inset(0 0 0% 0)',
              opacity: 1,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 60%', scrub: true },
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
