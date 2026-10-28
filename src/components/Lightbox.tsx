import { useEffect } from "react";
import { createPortal } from "react-dom";
import { MdArrowBack, MdArrowForward, MdClose } from "react-icons/md";
import { useDialog } from "../utils/useDialog";
import "./styles/Overlay.css";

export type LightboxImage = { src: string; alt: string };

type Props = {
  images: LightboxImage[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

const Lightbox = ({ images, index, onIndexChange, onClose }: Props) => {
  const panelRef = useDialog(true, onClose);
  const image = images[index];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (images.length < 2) return;
      if (event.key === "ArrowRight") {
        onIndexChange((index + 1) % images.length);
      } else if (event.key === "ArrowLeft") {
        onIndexChange((index - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [images.length, index, onIndexChange]);

  if (!image) return null;

  return createPortal(
    <div
      className="overlay overlay--lightbox"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="lightbox-panel"
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={image.alt}
      >
        <img src={image.src} alt={image.alt} />
        <p className="lightbox-caption">{image.alt}</p>

        <button
          type="button"
          className="overlay-close"
          onClick={onClose}
          aria-label="Close image"
        >
          <MdClose aria-hidden="true" />
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              className="lightbox-nav lightbox-nav--prev"
              onClick={() =>
                onIndexChange((index - 1 + images.length) % images.length)
              }
              aria-label="Previous image"
            >
              <MdArrowBack aria-hidden="true" />
            </button>
            <button
              type="button"
              className="lightbox-nav lightbox-nav--next"
              onClick={() => onIndexChange((index + 1) % images.length)}
              aria-label="Next image"
            >
              <MdArrowForward aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>,
    document.body
  );
};

export default Lightbox;
