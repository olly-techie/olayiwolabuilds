import { useEffect, useState } from "react";
import { site, yearsInTechLabel } from "../data/site";
import "./styles/Availability.css";

const formatTime = (now: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: site.timeZone,
  }).format(now);

const Availability = () => {
  const [now, setNow] = useState(() => new Date());

  // A minute-level clock: 30s keeps the display honest without a second-by-
  // second render loop.
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="availability" aria-label="Availability">
      <p className="availability-line">
        <span className="availability-dot" aria-hidden="true" />
        <span className="availability-status">{site.availability.label}</span>
        {site.availability.freelance && (
          <>
            <span className="availability-sep" aria-hidden="true">
              ·
            </span>
            <span>Available for freelance</span>
          </>
        )}
      </p>
      <p className="availability-line availability-line--muted">
        <span>
          {site.availability.focus}, {site.availability.schedule}
        </span>
        <span className="availability-sep" aria-hidden="true">
          ·
        </span>
        <span>{yearsInTechLabel(now)}</span>
        <span className="availability-sep" aria-hidden="true">
          ·
        </span>
        <time dateTime={now.toISOString()}>
          {formatTime(now)} {site.timeZoneLabel}
        </time>
      </p>
    </div>
  );
};

export default Availability;
