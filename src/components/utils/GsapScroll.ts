import gsap from "gsap";

/**
 * Scroll-driven animations for the (now static) character slot, plus the
 * career-section animations. These are keyed to CSS selectors rendered by
 * the regular London-sized sections, so they survive the character no longer
 * being a 3D model.
 *
 * setCharTimeline() can run more than once: the character slot remounts when
 * the desktop/mobile breakpoint flips in MainContainer, so every call first
 * kills its own previous timelines. Without that, stale ScrollTriggers pile
 * up and fight over .character-model / .about-me etc.
 */

let charTls: gsap.core.Timeline[] = [];
let careerTls: gsap.core.Timeline[] = [];

const killTimelines = (list: gsap.core.Timeline[]) => {
  list.forEach((tl) => {
    tl.scrollTrigger?.kill();
    tl.kill();
  });
  list.length = 0;
};

export function setCharTimeline() {
  killTimelines(charTls);

  const tl1 = gsap.timeline({
    scrollTrigger: {
      trigger: ".landing-section",
      start: "top top",
      end: "bottom top",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });
  const tl2 = gsap.timeline({
    scrollTrigger: {
      trigger: ".about-section",
      start: "center 55%",
      end: "bottom top",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });
  const tl3 = gsap.timeline({
    scrollTrigger: {
      trigger: ".whatIDO",
      start: "top top",
      end: "bottom top",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });
  charTls = [tl1, tl2, tl3];

  if (window.innerWidth <= 1024) {
    // Mobile: only the WhatIDo box needs to pop in when scrolled to.
    const tM2 = gsap.timeline({
      scrollTrigger: {
        trigger: ".what-box-in",
        start: "top 70%",
        end: "bottom top",
      },
    });
    tM2.to(".what-box-in", { display: "flex", duration: 0.1, delay: 0 }, 0);
    charTls.push(tM2);
    return;
  }

  tl1
    .fromTo(".character-model", { x: 0 }, { x: "-25%", duration: 1 }, 0)
    .to(".landing-container", { opacity: 0, duration: 0.4 }, 0)
    .to(".landing-container", { y: "40%", duration: 0.8 }, 0)
    .fromTo(".about-me", { y: "-50%" }, { y: "0%" }, 0);

  tl2
    .to(".about-section", { y: "30%", duration: 6 }, 0)
    .to(".about-section", { opacity: 0, delay: 3, duration: 2 }, 0)
    // immediateRender is off so the load state keeps the CSS -50% centring.
    // Without it the from-value (x: -12%) is painted on mount, which shifts
    // the portrait ~173px left of centre on a 1440 viewport.
    .fromTo(
      ".character-model",
      { pointerEvents: "inherit", x: "-12%" },
      { pointerEvents: "none", x: "-5%", delay: 2, duration: 5, immediateRender: false },
      0
    )
    .fromTo(
      ".what-box-in",
      { display: "none" },
      { display: "flex", duration: 0.1, delay: 6 },
      0
    )
    .fromTo(
      ".character-rim",
      { opacity: 1, scaleX: 1.4 },
      { opacity: 0, scale: 0, y: "-70%", duration: 5, delay: 2 },
      0.3
    );

  tl3
    .fromTo(
      ".character-model",
      { y: "0%" },
      { y: "-100%", duration: 4, ease: "none", delay: 1 },
      0
    )
    .fromTo(".whatIDO", { y: 0 }, { y: "15%", duration: 2 }, 0);
}

export function setAllTimeline() {
  killTimelines(careerTls);

  const careerTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: ".career-section",
      start: "top 30%",
      end: "100% center",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });
  careerTls = [careerTimeline];

  careerTimeline
    .fromTo(
      ".career-timeline",
      { maxHeight: "10%" },
      { maxHeight: "100%", duration: 0.5 },
      0
    )

    .fromTo(
      ".career-timeline",
      { opacity: 0 },
      { opacity: 1, duration: 0.1 },
      0
    )
    .fromTo(
      ".career-info-box",
      { opacity: 0 },
      { opacity: 1, stagger: 0.1, duration: 0.5 },
      0
    )
    .fromTo(
      ".career-dot",
      { animationIterationCount: "infinite" },
      {
        animationIterationCount: "1",
        delay: 0.3,
        duration: 0.1,
      },
      0
    );

  if (window.innerWidth > 1024) {
    careerTimeline.fromTo(
      ".career-section",
      { y: 0 },
      { y: "20%", duration: 0.5, delay: 0.2 },
      0
    );
  } else {
    // no-op tween so the mobile layout is unaffected; kept from the template
    careerTimeline.fromTo(
      ".career-section",
      { y: 0 },
      { y: 0, duration: 0.5, delay: 0.2 },
      0
    );
  }
}
