import { useEffect, useRef } from "react";
import { ScrollSmoother } from "gsap/ScrollSmoother";

/**
 * Shared modal plumbing: body scroll lock (which also pauses ScrollSmoother,
 * otherwise the page keeps sliding behind the dialog), Escape to close, focus
 * restore and a Tab loop. The returned ref must be attached to the panel.
 *
 * Dialogs nest (a lightbox over a case study), so they are kept on a stack:
 * only the topmost one handles Escape and traps Tab.
 */

let locks = 0;
// What inline overflow was live before the first lock. initialFX unlocks the
// page by setting `body.style.overflowY = "auto"`; clearing the shorthand on
// unlock (`overflow = ""`) would drop that longhand and let the stylesheet's
// `body { overflow: hidden }` rule win again — the page becomes permanently
// unscrollable after the first dialog closes. Capture and restore instead.
let prevOverflow = "";
let prevOverflowY = "";

function lock() {
  locks += 1;
  if (locks > 1) return;
  prevOverflow = document.body.style.overflow;
  prevOverflowY = document.body.style.overflowY;
  document.body.classList.add("dialog-open");
  // Longhands, not the shorthand: assigning the shorthand would clobber the
  // captured longhands in CSSOM before we get a chance to restore them.
  document.body.style.overflowX = "hidden";
  document.body.style.overflowY = "hidden";
  ScrollSmoother.get()?.paused(true);
}

function unlock() {
  if (locks === 0) return;
  locks -= 1;
  if (locks > 0) return;
  document.body.classList.remove("dialog-open");
  document.body.style.overflow = prevOverflow;
  document.body.style.overflowY = prevOverflowY;
  ScrollSmoother.get()?.paused(false);
}

const FOCUSABLE =
  'a[href], button:not([disabled]), iframe, input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

let nextId = 0;
const stack: number[] = [];

export function useDialog(open: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const id = ++nextId;
    const previous = document.activeElement as HTMLElement | null;
    stack.push(id);
    lock();

    const onKey = (event: KeyboardEvent) => {
      // A parent dialog is still mounted underneath the lightbox; it must not
      // also react to the same keydown.
      if (stack[stack.length - 1] !== id) return;

      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE)
      ).filter((el) => el.tagName === "IFRAME" || el.offsetParent !== null);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey, true);
    const raf = requestAnimationFrame(() => panelRef.current?.focus());

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey, true);
      const index = stack.lastIndexOf(id);
      if (index >= 0) stack.splice(index, 1);
      unlock();
      previous?.focus?.();
    };
  }, [open]);

  return panelRef;
}
