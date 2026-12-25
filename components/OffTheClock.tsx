import { Reveal } from '@/components/motion'

const tiles = [
  {
    tag: '01 / desktop',
    title: 'Omarchy & Linux',
    body: 'Daily-driving Omarchy. My desktop is a workshop, not a showroom — the terminal stays one shortcut away, and everything is tuned for building.',
    motif: 'omarchy',
  },
  {
    tag: '02 / off screen',
    title: 'Anime',
    body: 'Away from the keyboard, anime is the reliable reset. No hot takes, just a queue that keeps growing faster than I watch it.',
    motif: 'anime',
  },
  {
    tag: '03 / on the machine',
    title: 'Free-agent swarm',
    body: 'A swarm of free coding agents running in local terminals, passing context through Aqilink instead of routing every thought through me.',
    motif: 'swarm',
  },
  {
    tag: '04 / workspace 4',
    title: 'Do not open',
    body: 'Workspace 4 exists in the Dev OS desktop. What happens in workspace 4 stays in workspace 4. It is private-safe, locally stored, and none of your business.',
    motif: 'locked',
  },
] as const

function Motif({ kind }: { kind: (typeof tiles)[number]['motif'] }) {
  switch (kind) {
    case 'omarchy':
      return (
        <div className="motif motif-desktop" aria-hidden>
          <span className="motif-bar"><i /><i /><i /></span>
          <div className="motif-windows"><span /><span /></div>
        </div>
      )
    case 'anime':
      return (
        <div className="motif motif-anime" aria-hidden>
          <span className="motif-play">▶</span>
          <span className="motif-frame"><i /><i /><i /></span>
        </div>
      )
    case 'swarm':
      return (
        <div className="motif motif-swarm" aria-hidden>
          <span className="motif-node is-center" />
          <span className="motif-node is-a" />
          <span className="motif-node is-b" />
          <span className="motif-node is-c" />
          <svg viewBox="0 0 200 90" preserveAspectRatio="none"><path d="M100 45 L30 18 M100 45 L170 18 M100 45 L170 72 M100 45 L30 72" /></svg>
        </div>
      )
    case 'locked':
      return (
        <div className="motif motif-locked" aria-hidden>
          <span className="motif-lock">04</span>
          <span className="motif-redact"><i /><i /><i /></span>
        </div>
      )
  }
}

export default function OffTheClock() {
  return (
    <section className="section" id="off-the-clock" aria-labelledby="off-title">
      <div className="sec-head">
        <div>
          <p className="eyebrow">beyond the build</p>
          <h2 className="sec-title" id="off-title">Off the clock</h2>
        </div>
        <span className="sec-meta">the human part</span>
      </div>
      <div className="off-grid">
        {tiles.map((tile, i) => (
          <Reveal key={tile.title} delay={i * 0.05}>
            <article className="off-card">
              <div className="off-motif"><Motif kind={tile.motif} /></div>
              <p className="off-tag">{tile.tag}</p>
              <h3>{tile.title}</h3>
              <p className="off-body">{tile.body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
