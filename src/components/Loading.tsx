import { useEffect, useState } from "react";
import "./styles/Loading.css";
import { useLoading } from "../context/LoadingProvider";
import { initialFX } from "./utils/initialFX";

import Marquee from "react-fast-marquee";

const Loading = ({ percent }: { percent: number }) => {
  const { setIsLoading } = useLoading();
  const [loaded, setLoaded] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [clicked, setClicked] = useState(false);

  // Once the percent hits 100, stage the loader out. Timers belong in an
  // effect. Previously this lived in the render body, queuing fresh
  // setTimeouts on every re-render after 100%.
  //
  // 350ms for the "complete" beat, 450ms for the swap, 400ms before the
  // content FX: the tiers keep their rhythm but the total after-100 run time
  // drops from 2.5s of pure theater to 1.2s.
  useEffect(() => {
    if (percent < 100) return;
    let inner: number | undefined;
    const outer = window.setTimeout(() => {
      setLoaded(true);
      inner = window.setTimeout(() => setIsLoaded(true), 450);
    }, 350);
    return () => {
      window.clearTimeout(outer);
      if (inner) window.clearTimeout(inner);
    };
  }, [percent]);

  // Kick FX + dismiss the loader after the outer animation had its moment.
  // initialFX flips the smoother paused state, splits the landing text and
  // fades the sections in. cleanup guards against StrictMode remounts.
  useEffect(() => {
    if (!isLoaded) return;
    setClicked(true);
    const timer = window.setTimeout(() => {
      initialFX();
      setIsLoading(false);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [isLoaded, setIsLoading]);

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    const { currentTarget: target } = e;
    const rect = target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    target.style.setProperty("--mouse-x", `${x}px`);
    target.style.setProperty("--mouse-y", `${y}px`);
  }

  return (
    <>
      <div className="loading-header">
        <a href="/#" className="loader-title" data-cursor="disable">
          Ø<span className="f-dot" style={{ color: "var(--accentColor)" }}>
            .
          </span>
        </a>
        <div className={`loaderGame ${clicked ? "loader-out" : ""}`}>
          <div className="loaderGame-container">
            <div className="loaderGame-in">
              {[...Array(27)].map((_, index) => (
                <div className="loaderGame-line" key={index}></div>
              ))}
            </div>
            <div className="loaderGame-ball"></div>
          </div>
        </div>
      </div>
      <div className="loading-screen">
        <div className="loading-marquee">
          <Marquee>
            <span> Developer</span> <span>Software Engineer</span>
            <span> Developer</span> <span>Software Engineer</span>
          </Marquee>
        </div>
        <div
          className={`loading-wrap ${clicked ? "loading-clicked" : ""}`}
          onMouseMove={(e) => handleMouseMove(e)}
        >
          <div className="loading-hover"></div>
          <div className={`loading-button ${loaded ? "loading-complete" : ""}`}>
            <div className="loading-container">
              <div className="loading-content">
                <div className="loading-content-in">
                  Loading <span>{percent}%</span>
                </div>
              </div>
              <div className="loading-box"></div>
            </div>
            <div className="loading-content2">
              <span>Welcome</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Loading;

/**
 * Fake-but-fast loading ramp. `loaded()` cuts straight to 100 once the
 * character has actually arrived; the caller tracks its own interval via
 * clear/percent handles if it needs them.
 */
export const setProgress = (setLoading: (value: number) => void) => {
  let percent = 0;
  // window.setInterval, not the bare global: with @types/node in scope the
  // ambient setInterval returns NodeJS.Timeout, which is incompatible with
  // the number id this handle is compared/cleared against elsewhere.
  let interval: number = window.setInterval(() => {
    percent = Math.min(91, percent + Math.round(Math.random() * 6));
    setLoading(percent);
    if (percent >= 91) window.clearInterval(interval);
  }, 50);

  function loaded() {
    // Guard: after the ramp resolved, a late double-call (image lands after
    // the deadline release) must not start another interval.
    if (percent >= 100) {
      setLoading(100);
      return Promise.resolve(percent);
    }
    return new Promise<number>((resolve) => {
      window.clearInterval(interval);
      interval = window.setInterval(() => {
        if (percent < 100) {
          percent++;
          setLoading(percent);
        } else {
          resolve(percent);
          window.clearInterval(interval);
        }
      }, 30);
    });
  }

  // Aborts the ramp. StrictMode remounts start a fresh handle, so a dead
  // interval from a previous mount must not keep ticking setLoading forever.
  function stop() {
    window.clearInterval(interval);
  }

  return { loaded, percent, stop };
};
