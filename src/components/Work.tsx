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
  // Desktop: the section is pinned for (projects - 1) container widths of
  // vertical scroll and the track is scrubbed sideways by ScrollTrigger. This
  // is registered through gsap.matchMedia so it is created/destroyed whenever
  // the viewport crosses the desktop breakpoint.
  //
  // Mobile/tablet: no pin, no scrub. The arrows/dots (and a horizontal swipe)
  // animate the track directly, and the setup below just restores the slide the
  // user was on when resizing from desktop.
  useEffect(() => {
    const section = sectionRef.current;
    const container = containerRef.current;
    const track = trackRef.current;
    if (!section || !container || !track) return;

    const distance = () =>
      Math.max(0, (projects.length - 1) * container.clientWidth);

    // On phones/tablets the carousel is a real horizontal scroll container, so
    // there is no transform and no pin. Native panning alone was not reliable
    // on every mobile browser (iOS in a transformed smoother wrapper, older
    // Android WebViews), so a pointer drag moves scrollLeft directly and the
    // release snaps to the nearest slide. `touch-action: pan-y` in CSS keeps
    // vertical page scrolling native while handing horizontal gestures to us.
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

      let pointerId: number | null = null;
      let startX = 0;
      let startY = 0;
      let startLeft = 0;
      let dragging = false;
      let suppressClickUntil = 0;

      const onDown = (event: PointerEvent) => {
        // This handler only exists at the mobile breakpoint, so a mouse drag
        // must work too: responsive-design mode and touchscreen-less testing
        // is how most people check the "mobile" layout.
        if (pointerId !== null) return;
        pointerId = event.pointerId;
        startX = event.clientX;
        startY = event.clientY;
        startLeft = container.scrollLeft;
        dragging = false;
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerId !== pointerId) return;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;

        if (!dragging) {
          // Give the first few pixels to a vertical gesture so the page can
          // still be scrolled from on top of the carousel.
          if (Math.abs(dx) < 6) return;
          if (Math.abs(dx) < Math.abs(dy) * 1.1) {
            pointerId = null;
            return;
          }
          dragging = true;
          gsap.killTweensOf(container);
        }

        container.scrollLeft = startLeft - dx;
      };

      const finish = () => {
        if (pointerId === null) return;
        pointerId = null;
        if (!dragging) return;
        dragging = false;
        // The browser fires a click after a touch drag; don't let it open the
        // case study or lightbox.
        suppressClickUntil = performance.now() + 350;
        // Snap to the slide currently nearest the left edge (this also gives
        // the swipe its threshold: less than half a slide springs back).
        snapTo(Math.round(container.scrollLeft / width()));
      };

      const onClickCapture = (event: MouseEvent) => {
        if (performance.now() < suppressClickUntil) {
          event.preventDefault();
          event.stopPropagation();
        }
      };

      gsap.set(track, { clearProps: "transform" });
      place();
      container.addEventListener("scroll", syncIndex, { passive: true });
      container.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", finish);
      window.addEventListener("pointercancel", finish);
      container.addEventListener("click", onClickCapture, true);
      window.addEventListener("resize", place);

      return () => {
        gsap.killTweensOf(container);
        container.removeEventListener("scroll", syncIndex);
        container.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", finish);
        window.removeEventListener("pointercancel", finish);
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

    mm.add(DESKTOP_QUERY, () => {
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
    });

    mm.add(MOBILE_QUERY, setupMobileScroll);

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

    // Mobile scrolls the real container. Tween scrollLeft with GSAP instead of
    // relying on scrollTo({behavior:"smooth"}), which silently does nothing in
    // some mobile WebViews when the page uses a transformed smooth-scroll
    // wrapper. Desktop/lite desktop keeps the GSAP x transform.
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
