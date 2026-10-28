import { useEffect, useState } from "react";
import { MdArrowOutward } from "react-icons/md";
import ContributionHeatmap from "./ContributionHeatmap";
import "./styles/Github.css";

/**
 * Live GitHub panel: public repo count, followers, stars and the latest
 * activity feed, all pulled from the unauthenticated REST API.
 *
 * The API allows 60 requests per hour per IP, so a snapshot is cached and
 * reused for 15 minutes. If the API refuses (rate limit, offline) the last
 * good snapshot is still shown, aged, instead of an empty section.
 */

const USER = "olly-techie";
const PROFILE = `https://github.com/${USER}`;
const CACHE_KEY = "gh-live-v3";
const FRESH_FOR = 15 * 60 * 1000;
const ACTIVE_WINDOW_DAYS = 14;

type Activity = {
  id: string;
  verb: string;
  detail?: string;
  repo: string;
  url: string;
  at: string;
  count?: number;
};

type GithubEvent = {
  id?: string;
  type?: string;
  created_at?: string;
  repo?: { name?: string };
  payload?: {
    ref?: string | null;
    ref_type?: string | null;
    action?: string | null;
    release?: { tag_name?: string | null } | null;
    pull_request?: { number?: number } | null;
    issue?: { number?: number } | null;
  };
};

type GithubRepo = {
  name?: string;
  fork?: boolean;
  pushed_at?: string | null;
  stargazers_count?: number;
};

type GithubProfile = {
  public_repos?: number;
  followers?: number;
};

type Snapshot = {
  fetchedAt: number;
  repos: number;
  followers: number;
  stars: number;
  activeRepos: number;
  lastPush: string;
  activity: Activity[];
};

const api = (path: string, signal: AbortSignal) =>
  fetch(`https://api.github.com${path}`, {
    signal,
    headers: { Accept: "application/vnd.github+json" },
  });

const shortRepo = (full: string) => full.split("/")[1] ?? full;

const branchOf = (ref?: string | null) => (ref ?? "").replace("refs/heads/", "");

function describe(event: GithubEvent): Activity | null {
  const repo = event.repo?.name ?? "";
  if (!repo || !event.id || !event.created_at) return null;
  const url = `${PROFILE}/${shortRepo(repo)}`;
  const base = {
    id: event.id,
    repo,
    url,
    at: event.created_at,
  };
  const payload = event.payload ?? {};

  switch (event.type) {
    case "PushEvent":
      return { ...base, verb: "pushed to", detail: branchOf(payload.ref) };
    case "CreateEvent":
      return payload.ref_type === "repository"
        ? { ...base, verb: "created repository", url: `${PROFILE}/${shortRepo(repo)}` }
        : {
            ...base,
            verb: `created ${payload.ref_type ?? "ref"}`,
            detail: payload.ref ?? undefined,
          };
    case "DeleteEvent":
      return {
        ...base,
        verb: `deleted ${payload.ref_type ?? "ref"}`,
        detail: payload.ref ?? undefined,
      };
    case "WatchEvent":
      return { ...base, verb: "starred" };
    case "ForkEvent":
      return { ...base, verb: "forked" };
    case "ReleaseEvent":
      return {
        ...base,
        verb: "published a release",
        detail: payload.release?.tag_name ?? undefined,
      };
    case "PullRequestEvent":
      return {
        ...base,
        verb: `${payload.action ?? "updated"} a pull request`,
        detail: payload.pull_request?.number ? `#${payload.pull_request.number}` : undefined,
      };
    case "IssuesEvent":
      return {
        ...base,
        verb: `${payload.action ?? "updated"} an issue`,
        detail: payload.issue?.number ? `#${payload.issue.number}` : undefined,
      };
    case "PublicEvent":
      return { ...base, verb: "made public" };
    default:
      return null;
  }
}

async function fetchSnapshot(signal: AbortSignal): Promise<Snapshot> {
  const [profileRes, reposRes, eventsRes] = await Promise.all([
    api(`/users/${USER}`, signal),
    api(`/users/${USER}/repos?per_page=100&sort=pushed`, signal),
    api(`/users/${USER}/events/public?per_page=100`, signal),
  ]);

  if (!profileRes.ok || !reposRes.ok) {
    throw new Error(`GitHub answered ${profileRes.status}/${reposRes.status}`);
  }

  const profile: GithubProfile = await profileRes.json();
  const repos: GithubRepo[] = await reposRes.json();
  const events: GithubEvent[] = eventsRes.ok ? await eventsRes.json() : [];

  const cutoff = Date.now() - ACTIVE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const owned = repos.filter((repo) => !repo.fork);

  const activity = events
    .map(describe)
    .filter((item): item is Activity => item !== null)
    // Consecutive pushes to the same branch would fill the whole feed with one
    // repo, so identical actions collapse into a single row with a count.
    .reduce<Activity[]>((feed, item) => {
      const key = `${item.verb}|${item.repo}|${item.detail ?? ""}`;
      const seen = feed.find(
        (entry) => `${entry.verb}|${entry.repo}|${entry.detail ?? ""}` === key
      );
      if (seen) {
        seen.count = (seen.count ?? 1) + 1;
      } else {
        feed.push({ ...item });
      }
      return feed;
    }, [])
    .slice(0, 6);

  return {
    fetchedAt: Date.now(),
    repos: profile.public_repos ?? repos.length,
    followers: profile.followers ?? 0,
    stars: repos.reduce((total, repo) => total + (repo.stargazers_count ?? 0), 0),
    activeRepos: owned.filter(
      (repo) => repo.pushed_at && new Date(repo.pushed_at).getTime() > cutoff
    ).length,
    lastPush: owned.reduce(
      (latest: string, repo) =>
        repo.pushed_at && repo.pushed_at > latest ? repo.pushed_at : latest,
      ""
    ),
    activity,
  };
}

