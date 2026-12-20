import Link from 'next/link'
import { projects } from '@/lib/projects'

export default function WorkList() {
  return (
    <div className="work-list">
      {projects.map((project, i) => (
        <Link key={project.slug} href={`/work/${project.slug}`} className="work-row">
          <span className="work-index">{String(i + 1).padStart(2, '0')}</span>
          {project.image && (
            <span className="work-thumb">
              <img src={project.image} alt={project.name} loading="lazy" />
            </span>
          )}
          <span>
            <span className="work-name">{project.name}</span>
            <span className="work-summary">{project.summary}</span>
            <span className="work-chips">
              {project.stack.map((item) => (
                <span className="chip" key={item}>
                  {item}
                </span>
              ))}
            </span>
          </span>
          <span className="work-arrow" aria-hidden>
            ↗
          </span>
        </Link>
      ))}
    </div>
  )
}
