import type { MetadataRoute } from 'next'
import { site } from '@/lib/profile'
import { projects } from '@/lib/projects'
import { notes } from '@/lib/writing'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return [
    { url: site, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    { url: `${site}/writing`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    ...projects.map((project) => ({
      url: `${site}/work/${project.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...notes.map((note) => ({
      url: `${site}/writing/${note.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
}
