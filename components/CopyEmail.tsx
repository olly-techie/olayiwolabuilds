'use client'

import { useEffect, useRef, useState } from 'react'
import { profile } from '@/lib/profile'

export default function CopyEmail() {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <span className="copy-email-wrap">
      <a className="mail-link" href={`mailto:${profile.email}`}>
        {profile.email} ↗
      </a>
      <button type="button" className="copy-email-btn" onClick={copy} aria-label="Copy email address">
        copy
      </button>
      <span className={`copy-toast${copied ? ' is-visible' : ''}`} role="status" aria-live="polite">
        {copied ? 'copied to clipboard' : ''}
      </span>
    </span>
  )
}
