import { Reveal } from '@/components/motion'
import AgentPane from '@/components/AgentPane'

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
    body: 'Away from the keyboard, anime is the reliable reset. Attack on Titan and The Seven Deadly Sins stay in rotation, and Mikasa Ackerman is number one — no contest. The queue still grows faster than I watch it.',
    motif: 'anime',
  },
  {
    tag: '03 / on the machine',
    title: 'Agent workflows',
    body: "Agent workflows running in local and cloud terminals that don't shut down when I do.",
    motif: 'swarm',
  },
  {
    tag: '04 / workspace 4',
    title: 'Do not open',
    body: 'Workspace 4 exists in on my Omarchy desktop. What happens in workspace 4 stays in workspace 4. It is private-safe, locally stored, and none of your business lol.',
    motif: 'locked',
  },
] as const

const animeQueue = [
  { name: 'Mikasa Ackerman', note: 'number one', top: true },
  { name: 'Attack on Titan', note: 'in rotation', top: false },
  { name: 'The Seven Deadly Sins', note: 'up next', top: false },
] as const

function Motif({ kind }: { kind: (typeof tiles)[number]['motif'] }) {
  switch (kind) {
    case 'locked':
      return (
        <div className="motif motif-locked" aria-hidden>
          <span className="motif-lock">04</span>
          <span className="motif-redact"><i /><i /><i /></span>
        </div>
      )
    default:
      return null
  }
}

function Visual({ kind }: { kind: (typeof tiles)[number]['motif'] }) {
  switch (kind) {
    case 'omarchy':
      // Real capture of Olly's Omarchy desktop — bar, dock and workspace 03.
      return (
        <figure className="off-shot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/off-the-clock/omarchy-desktop.webp"
            alt="Olly's real Omarchy desktop on Linux: top bar with workspaces 1 to 5, a rocket-launch wallpaper and the app dock"
            width={900}
            height={506}
            loading="lazy"
            decoding="async"
          />
          <figcaption>real capture — omarchy bar, dock, workspace 03</figcaption>
        </figure>
      )
    case 'anime':
      // Plain queue list naming favourites — no show artwork.
      return (
        <div className="off-queuebox">
          <ol className="anime-queue">
            {animeQueue.map((item, i) => (
              <li key={item.name} className={item.top ? 'is-top' : undefined}>
                <span className="anime-idx">{String(i + 1).padStart(2, '0')}</span>
                <span className="anime-name">{item.name}</span>
                <span className="anime-note">{item.note}</span>
              </li>
            ))}
          </ol>
        </div>
      )
    case 'swarm':
      return <AgentPane />
    case 'locked':
      return (
        <div className="off-motif"><Motif kind={kind} /></div>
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
              <Visual kind={tile.motif} />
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
