import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import ViewTransitionLink from '@/components/ViewTransitionLink'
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
        <ViewTransitionLink href="/#work" className="case-back">
          ← all work
        </ViewTransitionLink>

        <header style={{ viewTransitionName: `project-${project.slug}` }}>
          <p className="case-kicker">
            selected work {pad(index + 1)} / {pad(projects.length)} ·{' '}
            <span className="tag">status: {project.status}</span>
          </p>
          <h1 className="case-title">{project.name}</h1>
        </header>

        <div className="project-shot case-shot" aria-label={project.screenshot ? `${project.name} screenshot` : 'Screenshot pending'}>
          {project.screenshot ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={project.screenshot} alt={`${project.name} screenshot`} className="project-shot-img" loading="lazy" decoding="async" />
          ) : (
            <div className="shot-placeholder">
              <span className="shot-placeholder-tag">TODO / real screenshot</span>
              <span className="shot-placeholder-name">{project.name}</span>
            </div>
          )}
        </div>

        <dl className="case-meta">
          <div>
            <dt>status</dt>
            <dd>{project.status}</dd>
          </div>
          {project.url && (
            <div>
              <dt>link</dt>
              <dd>
                <a href={project.url} target="_blank" rel="noreferrer">
                  {project.url.replace(/^https?:\/\//, '')} ↗
                </a>
              </dd>
            </div>
          )}
          <div>
            <dt>profile</dt>
            <dd>
              <a href={profile.github} target="_blank" rel="noreferrer">
                github.com/{profile.githubHandle} ↗
              </a>
            </dd>
          </div>
        </dl>

        <section className="case-section" aria-labelledby="summary">
          <h2 id="summary">overview</h2>
          <div className="case-body">
            {project.tagline && <p className="case-tagline">{project.tagline}.</p>}
            <p>{project.summary}</p>
          </div>
        </section>

        <ViewTransitionLink href={`/work/${next.slug}`} className="case-next">
          <span className="label">next project</span>
          <span className="name">{next.name} <span aria-hidden>→</span></span>
        </ViewTransitionLink>
      </main>
      <Footer />
    </>
  )
}
