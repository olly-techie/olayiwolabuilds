import { MdArrowOutward } from "react-icons/md";

interface Props {
  image: string;
  alt?: string;
  link?: string;
  onImageClick?: () => void;
}

const WorkImage = ({ image, alt, link, onImageClick }: Props) => {
  return (
    <div className="work-image">
      <div className="work-image-in">
        {onImageClick ? (
          <button
            type="button"
            className="work-image-zoom"
            onClick={onImageClick}
            aria-label={`Enlarge ${alt ?? "project screenshot"}`}
            data-cursor="disable"
          >
            <img
              src={image}
              alt={alt}
              width={1366}
              height={768}
              loading="lazy"
              decoding="async"
            />
          </button>
        ) : (
          <img
            src={image}
            alt={alt}
            width={1366}
            height={768}
            loading="lazy"
            decoding="async"
          />
        )}

        {link && (
          <a
            className="work-link"
            href={link}
            target="_blank"
            rel="noreferrer"
            aria-label="Open project in a new tab"
            data-cursor="disable"
          >
            <MdArrowOutward />
          </a>
        )}
      </div>
    </div>
  );
};

export default WorkImage;
