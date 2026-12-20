'use client'

import { useEffect, useState } from 'react'
import { ReactLenis } from 'lenis/react'
import 'lenis/dist/lenis.css'

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [reduced, setReduced] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onMotionChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onMotionChange)

    if (root.dataset.loaded) setReady(true)
    const obs = new MutationObserver(() => {
      if (root.dataset.loaded) setReady(true)
    })
    obs.observe(root, { attributes: true, attributeFilter: ['data-loaded'] })

    return () => {
      mq.removeEventListener('change', onMotionChange)
      obs.disconnect()
    }
  }, [])

  if (reduced || !ready) return <>{children}</>

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        duration: 1.2,
        smoothWheel: true,
        anchors: true,
        autoRaf: true,
      }}
    >
      {children}
    </ReactLenis>
  )
}