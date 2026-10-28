import { useEffect, useRef, useState } from "react";
import "./styles/ContributionHeatmap.css";

/**
 * Self-updating GitHub contribution heatmap.
 *
 * The public REST API does not expose the contribution calendar, so this uses
 * github-contributions-api.jogruber.de (CORS enabled, no key). The response is
 * cached for 30 minutes and refreshed on an interval / when the tab becomes
 * visible again, so the panel keeps itself current without a reload.
 */

const USER = "olly-techie";
const ENDPOINT = `https://github-contributions-api.jogruber.de/v4/${USER}?y=last`;
const CACHE_KEY = "gh-contrib-v1";
const FRESH_FOR = 30 * 60 * 1000;
const REFRESH_EVERY = 30 * 60 * 1000;

type Contribution = {
  date: string;
  count: number;
  level: number;
};

type Payload = {
  total?: { lastYear?: number };
  contributions?: Contribution[];
};

type HeatmapData = {
  fetchedAt: number;
  total: number;
  days: Contribution[];
};

const parseDay = (iso: string) => new Date(`${iso}T00:00:00Z`);

const dayLabel = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const monthLabel = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  timeZone: "UTC",
});

const WEEKDAYS = ["", "Mon", "", "Wed", "", "Fri", ""];

const LEVELS = [0, 1, 2, 3, 4];

/** Pads the first column to the right weekday and splits the year into weeks. */
function toWeeks(days: Contribution[]): (Contribution | null)[][] {
  if (days.length === 0) return [];
  const weeks: (Contribution | null)[][] = [];
  let week: (Contribution | null)[] = [];

  const firstDay = parseDay(days[0].date).getUTCDay();
  for (let i = 0; i < firstDay; i++) week.push(null);

  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }

  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  return weeks;
}

function monthLabels(weeks: (Contribution | null)[][]) {
  const labels: { column: number; label: string }[] = [];
  let lastMonth = -1;
  let lastColumn = -4;

  weeks.forEach((week, column) => {
    const first = week.find((day): day is Contribution => day !== null);
    if (!first) return;
    const month = parseDay(first.date).getUTCMonth();
    if (month === lastMonth) return;
    lastMonth = month;
    // Skip a label that would sit on top of the previous one (the first and
    // last weeks are often partial months).
    if (column - lastColumn < 3) return;
    lastColumn = column;
    labels.push({ column, label: monthLabel.format(parseDay(first.date)) });
  });

  return labels;
}

function countStreaks(days: Contribution[]) {
  let longest = 0;
  let run = 0;

  for (const day of days) {
    if (day.count > 0) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }

  // A day with no contributions yet (early morning) should not break the
  // streak: start counting from yesterday when today is still empty.
  let index = days.length - 1;
  const today = new Date().toISOString().slice(0, 10);
  if (days[index]?.date === today && days[index].count === 0) index -= 1;

  let current = 0;
  for (; index >= 0; index -= 1) {
    if (days[index].count > 0) current += 1;
    else break;
  }

  return { current, longest };
}

