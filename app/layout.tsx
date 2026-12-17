import type { Metadata, Viewport } from 'next'
import { Geist_Mono, Instrument_Serif } from 'next/font/google'
import { profile, site } from '@/lib/profile'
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
      <body>{children}</body>
    </html>
  )
}
