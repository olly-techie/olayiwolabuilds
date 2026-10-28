import {
  FaGithub,
  FaWhatsapp,
  FaXTwitter,
  FaFacebookF,
} from "react-icons/fa6";
import "./styles/SocialIcons.css";
import { TbNotes } from "react-icons/tb";
import { useEffect } from "react";
import HoverLinks from "./HoverLinks";
import { openCv } from "../utils/openers";

const SocialIcons = () => {
  useEffect(() => {
    const social = document.getElementById("social") as HTMLElement | null;
    if (!social) return;

    // forEach' return value was previously discarded, so cleanups never ran:
    // document-level mousemove listeners and per-icon rAF loops leaked
    // forever. Collect them and dispose properly.
    const cleanups: Array<() => void> = [];

    social.querySelectorAll("span").forEach((item) => {
      const elem = item as HTMLElement;
      const link = elem.querySelector("a") as HTMLElement;

      const rect = elem.getBoundingClientRect();
      let mouseX = rect.width / 2;
      let mouseY = rect.height / 2;
      let currentX = 0;
      let currentY = 0;

      let rafId = 0;
      let running = false;

      const tick = () => {
        currentX += (mouseX - currentX) * 0.1;
        currentY += (mouseY - currentY) * 0.1;
        link.style.setProperty("--siLeft", `${currentX}px`);
        link.style.setProperty("--siTop", `${currentY}px`);

        if (
          Math.abs(mouseX - currentX) < 0.5 &&
          Math.abs(mouseY - currentY) < 0.5
        ) {
          running = false; // settled; the mouse handler kicks it back up.
          return;
        }
        rafId = requestAnimationFrame(tick);
      };

      const start = () => {
        if (running) return;
        running = true;
        rafId = requestAnimationFrame(tick);
      };

      const onMouseMove = (e: MouseEvent) => {
        // re-measure: the cached rect went stale the moment the page scrolled.
        const fresh = elem.getBoundingClientRect();
        const x = e.clientX - fresh.left;
        const y = e.clientY - fresh.top;

        if (x < 40 && x > 10 && y < 40 && y > 5) {
          mouseX = x;
          mouseY = y;
        } else {
          mouseX = rect.width / 2;
          mouseY = fresh.height / 2;
        }
        start();
      };

      document.addEventListener("mousemove", onMouseMove);
      start();

      cleanups.push(() => {
        document.removeEventListener("mousemove", onMouseMove);
        cancelAnimationFrame(rafId);
        running = false;
      });
    });

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return (
    <div className="icons-section">
      <div className="social-icons" data-cursor="icons" id="social">
        <span>
          <a
            href="https://github.com/olly-techie"
            target="_blank"
            rel="noreferrer"
          >
            <FaGithub />
          </a>
        </span>
        <span>
          <a
            href="https://x.com/olayiwolabuilds"
            target="_blank"
            rel="noreferrer"
          >
            <FaXTwitter />
          </a>
        </span>
        <span>
          <a
            href="https://wa.me/2348083938484"
            target="_blank"
            rel="noreferrer"
          >
            <FaWhatsapp />
          </a>
        </span>
        <span>
          <a
            href="https://www.facebook.com/olayiwolabuilds"
            target="_blank"
            rel="noreferrer"
          >
            <FaFacebookF />
          </a>
        </span>
      </div>
      <button
        className="resume-button"
        type="button"
        onClick={openCv}
        aria-haspopup="dialog"
        aria-label="Preview résumé"
      >
        <HoverLinks text="RESUME" />
        <span>
          <TbNotes />
        </span>
      </button>
    </div>
  );
};

export default SocialIcons;
