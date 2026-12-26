import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return (
    <>
      <main className="content notfound">
        <p className="code">404 / not found</p>
        <h1>Nothing here.</h1>
        <p>The page you asked for doesn&apos;t exist. The work does, though.</p>
        <p>
          <Link className="mail-link" href="/">
            ← back to the portfolio
          </Link>
        </p>
      </main>
      <Footer />
    </>
  )
}
