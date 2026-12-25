import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import ViewTransitionLink from '@/components/ViewTransitionLink'
import { getNote, notes } from '@/lib/writing'

type PageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return notes.map((note) => ({ slug: note.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const note = getNote(slug)
  if (!note) return { title: 'Not found' }
  return {
    title: note.title,
    description: note.dek,
    alternates: { canonical: `/writing/${note.slug}` },
    openGraph: { title: note.title, description: note.dek, url: `/writing/${note.slug}`, type: 'article' },
  }
}

export default async function NotePage({ params }: PageProps) {
  const { slug } = await params
  const note = getNote(slug)
  if (!note) notFound()

  const index = notes.findIndex((n) => n.slug === note.slug)
  const next = notes[(index + 1) % notes.length]

  return (
    <>
      <main className="content note-page">
        <ViewTransitionLink href="/writing" className="case-back">← all writing</ViewTransitionLink>
        <header style={{ viewTransitionName: `note-${note.slug}` }}>
          <p className="eyebrow">{note.tag} · {note.readTime}</p>
          <h1 className="note-title">{note.title}</h1>
          <p className="note-dek">{note.dek}</p>
        </header>
        <article className="note-body">
          {note.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </article>
        <ViewTransitionLink href={`/writing/${next.slug}`} className="case-next">
          <span className="label">next note</span>
          <span className="name">{next.title} <span aria-hidden>→</span></span>
        </ViewTransitionLink>
      </main>
      <Footer />
    </>
  )
}
