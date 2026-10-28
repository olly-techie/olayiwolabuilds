const STORAGE_KEY = "olly-motion";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lite mode drops the smooth scroller, the WebGL pit, the custom cursor and
 * CSS animation. Resolution order:
 *   1. ?lite / ?lite=0 (explicit, wins over everything)
 *   2. saved choice
 *   3. prefers-reduced-motion
 */
export function isLiteMode(): boolean {
  if (typeof window === "undefined") return false;

  const params = new URLSearchParams(window.location.search);
  if (params.has("lite")) return params.get("lite") !== "0";

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "lite") return true;
    if (saved === "full") return false;
  } catch {
    /* storage disabled */
  }

  return prefersReducedMotion();
}

export function setLiteMode(lite: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, lite ? "lite" : "full");
  } catch {
    /* storage disabled: the reload below just falls back to the media query */
  }
}

/** Set before React renders so the first paint is already motion-appropriate. */
export function applyLiteClass() {
  document.documentElement.classList.toggle("lite", isLiteMode());
}
