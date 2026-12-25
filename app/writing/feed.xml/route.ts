import { copy, profile, site } from '@/lib/profile'
import { notes } from '@/lib/writing'

export const dynamic = 'force-static'

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (ch) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch] ?? ch,
  )
}

export function GET() {
  const items = notes
    .map(
      (note) => `    <item>
      <title>${escapeXml(note.title)}</title>
      <link>${site}/writing/${note.slug}</link>
      <guid>${site}/writing/${note.slug}</guid>
      <description>${escapeXml(note.dek)}</description>
    </item>`,
    )
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(profile.name)} — Writing</title>
    <link>${site}/writing</link>
    <description>${escapeXml(copy.philosophy)}</description>
${items}
  </channel>
</rss>`

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
