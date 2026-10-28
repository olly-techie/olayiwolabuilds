import { SplitText } from "gsap/SplitText";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { isLiteMode } from "../../utils/lite";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

// The ready sequence touches the whole page (body overflow, SplitText on the
// hero) and must run exactly once. StrictMode double-effects and the
// ?noloader bootstrap can both reach this function.
let ran = false;

export function initialFX() {
  if (ran) return;
  ran = true;

  document.body.style.overflowY = "auto";
  // A deep link (#work/<slug>) can open a dialog before the loader dismisses
  // this sequence; the dialog's lock() paused the smoother and set
  // dialog-open, so leave both standing until the dialog's own unlock runs.
  if (!document.body.classList.contains("dialog-open")) {
    ScrollSmoother.get()?.paused(false);
  }
  const shell =
    document.querySelector<HTMLElement>("main") ??
    document.getElementById("root");
  shell?.classList.add("main-active");

  // Lite mode still needs the page unlocked and visible, but no entrance
  // animation and no SplitText (which would restructure the hero markup).
  if (isLiteMode()) {
    // Let the browser lay the page out once, then let nav/deep-link code
    // measure the real section offsets.
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event("portfolio:ready"));
    });
    return;
  }

  gsap.to("body", {
    backgroundColor: "#0a0e17",
    duration: 0.5,
    delay: 1,
  });

  const landingText = new SplitText(
    [".landing-info h3", ".landing-intro h2", ".landing-intro h1"],
    {
      type: "chars,lines",
      linesClass: "split-line",
    }
  );
  gsap.fromTo(
    landingText.chars,
    { opacity: 0, y: 80, filter: "blur(5px)" },
    {
      opacity: 1,
      duration: 1.2,
      filter: "blur(0px)",
      ease: "power3.inOut",
      y: 0,
      stagger: 0.025,
      delay: 0.3,
    }
  );

  gsap.fromTo(
    ".landing-info-h2",
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      duration: 1.2,
      ease: "power1.inOut",
      y: 0,
      delay: 0.8,
    }
  );
  gsap.fromTo(
    [".header", ".icons-section", ".nav-fade"],
    { opacity: 0 },
    {
      opacity: 1,
      duration: 1.2,
      ease: "power1.inOut",
      delay: 0.1,
    }
  );

  // Rotation of the title text ("AI BUILDER" <-> "PRODUCTS ENGINEER") is
  // handled solely by the interval in Landing.tsx. The template's
  // LoopText char-slide loop was removed because it fought that swap and
  // made the two phrases render on top of each other.

  // The page is fully laid out now (loader gone, smoother unpaused). Every
  // trigger that measured its offsets while the loader was still up is stale,
  // so re-measure once, while the scroll is still at 0, before the user
  // moves. Without this, pin-based sections engage early and sit low.
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    // Navbar listens for this to honour a #section deep link after the loader.
    window.dispatchEvent(new Event("portfolio:ready"));
  });
}

