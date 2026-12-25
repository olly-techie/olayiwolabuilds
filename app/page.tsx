import type { CSSProperties } from 'react'
import { HeroAtmosphere, HeroLines, MagneticCta } from '@/components/HeroMotion'
import GitHubProof from '@/components/GitHubProof'
import ProjectCard from '@/components/ProjectCard'
import WhatIDo from '@/components/WhatIDo'
import Terminal from '@/components/Terminal'
import AgentPane from '@/components/AgentPane'
import Marquee from '@/components/Marquee'
import CopyEmail from '@/components/CopyEmail'
import Footer from '@/components/Footer'
import { copy, profile } from '@/lib/profile'
import { projects } from '@/lib/projects'
import { journey } from '@/lib/journey'

const delay = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

export default function Home() {
  return (
    <>
      <main>
        <div className="shell">
          {/* hero — verbatim brief copy */}
          <section className="hero" aria-labelledby="hero-title">
            <HeroAtmosphere />
            <div className="hero-grid" data-parallax aria-hidden="true" />
            <HeroLines delay={0}>
              <p className="kicker rise" style={delay(0)}>
                <span className="tag">▸</span> {copy.hero.eyebrow}
              </p>
            </HeroLines>
            <HeroLines delay={0.05}>
              <h1 className="hero-title rise" id="hero-title" style={delay(0.05)}>
                {copy.hero.h1}
              </h1>
            </HeroLines>
            <HeroLines delay={0.1}>
              <p className="hero-sub rise" style={delay(0.1)}>
                {copy.hero.sub}
              </p>
            </HeroLines>
            <HeroLines delay={0.15}>
              <div className="hero-actions rise" style={delay(0.15)}>
                <MagneticCta className="magnetic-wrap">
                  <a className="btn" href="#work">
                    {copy.hero.ctaPrimary}
                  </a>
                </MagneticCta>
                <MagneticCta className="magnetic-wrap">
                  <a
                    className="btn btn-ghost"
                    href={profile.bookCallUrl}
                    data-placeholder="book-a-call link"
                    title="TODO(Olly): replace with real booking link"
                  >
                    {copy.hero.ctaSecondary}
                  </a>
                </MagneticCta>
              </div>
            </HeroLines>
            <GitHubProof />
          </section>

          {/* about — verbatim brief copy */}
          <section className="section" id="about" aria-labelledby="about-title" data-wipe>
            <div className="sec-head">
              <h2 className="sec-title" id="about-title">about</h2>
              <span className="sec-meta">the short version</span>
            </div>
            <p className="about-copy">{copy.about}</p>
          </section>

          {/* selected work — screenshot + live link each */}
          <section className="section" id="work" aria-labelledby="work-title" data-wipe>
            <div className="sec-head">
              <h2 className="sec-title" id="work-title">selected work</h2>
              <span className="sec-meta">{projects.length} projects</span>
            </div>
            <div className="project-grid">
              {projects.map((project, i) => (
                <ProjectCard key={project.slug} project={project} index={i} />
              ))}
            </div>
            <div className="work-widgets">
              <Terminal />
              <AgentPane />
            </div>
          </section>

          {/* what i do — verbatim brief copy */}
          <section className="section" id="what-i-do" aria-labelledby="services-title" data-wipe>
            <div className="sec-head">
              <h2 className="sec-title" id="services-title">what i do</h2>
              <span className="sec-meta">chosen per job, not per trend</span>
            </div>
            <WhatIDo />
          </section>

          <Marquee />

          {/* journey — placeholder until Olly confirms dates */}
          <section className="section" id="journey" aria-labelledby="journey-title" data-wipe>
            <div className="sec-head">
              <h2 className="sec-title" id="journey-title">journey</h2>
              <span className="sec-meta">timeline pending</span>
            </div>
            {journey.length > 0 ? (
              <ol className="journey-list">
                {journey.map((entry) => (
                  <li key={entry.year} className="journey-item">
                    <span className="journey-year">{entry.year}</span>
                    <h3>{entry.headline}</h3>
                    <ul>
                      {entry.bullets.map((b) => <li key={b}>{b}</li>)}
                    </ul>
                    <p className="journey-honest">{entry.honestLine}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="journey-placeholder">
                <span className="shot-placeholder-tag">TODO / waiting on dates</span>
                <p>
                  Timeline format: year, headline, 3 bullets, one honest line. Dates and milestones
                  must be confirmed by Olly before publish — nothing invented here.
                </p>
              </div>
            )}
          </section>

          {/* contact — verbatim brief copy */}
          <section className="section" id="contact" aria-labelledby="contact-title" data-wipe>
            <div className="sec-head">
              <h2 className="sec-title" id="contact-title">contact</h2>
              <span className="sec-meta">{profile.status.toLowerCase()}</span>
            </div>
            <div className="contact-copy">
              <p>{copy.contact}</p>
              <div className="contact-actions">
                <CopyEmail />
                <a
                  className="btn btn-ghost"
                  href={profile.bookCallUrl}
                  data-placeholder="book-a-call link"
                  title="TODO(Olly): replace with real booking link"
                >
                  {copy.hero.ctaSecondary}
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
