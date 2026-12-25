import type { Metadata } from 'next'
import Footer from '@/components/Footer'
import ViewTransitionLink from '@/components/ViewTransitionLink'
import WritingList from '@/components/WritingList'
import { notes } from '@/lib/writing'
import { profile } from '@/lib/profile'

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Notes on the first impression, the last 10%, Linux, and building practical AI.',
  alternates: { canonical: '/writing' },
}

export default function Writing() {
  return (
    <>
      <main className="content writing-page">
        <ViewTransitionLink href="/" className="case-back">← home</ViewTransitionLink>
        <header className="page-head">
          <p className="eyebrow">how i think</p>
          <h1>Notes, out loud.</h1>
          <p className="section-lede">
            On engineering, design, Linux, and life — in essays and short notes from {profile.shortName}.
          </p>
        </header>
        <WritingList />
        <p className="rss-line">
          <a href="/writing/feed.xml">RSS feed <span aria-hidden>↗</span></a>
        </p>
      </main>
      <Footer />
    </>
  )
}
