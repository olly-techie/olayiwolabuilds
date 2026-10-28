import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import {
  LuBriefcaseBusiness,
  LuFileText,
  LuHouse,
  LuMail,
  LuUserRound,
} from "react-icons/lu";
import "./styles/Navbar.css";
import { initialFX } from "./utils/initialFX";
import { openCv } from "../utils/openers";
import { isLiteMode } from "../utils/lite";

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);
let smootherInstance: ScrollSmoother | undefined;

// Feranmi's nav.tsx links, swapped for Olly's sections
// Icon-only on desktop (aria-label keeps the name), icon + label on mobile
const links = [
  { href: "#landingDiv", label: "Home", Icon: LuHouse },
  { href: "#about", label: "About", Icon: LuUserRound },
  { href: "#work", label: "Work", Icon: LuBriefcaseBusiness },
  { href: "/olayiwola-abdullah_CV.pdf", label: "Resume", Icon: LuFileText },
];
// Any in-page nav link, including the logo and the Contact CTA.
const SMOOTH_LINK_SELECTOR = '.header a[href^="#"]';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [active] = useState<number | null>(null);
  const [pill, setPill] = useState({ left: 0, width: 0 });

  const itemsRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const listRef = useRef<HTMLUListElement>(null);
  const current = hovered ?? active;

  const measure = useCallback((index: number | null) => {
    const el = itemsRef.current[index ?? 0];
    const list = listRef.current;
    if (!el || !list) return;
    const item = el.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    setPill({ left: item.left - box.left - list.clientLeft, width: item.width });
  }, []);

  useLayoutEffect(() => {
    measure(current);
  }, [current, measure]);

  useEffect(() => {
    // ?noloader is the QA escape hatch: no loader means nothing will call
    // initialFX() later, so this effect bootstraps the ready state itself.
    // Lite mode skips the loader for the same reason.
    const skipLoader =
      new URLSearchParams(window.location.search).has("noloader") ||
      isLiteMode();

    // Guard against StrictMode double-effect: ScrollSmoother is a singleton
    // per page, so only the first invocation creates it. Lite mode skips it
    // entirely and lets the browser scroll natively.
    if (!smootherInstance && !isLiteMode()) {
      smootherInstance = ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1.7,
        speed: 1.7,
        effects: true,
        autoResize: true,
        ignoreMobileResize: true,
      });
      smootherInstance.scrollTop(0);
      // initialFX() is what unpauses the smoother; when the loader is skipped
      // it runs below instead, so don't pause in that case (a paused smoother
      // plus `body { overflow: hidden }` makes the page unscrollable).
      if (!skipLoader) smootherInstance.paused(true);
    }

    const getSmoother = () => ScrollSmoother.get() ?? smootherInstance;

    const targetFor = (hash: string) => {
      if (!hash.startsWith("#") || hash.length < 2) return null;
      try {
        return document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        return null;
      }
    };

    const scrollToHash = (hash: string, smooth: boolean) => {
      const smoother = getSmoother();

      if (!hash || hash === "#") {
        if (smoother && window.innerWidth > 1024) {
          smoother.scrollTo(0, smooth, "top top");
        } else {
          window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
        }
        return;
      }

      const target = targetFor(hash);
      if (!target) return;

      if (smoother && window.innerWidth > 1024) {
        smoother.scrollTo(target, smooth, "top top");
      } else {
        // Native scrolling (mobile, or lite mode): leave room for the fixed nav.
        const top =
          target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: smooth ? "smooth" : "auto",
        });
      }
    };

    // In-page links get the smoother (or native scroll) plus a real history
    // entry, so the hash updates, refresh keeps the section, and Back returns
    // to the previous section instead of the top of the page.
    const bound: Array<{ el: Element; fn: (e: Event) => void }> = [];
    document.querySelectorAll(SMOOTH_LINK_SELECTOR).forEach((elem) => {
      const element = elem as HTMLAnchorElement;
      const handler = (e: Event) => {
        const href = element.getAttribute("href");
        if (!href || !href.startsWith("#")) return;
        // Ignore case-study hashes (#work/slug) and anything without a target.
        if (!targetFor(href) && href !== "#") return;

        e.preventDefault();
        if (window.location.hash !== href) {
          window.history.pushState(null, "", href);
        }
        scrollToHash(href, true);
      };
      element.addEventListener("click", handler);
      bound.push({ el: element, fn: handler });
    });

    // A hard load with #about / #work / #contact must land on that section once
    // the loader has finished and ScrollTrigger has re-measured.
    const onReady = () => {
      if (window.location.hash) scrollToHash(window.location.hash, false);
    };
    const onHistory = () => {
      const hash = window.location.hash;
      // #work/<slug> is the drawer's own route; leave it alone.
      if (hash && !targetFor(hash)) return;
      scrollToHash(hash, true);
    };

    window.addEventListener("portfolio:ready", onReady);
    window.addEventListener("popstate", onHistory);
    window.addEventListener("hashchange", onHistory);

    if (skipLoader) initialFX();

    // Desktop only: on phones the address-bar show/hide produces a resize
    // storm that ScrollSmoother is already told to ignore
    // (ignoreMobileResize), and a full refresh mid-scroll there resets the
    // pinned Work scrub while the user is still moving. Same breakpoint as
    // the nav-scroll helpers above.
    const onResize = () => {
      if (window.innerWidth <= 1024) return;
      ScrollSmoother.refresh(true);
    };
    window.addEventListener("resize", onResize);
    return () => {
      bound.forEach(({ el, fn }) => el.removeEventListener("click", fn));
      window.removeEventListener("portfolio:ready", onReady);
      window.removeEventListener("popstate", onHistory);
      window.removeEventListener("hashchange", onHistory);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <header className="header">
        {/* Feranmi's SVG defs: goo gooey-pinch filter */}
        <svg aria-hidden="true" className="nav-svg-defs">
          <defs>
            <filter id="goo" x="-20%" y="-60%" width="140%" height="220%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -14"
              />
            </filter>
          </defs>
        </svg>

        <nav aria-label="Main" data-open={open} className="nav-mirror">
          {/* blob layer, goo-filtered, aria-hidden, same as Feranmi */}
          <div aria-hidden="true" className="nav-blobs">
            <div className="case nav-pop blob-56"></div>
            <div className="bridge nav-extend d1"></div>

            <div className="case-sm nav-extend d2">
              <div className="blob-ring-h10">
                {links.map((link) => (
                  <span key={link.href} className="item text-transparent">
                    <link.Icon className="nav-icon" aria-hidden="true" />
                  </span>
                ))}
              </div>
            </div>
            <div className="bridge nav-extend d3"></div>

            <div className="case-sm nav-extend d4">
              <div className="blob-ring-h10">
                <span className="item text-transparent">Contact</span>
              </div>
            </div>

            <div className="case nav-pop blob-56 only-sm"></div>
          </div>

          {/* real content, absolutely positioned over the blobs */}
          <div className="nav-over">
            <a
              href="#landingDiv"
              aria-label="Home"
              className="real-logo"
            >
              <span className="fade-in d1 paper-circle">Ø</span>
            </a>
            <div className="bridge-spacer"></div>

            <div className="real-slot dual-only">
              <ul
                ref={listRef}
                onMouseLeave={() => setHovered(null)}
                className="ring fade-in d5 nav-ul"
              >
                <li
                  aria-hidden="true"
                  className="hover-pill"
                  style={{
                    transform: `translateX(${pill.left}px)`,
                    width: pill.width,
                    opacity: current === null ? 0 : 1,
                  }}
                />
                {links.map((link, i) => (
                  <li key={link.href} className="li-z10">
                    <a
                      ref={(el) => {
                        itemsRef.current[i] = el;
                      }}
                      href={link.href}
                      aria-label={link.label}
                      title={link.label}
                      onMouseEnter={() => setHovered(i)}
                      onFocus={() => setHovered(i)}
                      onBlur={() => setHovered(null)}
                      onClick={(event) => {
                        if (!link.href.endsWith(".pdf")) return;
                        event.preventDefault();
                        openCv();
                      }}
                      className={`item ${current === i ? "hovered-ink" : "muted-paper"}`}
                      {...(link.href.endsWith(".pdf")
                        ? { target: "_blank", rel: "noopener" }
                        : {})}
                    >
                      <link.Icon className="nav-icon" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bridge-spacer"></div>

            <div className="real-slot dual-only">
              <div className="ring fade-in d6 cta-ring">
                <a
                  href="#contact"
                  data-href="#contact"
                  className="item paper-strong"
                >
                  Contact
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="burger fade-in d5 only-sm"
            >
              <span className="burger-bars">
                <span className="bar bar-1" />
                <span className="bar bar-2" />
                <span className="bar bar-3" />
              </span>
            </button>
          </div>

          {/* Feranmi's collapsible mobile menu */}
          <div
            id="mobile-menu"
            className="mobile-menu"
            style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
          >
            <div className="mobile-menu-inner">
              <ul className="mobile-list">
                {links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(event) => {
                        setOpen(false);
                        if (!link.href.endsWith(".pdf")) return;
                        event.preventDefault();
                        openCv();
                      }}
                      tabIndex={open ? 0 : -1}
                      {...(link.href.endsWith(".pdf")
                        ? { target: "_blank", rel: "noopener" }
                        : {})}
                    >
                      <link.Icon className="nav-icon" aria-hidden="true" />
                      <span>{link.label}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#contact"
                    onClick={() => setOpen(false)}
                    tabIndex={open ? 0 : -1}
                    className="paper-strong mobile-a"
                  >
                    <LuMail className="nav-icon" aria-hidden="true" />
                    <span>Contact</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </nav>
      </header>

      <div className="nav-fade" aria-hidden="true"></div>
    </>
  );
}
