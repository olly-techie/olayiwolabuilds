import { lazy, PropsWithChildren, Suspense, useEffect, useState } from "react";
import About from "./About";
import Career from "./Career";
import Changelog from "./Changelog";
import Contact from "./Contact";
import Cursor from "./Cursor";
import CvModal from "./CvModal";
import Github from "./Github";
import Landing from "./Landing";
import Navbar from "./Navbar";
import SceneBoundary from "./SceneBoundary";
import Shortcuts from "./Shortcuts";
import SocialIcons from "./SocialIcons";
import WhatIDo from "./WhatIDo";
import Work from "./Work";
import TechGrid from "./TechGrid";
import setSplitText from "./utils/splitText";
import { isLiteMode } from "../utils/lite";

const TechStack = lazy(() => import("./TechStack"));

const MainContainer = ({ children }: PropsWithChildren) => {
  const [isDesktopView, setIsDesktopView] = useState<boolean>(
    window.innerWidth > 1024
  );
  // Resolve once per page load: the class is already on <html> before React
  // renders (see main.tsx), so this only decides which components mount.
  const [lite] = useState(isLiteMode);
  // The physics pit's chunk is deferred to browser-idle (capped at 2s,
  // rAF-frame fallback where requestIdleCallback is missing) so its download
  // and WASM decode never race the loader's char.webp.
  const [techReady, setTechReady] = useState(false);

  useEffect(() => {
    if (lite) return;
    const idle = window.requestIdleCallback ?? null;
    let cancel = () => {};
    if (idle) {
      const id = idle.call(window, () => setTechReady(true), {
        timeout: 2000,
      });
      cancel = () => window.cancelIdleCallback(id);
    } else {
      const timer = window.setTimeout(() => setTechReady(true), 1200);
      cancel = () => window.clearTimeout(timer);
    }
    return cancel;
  }, [lite]);

  useEffect(() => {
    let splitTimer = 0;
    const resizeHandler = () => {
      setIsDesktopView(window.innerWidth > 1024);
      if (lite) return;
      // setSplitText() walks every paragraph/title, tears down its SplitText
      // instance and rebuilds the ScrollTriggers. Doing that inside the raw
      // resize event fires dozens of times per drag; debounce it.
      window.clearTimeout(splitTimer);
      splitTimer = window.setTimeout(setSplitText, 200);
    };
    resizeHandler();
    window.addEventListener("resize", resizeHandler);
    return () => {
      window.removeEventListener("resize", resizeHandler);
      window.clearTimeout(splitTimer);
    };
  }, [lite]);

  return (
    <div className="container-main">
      {!lite && <Cursor />}
      <Navbar />
      <SocialIcons />
      {isDesktopView && children}
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <div className="container-main">
            <Landing>{!isDesktopView && children}</Landing>
            <About />
            <WhatIDo />
            <Career />
            <Work />
            {/* The WebGL pit only renders on desktop full-fat; this static
                grid is the stack section everywhere else (≤1024px, lite). */}
            {(lite || !isDesktopView) && <TechGrid />}
            {isDesktopView && !lite && (
              <SceneBoundary>
                <Suspense fallback={null}>
                  {/* Deferred to idle (capped at 2s): still a ~220KB chunk
                      (three.js) and four sections deep — mounting it during
                      the loader made its download fight char.webp for the
                      first-paint window. */}
                  {techReady && <TechStack />}
                </Suspense>
              </SceneBoundary>
            )}
            <Github />
            <Changelog />
            <Contact />
          </div>
        </div>
      </div>
      <CvModal />
      <Shortcuts />
    </div>
  );
};

export default MainContainer;
