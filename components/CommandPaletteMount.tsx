'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

const CommandPalette = dynamic(() => import('@/components/CommandPalette'), { ssr: false })

export default function CommandPaletteMount() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      }
    }
    const onOpen = () => setOpen(true)
    document.addEventListener('keydown', onKey)
    window.addEventListener('pingix:open-palette', onOpen)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('pingix:open-palette', onOpen)
    }
  }, [])

  if (!open) return null
  return <CommandPalette onClose={() => setOpen(false)} />
}
