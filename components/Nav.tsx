import Link from 'next/link'
import { profile } from '@/lib/profile'

export default function Nav() {
  return (
    <header className="site-header">
      <div className="shell nav">
        <Link href="/" className="brand" aria-label={`${profile.name} - home`}>
          olayiwola<em>builds</em>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link href="/#work" scroll={false}>work</Link>
          <Link href="/#stack" scroll={false}>stack</Link>
          <Link href="/#contact" scroll={false}>contact</Link>
          <a className="nav-cta" href={`mailto:${profile.email}`}>
            {profile.email} ↗
          </a>
        </nav>
      </div>
    </header>
  )
}
