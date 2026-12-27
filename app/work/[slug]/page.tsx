import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import ViewTransitionLink from '@/components/ViewTransitionLink'
import BlueprintShot from '@/components/BlueprintShot'
import { formatLastPush } from '@/lib/github'
import { profile, site } from '@/lib/profile'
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
  const description = project.narrative[0] || project.summary
  const fullTitle = `${project.name} · OlayiwolaBuilds`
  return {
    title: project.name,
    description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: fullTitle,
      description,
      url: `/work/${project.slug}`,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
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
  const pageUrl = `${site}/work/${project.slug}`
  const jsonLd = project.repo
    ? {
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: project.name,
        description: project.narrative[0] || project.summary,
        url: pageUrl,
        codeRepository: project.url,
        programmingLanguage: project.repo.language ?? undefined,
        dateModified: project.repo.pushedAt ?? undefined,
        author: { '@id': `${site}/#person` },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: project.name,
        description: project.narrative[0] || project.summary,
        url: project.url || pageUrl,
        founder: { '@id': `${site}/#person` },
      }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="content case">
        <ViewTransitionLink href="/#work" className="case-back">
          ← all work
        </ViewTransitionLink>

        <header style={{ viewTransitionName: `project-${project.slug}` }} data-head-reveal>
          <p className="case-kicker">
            pinned work {pad(index + 1)} / {pad(projects.length)} · <span className="tag">{project.role}</span>
          </p>
          <h1 className="case-title">{project.name}</h1>
          {project.tagline && <p className="case-tagline">{project.tagline}.</p>}
        </header>

        <dl className="case-meta">
          <div>
            <dt>role</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>status</dt>
            <dd>{project.status}</dd>
          </div>
          {project.repo && (
            <>
              <div>
                <dt>language</dt>
                <dd>{project.repo.language ?? '—'}</dd>
              </div>
              <div>
                <dt>stars</dt>
                <dd>★ {project.repo.stars}</dd>
              </div>
              <div>
                <dt>last push</dt>
                <dd>{formatLastPush(project.repo.pushedAt)}</dd>
              </div>
            </>
          )}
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

        <section className="case-section" aria-labelledby="story">
          <h2 id="story">the story</h2>
          <div className="case-body">
            {project.narrative.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </section>

        <section className="case-shots" aria-label={`${project.name} visuals`}>
          {project.shots.map((shot, i) => (
            <figure className={`story-shot${i === 0 ? ' story-shot-lead' : ''}`} key={shot.caption}>
              <div className="story-shot-frame">
                <BlueprintShot shot={shot} projectName={project.name} index={i} />
              </div>
              <figcaption>{shot.caption}</figcaption>
            </figure>
          ))}
        </section>

        {project.url && (
          <a className="btn btn-dark case-cta" href={project.url} target="_blank" rel="noreferrer">
            Open {project.name} <span aria-hidden>↗</span>
          </a>
        )}

        <ViewTransitionLink href={`/work/${next.slug}`} className="case-next">
          <span className="label">next project</span>
          <span className="name">{next.name} <span aria-hidden>→</span></span>
        </ViewTransitionLink>
      </main>
      <Footer />
    </>
  )
}
