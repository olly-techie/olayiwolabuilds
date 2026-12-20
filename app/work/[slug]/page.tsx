import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import { profile } from '@/lib/profile'
import { getProject, projects } from '@/lib/projects'

type PageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return { title: 'Not found' }
  return {
    title: project.name,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: project.name,
      description: project.summary,
      url: `/work/${project.slug}`,
      type: 'article',
    },
  }
}

export default async function CaseStudy({ params }: PageProps) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const index = projects.findIndex((p) => p.slug === project.slug)
  const next = projects[(index + 1) % projects.length]
  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <>
      <main className="shell case">
        <Link href="/#work" className="case-back">
          ← all work
        </Link>

        <header>
          <p className="case-kicker">
            case study {pad(index + 1)} / {pad(projects.length)} ·{' '}
            <span className="tag">status: {project.status.toLowerCase()}</span>
          </p>
          <h1 className="case-title">{project.name}</h1>
          <p className="case-tagline">{project.tagline}.</p>
        </header>

        {project.image && (
          <div className="case-image">
            <img src={project.image} alt={project.name} />
          </div>
        )}

        <dl className="case-meta">
          <div>
            <dt>role</dt>
            <dd>built end to end</dd>
          </div>
          <div>
            <dt>stack</dt>
            <dd>{project.stack.join(', ')}</dd>
          </div>
          <div>
            <dt>status</dt>
            <dd>{project.status.toLowerCase()}</dd>
          </div>
          <div>
            <dt>link</dt>
            <dd>
              {project.url ? (
                <a href={project.url} target="_blank" rel="noreferrer">
                  {project.url.replace(/^https?:\/\//, '')}
                </a>
              ) : (
                <a href={profile.github} target="_blank" rel="noreferrer">
                  github.com/{profile.githubHandle}
                </a>
              )}
            </dd>
          </div>
        </dl>

        <section className="case-section" aria-labelledby="problem">
          <h2 id="problem">problem</h2>
          <div className="case-body">
            <p>{project.problem}</p>
          </div>
        </section>

        <section className="case-section" aria-labelledby="build">
          <h2 id="build">build</h2>
          <div className="case-body">
            {project.build.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="case-section" aria-labelledby="ships">
          <h2 id="ships">what ships</h2>
          <ul className="case-ships">
            {project.ships.map((item) => (
              <li key={item.slice(0, 32)}>{item}</li>
            ))}
          </ul>
        </section>

        <Link href={`/work/${next.slug}`} className="case-next">
          <span className="label">next project</span>
          <span className="name">
            {next.name} <span aria-hidden>→</span>
          </span>
        </Link>
      </main>
      <Footer />
    </>
  )
}
