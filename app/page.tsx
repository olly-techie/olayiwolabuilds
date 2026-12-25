import type { CSSProperties } from 'react'
import Terminal from '@/components/Terminal'
import WorkList from '@/components/WorkList'
import WhatIDo from '@/components/WhatIDo'
import StackTable from '@/components/StackTable'
import Footer from '@/components/Footer'
// import ScrollVideo from '@/components/ScrollVideo'
import { profile } from '@/lib/profile'
import { projects } from '@/lib/projects'
// import { media, shots } from '@/lib/media'

const delay = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

export default function Home() {
  return (
    <>
      <main>
        <div className="shell">
          {/* hero */}
          <section className="hero">
            <div>
              <p className="kicker rise" style={delay(0)}>
                <span className="tag">▸</span> software engineer / ai product builder
              </p>
              <h1 className="hero-title rise" style={delay(0.05)}>
                <span>Olayiwola</span>
                <span>
                  <em>Abdullah</em>
                </span>
              </h1>
              <p className="hero-sub rise" style={delay(0.1)}>
                {profile.bio[0]} {projects.length} products shipped so far, from fast websites to practical AI,
                all built on <strong>Linux</strong>, my daily driver.
              </p>
              <div className="hero-actions rise" style={delay(0.15)}>
                <a className="btn" href={`mailto:${profile.email}`}>
                  Say hello
                </a>
                <a className="btn btn-ghost" href="#work">
                  See the work
                </a>
              </div>
              
            </div>
      
          </section>

          {/* scroll-scrubbed motion band — parked for now
          <section className="art-band" id="signal" aria-label="Chromatic signal motion study">
            <ScrollVideo src={media.motion.src} poster={media.motion.poster} shots={shots} />
          </section>
          */}

          {/* about */}
          <section className="section" id="about" aria-labelledby="about-title">
            <div className="sec-head">
              <h2 className="sec-title" id="about-title">
                about
              </h2>
              <span className="sec-meta">the short version</span>
            </div>
            <div className="split">
              <div>
                <p className="big-line">
                  I build things people
                  <br />
                  actually enjoy using.
                </p>
              </div>
              <div className="split-side">
                <p>
                  {profile.bio[1]} Right now I&apos;m building{' '}
                  <a className="mail-link" href={profile.lab} target="_blank" rel="noreferrer">
                    Aqinode
                  </a>
                  , a platform for testing AI ideas in production and turning the good ones into
                  useful products.
                </p>
              </div>
            </div>
          </section>

          {/* what i do */}
          <section className="section" id="services" aria-labelledby="services-title">
            <div className="sec-head">
              <h2 className="sec-title" id="services-title">
                what i do
              </h2>
              <span className="sec-meta">chosen per job, not per trend</span>
            </div>
            <WhatIDo />
          </section>

          {/* work */}
          <section className="section" id="work" aria-labelledby="work-title">
            <div className="sec-head">
              <h2 className="sec-title" id="work-title">
                selected work
              </h2>
              <span className="sec-meta">
                {String(projects.length).padStart(2, '0')} projects / case studies inside
              </span>
            </div>
            <WorkList />
          </section>

          {/* stack */}
          <section className="section" id="stack" aria-labelledby="stack-title">
            <div className="sec-head">
              <h2 className="sec-title" id="stack-title">
                stack
              </h2>
              <span className="sec-meta">chosen per job, not per trend</span>
            </div>
            <StackTable />
          </section>

          {/* contact */}
          <section className="section" id="contact" aria-labelledby="contact-title">
            <div className="sec-head">
              <h2 className="sec-title" id="contact-title">
                contact
              </h2>
              <span className="sec-meta">{profile.status.toLowerCase()}</span>
            </div>
            <div className="split">
              <p className="big-line">
                Have an idea
                <br />
                worth shipping?
              </p>
              <div className="split-side">
                <p>
                  Fast sites, practical AI, or something in between. If it solves a real problem,
                  I&apos;m interested.
                </p>
                <a className="mail-link" href={`mailto:${profile.email}`}>
                  {profile.email} ↗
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
