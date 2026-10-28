import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MdClose, MdDownload, MdOpenInNew } from "react-icons/md";
import { cvVariants } from "../data/cv";
import { useDialog } from "../utils/useDialog";
import "./styles/Overlay.css";

const OPEN_EVENT = "olly:open-cv";

/** Lets the hero's RESUME affordance open the preview without prop drilling. */
export const openCv = () => window.dispatchEvent(new Event(OPEN_EVENT));

const CvModal = () => {
  const [open, setOpen] = useState(false);
  const [variantId, setVariantId] = useState(cvVariants[0].id);
  const close = useCallback(() => setOpen(false), []);
  const panelRef = useDialog(open, close);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  if (!open) return null;

  const active = cvVariants.find((v) => v.id === variantId) ?? cvVariants[0];

  return createPortal(
    <div
      className="overlay overlay--center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        className="overlay-panel cv-panel"
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cv-title"
      >
        <button
          type="button"
          className="overlay-close"
          onClick={close}
          aria-label="Close CV preview"
        >
          <MdClose aria-hidden="true" />
        </button>

        <header className="cv-head">
          <div>
            <p className="overlay-kicker">Résumé</p>
            <h2 id="cv-title">Olayiwola Abdullah</h2>
          </div>
          <div className="cv-tabs" role="tablist" aria-label="CV variant">
            {cvVariants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                role="tab"
                aria-selected={variant.id === variantId}
                className="cv-tab"
                onClick={() => setVariantId(variant.id)}
              >
                {variant.label}
              </button>
            ))}
          </div>
        </header>

        <iframe
          key={active.href}
          className="cv-frame"
          src={`${active.href}#toolbar=0&navpanes=0&view=FitH`}
          title={`${active.label} CV`}
        />

        <footer className="cv-foot">
          <span>{active.blurb}</span>
          <span>
            <a href={active.href} target="_blank" rel="noreferrer">
              Open in new tab <MdOpenInNew aria-hidden="true" />
            </a>{" "}
            ·{" "}
            <a href={active.href} download>
              Download <MdDownload aria-hidden="true" />
            </a>
          </span>
        </footer>
      </div>
    </div>,
    document.body
  );
};

export default CvModal;
