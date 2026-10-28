/**
 * Single source of truth for identity, contact and availability.
 * Keep the copy here so the hero, contact section and CV modal agree.
 */
export const site = {
  name: "Olayiwola Abdullah",
  handle: "olayiwolabuilds",
  email: "ollyphel@gmail.com",
  phone: "+2348083938484",
  phoneLabel: "+234 808 393 8484",
  location: "Osun State, Nigeria",
  timeZone: "Africa/Lagos",
  timeZoneLabel: "WAT",
  github: "https://github.com/olly-techie",
  x: "https://x.com/olayiwolabuilds",
  facebook: "https://www.facebook.com/olayiwolabuilds",
  whatsapp: "https://wa.me/2348083938484",
  aqinode: "https://aqinode.com.ng",
  /** 2024 was year one, so 2026 is the third. Bump nothing else. */
  careerStartYear: 2024,
  availability: {
    open: true,
    freelance: true,
    label: "Open to work",
    focus: "Building Aqinode",
    schedule: "5–9 and 9–5",
  },
} as const;

/** Ordinal for the "nth year in tech" line: 1st, 2nd, 3rd, 11th… */
export function ordinal(n: number) {
  const suffixes = ["th", "st", "nd", "rd"];
  const value = n % 100;
  return `${n}${suffixes[(value - 20) % 10] ?? suffixes[value] ?? suffixes[0]}`;
}

/**
 * Derived, never stored: 2024 → 1st, 2025 → 2nd, 2026 → 3rd, and so on.
 * Recomputes every render, so it rolls over with the calendar year.
 */
export function yearsInTech(now = new Date()) {
  return Math.max(1, now.getFullYear() - site.careerStartYear + 1);
}

export const yearsInTechLabel = (now = new Date()) =>
  `${ordinal(yearsInTech(now))} year in tech`;

/**
 * Tech logo webps that already contain the tech's name as a wordmark in the
 * image art (TypeScript-style lockups, 1404x966). Everything that draws a
 * LIST of these (yard kiosk sprites, the mobile grid) must not add its own
 * caption on top, or the tech name shows twice in one card.
 */
export const WORDMARK_LOGOS = new Set([
  "typescript",
  "javascript",
  "react2",
  "next2",
  "node2",
]);
