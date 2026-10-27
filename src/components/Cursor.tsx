import { useEffect, useRef } from "react";
import "./styles/Cursor.css";
import gsap from "gsap";

const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    let hover = false;
    let frame = 0;
    const mousePos = { x: 0, y: 0 };
    const cursorPos = { x: 0, y: 0 };

    const onMouseMove = (e: MouseEvent) => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;
    };
    document.addEventListener("mousemove", onMouseMove);

    const loop = () => {
      if (!hover) {
        const delay = 6;
        cursorPos.x += (mousePos.x - cursorPos.x) / delay;
        cursorPos.y += (mousePos.y - cursorPos.y) / delay;
        // overwrite:true — without it a fresh tween started every frame
        // stacked on top of the previous one.
        gsap.to(cursor, {
          x: cursorPos.x,
          y: cursorPos.y,
          duration: 0.1,
          overwrite: true,
        });
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    // Delegated handlers instead of querySelectorAll at mount — this keeps
    // working for content that exists only after lazy chunks resolve
    // (TechStack, etc.) and never leaks listeners on unmount.
    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest?.("[data-cursor]") as HTMLElement | null;
      if (!el) return;
      const mode = el.dataset.cursor;
      if (mode === "icons") {
        cursor.classList.add("cursor-icons");
        const rect = el.getBoundingClientRect();
        gsap.to(cursor, {
          x: rect.left,
          y: rect.top,
          duration: 0.1,
          overwrite: true,
        });
        cursor.style.setProperty("--cursorH", `${rect.height}px`);
        hover = true;
      } else if (mode === "disable") {
        cursor.classList.add("cursor-disable");
      }
    };
    const onOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest?.("[data-cursor]") as HTMLElement | null;
      if (!el) return;
      // Ignore "moves between children within the same [data-cursor] host".
      if (el.contains(e.relatedTarget as Node)) return;
      cursor.classList.remove("cursor-disable", "cursor-icons");
      hover = false;
    };
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      cancelAnimationFrame(frame);
      gsap.killTweensOf(cursor);
    };
  }, []);

  return <div className="cursor-main" ref={cursorRef}></div>;
};

export default Cursor;
