/**
 * Tiny event bus for the overlays. The hero, navbar and contact section can
 * open the CV/shortcuts panels without threading callbacks through the page
 * tree (and without exporting non-components from component files, which
 * breaks Fast Refresh).
 */
export const OPEN_CV = "olly:open-cv";
export const OPEN_SHORTCUTS = "olly:open-shortcuts";

export const openCv = () => window.dispatchEvent(new Event(OPEN_CV));
export const openShortcuts = () =>
  window.dispatchEvent(new Event(OPEN_SHORTCUTS));
