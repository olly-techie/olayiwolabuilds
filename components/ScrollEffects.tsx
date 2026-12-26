'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

/** Global scroll-progress bar + GSAP ScrollTrigger choreography.
 *  Re-binds cleanly on route change, respects prefers-reduced-motion,
 *  and animates transform/opacity/custom properties only (no layout thrash). */
export default function ScrollEffects() {
  const pathname = usePathname()
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cleanup = () => {}
    let cancelled = false

    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)

      const ctx = gsap.context(() => {
        // 1. Top reading/scroll progress bar
        if (barRef.current) {
          gsap.fromTo(
            barRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: document.documentElement,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.15,
              },
            },
          )
        }

        // 2. Hero grid & visual scroll depth parallax
        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -5 },
            {
              yPercent: 7,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })

        gsap.utils.toArray<HTMLElement>('[data-hero-visual]').forEach((el) => {
          gsap.to(el, {
            y: 44,
            scale: 0.975,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('section') ?? el,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          })
        })

        // 3. Deeper blueprint / screenshot parallax inside frames
        gsap.utils.toArray<HTMLElement>('[data-parallax-shot]').forEach((el) => {
          gsap.fromTo(
            el,
            { '--scroll-y': '-18px' },
            {
              '--scroll-y': '18px',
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

        // 4. Section header slide + fade reveals
        gsap.utils.toArray<HTMLElement>('[data-head-reveal]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                toggleActions: 'play none none none',
                once: true,
              },
            },
          )
        })

        // 5. Staggered list items (e.g. Right now timeline, work strip)
        gsap.utils.toArray<HTMLElement>('[data-stagger-list]').forEach((list) => {
          const items = Array.from(list.children) as HTMLElement[]
          if (!items.length) return
          gsap.fromTo(
            items,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.08,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: list,
                start: 'top 88%',
                toggleActions: 'play none none none',
                once: true,
              },
            },
          )
        })

        // 6. Scroll-linked horizontal drift (marquee / subtle bands)
        gsap.utils.toArray<HTMLElement>('[data-scrub-x]').forEach((el) => {
          gsap.fromTo(
            el,
            { xPercent: -3 },
            {
              xPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          )
        })

        // 7. Gentle section wipe
        gsap.utils.toArray<HTMLElement>('[data-wipe]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0 0 6% 0)', opacity: 0.9 },
            {
              clipPath: 'inset(0 0 0% 0)',
              opacity: 1,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 58%', scrub: true },
            },
          )
        })
      })

      ScrollTrigger.refresh()
      cleanup = () => ctx.revert()
    })

    return () => {
      cancelled = true
      cleanup()
    }
  }, [pathname])

  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />
}
