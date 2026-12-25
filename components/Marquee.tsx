import { profile } from '@/lib/profile'

export default function Marquee() {
  return (
    <div className="tool-marquee" aria-label="Tools">
      <div className="tool-marquee-track">
        {[0, 1].map((copy) => (
          <div className="tool-marquee-chunk" key={copy} aria-hidden={copy === 1}>
            {profile.tools.map((tool) => (
              <span className="tool-chip" key={`${copy}-${tool}`}>
                {tool}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
