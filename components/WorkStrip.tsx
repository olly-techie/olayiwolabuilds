import { workStrip } from '@/lib/profile'
import { Reveal } from '@/components/motion'

export default function WorkStrip() {
  return (
    <section className="work-strip" aria-labelledby="strip-title">
      <div className="strip-head">
        <h2 id="strip-title">Products &amp; places</h2>
        <span>projects, teams &amp; communities</span>
      </div>
      <Reveal>
        <ul className="strip-row" data-stagger-list>
          {workStrip.map((item) => (
            <li key={item.name}>
              <a href={item.href} target="_blank" rel="noreferrer" className="strip-item">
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
