'use client'

import { useEffect, useState } from 'react'

/** Renders the copyright year, starting from the build year and syncing to the client's current year. */
export default function CurrentYear({ initialYear }: { initialYear: number }) {
  const [year, setYear] = useState(initialYear)

  useEffect(() => {
    const update = () => setYear(new Date().getFullYear())
    update()

    const id = setInterval(update, 60_000)
    return () => clearInterval(id)
  }, [])

  return <>{year}</>
}
