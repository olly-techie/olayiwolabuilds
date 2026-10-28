import { useEffect, useRef } from "react";
import "./styles/WhatIDo.css";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const WhatIDo = () => {
  const containerRef = useRef<(HTMLDivElement | null)[]>([]);
  const setRef = (el: HTMLDivElement | null, index: number) => {
    containerRef.current[index] = el;
  };
  useEffect(() => {
    // Register touch-device handlers with stable references so the cleanup
    // can actually remove them (the old code passed a fresh anonymous
    // function to removeEventListener, which removed nothing).
    if (!ScrollTrigger.isTouch) return;

    const active: Array<{ el: HTMLDivElement; fn: () => void }> = [];
    containerRef.current.forEach((container) => {
      if (!container) return;
      container.classList.remove("what-noTouch");
      const fn = () => handleClick(container);
      container.addEventListener("click", fn);
      active.push({ el: container, fn });
    });
    return () => {
      active.forEach(({ el, fn }) => el.removeEventListener("click", fn));
    };
  }, []);
  return (
    <div className="whatIDO">
      <div className="what-box">
        <h2 className="title">
          W<span className="hat-h2">HAT</span>
          <div>
            I<span className="do-h2"> DO</span>
          </div>
        </h2>
      </div>
      <div className="what-box">
        <div className="what-box-in">
          <div className="what-border2">
            <svg width="100%">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="100%"
                stroke="white"
                strokeWidth="2"
                strokeDasharray="7,7"
              />
              <line
                x1="100%"
                y1="0"
                x2="100%"
                y2="100%"
                stroke="white"
                strokeWidth="2"
                strokeDasharray="7,7"
              />
            </svg>
          </div>
          <div
            className="what-content what-noTouch"
            ref={(el) => setRef(el, 0)}
          >
            <div className="what-border1">
              <svg height="100%">
                <line
                  x1="0"
                  y1="0"
                  x2="100%"
                  y2="0"
                  stroke="white"
                  strokeWidth="2"
                  strokeDasharray="6,6"
                />
                <line
                  x1="0"
                  y1="100%"
                  x2="100%"
                  y2="100%"
                  stroke="white"
                  strokeWidth="2"
                  strokeDasharray="6,6"
                />
              </svg>
            </div>
            <div className="what-corner"></div>

            <div className="what-content-in">
              <h3>WEBSITES THAT WATCH WEIGHT</h3>
              <h4>Fast, Responsive, Bloat-Free</h4>
              <p>
                Sites that hit 90+ Lighthouse without bloat. I treat that as a
                competitive edge, not a checkbox.
              </p>
              <h5>Skillset & tools</h5>
              <div className="what-content-flex">
                <div className="what-tags">JavaScript / TypeScript</div>
                <div className="what-tags">Go</div>
                <div className="what-tags">Bash</div>
                <div className="what-tags">Next.js</div>
                <div className="what-tags">Tailwind</div>
                <div className="what-tags">Node</div>
                <div className="what-tags">PHP</div>
                <div className="what-tags">Linux</div>
                <div className="what-tags">Performance tuning</div>
                <div className="what-tags">Ship weekly</div>
              </div>
              <div className="what-arrow"></div>
            </div>
          </div>
          <div
            className="what-content what-noTouch"
            ref={(el) => setRef(el, 1)}
          >
            <div className="what-border1">
              <svg height="100%">
                <line
                  x1="0"
                  y1="100%"
                  x2="100%"
                  y2="100%"
                  stroke="white"
                  strokeWidth="2"
                  strokeDasharray="6,6"
                />
              </svg>
            </div>
            <div className="what-corner"></div>
            <div className="what-content-in">
              <h3>BUILD &amp; INTEGRATE</h3>
              <h4>Practical AI, Real Workflows</h4>
              <p>
                LLM features that earn their place by saving time or removing a
                step the user feels. Gemini, Groq, OpenRouter and OkeyMeta's
                Julian behind one OpenAI-compatible layer, with RAG when an
                answer needs to be grounded.
              </p>
              <h5>Skillset & tools</h5>
              <div className="what-content-flex">
                <div className="what-tags">Gemini</div>
                <div className="what-tags">Groq</div>
                <div className="what-tags">OpenRouter</div>
                <div className="what-tags">Julian · OkeyMeta</div>
                <div className="what-tags">RAG</div>
                <div className="what-tags">LLM integrations</div>
              </div>
              <div className="what-arrow"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatIDo;

function handleClick(container: HTMLDivElement) {
  container.classList.toggle("what-content-active");
  container.classList.remove("what-sibling");
  if (container.parentElement) {
    const siblings = Array.from(container.parentElement.children);

    siblings.forEach((sibling) => {
      if (sibling !== container) {
        sibling.classList.remove("what-content-active");
        sibling.classList.toggle("what-sibling");
      }
    });
  }
}
