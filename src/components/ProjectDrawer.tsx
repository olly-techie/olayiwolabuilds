import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  MdArrowBack,
  MdArrowForward,
  MdArrowOutward,
  MdClose,
} from "react-icons/md";
import type { Project } from "../data/projects";
import { copyText } from "../utils/clipboard";
import { useDialog } from "../utils/useDialog";
import "./styles/Overlay.css";

type Props = {
  project: Project;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenImage: () => void;
};

const ProjectDrawer = ({
  project,
  onClose,
  onPrev,
  onNext,
  onOpenImage,
}: Props) => {
  const panelRef = useDialog(true, onClose);
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyLink = async () => {
    const ok = await copyText(window.location.href);
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return createPortal(
    <div
      className="overlay overlay--drawer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <article
        className="overlay-panel drawer-panel"
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`case-study-${project.slug}`}
      >
        <button
          type="button"
          className="overlay-close"
          onClick={onClose}
          aria-label="Close case study"
        >
          <MdClose aria-hidden="true" />
        </button>

        <p className="overlay-kicker">{project.category}</p>
        <h2 id={`case-study-${project.slug}`}>{project.title}</h2>
        <p className="drawer-meta">
          <span>{project.role}</span>
          <span>{project.year}</span>
        </p>

        <p className="drawer-summary">{project.summary}</p>

        <dl className="drawer-facts">
          {project.facts.map((fact) => (
            <div className="drawer-fact" key={fact.label}>
              <dd>{fact.value}</dd>
              <dt>{fact.label}</dt>
            </div>
          ))}
        </dl>

        <h3 className="drawer-section-title">What I built</h3>
        <ul className="drawer-highlights">
          {project.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>

        <h3 className="drawer-section-title">Screenshot</h3>
        <button
          type="button"
          className="drawer-shot"
          onClick={onOpenImage}
          aria-label={`Enlarge ${project.title} screenshot`}
        >
          <img src={project.image} alt={`${project.title} screenshot`} />
        </button>

        <div className="drawer-actions">
          <a
            className="btn btn--primary"
            href={project.link}
            target="_blank"
            rel="noreferrer"
          >
            Visit project <MdArrowOutward aria-hidden="true" />
          </a>
          <button type="button" className="btn" onClick={copyLink}>
            {copied ? "Link copied" : "Copy link"}
          </button>
        </div>

        <div className="drawer-nav">
          <button type="button" onClick={onPrev}>
            <MdArrowBack aria-hidden="true" /> Previous
          </button>
          <button type="button" onClick={onNext}>
            Next <MdArrowForward aria-hidden="true" />
          </button>
        </div>
      </article>
    </div>,
    document.body
  );
};

export default ProjectDrawer;
