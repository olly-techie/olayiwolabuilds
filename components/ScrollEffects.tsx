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

        // 8. Hero exit — the intro words separate and fade at different rates
        //     while the hero scrolls out under the signal chapter.
        const heroTitle = document.querySelector('.hero-title')
        if (heroTitle) {
          gsap
            .timeline({
              scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 25%', scrub: true },
            })
            .to(
              heroTitle.querySelectorAll('.intro-word'),
              {
                yPercent: (i) => 12 + (i % 4) * 16,
                opacity: 0.1,
                stagger: 0.04,
                ease: 'none',
              },
              0,
            )
        }

        // 9. Section titles reveal word by word, scrubbed to scroll position
        gsap.utils
          .toArray<HTMLElement>('.sec-title, .case-title')
          .forEach((title) => {
            const text = title.textContent ?? ''
            if (!text.trim() || title.dataset.scrubWords) return
            title.dataset.scrubWords = '1'
            title.textContent = ''
            const words: HTMLElement[] = []
            text.split(' ').forEach((word, i, all) => {
              const span = document.createElement('span')
              span.className = 'scrub-word'
              span.textContent = word
              title.appendChild(span)
              words.push(span)
              if (i < all.length - 1) title.appendChild(document.createTextNode(' '))
            })
            gsap.fromTo(
              words,
              { yPercent: 65, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                stagger: 0.06,
                ease: 'none',
                scrollTrigger: {
                  trigger: title,
                  start: 'top 94%',
                  end: 'top 58%',
                  scrub: true,
                },
              },
            )
          })

        // 10. Story cards drift apart horizontally as they cross the viewport
        gsap.utils.toArray<HTMLElement>('.story-list .story-layout').forEach((layout, i) => {
          const drift = i % 2 ? 2.2 : -2.2
          gsap.fromTo(
            layout,
            { xPercent: -drift },
            {
              xPercent: drift,
              ease: 'none',
              scrollTrigger: { trigger: layout, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })

        // 11. Marquee plays faster the harder the page is scrolled
        const marquee = document.querySelector<HTMLElement>('.tool-marquee-track')
        if (marquee) {
          ScrollTrigger.create({
            onUpdate: (self) => {
              const boost = Math.min(1, Math.abs(self.getVelocity()) / 2600)
              marquee.style.setProperty('--marquee-dur', `${(42 - 34 * boost).toFixed(1)}s`)
            },
          })
        }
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
