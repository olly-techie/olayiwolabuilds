import type { MetadataRoute } from 'next'
import { copy, profile } from '@/lib/profile'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `OlayiwolaBuilds — ${profile.name}`,
    short_name: 'OlayiwolaBuilds',
    description: copy.hero.sub,
    start_url: '/',
    display: 'standalone',
    background_color: '#f5f2ea',
    theme_color: '#f5f2ea',
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  }
}
