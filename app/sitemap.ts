import type { MetadataRoute } from 'next'
import pinnedData from '@/lib/pinned.json'
import { site } from '@/lib/profile'
import { projects } from '@/lib/projects'
import { notes } from '@/lib/writing'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const homeLastMod = pinnedData.updatedAt ? new Date(pinnedData.updatedAt) : undefined

  return [
    {
      url: site,
      ...(homeLastMod ? { lastModified: homeLastMod } : {}),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${site}/writing`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...projects.map((project) => ({
      url: `${site}/work/${project.slug}`,
      ...(project.repo?.pushedAt ? { lastModified: new Date(project.repo.pushedAt) } : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...notes.map((note) => ({
      url: `${site}/writing/${note.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
}
