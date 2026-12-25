import { workStrip } from '@/lib/profile'
import { Reveal } from '@/components/motion'

function Mark({ i }: { i: number }) {
  const shapes = [
    <g key="0"><rect x="2" y="2" width="16" height="16" rx="4" /><circle cx="10" cy="10" r="3.5" fill="var(--ink)" stroke="none" /></g>,
    <g key="1"><circle cx="10" cy="10" r="8" /><path d="M2 10h16M10 2v16" /></g>,
    <g key="2"><rect x="2" y="2" width="7" height="7" /><rect x="11" y="2" width="7" height="7" /><rect x="2" y="11" width="7" height="7" /><rect x="11" y="11" width="7" height="7" /></g>,
    <g key="3"><path d="M10 2 18 17H2Z" /><circle cx="10" cy="12" r="2" fill="var(--ink)" stroke="none" /></g>,
    <g key="4"><path d="M3 10h14M10 3v14M5 5l10 10M15 5 5 15" /></g>,
  ]
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      {shapes[i % shapes.length]}
    </svg>
  )
}

export default function WorkStrip() {
  return (
    <section className="work-strip" aria-labelledby="strip-title">
      <div className="strip-head">
        <h2 id="strip-title">Products &amp; places</h2>
        <span>projects, teams &amp; communities</span>
      </div>
      <Reveal>
        <ul className="strip-row">
          {workStrip.map((item, i) => (
            <li key={item.name}>
              <a href={item.href} target="_blank" rel="noreferrer" className="strip-item">
                <Mark i={i} />
                <span className="strip-name">{item.name}</span>
                <span className="strip-note">{item.note}</span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
