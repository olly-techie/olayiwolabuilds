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
    body: 'Workspace 4 exists on my Omarchy desktop. What happens in workspace 4 stays in workspace 4. It is private-safe, locally stored, and none of your business lol.',
    motif: 'locked',
  },
] as const

type ShotKind = Exclude<(typeof tiles)[number]['motif'], 'swarm'>

const shots: Record<ShotKind, { src: string; alt: string; caption: string }> = {
  // Real capture of Olly's Omarchy desktop — bar, dock and workspace 03.
  omarchy: {
    src: '/off-the-clock/omarchy-desktop.webp',
    alt: "Olly's real Omarchy desktop on Linux: top bar with workspaces 1 to 5, a rocket-launch wallpaper and the app dock",
    caption: 'real capture — omarchy bar, dock, workspace 03',
  },
  // Original illustration (not franchise artwork) evoking the watch-the-wall ritual.
  anime: {
    src: '/off-the-clock/anime-wall-watch.webp',
    alt: 'Original blueprint-style illustration, The Wall Watch: a scout with a long red scarf standing guard before a towering wall at sunset',
    caption: 'original illustration — the wall watch',
  },
  locked: {
    src: '/off-the-clock/workspace-04.webp',
    alt: 'Blueprint-style illustration of a locked door glowing amber and marked 04, stamped classified: workspace locked, ideas inside',
    caption: 'file no. 04 — restricted access',
  },
}

function Shot({ kind }: { kind: ShotKind }) {
  const shot = shots[kind]
  return (
    <figure className="off-shot">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={shot.src}
        alt={shot.alt}
        width={900}
        height={506}
        loading="lazy"
        decoding="async"
      />
      <figcaption>{shot.caption}</figcaption>
    </figure>
  )
}

function Visual({ kind }: { kind: (typeof tiles)[number]['motif'] }) {
  switch (kind) {
    case 'swarm':
      return <AgentPane />
    default:
      return <Shot kind={kind} />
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
