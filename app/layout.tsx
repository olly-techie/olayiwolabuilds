import type { Metadata, Viewport } from 'next'
import { Geist_Mono, Instrument_Serif } from 'next/font/google'
import { copy, profile, site } from '@/lib/profile'
import SmoothScroll from '@/components/SmoothScroll'
import ThemeProvider from '@/components/ThemeProvider'
import DynamicBar from '@/components/DynamicBar'
import CommandPaletteMount from '@/components/CommandPaletteMount'
import ScrollEffects from '@/components/ScrollEffects'
import './globals.css'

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

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: `${profile.shortName} · ${profile.role}`,
    template: `%s · ${profile.name}`,
  },
  description: copy.hero.sub,
  authors: [{ name: profile.name, url: site }],
  creator: profile.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: profile.handle,
    locale: 'en',
    url: site,
    title: `${profile.shortName} · ${profile.role}`,
    description: copy.hero.sub,
  },
  twitter: {
    card: 'summary_large_image',
    site: '@olayiwolabuilds',
    creator: '@olayiwolabuilds',
  },
  icons: { icon: '/favicon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#0b0d10',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mono.variable} ${serif.variable}`}>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var p=localStorage.getItem('omarchy-palette');if(p==='light'||p==='dark'||p==='amber'||p==='nord'){document.documentElement.dataset.palette=p;document.documentElement.classList.toggle('theme-light',p==='light');document.documentElement.style.colorScheme=p==='light'?'light':'dark'}}catch(e){}",
          }}
        />
        <ThemeProvider>
          <DynamicBar />
          <CommandPaletteMount />
          <ScrollEffects />
          <aside className="spec-rail" aria-hidden="true">
            <span>olayiwolabuilds · portfolio · {new Date().getFullYear()}</span>
          </aside>
          <SmoothScroll>{children}</SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  )
}
