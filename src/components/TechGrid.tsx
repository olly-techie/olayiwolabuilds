import "./styles/TechGrid.css";

/**
 * Static "My Techstack" grid, shown where the WebGL pit doesn't exist:
 * viewport ≤1024px and lite mode. The pit only renders on desktop non-lite,
 * so without this the stack section was literally absent for every phone
 * visitor. Pure markup + CSS — deliberately NOT part of the pit's three.js
 * chunk, so phones never pay for WebGL just to see a logo list.
 */

const techs = [
  ["typescript", "TypeScript"],
  ["javascript", "JavaScript"],
  ["python", "Python"],
  ["php", "PHP"],
  ["rust", "Rust"],
  ["react2", "React"],
  ["next2", "Next.js"],
  ["node2", "Node.js"],
  ["go", "Go"],
  ["bash", "Bash"],
  ["git", "Git"],
  ["css3", "CSS3"],
  ["github", "GitHub"],
] as const;

const TechGrid = () => (
  <section className="techgrid" aria-label="My tech stack">
    <h2> My Techstack</h2>
    <ul className="techgrid-tiles">
      {techs.map(([image, label]) => (
        <li className="techgrid-tile" key={image}>
          <img
            src={`/images/${image}.webp`}
            alt={`${label} logo`}
            loading="lazy"
            decoding="async"
          />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  </section>
);

export default TechGrid;
