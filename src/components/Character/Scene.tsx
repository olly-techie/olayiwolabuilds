import { useEffect, useRef, useState } from "react";
import { setProgress } from "../Loading";
import { useLoading } from "../../context/LoadingProvider";
import { setCharTimeline, setAllTimeline } from "../utils/GsapScroll";

const CharacterScene = () => {
  const [loaded, setLoaded] = useState(false);
  const [stopped, setStopped] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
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

    return () => {
      img?.removeEventListener("load", onImageLoad);
      img?.removeEventListener("error", onImageLoad);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Desktop only (the CSS rule is gated to >=1025px): the fixed character slot
  // is only meant to accompany the hero/about region. Once "What I Do" reaches
  // the viewport midpoint we hide the whole slot, so its rim glow and soft
  // lower gradient stop bleeding over Career/Work/Contact.
  useEffect(() => {
    const handleScroll = () => {
      const what = document.querySelector(".whatIDO");
      if (!what) return;
      setStopped(what.getBoundingClientRect().top < window.innerHeight * 0.5);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const onImageLoad = () => {
    setLoaded(true);
    // Fire the scroll timelines keyed to the (now static) character slot.
    // setCharTimeline/setAllTimeline kill their previous timelines first, so
    // this stays safe even when the character slot remounts.
    try {
      setCharTimeline();
      setAllTimeline();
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
          src="/images/char.png"
          alt="Olly"
          className="character-img"
        />
        <div className="character-rim"></div>
        <div className="character-hover"></div>
      </div>
    </div>
  );
};

export default CharacterScene;
