import Link from 'next/link'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'

export default function NotFound() {
  return (
    <>
      <Nav />
      <main className="shell notfound">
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
