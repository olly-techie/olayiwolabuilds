import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { isLiteMode, setLiteMode } from "../utils/lite";
import { OPEN_SHORTCUTS } from "../utils/openers";
import { useDialog } from "../utils/useDialog";
import "./styles/Overlay.css";

const isTyping = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  const tag = el?.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || !!el?.isContentEditable;
};

const rows = [
  { keys: ["←", "→"], label: "Previous / next project" },
  { keys: ["Home", "End"], label: "First / last project" },
  { keys: ["?"], label: "This panel" },
  { keys: ["Esc"], label: "Close any overlay" },
];

const Shortcuts = () => {
  const [open, setOpen] = useState(false);
  const [lite] = useState(() => isLiteMode());
  const close = useCallback(() => setOpen(false), []);
  const panelRef = useDialog(open, close);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "?" || isTyping(event.target)) return;
      if (document.body.classList.contains("dialog-open")) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener(OPEN_SHORTCUTS, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_SHORTCUTS, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!open) return null;

  const toggleMotion = () => {
    setLiteMode(!lite);
    // ?lite / ?lite=0 wins over the saved choice, so leaving it in the URL
    // would make the toggle look broken. Drop it, keep the hash, reload.
    const url = new URL(window.location.href);
    url.searchParams.delete("lite");
    window.location.replace(url.toString());
  };

  return createPortal(
    <div
      className="overlay overlay--center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        className="overlay-panel shortcuts-panel"
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
      >
        <button
          type="button"
          className="overlay-close"
          onClick={close}
          aria-label="Close shortcuts"
        >
          <MdClose aria-hidden="true" />
        </button>

        <p className="overlay-kicker">Keyboard</p>
        <h2 id="shortcuts-title">Shortcuts</h2>
        <p className="shortcuts-sub">
          Arrows drive the Work carousel while it is on screen.
        </p>

        <div className="shortcut-list">
          {rows.map((row) => (
            <div className="shortcut-row" key={row.label}>
              <span>{row.label}</span>
              <span>
                {row.keys.map((key) => (
                  <kbd key={key}>{key}</kbd>
                ))}
              </span>
            </div>
          ))}
        </div>

        <div className="shortcuts-motion">
          <p>
            Lite mode drops the 3D tech variants, smooth scrolling, custom
            cursor and animation — useful on slow devices or with reduced
            motion.
          </p>
          <button type="button" className="btn" onClick={toggleMotion}>
            {lite ? "Use full motion" : "Use lite mode"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Shortcuts;
