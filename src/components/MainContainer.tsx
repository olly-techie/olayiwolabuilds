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
import TechBento from "./TechBento";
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
  // The tech section's default is the static bento grid. The 3D variants
  // (playable Yard / icosahedron) ride behind ?yard / ?icosa and are the
  // only thing that pulls the three.js chunk — regular visitors never pay
  // for it at all now.
  const [variant3D] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.has("yard") || params.has("icosa");
  });
  // The 3D chunk is deferred to browser-idle (capped at 2s, rAF-frame
  // fallback where requestIdleCallback is missing) so its download never
  // races the loader's char.webp.
  const [techReady, setTechReady] = useState(false);

  useEffect(() => {
    if (lite || !variant3D) return;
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
  }, [lite, variant3D]);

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
            {/* Tech: the static bento grid everywhere by default. Only a
                ?yard / ?icosa visitor (non-lite) mounts the lazy WebGL
                dispatcher instead. */}
            {lite || !variant3D ? (
              <TechBento />
            ) : (
              <SceneBoundary>
                <Suspense fallback={null}>
                  {/* Deferred to idle (capped at 2s): still a ~230KB chunk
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
