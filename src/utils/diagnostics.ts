// Build + runtime diagnostics. `?debug` adds a fixed HUD that reports what the
// browser is actually doing (viewport, media queries, scroll geometry, and a
// live tail of pointer/touch/mouse/scroll events on the work carousel). This
// survives phones where attaching a desktop debugger is not practical.
export const BUILD_ID = "carousel-2026-10-28-3";

type Hud = (line: string) => void;

const describe = (el: EventTarget | null) => {
  if (!(el instanceof Element)) return String(el);
  const cls = el.className
    ? `.${String(el.className).split(" ").filter(Boolean).slice(0, 2).join(".")}`
    : "";
  return `${el.tagName.toLowerCase()}${cls}`;
};

function carousel(): HTMLElement | null {
  return document.querySelector<HTMLElement>(".carousel-track-container");
}

function baseLine() {
  const c = carousel();
  const cs = c ? getComputedStyle(c) : null;
  return [
    `build ${BUILD_ID}`,
    `vw ${window.innerWidth} vh ${window.innerHeight} dpr ${window.devicePixelRatio}`,
    `mq<=1024 ${matchMedia("(max-width: 1024px)").matches} coarse ${matchMedia("(pointer: coarse)").matches}`,
    `PointerEvent ${"PointerEvent" in window} touch ${"ontouchstart" in window}`,
    c
      ? `carousel scroll ${c.scrollWidth}/${c.clientWidth} left ${Math.round(c.scrollLeft)}`
      : "carousel: not mounted",
    cs ? `touch-action ${cs.touchAction} overflow-x ${cs.overflowX}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function initDiagnostics() {
  console.info(`[olly] build ${BUILD_ID}`);

  const enabled = new URLSearchParams(window.location.search).has("debug");
  if (!enabled) return;

  let hud: Hud = () => {};
  let mounted = false;

  const mount = () => {
    if (mounted || !document.body) return;
    mounted = true;
    const el = document.createElement("div");
    el.id = "debug-hud";
    el.style.cssText = [
      "position:fixed",
      "left:0",
      "right:0",
      "bottom:0",
      "z-index:2147483647",
      "max-height:46vh",
      "overflow:auto",
      "padding:8px 10px",
      "background:rgba(0,0,0,.88)",
      "color:#5eead4",
      "font:11px/1.45 ui-monospace,SFMono-Regular,monospace",
      "white-space:pre-wrap",
      "pointer-events:none",
      "border-top:1px solid #14b8a6",
    ].join(";");
    document.body.appendChild(el);

    const lines: string[] = [];
    hud = (line) => {
      lines.unshift(line);
      if (lines.length > 16) lines.length = 16;
      el.textContent = baseLine() + "\n\n" + lines.join("\n");
    };
    hud("waiting for gestures…");
    window.setInterval(() => hud("·"), 1000);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }

  const log = (kind: string, x?: number, y?: number, target?: EventTarget | null) => {
    const c = carousel();
    const extra = c ? ` left ${Math.round(c.scrollLeft)}` : "";
    hud(
      `${kind} ${x !== undefined ? `${Math.round(x)},${Math.round(y ?? 0)}` : ""} ${
        target ? describe(target) : ""
      }${extra}`
    );
    console.info(`[carousel] ${kind}`, x, y, target ? describe(target) : "", extra);
  };

  window.addEventListener(
    "pointerdown",
    (e) => log("pointerdown", e.clientX, e.clientY, e.target),
    true
  );
  window.addEventListener(
    "pointermove",
    (e) => log("pointermove", e.clientX, e.clientY),
    true
  );
  window.addEventListener("pointerup", (e) => log("pointerup", e.clientX, e.clientY), true);
  window.addEventListener("pointercancel", () => log("pointercancel"), true);
  window.addEventListener(
    "touchstart",
    (e) => {
      const t = e.changedTouches[0];
      log("touchstart", t?.clientX, t?.clientY, e.target);
    },
    true
  );
  window.addEventListener(
    "touchmove",
    (e) => {
      const t = e.changedTouches[0];
      log("touchmove", t?.clientX, t?.clientY);
    },
    { capture: true, passive: true }
  );
  window.addEventListener("touchend", (e) => log("touchend", undefined, undefined, e.target), true);
  window.addEventListener("touchcancel", () => log("touchcancel"), true);
  window.addEventListener("mousedown", (e) => log("mousedown", e.clientX, e.clientY, e.target), true);
  window.addEventListener("mouseup", (e) => log("mouseup", e.clientX, e.clientY), true);

  const attachScroll = () => {
    const c = carousel();
    if (!c) return false;
    c.addEventListener(
      "scroll",
      () => log("scroll", undefined, undefined, c),
      { passive: true }
    );
    return true;
  };
  if (!attachScroll()) {
    const id = window.setInterval(() => {
      if (attachScroll()) window.clearInterval(id);
    }, 500);
    window.setTimeout(() => window.clearInterval(id), 20000);
  }
}
