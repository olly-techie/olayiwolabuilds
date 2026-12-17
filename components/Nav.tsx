import Link from 'next/link'
import { profile } from '@/lib/profile'

export default function Nav() {
  return (
    <header className="site-header">
      <div className="shell nav">
        <Link href="/" className="brand" aria-label={`${profile.name} - home`}>
          olly<em>.</em>builds
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link href="/#work">work</Link>
          <Link href="/#stack">stack</Link>
          <Link href="/#contact">contact</Link>
          <a className="nav-cta" href={`mailto:${profile.email}`}>
            {profile.email} ↗
          </a>
        </nav>
      </div>
    </header>
  )
}
