/** TODO(Olly): confirm years, headlines, 3 bullets and one honest line per entry.
 *  The brief explicitly says "Olly to confirm dates before publish; do not invent
 *  milestones", so this timeline stays empty until real dates are supplied. */
export type JourneyEntry = {
  year: string
  headline: string
  bullets: [string, string, string]
  honestLine: string
}

export const journey: JourneyEntry[] = []
