import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setProgress } from "../Loading";
import { useLoading } from "../../context/LoadingProvider";
import { setCharTimeline, setAllTimeline } from "../utils/GsapScroll";
import { isLiteMode } from "../../utils/lite";

gsap.registerPlugin(ScrollTrigger);

const CharacterScene = () => {
  const [loaded, setLoaded] = useState(false);
  const [stopped, setStopped] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const releasedRef = useRef(false);
  const progressRef = useRef<ReturnType<typeof setProgress> | null>(null);
  const { setLoading } = useLoading();

  // Simulated progress; the "character" is a local image, so this completes
  // almost instantly once the image arrives.
  useEffect(() => {
    progressRef.current = setProgress((value) => setLoading(value));

    const img = imgRef.current;
    if (img?.complete) {
      onImageLoad();
    } else {
      img?.addEventListener("load", onImageLoad);
      img?.addEventListener("error", onImageLoad);
    }

    // Safety net: the loader must never hang on a single asset. If the
    // portrait is still trickling in after 2.5s (throttled mobile network),
    // release the ramp anyway — the character container fades in on its own
    // whenever the img finally lands, so the page never waits for it.
    const deadline = window.setTimeout(onImageLoad, 2500);

    return () => {
      window.clearTimeout(deadline);
      // Kill this mount's ramp: a StrictMode remount creates its own handle,
      // and letting the old one keep firing setLoading made the percentage
      // flicker non-monotonically between two racing ramps.
      progressRef.current?.stop();
      // The img events above belong to this mount; reset release state so the
      // next mount can run its own onImageLoad and release its own fresh
      // ramp (releasedRef persisting across remounts would starve the new
      // mount's release path).
      releasedRef.current = false;
      img?.removeEventListener("load", onImageLoad);
      img?.removeEventListener("error", onImageLoad);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    // Idempotent: the deadline and the img's own load event race, so a
    // second fire must be a no-op.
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
    progressRef.current?.loaded();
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
