import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import "./styles/Navbar.css";

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);
export let smoother: ScrollSmoother;

const LINKS = [
  { href: "#about", label: "About" },
  { href: "#work", label: "Work" },
  { href: "/olayiwola-abdullah_CV.pdf", label: "Resume" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pill, setPill] = useState({ left: 0, width: 0 });

  const itemsRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const listRef = useRef<HTMLUListElement | null>(null);

  const measure = (index: number | null) => {
    const el = itemsRef.current[index ?? 0];
    const list = listRef.current;
    if (!el || !list) return;
    const item = el.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    setPill({ left: item.left - box.left - list.clientLeft, width: item.width });
  };

  useEffect(() => {
    smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 1.7,
      speed: 1.7,
      effects: true,
      autoResize: true,
      ignoreMobileResize: true,
    });

    smoother.scrollTop(0);
    smoother.paused(true);

    let links = document.querySelectorAll(".header ul a");
    links.forEach((elem) => {
      let element = elem as HTMLAnchorElement;
      element.addEventListener("click", (e) => {
        const section = element.getAttribute("data-href");
        if (window.innerWidth > 1024 && section && section.startsWith("#")) {
          e.preventDefault();
          smoother.scrollTo(section, true, "top top");
        }
        // plain links (Resume PDF) fall through untouched
      });
    });
    window.addEventListener("resize", () => ScrollSmoother.refresh(true));
  }, []);

  return (
    <>
      {/* Goo filter: merges the nav blobs like liquid */}
      <svg aria-hidden="true" className="f-goo-defs">
        <defs>
          <filter id="goo" x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -14"
            ></feColorMatrix>
          </filter>
        </defs>
      </svg>

      <div className="header">
        <nav className="f-nav" aria-label="Main" data-open={open}>
          {/* Backdrop blobs (goo-filtered, aria-hidden) */}
          <div aria-hidden="true" className="f-blob-layer">
            <div className="blob-case nav-pop blob-logo"></div>
            <div className="f-bridge blob-extend d1"></div>

            <div className="blob-case blob-extend d2 none-sm">
              <div className="f-ghost-row">
                {LINKS.map((link) => (
                  <span key={link.href} className="f-ghost-link">
                    {link.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="f-bridge blob-extend d3 none-sm"></div>

            <div className="blob-case blob-extend d4 none-sm">
              <div className="f-ghost-row">
                <span className="f-ghost-link">Contact</span>
              </div>
            </div>
          </div>

          {/* Real content on top */}
          <div className="f-real">
            <a href="/#" className="f-logo-slot nav-fade d1" data-cursor="disable">
              <span className="f-logo-circle">
                Ø<span className="f-dot">.</span>
              </span>
            </a>
            <div className="f-spacer none-sm"></div>

            <div className="f-slot none-sm">
              <ul
                className="f-ring f-links nav-fade d5"
                ref={listRef}
                onMouseLeave={() => setHovered(null)}
              >
                <li
                  aria-hidden="true"
                  className="f-pill"
                  style={{
                    transform: `translateX(${pill.left}px)`,
                    width: pill.width,
                    opacity: hovered === null ? 0 : 1,
                  }}
                />
                {LINKS.map((link, i) => (
                  <li key={link.href} className="f-links-item">
                    <a
                      ref={(el) => {
                        itemsRef.current[i] = el;
                      }}
                      data-href={link.href}
                      href={link.href}
                      data-cursor="disable"
                      {...(link.href.endsWith(".pdf")
                        ? { target: "_blank", rel: "noopener" }
                        : {})}
                      onMouseEnter={() => {
                        setHovered(i);
                        measure(i);
                      }}
                      onFocus={() => setHovered(i)}
                      onBlur={() => setHovered(null)}
                      className={hovered === i ? "is-hover" : ""}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="f-spacer none-sm"></div>

            <div className="f-slot none-sm">
              <div className="f-ring nav-fade d6">
                <a
                  className="f-cta"
                  data-href="#contact"
                  href="#contact"
                  data-cursor="disable"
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
              className="f-burger only-sm nav-fade d5"
            >
              <span className="f-burger-bars">
                <span className="f-bar f-bar-1"></span>
                <span className="f-bar f-bar-2"></span>
                <span className="f-bar f-bar-3"></span>
              </span>
            </button>
          </div>

          {/* Mobile dropdown */}
          <div
            id="mobile-menu"
            className="f-mobile-menu"
            style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
          >
            <div className="f-mobile-inner">
              <ul className="f-mobile-list">
                {LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={() => setOpen(false)}
                      tabIndex={open ? 0 : -1}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#contact"
                    onClick={() => setOpen(false)}
                    tabIndex={open ? 0 : -1}
                    className="is-strong"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </nav>
      </div>

      <div className="landing-circle1"></div>
      <div className="landing-circle2"></div>
      <div className="nav-fade"></div>
    </>
  );
};

export default Navbar;
