import ViewTransitionLink from '@/components/ViewTransitionLink'
import { notes } from '@/lib/writing'

export default function WritingList({ compact = false }: { compact?: boolean }) {
  const items = compact ? notes.slice(0, 3) : notes
  return (
    <ul className="writing-list">
      {items.map((note, i) => (
        <li key={note.slug}>
          <ViewTransitionLink href={`/writing/${note.slug}`} className="writing-row">
            <span className="writing-index">{String(i + 1).padStart(2, '0')}</span>
            <span className="writing-main">
              <span className="writing-title">{note.title}</span>
              <span className="writing-dek">{note.dek}</span>
              <span className="writing-meta">{note.tag} · {note.readTime}</span>
            </span>
            <span className="writing-arrow" aria-hidden>↗</span>
          </ViewTransitionLink>
        </li>
      ))}
    </ul>
  )
}
