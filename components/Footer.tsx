import { copy, profile } from '@/lib/profile'
import LocalTime from '@/components/LocalTime'
import CopyEmail from '@/components/CopyEmail'
import CurrentYear from '@/components/CurrentYear'
import { FacebookIcon, GithubIcon, XIcon } from '@/components/SocialIcons'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <div className="footer-cta" id="contact">
        <p className="eyebrow">say hello</p>
        <h2>Building something worth caring about?</h2>
        <p className="footer-sub">{copy.contact}</p>
        <div className="footer-actions">
          <a className="btn btn-dark" href={profile.bookCallUrl}>{copy.hero.ctaSecondary} <span aria-hidden>↗</span></a>
          <CopyEmail />
        </div>
      </div>
      <div className="footer-bottom">
        <span>© <CurrentYear initialYear={year} /> {profile.name} · {copy.signoff}</span>
        <span className="footer-links">
          <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub"><GithubIcon /></a>
          <a href={profile.x} target="_blank" rel="noreferrer" aria-label="X" title="X"><XIcon /></a>
          <a href={profile.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook"><FacebookIcon /></a>
          {/* plain anchor: feed.xml is a file, not a client route (Link prefetches a 404 RSC payload) */}
          <a href="/writing/feed.xml" title="RSS">RSS</a>
        </span>
        <span>built on linux · <LocalTime /> in lagos</span>
      </div>
    </footer>
  )
}
