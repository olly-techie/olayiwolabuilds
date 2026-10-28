import { useState, useCallback, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles/Work.css";
import WorkImage from "./WorkImage";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { MdArrowBack, MdArrowForward } from "react-icons/md";
gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const projects = [
  {
    title: "Aqinode",
    category: "Startup · Practical AI",
    tools: "LLM integrations, AI experiments, shipping useful products",
    image: "/images/aqinode.webp",
    link: "https://aqinode.com.ng",
  },
  {
    title: "Kayla",
    category: "AI · Voice Assistant",
    tools: "Realtime speech, local memory, desktop control",
    image: "/images/kayla.webp",
    link: "https://github.com/olly-techie/kayla-the-assistant",
  },
  {
    title: "LANShare",
    category: "Web · File Sharing",
    tools: "Node.js, local WiFi, link and QR transfers",
    image: "/images/lanshare.webp",
    link: "https://github.com/olly-techie/lanshare",
  },
  {
    title: "Lyrics-TUI",
    category: "CLI · Music",
    tools: "Python, terminal UI, synced LRC lyrics from LRCLIB",
    image: "/images/lyrics-tui.webp",
    link: "https://github.com/olly-techie/lyrics-tui",
  },
  {
    title: "Syncro",
    category: "Tools · Screen Mirroring",
    tools: "Wireless scrcpy mirroring, one shell script",
    image: "/images/syncro.webp",
    link: "https://github.com/olly-techie/syncro",
  },
  {
    title: "Vibe Checker",
    category: "Analytics",
    tools: "Checks AI output quality with a human in the loop",
    image: "/images/vibechecker.webp",
    link: "https://vibechecker-web.vercel.app",
  },
];

const DESKTOP_QUERY = "(min-width: 1025px)";
const MOBILE_QUERY = "(max-width: 1024px)";

const Work = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const indexRef = useRef(0);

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
  // Mobile/tablet: no pin, no scrub. The arrows/dots animate the track
  // directly, and the setup below just restores the slide the user was on when
  // resizing from desktop.
  useEffect(() => {
    const section = sectionRef.current;
    const container = containerRef.current;
    const track = trackRef.current;
    if (!section || !container || !track) return;

    const distance = () =>
      Math.max(0, (projects.length - 1) * container.clientWidth);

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

    mm.add(MOBILE_QUERY, () => {
      gsap.set(track, { x: -indexRef.current * container.clientWidth });

      return () => {
        gsap.set(track, { clearProps: "transform" });
      };
    });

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
            data-cursor="disable"
          >
            <MdArrowBack />
          </button>
          <button
            className="carousel-arrow carousel-arrow-right"
            onClick={goToNext}
            aria-label="Next project"
            data-cursor="disable"
          >
            <MdArrowForward />
          </button>

          {/* Slides */}
          <div className="carousel-track-container" ref={containerRef}>
            <div className="carousel-track" ref={trackRef}>
              {projects.map((project, index) => (
                <div className="carousel-slide" key={index}>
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
                      </div>
                    </div>
                    <div className="carousel-image-wrapper">
                      <WorkImage
                        image={project.image}
                        alt={project.title}
                        link={project.link}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dot Indicators */}
          <div className="carousel-dots">
            {projects.map((_, index) => (
              <button
                key={index}
                className={`carousel-dot ${
                  index === currentIndex ? "carousel-dot-active" : ""
                }`}
                onClick={() => goToSlide(index)}
                aria-label={`Go to project ${index + 1}`}
                data-cursor="disable"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Work;
