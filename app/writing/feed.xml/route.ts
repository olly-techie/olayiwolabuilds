import pinnedData from '@/lib/pinned.json'
import { copy, profile, site } from '@/lib/profile'
import { notes } from '@/lib/writing'

export const dynamic = 'force-static'

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (ch) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch] ?? ch,
  )
}

export function GET() {
  const lastBuildDate = pinnedData.updatedAt ? new Date(pinnedData.updatedAt).toUTCString() : null
  const items = notes
    .map(
      (note) => `    <item>
      <title>${escapeXml(note.title)}</title>
      <link>${site}/writing/${note.slug}</link>
      <guid isPermaLink="true">${site}/writing/${note.slug}</guid>
      <description>${escapeXml(note.dek)}</description>
      <category>${escapeXml(note.tag)}</category>
    </item>`,
    )
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>OlayiwolaBuilds — Writing</title>
    <link>${site}/writing</link>
    <atom:link href="${site}/writing/feed.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml(copy.philosophy)}</description>
    <language>en</language>
    ${lastBuildDate ? `<lastBuildDate>${lastBuildDate}</lastBuildDate>` : ''}
    <managingEditor>${escapeXml(profile.email)} (${escapeXml(profile.name)})</managingEditor>
${items}
  </channel>
</rss>`

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
