import { PropsWithChildren, useEffect } from "react";
import { gsap } from "gsap";
import "./styles/Landing.css";

// "changing text on the pic": alternates on the right of the character
const PHRASES: [string, string][] = [
  ["AI", "BUILDER"],
  ["PRODUCTS", "ENGINEER"],
];
const INTERVAL = 2800;

const Landing = ({ children }: PropsWithChildren) => {
  // Rotate the split-line title between the two phrases. The classes match
  // the ones initialFX.ts re-splits per-character at load, so the intro
  // stutter animation still plays once on the first phrase.
  useEffect(() => {
    let i = 0;
    const nodes = () =>
      document.querySelectorAll<HTMLElement>(
        ".landing-h2-1, .landing-h2-2, .landing-h2-info, .landing-h2-info-1"
      );

    const swap = () => {
      i = (i + 1) % PHRASES.length;
      const [first, second] = PHRASES[i];
      gsap.to(nodes(), {
        y: 16,
        opacity: 0,
        duration: 0.28,
        ease: "power2.in",
        stagger: 0.04,
        onComplete: () => {
          document.querySelectorAll<HTMLElement>(".landing-h2-1, .landing-h2-info").forEach((el) => (el.textContent = first));
          document
            .querySelectorAll<HTMLElement>(".landing-h2-2, .landing-h2-info-1")
            .forEach((el) => (el.textContent = second));
          gsap.fromTo(
            nodes(),
            { y: -16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.34, ease: "power2.out", stagger: 0.05 }
          );
        },
      });
    };

    const id = window.setInterval(swap, INTERVAL);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      <div className="landing-section" id="landingDiv">
        <div className="landing-container">
          <div className="landing-intro">
            <h2>I'm</h2>
            <h1>
              ØLAYIWOLA
              <br />
              <span>ABDULLAH</span>
            </h1>
          </div>
          <div className="landing-info">
            <h3>Software Engineer &</h3>
            <h2 className="landing-info-h2">
              <div className="landing-h2-1">AI</div>
              <div className="landing-h2-2">BUILDER</div>
            </h2>
            <h2>
              <div className="landing-h2-info">AI</div>
              <div className="landing-h2-info-1">BUILDER</div>
            </h2>
          </div>
        </div>
        {children}
      </div>
    </>
  );
};

export default Landing;
