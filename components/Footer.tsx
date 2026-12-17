import { profile } from '@/lib/profile'
import LocalTime from '@/components/LocalTime'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <span>© {year} {profile.name}</span>
        <span className="footer-links">
          <a href={profile.github} target="_blank" rel="noreferrer">
            github
          </a>
          <a href={profile.x} target="_blank" rel="noreferrer">
            x
          </a>
          <a href={profile.facebook} target="_blank" rel="noreferrer">
            facebook
          </a>
        </span>
        <span>
          built on linux · next.js + pnpm · <LocalTime />
        </span>
      </div>
    </footer>
  )
}
