'use client'

import { forwardRef, type ComponentProps } from 'react'
import { flushSync } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type StartViewTransition = (cb: () => void) => { finished: Promise<void> }
type VTDocument = Document & { startViewTransition?: StartViewTransition }

/** Shared-element style transition where supported, graceful fallback elsewhere. */
const ViewTransitionLink = forwardRef<HTMLAnchorElement, ComponentProps<typeof Link>>(function ViewTransitionLink(
  { href, onClick, ...rest },
  ref,
) {
  const router = useRouter()
  return (
    <Link
      ref={ref}
      href={href}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        const doc = document as VTDocument
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (!doc.startViewTransition || reduced || typeof href !== 'string') return
        e.preventDefault()
        doc.startViewTransition(() => {
          flushSync(() => router.push(href))
        })
      }}
      {...rest}
    />
  )
})

export default ViewTransitionLink
