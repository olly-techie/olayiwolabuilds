import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google'
import { copy, profile, site } from '@/lib/profile'
import SmoothScroll from '@/components/SmoothScroll'
import ThemeProvider from '@/components/ThemeProvider'
import Rail from '@/components/Rail'
import DynamicBar from '@/components/DynamicBar'
import CommandPaletteMount from '@/components/CommandPaletteMount'
import ScrollEffects from '@/components/ScrollEffects'
import './globals.css'

const sans = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const mono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
})

const defaultTitle = `OlayiwolaBuilds — ${profile.name} | ${profile.role}`

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: defaultTitle,
    template: '%s · OlayiwolaBuilds',
  },
  description: copy.hero.sub,
  keywords: [
    'OlayiwolaBuilds',
    'Olayiwola Abdullah',
    'Olly',
    'Aqinode',
    'Pingix',
    'Software Engineer Nigeria',
    'AI Product Builder',
    'Linux CLI tools',
    'Agent workflows',
    'Next.js',
    'TypeScript',
    'Python',
    'Go',
  ],
  authors: [{ name: profile.name, url: site }],
  creator: profile.name,
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': [{ url: '/writing/feed.xml', title: 'OlayiwolaBuilds — Writing' }],
    },
  },
  openGraph: {
    type: 'website',
    siteName: 'OlayiwolaBuilds',
    locale: 'en_NG',
    url: site,
    title: defaultTitle,
    description: copy.hero.sub,
  },
  twitter: {
    card: 'summary_large_image',
    site: '@olayiwolabuilds',
    creator: '@olayiwolabuilds',
    title: defaultTitle,
    description: copy.hero.sub,
  },
  icons: {
    icon: '/favicon.svg',
    apple: '/apple-icon',
  },
}

export const viewport: Viewport = {
  themeColor: '#f5f2ea',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${site}/#person`,
      name: profile.name,
      alternateName: ['OlayiwolaBuilds', profile.shortName],
      url: site,
      jobTitle: profile.role,
      description: copy.hero.sub,
      sameAs: [profile.github, profile.x, profile.facebook, profile.lab],
    },
    {
      '@type': 'WebSite',
      '@id': `${site}/#website`,
      url: site,
      name: 'OlayiwolaBuilds',
      description: copy.hero.sub,
      publisher: { '@id': `${site}/#person` },
      inLanguage: 'en',
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-palette="light" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a className="skip-link" href="#main">Skip to content</a>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var p=localStorage.getItem('omarchy-palette');if(p==='light'||p==='dark'||p==='amber'||p==='nord'){document.documentElement.dataset.palette=p;document.documentElement.style.colorScheme=p==='light'?'light':'dark'}}catch(e){}",
          }}
        />
        <ThemeProvider>
          <Rail />
          <DynamicBar />
          <CommandPaletteMount />
          <ScrollEffects />
          <div id="main">
            <SmoothScroll>{children}</SmoothScroll>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
