import type { Metadata, Viewport } from 'next'
import { Geist_Mono, Instrument_Serif } from 'next/font/google'
import { profile, site } from '@/lib/profile'
import Loader from '@/components/Loader'
import SmoothScroll from '@/components/SmoothScroll'
import ThemeProvider from '@/components/ThemeProvider'
import DynamicBar from '@/components/DynamicBar'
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
    default: `${profile.name} · Software Engineer & AI Product Builder`,
    template: `%s · ${profile.name}`,
  },
  description:
    'Full-stack software engineer and AI builder. I ship React, TypeScript and Go products, with practical LLM features built on Gemini, Groq and RAG.',
  authors: [{ name: profile.name, url: site }],
  creator: profile.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: profile.handle,
    locale: 'en',
    url: site,
    title: `${profile.name} · Software Engineer & AI Product Builder`,
    description:
      'Full-stack engineer building practical AI products with Gemini, Groq, OpenRouter and RAG. Projects, stack and contact.',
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
              "try{var t=localStorage.getItem('theme');if(t==='light')document.documentElement.classList.add('theme-light')}catch(e){}",
          }}
        />
        <Loader />
        {/* Without JS the loader never sets data-loaded (leaving the gated
            hero entrance paused) and would cover the page — undo both. */}
        <noscript>
          <style>{'.loader{display:none} html .rise{animation-play-state:running!important}'}</style>
        </noscript>
        <ThemeProvider>
          <DynamicBar />
          <aside className="spec-rail" aria-hidden="true">
            <span>olayiwolabuilds · portfolio · {new Date().getFullYear()}</span>
          </aside>
          <SmoothScroll>{children}</SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  )
}
