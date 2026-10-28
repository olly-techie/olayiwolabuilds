import { changelog } from "../data/changelog";
import "./styles/Changelog.css";

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

/** The data file stays complete; the page shows the three newest entries. */
const LATEST = 3;

const Changelog = () => {
  const latest = changelog.slice(0, LATEST);

  return (
    <section
      className="changelog-section"
      id="changelog"
      aria-labelledby="changelog-title"
    >
      <div className="changelog-container section-container">
        <div className="changelog-top">
          <h2 id="changelog-title">
            Shipped<span>.</span>
          </h2>
          <p className="changelog-note">
            A running log of what changed here. Small, frequent and public.
          </p>
        </div>

        <ol className="changelog-list">
          {latest.map((entry) => (
            <li className="changelog-entry" key={`${entry.date}-${entry.title}`}>
              <time dateTime={entry.date}>{formatDate(entry.date)}</time>
              <div>
                <h3>
                  {entry.title}
                  <span className={`changelog-kind changelog-kind--${entry.kind}`}>
                    {entry.kind}
                  </span>
                </h3>
                <p>{entry.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Changelog;
