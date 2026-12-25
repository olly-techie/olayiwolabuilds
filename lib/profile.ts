export const site = 'https://olayiwolabuilds.aqinode.com.ng'

/** Verbatim copy from the OlayiwolaBuilds brief. Do not edit without Olly. */
export const copy = {
  hero: {
    eyebrow: 'software engineer / ai product builder / lagos-ife, nigeria',
    h1: "I'm Olly. I build AI products, and the infrastructure under them.",
    sub: "From Nigeria, on Linux, with a swarm of free coding agents. Fast interfaces, practical AI, systems that stay up when the network doesn't.",
    ctaPrimary: 'See the work',
    ctaSecondary: 'Book a call',
  },
  proofNote: 'Pingix live today.',
  about:
    'The short version: CS student, product engineer, daily-driving Omarchy. I build Aqinode, a multi-product AI company, and freelance websites and apps for Nigerian businesses under OlayiwolaBuilds. I care about the first impression and the last 10%: loading states, empty states, what happens when the API dies at 2am.',
  aboutParagraphs: [
    'The short version: CS student, product engineer, daily-driving Omarchy.',
    'I build Aqinode, a multi-product AI company, and freelance websites and apps for Nigerian businesses under OlayiwolaBuilds.',
    'I care about the first impression and the last 10%: loading states, empty states, what happens when the API dies at 2am.',
  ],
  contact:
    'Have an idea worth shipping? Fast sites, practical AI, or something in between. Available for freelance and product engineering roles.',
  /** Short lines lifted from the brief copy for structure, not new claims. */
  philosophy: 'I care about the first impression and the last 10%.',
  personality: 'CS student, product engineer, daily-driving Omarchy.',
  signoff: 'Still working on the last 10%.',
} as const

export const profile = {
  name: 'Olayiwola Abdullah',
  shortName: 'Olly',
  handle: 'olayiwolabuilds',
  role: 'Software Engineer & AI Product Builder',
  timezone: 'UTC+1',
  clockZone: 'Africa/Lagos',
  status: 'Available for freelance',
  email: 'ollyphel@gmail.com',
  github: 'https://github.com/olly-techie',
  githubHandle: 'olly-techie',
  x: 'https://x.com/olayiwolabuilds',
  facebook: 'https://www.facebook.com/olayiwolabuilds',
  lab: 'https://aqinode.com.ng',
  bookCallUrl: 'mailto:ollyphel@gmail.com?subject=Book%20a%20call',
  bio: [copy.hero.sub, copy.about],
  services: [
    { title: 'Web apps', body: 'React/Next.js interfaces that ship fast and stay fast.' },
    { title: 'AI products', body: 'agents, RAG, routing, evals, WhatsApp-native assistants.' },
    { title: 'Backend & APIs', body: 'Node, Go, PHP services, auth, payments, glue.' },
    { title: 'Linux & CLI', body: 'tools that make a desktop feel like home.' },
  ],
  stack: [
    { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Go', 'Python', 'PHP', 'Bash'] },
    { group: 'Frontend', items: ['React', 'Next.js', 'CSS'] },
    { group: 'Runtime & tools', items: ['Node.js', 'Linux', 'Omarchy', 'Git', 'GitHub'] },
    { group: 'AI', items: ['Gemini', 'Groq', 'OpenRouter', 'RAG'] },
  ],
  // Marquee of tools actually used (no invented endorsements).
  tools: ['TypeScript', 'React', 'Next.js', 'Node.js', 'Go', 'PHP', 'Linux', 'Omarchy', 'Git', 'Groq', 'Gemini', 'OpenRouter', 'RAG', 'Bash'],
} as const

/** Products and places from the brief — wordmark row, no invented logos. */
export const workStrip = [
  { name: 'Pingix', note: 'Aqinode', href: 'https://pingix.aqinode.com.ng' },
  { name: 'Aqinode', note: 'AI company', href: 'https://aqinode.com.ng' },
  { name: 'Aqilink', note: 'open source', href: 'https://github.com/olly-techie/aqilink' },
  { name: 'GDG OAU', note: 'community', href: 'https://github.com/olly-techie' },
  { name: 'CodeAlpha', note: 'internship', href: 'https://github.com/olly-techie' },
] as const

export const omarchyPalettes = [
  { id: 'light', label: 'Aqinode Paper' },
  { id: 'dark', label: 'Omarchy Dark' },
  { id: 'amber', label: 'Omarchy Amber' },
  { id: 'nord', label: 'Omarchy Nord' },
] as const

export type OmarchyPalette = (typeof omarchyPalettes)[number]['id']
