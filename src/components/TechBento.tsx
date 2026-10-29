import { WORDMARK_LOGOS } from "../data/site";
import "./styles/TechBento.css";

/**
 * "My Techstack" as a bento grid — lite mode's static fallback for the
 * section (the sphere pit serves everyone else; the Yard and the
 * icosahedron live behind ?yard / ?icosa). Pure markup + CSS: no three.js,
 * no canvas, no lazy chunk — it renders identically at any viewport width.
 *
 * Shape: four hero tiles for the stack's backbone (TypeScript, React,
 * JavaScript, Python), eight compact tiles for the rest, and one wide
 * splash tile pointing at Work. Spans are declared per tile, so the grid
 * packs hole-free at every breakpoint by DOM order — no dense flow needed.
 */

type TileSize = "hero" | "wide" | "tall" | "tile";

const BENTO: {
  name: string;
  label: string;
  note?: string;
  size: TileSize;
}[] = [
  { name: "typescript", label: "TypeScript", note: "Types carry this entire site, build to render.", size: "hero" },
  { name: "react2", label: "React", note: "This portfolio is React + three.js, built with Vite.", size: "hero" },
  { name: "javascript", label: "JavaScript", note: "The glue for tools that ship in days.", size: "wide" },
  { name: "python", label: "Python", note: "Ships a singing terminal TUI.", size: "tall" },
  { name: "next2", label: "Next.js", size: "tile" },
  { name: "node2", label: "Node.js", size: "tile" },
  { name: "go", label: "Go", size: "tile" },
  { name: "php", label: "PHP", size: "tile" },
  { name: "bash", label: "Bash", size: "tile" },
  { name: "css3", label: "CSS3", size: "tile" },
  { name: "git", label: "Git", size: "tile" },
  { name: "github", label: "GitHub", size: "tile" },
];

const TechBento = () => (
  <section className="techbento" aria-label="My tech stack">
    <h2> My Techstack</h2>

    <ul className="techbento-grid">
      {BENTO.map(({ name, label, note, size }) => (
        <li className={`techbento-tile techbento-tile--${size}`} key={name}>
          <img
            src={`/images/${name}.webp`}
            alt={`${label} logo`}
            loading="lazy"
            decoding="async"
          />
          {/* Wordmark lockups spell their own name — a caption would show
              the tech twice in one tile. */}
          {!WORDMARK_LOGOS.has(name) && (
            <span className="techbento-name">{label}</span>
          )}
          {note && <p className="techbento-note">{note}</p>}
        </li>
      ))}

      <li className="techbento-splash">
        <p>
          Twelve tools, no filler. Each one ships something real — the{" "}
          <a href="#work">Work</a> section holds the case studies.
        </p>
      </li>
    </ul>
  </section>
);

export default TechBento;
