/**
 * Single source of truth for identity, contact and availability.
 * Keep the copy here so the hero, contact section and CV modal agree.
 *
 * The identity facts live in `site.json` because the Node build step that
 * emits the static case-study pages (`scripts/gen-static-pages.mjs`) needs the
 * same values. Availability copy is app-only, so it stays here.
 */
import identity from "./site.json";

export const site = {
  ...identity,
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