function readCache(): Snapshot | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Snapshot;
    if (!parsed || typeof parsed.fetchedAt !== "number") return null;
    if (!Array.isArray(parsed.activity)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(snapshot: Snapshot) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    /* storage disabled, live fetch still renders */
  }
}

function timeAgo(iso: string, now = Date.now()) {
  if (!iso) return "unknown";
  const diff = now - new Date(iso).getTime();
  if (Number.isNaN(diff) || diff < 0) return "just now";
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return months < 12 ? `${months}mo ago` : `${Math.floor(months / 12)}y ago`;
}

const Github = () => {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(() => readCache());
  const [state, setState] = useState<"loading" | "ready" | "error">(
    snapshot && Date.now() - snapshot.fetchedAt < FRESH_FOR ? "ready" : "loading"
  );

  useEffect(() => {
    const cached = readCache();
    if (cached && Date.now() - cached.fetchedAt < FRESH_FOR) {
      setSnapshot(cached);
      setState("ready");
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    fetchSnapshot(controller.signal)
      .then((next) => {
        if (cancelled) return;
        setSnapshot(next);
        writeCache(next);
        setState("ready");
      })
      .catch(() => {
        if (cancelled) return;
        // Keep the stale snapshot if there is one, it is better than nothing.
        setState(cached ? "ready" : "error");
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const now = Date.now();
  const stats = snapshot
    ? [
        { value: snapshot.repos, label: "public repos" },
        { value: snapshot.followers, label: "followers" },
        { value: snapshot.stars, label: "stars earned" },
        { value: snapshot.activeRepos, label: `repos pushed in ${ACTIVE_WINDOW_DAYS} days` },
      ]
    : [];

  return (
    <section className="github-section" id="github" aria-labelledby="github-title">
      <div className="github-container section-container">
        <div className="github-top">
          <h2 id="github-title">
            On <span>GitHub</span>
          </h2>
          <div className="github-meta">
            {snapshot && (
              <span className="github-pushed">
                last push {timeAgo(snapshot.lastPush, now)}
              </span>
            )}
            <a
              href={PROFILE}
              target="_blank"
              rel="noreferrer"
              className="github-profile"
              data-cursor="disable"
            >
              @{USER} <MdArrowOutward aria-hidden="true" />
            </a>
          </div>
        </div>

        {state === "loading" && (
          <div className="github-loading" role="status">
            <span />
            <span />
            <span />
            <span />
            <span className="sr-only">Loading GitHub stats</span>
          </div>
        )}

        {state === "error" && (
          <p className="github-error">
            GitHub did not answer just now (its rate limit is per visitor, so it
            clears on its own). The profile is always up to date at{" "}
            <a href={PROFILE} target="_blank" rel="noreferrer" data-cursor="disable">
              github.com/{USER}
            </a>
            .
          </p>
        )}

        {state === "ready" && snapshot && (
          <dl className="github-stats">
            {stats.map((stat) => (
              <div className="github-stat" key={stat.label}>
                <dd>{stat.value}</dd>
                <dt>{stat.label}</dt>
              </div>
            ))}
          </dl>
        )}

        {/* Fetches its own source, so it keeps working when the REST stats
            above are rate-limited. */}
        <ContributionHeatmap />

        {state === "ready" && snapshot && (
          <>
            <div className="github-feed">
              <h3>Recent activity</h3>
              {snapshot.activity.length === 0 ? (
                <p className="github-empty">
                  Nothing public in the last 90 days. Most of the work is in
                  private repos.
                </p>
              ) : (
                <ol className="github-activity">
                  {snapshot.activity.map((item) => (
                    <li key={item.id}>
                      <time className="github-when" dateTime={item.at}>
                        {timeAgo(item.at, now)}
                      </time>
                      <span className="github-what">
                        {item.verb}{" "}
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          data-cursor="disable"
                        >
                          {shortRepo(item.repo)}
                        </a>
                        {item.detail && (
                          <span className="github-detail"> {item.detail}</span>
                        )}
                        {(item.count ?? 1) > 1 && (
                          <span className="github-count"> ×{item.count}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <p className="github-stamp">
              Pulled from the GitHub API{" "}
              {timeAgo(new Date(snapshot.fetchedAt).toISOString(), now)}.
            </p>
          </>
        )}
      </div>
    </section>
  );
};

export default Github;
