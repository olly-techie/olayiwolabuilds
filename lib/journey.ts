/** Confirmed present-tense facts from the brief. Years and past milestones are
 *  only added once Olly confirms dates — nothing is invented. */
export type NowEntry = {
  label: string
  detail: string
  href?: string
}

export const now: NowEntry[] = [
  {
    label: 'Aqinode',
    detail: 'Building the AI layer from Nigeria. Pingix is live today, Relayr is on build.',
    href: 'https://aqinode.com.ng',
  },
  {
    label: 'OlayiwolaBuilds',
    detail: 'Freelance websites and apps for Nigerian businesses.',
  },
  {
    label: 'CS student',
    detail: 'Studying computer science while shipping products.',
  },
  {
    label: 'Desktop',
    detail: 'Daily-driving Omarchy on Linux, with a swarm of free coding agents.',
  },
]

export type JourneyEntry = {
  year: string
  headline: string
  bullets: [string, string, string]
  honestLine: string
}

/** Empty until confirmed dates exist; the About section renders `now` instead. */
export const journey: JourneyEntry[] = []
