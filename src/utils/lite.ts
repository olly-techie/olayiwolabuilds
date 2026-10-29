const STORAGE_KEY = "olly-motion-v2";

/**
 * Lite mode drops the smooth scroller, the 3D tech variants, the custom
 * cursor and CSS animation. Resolution order:
 *   1. ?lite / ?lite=0 (explicit, wins over everything)
 *   2. saved choice from the shortcuts panel
 *
 * `prefers-reduced-motion` is deliberately NOT used to switch the whole site
 * into lite mode: it silently removed the loader and every entrance for people
 * who never asked for that. The stylesheets still honour the media query for
 * individual decorative animations, and lite mode remains one toggle away.
 */
export function isLiteMode(): boolean {
  if (typeof window === "undefined") return false;

  const params = new URLSearchParams(window.location.search);
  if (params.has("lite")) return params.get("lite") !== "0";

  try {
    return localStorage.getItem(STORAGE_KEY) === "lite";
  } catch {
    /* storage disabled */
  }

  return false;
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
