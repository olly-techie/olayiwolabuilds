import "./styles/HowIWork.css";

/**
 * The tech section in 2026: not a gallery of logos, but the four things that
 * actually govern how work gets shipped here — no tool lists, no 3D.
 *
 * Content lives here (not in site.json/projects.json) because it is editorial
 * copy, and the static case-study build does not need it.
 */

const PRINCIPLES = [
  {
    number: "01",
    title: "Idea to live, alone",
    body: "I take the first sketch all the way to production — design, build, deploy, and the boring parts after. No handoff where the idea loses shape.",
  },
  {
    number: "02",
    title: "AI that earns its place",
    body: "A model shows up only when it removes a step the user actually feels. Otherwise it is a slower, less predictable function call.",
  },
  {
    number: "03",
    title: "Speed is a feature",
    body: "Weight is a cost I pay on every visit. I treat a fast page as a competitive edge, not a checklist item at the end.",
  },
  {
    number: "04",
    title: "Small tools, used often",
    body: "The most useful thing I ship is usually a single script or a tiny app that removes one daily annoyance. Scale is optional; use is not.",
  },
] as const;

const HowIWork = () => (
  <section className="howiwork section-container" aria-labelledby="howiwork-title">
    <div className="howiwork-head">
      <p className="howiwork-eyebrow">The method / 01</p>
      <h2 id="howiwork-title">
        How I <span>work</span>
      </h2>
      <p className="howiwork-lede">
        Four rules I actually keep. The stacks change; the way I ship does not.
      </p>
    </div>

    <ol className="howiwork-list">
      {PRINCIPLES.map(({ number, title, body }) => (
        <li className="howiwork-item" key={number}>
          <span className="howiwork-number" aria-hidden="true">
            {number}
          </span>
          <div className="howiwork-copy">
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

export default HowIWork;
