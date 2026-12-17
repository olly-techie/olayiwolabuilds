'use client'

import { useEffect, useState } from 'react'
import { profile } from '@/lib/profile'

export default function LocalTime() {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: profile.clockZone,
      }).format(new Date())

    setTime(format())
    const id = setInterval(() => setTime(format()), 30_000)
    return () => clearInterval(id)
  }, [])

  return (
    <span className="footer-clock" suppressHydrationWarning>
      {time ?? '--:--'} {profile.timezone}
    </span>
  )
}
