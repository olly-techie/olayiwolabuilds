import { useState, useCallback, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { MdArrowBack, MdArrowForward, MdArrowOutward } from "react-icons/md";
import { projects, projectBySlug } from "../data/projects";
import { isLiteMode } from "../utils/lite";
import Lightbox, { type LightboxImage } from "./Lightbox";
import ProjectDrawer from "./ProjectDrawer";
import WorkImage from "./WorkImage";
import "./styles/Work.css";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const DESKTOP_QUERY = "(min-width: 1025px)";
const MOBILE_QUERY = "(max-width: 1024px)";

const Work = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{
    images: LightboxImage[];
    index: number;
  } | null>(null);

  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const indexRef = useRef(0);
  const sectionInView = useRef(false);

  useEffect(() => {
    indexRef.current = currentIndex;
  }, [currentIndex]);

  // Horizontal scroller.
  //
  // Every viewport (full mode): the section is pinned for (projects - 1)
  // container widths of vertical scroll and the track is scrubbed sideways by
  // ScrollTrigger, so mobile behaves exactly like desktop. It is registered
  // through gsap.matchMedia so it is created/destroyed cleanly whenever the
  // viewport crosses the desktop breakpoint.
  //
  // Lite mode: no pin, no scrub. The arrows/dots (and a horizontal swipe on
  // the scroll container) animate the track directly, and the setup below just
  // restores the slide the user was on when resizing from desktop.
  useEffect(() => {
    const section = sectionRef.current;
    const container = containerRef.current;
    const track = trackRef.current;
    if (!section || !container || !track) return;

    const distance = () =>
      Math.max(0, (projects.length - 1) * container.clientWidth);

    // Only used in lite mode now: lite has no pin/scrub, so the carousel is a
    // real horizontal scroll container moved by arrows/dots and a drag that
    // writes scrollLeft directly (native panning alone was not reliable on
    // every mobile browser inside the transformed smoother wrapper).
    // `touch-action: pan-y` keeps vertical page scrolling native while handing
    // horizontal gestures to us.
    const setupMobileScroll = () => {
      const width = () => Math.max(1, container.clientWidth);
      const maxLeft = () => Math.max(0, container.scrollWidth - width());
      const place = () => {
        gsap.killTweensOf(container);
        container.scrollLeft = indexRef.current * width();
      };
      const syncIndex = () => {
        const next = Math.round(container.scrollLeft / width());
        setCurrentIndex((prev) => (prev === next ? prev : next));
      };

      // Called on release (and by the arrows via goToSlide) so the carousel
      // always stops on a slide boundary.
      const snapTo = (index: number, smooth = true) => {
        const target = Math.min(maxLeft(), Math.max(0, index) * width());
        gsap.killTweensOf(container);
        if (!smooth || isLiteMode()) {
          container.scrollLeft = target;
          return;
        }
        gsap.to(container, {
          scrollLeft: target,
          duration: 0.42,
          ease: "power2.out",
          overwrite: true,
        });
      };

      let suppressClickUntil = 0;

      // One drag state machine, fed by pointer, touch, or mouse events. Chrome
      // fires pointer + touch + compatibility mouse for the same gesture, so
      // whichever arrives first owns the drag and the rest are ignored by id.
      // That keeps working on browsers/WebViews where Pointer Events never
      // fire, and with a plain mouse in responsive-design mode.
      let drag: {
        id: string;
        startX: number;
        startY: number;
        startLeft: number;
        active: boolean;
      } | null = null;

      const startDrag = (id: string, x: number, y: number) => {
        if (drag) return;
        drag = {
          id,
          startX: x,
          startY: y,
          startLeft: container.scrollLeft,
          active: false,
        };
      };

      const moveDrag = (id: string, x: number, y: number) => {
        if (!drag || drag.id !== id) return;
        const dx = x - drag.startX;
        const dy = y - drag.startY;

        if (!drag.active) {
          // Give the first few pixels to a vertical gesture so the page can
          // still be scrolled from on top of the carousel.
          if (Math.abs(dx) < 6) return;
          if (Math.abs(dx) < Math.abs(dy) * 1.1) {
            drag = null;
            return;
          }
          drag.active = true;
          gsap.killTweensOf(container);
        }

        container.scrollLeft = drag.startLeft - dx;
      };

      const endDrag = (id: string) => {
        if (!drag || drag.id !== id) return;
        const wasActive = drag.active;
        drag = null;
        if (!wasActive) return;
        // The browser fires a click after a drag; don't let it open the case
        // study or lightbox.
        suppressClickUntil = performance.now() + 350;
        // Snap to the slide currently nearest the left edge (this also gives
        // the swipe its threshold: less than half a slide springs back).
        snapTo(Math.round(container.scrollLeft / width()));
      };

      const onPointerDown = (e: PointerEvent) =>
        startDrag(`p${e.pointerId}`, e.clientX, e.clientY);
      const onPointerMove = (e: PointerEvent) =>
        moveDrag(`p${e.pointerId}`, e.clientX, e.clientY);
      const onPointerEnd = (e: PointerEvent) => endDrag(`p${e.pointerId}`);

      const touchOf = (e: TouchEvent) => e.changedTouches[0];
      const onTouchStart = (e: TouchEvent) => {
        const t = touchOf(e);
        if (t) startDrag(`t${t.identifier}`, t.clientX, t.clientY);
      };
      const onTouchMove = (e: TouchEvent) => {
        const t = touchOf(e);
        if (t) moveDrag(`t${t.identifier}`, t.clientX, t.clientY);
      };
      const onTouchEnd = (e: TouchEvent) => {
        const t = touchOf(e);
        if (t) endDrag(`t${t.identifier}`);
      };

      const onMouseDown = (e: MouseEvent) => {
        if (e.button !== 0) return;
        startDrag("mouse", e.clientX, e.clientY);
      };
      const onMouseMove = (e: MouseEvent) =>
        moveDrag("mouse", e.clientX, e.clientY);
      const onMouseUp = () => endDrag("mouse");

      const onClickCapture = (event: MouseEvent) => {
        if (performance.now() < suppressClickUntil) {
          event.preventDefault();
          event.stopPropagation();
        }
      };

      gsap.set(track, { clearProps: "transform" });
      place();
      container.addEventListener("scroll", syncIndex, { passive: true });
      container.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerEnd);
      window.addEventListener("pointercancel", onPointerEnd);
      container.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      window.addEventListener("touchend", onTouchEnd);
      window.addEventListener("touchcancel", onTouchEnd);
      container.addEventListener("mousedown", onMouseDown);
      window.addEventListener("mousemove", onMouseMove, { passive: true });
      window.addEventListener("mouseup", onMouseUp);
      container.addEventListener("click", onClickCapture, true);
      window.addEventListener("resize", place);

      return () => {
        gsap.killTweensOf(container);
        container.removeEventListener("scroll", syncIndex);
        container.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerEnd);
        window.removeEventListener("pointercancel", onPointerEnd);
        container.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("touchend", onTouchEnd);
        window.removeEventListener("touchcancel", onTouchEnd);
        container.removeEventListener("mousedown", onMouseDown);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        container.removeEventListener("click", onClickCapture, true);
        window.removeEventListener("resize", place);
      };
    };

    const isMobile = () => window.matchMedia(MOBILE_QUERY).matches;

    // Lite mode keeps the arrows/dots but drops the pinned, scroll-scrubbed
    // track. Mobile still scrolls natively; desktop needs the transform.
    if (isLiteMode()) {
      if (isMobile()) return setupMobileScroll();
      const place = () =>
        gsap.set(track, { x: -indexRef.current * container.clientWidth });
      place();
      window.addEventListener("resize", place);
      return () => {
        window.removeEventListener("resize", place);
        gsap.set(track, { clearProps: "transform" });
      };
    }

    const mm = gsap.matchMedia();

    // Identical pinned scrub on every viewport, so mobile scrolls horizontally
    // exactly like desktop: vertical scroll drives the track sideways. The two
    // mutually exclusive queries only give matchMedia a clean create/destroy
    // cycle when the viewport crosses the breakpoint.
    const setupScrub = () => {
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => "+=" + distance(),
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const next = Math.round(self.progress * (projects.length - 1));
            setCurrentIndex((prev) => (prev === next ? prev : next));
          },
        },
      });

      triggerRef.current = tween.scrollTrigger ?? null;

      return () => {
        triggerRef.current = null;
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: "transform" });
      };
    };

    mm.add(DESKTOP_QUERY, setupScrub);
    mm.add(MOBILE_QUERY, setupScrub);

    return () => mm.revert();
  }, []);

  // Arrow and dot navigation helpers. On desktop the pinned scrub owns the
  // track, so the buttons drive the page scroll instead of the transform;
  // animating x directly there would be immediately overwritten by the scrub.
  const goToSlide = useCallback((index: number) => {
    const track = trackRef.current;
    const container = containerRef.current;
    if (!track || !container) return;

    setCurrentIndex(index);

    const st = triggerRef.current;
    if (st) {
      const progress =
        projects.length > 1 ? index / (projects.length - 1) : 0;
      const target = st.start + progress * (st.end - st.start);
      const smoothScroller = ScrollSmoother.get();
      if (smoothScroller) {
        // ScrollSmoother.scrollTop() is in content coordinates, so tweening it
        // works regardless of the configured `speed` (its own scrollTo(number)
        // path skips the speed divisor when animating).
        gsap.to(smoothScroller, {
          scrollTop: target,
          duration: 0.8,
          ease: "power3.out",
          overwrite: true,
        });
      } else {
        window.scrollTo({ top: target, behavior: "smooth" });
      }
      return;
    }

    // Lite mode has no ScrollTrigger: mobile tweens the real container's
    // scrollLeft (GSAP instead of scrollTo({behavior:"smooth"}), which
    // silently does nothing in some mobile WebViews when the page uses a
    // transformed smooth-scroll wrapper). Lite desktop tweens the x transform.
    if (window.matchMedia(MOBILE_QUERY).matches) {
      const maxLeft = Math.max(
        0,
        container.scrollWidth - container.clientWidth
      );
      const target = Math.min(
        maxLeft,
        index * container.clientWidth
      );
      gsap.killTweensOf(container);
      if (isLiteMode()) {
        container.scrollLeft = target;
      } else {
        gsap.to(container, {
          scrollLeft: target,
          duration: 0.42,
          ease: "power2.out",
          overwrite: true,
        });
      }
      return;
    }

    gsap.to(track, {
      x: -index * container.clientWidth,
      duration: 0.5,
      ease: "power3.out",
      overwrite: true,
    });
  }, []);

  const goToPrev = useCallback(() => {
    goToSlide(currentIndex === 0 ? projects.length - 1 : currentIndex - 1);
  }, [currentIndex, goToSlide]);

  const goToNext = useCallback(() => {
    goToSlide(currentIndex === projects.length - 1 ? 0 : currentIndex + 1);
  }, [currentIndex, goToSlide]);

  // Deep links: #work/<slug> opens that case study (and survives a refresh,
  // so the link can be shared). Back/forward reuse the same handler.
  useEffect(() => {
    const sync = () => {
      const match = window.location.hash.match(/^#work\/([a-z0-9-]+)$/i);
      const project = match ? projectBySlug(match[1]) : undefined;
      if (!project) {
        setActiveSlug(null);
        return;
      }
      setActiveSlug(project.slug);
      setCurrentIndex(projects.indexOf(project));
    };

    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  const openProject = useCallback((index: number) => {
    const project = projects[index];
    if (!project) return;
    setCurrentIndex(index);
    setActiveSlug(project.slug);
    const hash = `#work/${project.slug}`;
    if (window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }
  }, []);

  const closeProject = useCallback(() => {
    const index = projects.findIndex((p) => p.slug === activeSlug);
    setActiveSlug(null);
    window.history.replaceState(null, "", "#work");
    // The drawer was open while the page was scroll-locked; bring the
    // carousel to the slide the visitor was reading.
    window.setTimeout(() => goToSlide(index >= 0 ? index : 0), 80);
  }, [activeSlug, goToSlide]);

  const stepProject = useCallback(
    (direction: 1 | -1) => {
      const index = projects.findIndex((p) => p.slug === activeSlug);
      if (index < 0) return;
      const next = (index + direction + projects.length) % projects.length;
      const project = projects[next];
      if (!project) return;
      setCurrentIndex(next);
      setActiveSlug(project.slug);
      window.history.replaceState(null, "", `#work/${project.slug}`);
    },
    [activeSlug]
  );

  // Arrow keys only own the carousel while it is actually on screen, and never
  // while a dialog is open or the visitor is typing.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        sectionInView.current = entry.isIntersecting;
      },
      { threshold: 0.35 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!sectionInView.current) return;
      if (document.body.classList.contains("dialog-open")) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      switch (event.key) {
        case "ArrowRight":
          event.preventDefault();
          goToNext();
          break;
        case "ArrowLeft":
          event.preventDefault();
          goToPrev();
          break;
        case "Home":
          event.preventDefault();
          goToSlide(0);
          break;
        case "End":
          event.preventDefault();
          goToSlide(projects.length - 1);
          break;
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goToNext, goToPrev, goToSlide]);

  const changeLightboxIndex = useCallback((index: number) => {
    setLightbox((prev) => (prev ? { ...prev, index } : prev));
  }, []);

  const activeProject = activeSlug ? projectBySlug(activeSlug) : undefined;

  return (
    <div className="work-section" id="work" ref={sectionRef}>
      <div className="work-container section-container">
        <h2>
          Selected <span>Work</span>
        </h2>

        <div className="carousel-wrapper">
          {/* Navigation Arrows */}
          <button
            className="carousel-arrow carousel-arrow-left"
            onClick={goToPrev}
            aria-label="Previous project"
            aria-keyshortcuts="ArrowLeft"
            data-cursor="disable"
          >
            <MdArrowBack />
          </button>
          <button
            className="carousel-arrow carousel-arrow-right"
            onClick={goToNext}
            aria-label="Next project"
            aria-keyshortcuts="ArrowRight"
            data-cursor="disable"
          >
            <MdArrowForward />
          </button>

          {/* Slides */}
          <div className="carousel-track-container" ref={containerRef}>
            <div className="carousel-track" ref={trackRef}>
              {projects.map((project, index) => (
                <div className="carousel-slide" key={project.slug}>
                  <div className="carousel-content">
                    <div className="carousel-info">
                      <div className="carousel-number">
                        <h3>0{index + 1}</h3>
                      </div>
                      <div className="carousel-details">
                        <h4>{project.title}</h4>
                        <p className="carousel-category">
                          {project.category}
                        </p>
                        <div className="carousel-tools">
                          <span className="tools-label">Tools & Features</span>
                          <p>{project.tools}</p>
                        </div>
                        <button
                          type="button"
                          className="carousel-case"
                          onClick={() => openProject(index)}
                          aria-haspopup="dialog"
                        >
                          Read case study{" "}
                          <MdArrowOutward aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="carousel-image-wrapper">
                      <WorkImage
                        image={project.image}
                        alt={`${project.title} screenshot`}
                        link={project.link}
                        onImageClick={() =>
                          setLightbox({
                            images: [
                              {
                                src: project.image,
                                alt: `${project.title} screenshot`,
                              },
                            ],
                            index: 0,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dot Indicators */}
          <div className="carousel-dots">
            {projects.map((project, index) => (
              <button
                key={project.slug}
                className={`carousel-dot ${
                  index === currentIndex ? "carousel-dot-active" : ""
                }`}
                onClick={() => goToSlide(index)}
                aria-label={`Go to ${project.title}`}
                aria-current={index === currentIndex}
                data-cursor="disable"
              />
            ))}
          </div>
        </div>
      </div>

      {activeProject && (
        <ProjectDrawer
          project={activeProject}
          onClose={closeProject}
          onPrev={() => stepProject(-1)}
          onNext={() => stepProject(1)}
          onOpenImage={() =>
            setLightbox({
              images: [
                {
                  src: activeProject.image,
                  alt: `${activeProject.title} screenshot`,
                },
              ],
              index: 0,
            })
          }
        />
      )}

      {lightbox && (
        <Lightbox
          images={lightbox.images}
          index={lightbox.index}
          onIndexChange={changeLightboxIndex}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
};

export default Work;