async function fetchHeatmap(signal: AbortSignal): Promise<HeatmapData> {
  const response = await fetch(ENDPOINT, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Contributions API answered ${response.status}`);

  const payload = (await response.json()) as Payload;
  const days = (payload.contributions ?? []).filter(
    (day): day is Contribution =>
      typeof day?.date === "string" &&
      typeof day.count === "number" &&
      typeof day.level === "number"
  );

  if (days.length === 0) throw new Error("Contributions API returned no days");

  return {
    fetchedAt: Date.now(),
    total:
      payload.total?.lastYear ??
      days.reduce((sum, day) => sum + day.count, 0),
    days,
  };
}

function readCache(): HeatmapData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HeatmapData;
    if (!parsed || typeof parsed.fetchedAt !== "number") return null;
    if (!Array.isArray(parsed.days) || parsed.days.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(data: HeatmapData) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    /* storage disabled: the live fetch still renders */
  }
}

const ContributionHeatmap = () => {
  const [data, setData] = useState<HeatmapData | null>(() => readCache());
  const [state, setState] = useState<"loading" | "ready" | "error">(() => {
    const cached = readCache();
    return cached && Date.now() - cached.fetchedAt < FRESH_FOR
      ? "ready"
      : "loading";
  });
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // The calendar starts on the oldest week, so a fresh visitor reads the
  // least interesting edge. When the panel scrolls into view, land it on the
  // most recent weeks (the right end) instead. IntersectionObserver because
  // the site's pinned/scrubbed scroll section shifts content around; a raw
  // scroll listener would disagree with ScrollSmoother.
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [data]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!inView || !el) return;
    const target = Math.max(0, el.scrollWidth - el.clientWidth);
    if (el.scrollLeft === target) return;
    const reduce =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      el.scrollTo({ left: target, behavior: reduce ? "auto" : "smooth" });
    } catch {
      // Very old WebViews without scrollTo(options)
      el.scrollLeft = target;
    }
  }, [inView]);

  useEffect(() => {
    let cancelled = false;
    let controller: AbortController | null = null;

    const load = (force: boolean) => {
      const cached = readCache();
      if (!force && cached && Date.now() - cached.fetchedAt < FRESH_FOR) {
        setData(cached);
        setState("ready");
        return;
      }

      controller?.abort();
      controller = new AbortController();

      fetchHeatmap(controller.signal)
        .then((next) => {
          if (cancelled) return;
          setData(next);
          writeCache(next);
          setState("ready");
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          if (error instanceof DOMException && error.name === "AbortError") return;
          // A stale heatmap is still useful; only show the error state when
          // there is nothing cached to fall back to.
          setState(cached ? "ready" : "error");
        });
    };

    load(false);

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load(true);
    }, REFRESH_EVERY);

    const onVisibility = () => {
      if (document.visibilityState !== "visible") return;
      const cached = readCache();
      if (!cached || Date.now() - cached.fetchedAt >= FRESH_FOR) load(false);
    };

    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      controller?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  if (state === "loading" && !data) {
    return (
      <div className="heatmap heatmap--loading" role="status">
        <div className="heatmap-head">
          <h3>Contribution activity</h3>
          <span className="sr-only">Loading contributions</span>
        </div>
        <div className="heatmap-skeleton" aria-hidden="true" />
      </div>
    );
  }

  if (state === "error" && !data) {
    return (
      <div className="heatmap">
        <div className="heatmap-head">
          <h3>Contribution activity</h3>
        </div>
        <p className="heatmap-error">
          The contribution calendar did not load just now. The live version is
          always on{" "}
          <a
            href={`https://github.com/${USER}`}
            target="_blank"
            rel="noreferrer"
            data-cursor="disable"
          >
            github.com/{USER}
          </a>
          .
        </p>
      </div>
    );
  }

  if (!data) return null;

  const weeks = toWeeks(data.days);
  const labels = monthLabels(weeks);
  const { current, longest } = countStreaks(data.days);
  const summary = `${data.total.toLocaleString()} contributions in the last year, ${current} day current streak, ${longest} day longest streak.`;

  return (
    <div className="heatmap">
      <div className="heatmap-head">
        <h3>Contribution activity</h3>
        <p className="heatmap-total">
          <strong>{data.total.toLocaleString()}</strong> contributions in the
          last year
        </p>
      </div>

      <div className="heatmap-body">
        <div className="heatmap-weekdays" aria-hidden="true">
          {WEEKDAYS.map((day, index) => (
            <span key={index}>{day}</span>
          ))}
        </div>

        <div className="heatmap-scroll" ref={scrollRef}>
          <div
            className="heatmap-months"
            style={{ ["--heat-weeks" as string]: weeks.length }}
            aria-hidden="true"
          >
            {labels.map(({ column, label }) => (
              <span key={`${column}-${label}`} style={{ gridColumn: column + 1 }}>
                {label}
              </span>
            ))}
          </div>

          <div className="heatmap-grid" role="img" aria-label={summary}>
            {weeks.flatMap((week, weekIndex) =>
              week.map((day, dayIndex) =>
                day ? (
                  <span
                    key={day.date}
                    className="heatmap-cell"
                    data-level={day.level}
                    title={`${day.count} contribution${
                      day.count === 1 ? "" : "s"
                    } on ${dayLabel.format(parseDay(day.date))}`}
                  />
                ) : (
                  <span
                    key={`pad-${weekIndex}-${dayIndex}`}
                    className="heatmap-cell heatmap-cell--pad"
                    aria-hidden="true"
                  />
                )
              )
            )}
          </div>
        </div>
      </div>

      <div className="heatmap-foot">
        <p className="heatmap-streaks">
          <span>
            <strong>{current}</strong> day current streak
          </span>
          <span>
            <strong>{longest}</strong> day longest streak
          </span>
        </p>

        <p className="heatmap-legend" aria-hidden="true">
          Less
          {LEVELS.map((level) => (
            <span
              key={level}
              className="heatmap-cell"
              data-level={level}
            />
          ))}
          More
        </p>
      </div>
    </div>
  );
};

export default ContributionHeatmap;
