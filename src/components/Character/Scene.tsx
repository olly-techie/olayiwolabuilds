import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setCharTimeline, setAllTimeline } from "../utils/GsapScroll";
import { isLiteMode } from "../../utils/lite";

gsap.registerPlugin(ScrollTrigger);

const CharacterScene = () => {
  const [loaded, setLoaded] = useState(false);
  const [stopped, setStopped] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const releasedRef = useRef(false);

  // This scene only owns its own visual state (the "loaded" reveal) and the
  // scroll timelines keyed to the character slot. The loader's progress ramp
  // is intentionally NOT driven from here: MainContainer only mounts this
  // component above 1024px (and Landing drops it on mobile), so tying the
  // loader to it left the percentage stuck at 0% on narrow viewports. The
  // LoadingProvider now owns the ramp and observes the portrait directly.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) {
      onImageLoad();
    } else {
      img?.addEventListener("load", onImageLoad);
      img?.addEventListener("error", onImageLoad);
    }

    return () => {
      // The img events belong to this mount; reset reveal state so a StrictMode
      // remount can run its own onImageLoad.
      releasedRef.current = false;
      img?.removeEventListener("load", onImageLoad);
      img?.removeEventListener("error", onImageLoad);
    };
  }, []);

  // Desktop only (the CSS rule is gated to >=1025px): the fixed character slot
  // is only meant to accompany the hero/about region. Once "What I Do" reaches
  // the viewport midpoint we hide the whole slot, so its rim glow and soft
  // lower gradient stop bleeding over Career/Work/Contact.
  //
  // This used to read .whatIDO's rect inside a window "scroll" handler. With
  // ScrollSmoother the content keeps easing for ~1.5s after the last native
  // scroll event, so the final handler pass could still measure the section as
  // visible when scrolling back to the top and never run again, leaving the
  // portrait hidden. A ScrollTrigger updates on the smoother's tick and
  // reverse-scrolls for free.
  useEffect(() => {
    const what = document.querySelector(".whatIDO");
    if (!what) return;

    const trigger = ScrollTrigger.create({
      trigger: what,
      start: "top center",
      end: "bottom top",
      invalidateOnRefresh: true,
      // Hide on the way down and keep it hidden for the rest of the page;
      // only scrolling back above the start point brings it back.
      onEnter: () => setStopped(true),
      onLeaveBack: () => setStopped(false),
      onRefresh: (self) => setStopped(self.progress > 0),
    });

    return () => trigger.kill();
  }, []);

  const onImageLoad = () => {
    // Idempotent: a StrictMode remount can re-fire this via img.complete.
    if (releasedRef.current) return;
    releasedRef.current = true;
    setLoaded(true);
    // Fire the scroll timelines keyed to the (now static) character slot.
    // setCharTimeline/setAllTimeline kill their previous timelines first, so
    // this stays safe even when the character slot remounts.
    try {
      if (!isLiteMode()) {
        setCharTimeline();
        setAllTimeline();
      }
    } catch (err) {
      console.warn("scroll timelines failed", err);
    }
  };

  return (
    <div
      className={`character-container${loaded ? " character-loaded" : ""}${
        stopped ? " character-stopped" : ""
      }`}
    >
      <div className="character-model">
        <img
          ref={imgRef}
          src="/images/char.webp"
          alt="Olly"
          width={1254}
          height={1254}
          decoding="async"
          className="character-img"
        />
        <div className="character-rim"></div>
        <div className="character-hover"></div>
      </div>
    </div>
  );
};

export default CharacterScene;
