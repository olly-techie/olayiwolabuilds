import type { CSSProperties } from 'react'
import { HeroAtmosphere, MagneticCta } from '@/components/HeroMotion'
import GitHubProof from '@/components/GitHubProof'
import ScrollSequence from '@/components/ScrollSequence'
import WorkStrip from '@/components/WorkStrip'
import PinnedProjects from '@/components/PinnedProjects'
import OffTheClock from '@/components/OffTheClock'
import WritingList from '@/components/WritingList'
import Vault from '@/components/Vault'
import WhatIDo from '@/components/WhatIDo'
import StackTable from '@/components/StackTable'
import Marquee from '@/components/Marquee'
import Footer from '@/components/Footer'
import { Reveal } from '@/components/motion'
import ViewTransitionLink from '@/components/ViewTransitionLink'
import { copy, profile } from '@/lib/profile'
import { projects } from '@/lib/projects'
import { now } from '@/lib/journey'

const style = (vars: Record<string, string>) => vars as CSSProperties

/** Word-level staggered reveal — CSS transform/opacity only. */
function Words({ text, start = 0, step = 42 }: { text: string; start?: number; step?: number }) {
  return (
    <>
      {text.split(' ').map((word, i, all) => (
        <span className="intro-word" key={`${word}-${i}`} style={style({ '--d': `${start + i * step}ms` })}>
          {word}
          {i < all.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </>
  )
}

const [nameLine, ...positionWords] = copy.hero.h1.split('. ')
const positionLine = positionWords.join('. ')

export default function Home() {
  return (
    <>
      <main className="content">
        {/* hero — huge name/positioning, philosophy, personality, availability, scroll cue */}
        <section className="hero" aria-labelledby="hero-title">
          <HeroAtmosphere />
          <div className="hero-grid" data-parallax aria-hidden="true" />

          <div className="hero-main">
          <div className="hero-copy">
      
          <h1 className="hero-title" id="hero-title">
            <span className="hero-name rise" style={style({ '--d': '60ms' })}>
              <Words text={`${nameLine}.`} start={60} step={50} />
            </span>
            <span className="hero-position">
              <Words text={positionLine} start={180} step={38} />
            </span>
          </h1>

          <p className="hero-philosophy rise" style={style({ '--d': '420ms' })}>
            {copy.philosophy}
          </p>

          <div className="hero-meta rise" style={style({ '--d': '480ms' })}>
            <p className="hero-sub">{copy.hero.sub}</p>
            <p className="hero-personality">
              <span className="personality-badge">linux / omarchy</span>
              {copy.personality}
            </p>
          </div>

          <div className="hero-actions rise" style={style({ '--d': '540ms' })}>
            <MagneticCta className="magnetic-wrap">
              <a className="btn btn-dark" href="#work">{copy.hero.ctaPrimary} <span aria-hidden>↓</span></a>
            </MagneticCta>
            <MagneticCta className="magnetic-wrap">
              <a className="btn btn-line" href={profile.bookCallUrl}>{copy.hero.ctaSecondary} <span aria-hidden>↗</span></a>
            </MagneticCta>
          </div>

          <GitHubProof />
          </div>

          <aside className="hero-visual rise" style={style({ '--d': '360ms' })} aria-label="Pingix product preview" data-hero-visual>
            <div className="hero-shot-frame">
              <div className="hero-shot-bar">
                <span className="bp-lights" aria-hidden><i /><i /><i /></span>
                <span>pingix.aqinode.com.ng</span>
                <span className="bp-fig">live</span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/work/aqinode-pingix.png"
                alt="Pingix landing page: Make your site hard to miss"
                width={1366}
                height={768}
                fetchPriority="high"
                decoding="async"
                className="hero-shot-img"
              />
            </div>
            <p className="hero-shot-caption">
              pingix — make your site hard to miss{' '}
              <a href="https://pingix.aqinode.com.ng" target="_blank" rel="noreferrer">
                open ↗
              </a>
            </p>
            <div className="hero-visual-stats">
              <a className="hero-stat" href="https://pingix.aqinode.com.ng" target="_blank" rel="noreferrer">
                <strong>Pingix</strong>
                <span>live today · free audit, 10 pages</span>
              </a>
              <a className="hero-stat" href="https://aqinode.com.ng" target="_blank" rel="noreferrer">
                <strong>Aqinode</strong>
                <span>the AI layer, built in Nigeria</span>
              </a>
            </div>
          </aside>
          </div>

          <a className="scroll-cue" href="#work">
            <span>scroll to explore</span>
            <span aria-hidden>↓</span>
          </a>
        </section>

        {/* chapter — sticky scroll-scrubbed signal sequence */}
        <ScrollSequence />

        {/* products & places */}
        <WorkStrip />

        {/* pinned GitHub projects — public repos synced in pin order, live-hydrated from GitHub API */}
        <section className="section" id="work" aria-labelledby="work-title">
          <div className="sec-head" data-head-reveal>
            <div>
              <p className="eyebrow">pinned on github</p>
              <h2 className="sec-title" id="work-title">Work worth showing.</h2>
            </div>
            <span className="sec-meta">{String(projects.length).padStart(2, '0')} projects</span>
          </div>
          <p className="section-lede">
            Public open-source and Linux projects synced from{' '}
            <a href={profile.github} target="_blank" rel="noreferrer">
              github.com/{profile.githubHandle} ↗
            </a>
            {' '}in pin order — with live language, stars, and last push. Client-facing products Pingix and Aqinode stay up top.
          </p>
          <PinnedProjects />
        </section>

        {/* personality */}
        <OffTheClock />

        {/* essays / notes */}
        <section className="section" id="writing" aria-labelledby="writing-title">
          <div className="sec-head" data-head-reveal>
            <div>
              <p className="eyebrow">how i think</p>
              <h2 className="sec-title" id="writing-title">Notes, out loud.</h2>
            </div>
            <ViewTransitionLink href="/writing" className="sec-link">All writing <span aria-hidden>→</span></ViewTransitionLink>
          </div>
          <p className="section-lede">On the first impression, the last 10%, building on Linux, and agents that talk to each other.</p>
          <Reveal><WritingList compact /></Reveal>
        </section>

        {/* about — first/last 10% philosophy + confirmed present-tense timeline */}
        <section className="section" id="about" aria-labelledby="about-title" data-wipe>
          <div className="sec-head" data-head-reveal>
            <div>
              <p className="eyebrow">a little about me</p>
              <h2 className="sec-title" id="about-title">First impression, last 10%.</h2>
            </div>
            <span className="sec-meta">{profile.shortName} · {profile.timezone}</span>
          </div>
          <div className="about-layout">
            <div className="about-quote">
              {copy.aboutParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="about-side">
              <h3>Right now</h3>
              <ol className="now-list" data-stagger-list>
                {now.map((entry) => (
                  <li key={entry.label}>
                    <span className="now-label">{entry.label}</span>
                    <p>{entry.detail}</p>
                    {entry.href && <a href={entry.href} target="_blank" rel="noreferrer">visit <span aria-hidden>↗</span></a>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="about-columns">
            <div>
              <h3 className="sub-heading">What I do</h3>
              <WhatIDo />
            </div>
            <div>
              <h3 className="sub-heading">Tools of the trade</h3>
              <StackTable />
            </div>
          </div>
        </section>

        <div data-scrub-x>
          <Marquee />
        </div>

        {/* resources + interactive dev-os slice */}
        <Vault />
      </main>
      <Footer />
    </>
  )
}
