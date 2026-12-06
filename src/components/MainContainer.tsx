import { PropsWithChildren, useEffect, useState } from "react";
import About from "./About";
import Career from "./Career";
import Changelog from "./Changelog";
import Contact from "./Contact";
import Cursor from "./Cursor";
import CvModal from "./CvModal";
import Github from "./Github";
import Landing from "./Landing";
import Navbar from "./Navbar";
import Shortcuts from "./Shortcuts";
import SocialIcons from "./SocialIcons";
import WhatIDo from "./WhatIDo";
import Work from "./Work";
import HowIWork from "./HowIWork";
import setSplitText from "./utils/splitText";
import { isLiteMode } from "../utils/lite";

const MainContainer = ({ children }: PropsWithChildren) => {
  const [isDesktopView, setIsDesktopView] = useState<boolean>(
    window.innerWidth > 1024
  );
  // Resolve once per page load: the class is already on <html> before React
  // renders (see main.tsx), so this only gates the split-text motion below.
  const [lite] = useState(isLiteMode);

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
            {/* The old tech showcase (sphere pit / constellation / bento /
                yard) is gone as of 2026 — see HowIWork.tsx. This section is
                plain markup now, so it renders identically in lite mode. */}
            <HowIWork />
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
