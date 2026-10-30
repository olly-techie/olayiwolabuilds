// Emits the static, no-JS case-study pages that make each project its own
// indexable URL:
//
//   /work               -> dist/work/index.html
//   /work/<slug>        -> dist/work/<slug>/index.html
//   /sitemap.xml        -> dist/sitemap.xml   (single source: projects.json)
//
// Runs as part of `npm run build` (postbuild), after Vite has copied
// public/ into dist/. The pages are hand-rendered HTML with an inline style
// block and no JavaScript at all, so they render instantly, work without
// hydration, and need no CSP allowance for scripts.
//
// Structured data is embedded as schema.org microdata rather than JSON-LD:
// the site-wide CSP allow-lists inline JSON-LD by hash (see vercel.json), and
// per-page hashes would need a manual sync on every content edit. Microdata
// is fully supported by Google for breadcrumbs and CreativeWork and cannot
// drift out of sync with the markup around it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const projects = JSON.parse(readFileSync("src/data/projects.json", "utf8"));
const site = JSON.parse(readFileSync("src/data/site.json", "utf8"));
const SITE = site.url;
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Absolute URL of a project's social card, with its real pixel size. */
const socialCard = (project) => {
  const og = `/og/${project.slug}.jpg`;
  if (existsSync(`public${og}`)) {
    return { url: `${SITE}${og}`, width: 1200, height: 630 };
  }
  return { url: `${SITE}/og.jpg`, width: 1366, height: 768 };
};

const STYLES = `
:root{color-scheme:dark;--accent:#5eead4;--bg:#0a0e17;--panel:#111827;--line:rgba(148,163,184,.18);--text:#e8edf5;--muted:#93a1b5}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.65 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
background-image:radial-gradient(60rem 40rem at 15% -10%,rgba(94,234,212,.10),transparent 60%),radial-gradient(50rem 35rem at 100% 0,rgba(99,102,241,.12),transparent 55%);background-repeat:no-repeat}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
.wrap{max-width:820px;margin:0 auto;padding:0 24px}
header.site{border-bottom:1px solid var(--line);backdrop-filter:blur(6px)}
header.site .wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:64px}
.brand{font-weight:700;letter-spacing:-.01em;color:var(--text);font-size:15px}
.brand span{color:var(--accent)}
header.site nav{display:flex;gap:18px;font-size:13px;letter-spacing:.08em;text-transform:uppercase}
header.site nav a{color:var(--muted)}
header.site nav a:hover{color:var(--accent)}
main{padding:48px 0 72px}
.crumbs{font-size:12.5px;color:var(--muted);margin-bottom:28px}
.crumbs ol{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0}
.crumbs li+li::before{content:"/";margin-right:8px;color:rgba(148,163,184,.5)}
.crumbs a{color:var(--muted)}
.kicker{margin:0 0 10px;font:600 12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
h1{font-size:clamp(2rem,5vw,3rem);line-height:1.08;letter-spacing:-.03em;margin:0 0 16px}
.meta{display:flex;flex-wrap:wrap;gap:8px 14px;margin:0 0 28px;color:var(--muted);font-size:14px}
.lede{font-size:1.15rem;line-height:1.6;color:#dfe7f2;margin:0 0 32px}
figure{margin:0 0 36px}
figure img{display:block;width:100%;height:auto;border-radius:14px;border:1px solid var(--line);background:var(--panel)}
figcaption{margin-top:10px;font-size:12.5px;color:var(--muted)}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:0 0 40px;padding:0;list-style:none}
.facts div{background:rgba(17,24,39,.7);border:1px solid var(--line);border-radius:12px;padding:16px}
.facts dd{margin:0;font-size:1.05rem;font-weight:600}
.facts dt{margin:2px 0 0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
h2{font-size:1.15rem;letter-spacing:-.01em;margin:40px 0 14px}
h2:first-of-type{margin-top:0}
p{margin:0 0 18px}
ul.built{margin:0 0 8px;padding-left:20px}
ul.built li{margin-bottom:10px}
.stack{border-top:1px solid var(--line);padding-top:20px;font-size:14px;color:var(--muted)}
.stack strong{color:var(--text);font-weight:600}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin:32px 0 8px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:999px;border:1px solid rgba(94,234,212,.45);font-size:14px;font-weight:600;color:var(--accent)}
.btn:hover{background:rgba(94,234,212,.1);text-decoration:none}
.btn--ghost{border-color:var(--line);color:var(--text)}
.btn--ghost:hover{background:rgba(148,163,184,.08)}
.pager{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;border-top:1px solid var(--line);margin-top:48px;padding-top:24px;font-size:14px}
.pager a{color:var(--text)}
.pager span{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:4px}
footer.site{border-top:1px solid var(--line);padding:28px 0 48px;font-size:13px;color:var(--muted)}
footer.site .wrap{display:flex;flex-wrap:wrap;gap:12px 24px;justify-content:space-between}
footer.site a{color:var(--muted)}
footer.site a:hover{color:var(--accent)}
.cards{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:20px}
.card{display:grid;grid-template-columns:200px 1fr;gap:20px;align-items:start;background:rgba(17,24,39,.55);border:1px solid var(--line);border-radius:16px;padding:18px}
.card:hover{border-color:rgba(94,234,212,.35)}
.card img{display:block;width:100%;height:auto;border-radius:10px;background:var(--panel);border:1px solid var(--line)}
.card h2{margin:0 0 6px;font-size:1.2rem}
.card h2 a{color:var(--text)}
.card h2 a:hover{color:var(--accent);text-decoration:none}
.card .kicker{margin-bottom:8px;font-size:11px}
.card p{margin:0 0 10px;font-size:14.5px;color:#cbd5e1}
.card .more{font-size:13px;font-weight:600}
@media(max-width:640px){.card{grid-template-columns:1fr}main{padding-top:32px}}
`;

const header = `
<header class="site"><div class="wrap">
<a class="brand" href="/">olayiwola<span>builds</span></a>
<nav aria-label="Primary"><a href="/#work">Work</a><a href="/#about">About</a><a href="/#contact">Contact</a></nav>
</div></header>`;

const footer = `
<footer class="site"><div class="wrap">
<span>&copy; ${new Date().getFullYear()} ${esc(site.name)} &middot; ${esc(site.location)}</span>
<span><a href="${esc(site.github)}" rel="me">GitHub</a> &middot; <a href="${esc(site.x)}" rel="me">X</a> &middot; <a href="mailto:${esc(site.email)}">Email</a></span>
</div></footer>`;

function shell({
  title,
  description,
  canonical,
  ogImage,
  ogWidth,
  ogHeight,
  ogAlt,
  body,
  extraHead = "",
}) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="${esc(site.name)}">
<meta name="theme-color" content="#0a0e17">
<meta property="og:type" content="article">
<meta property="og:site_name" content="olayiwolabuilds">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="${ogWidth}">
<meta property="og:image:height" content="${ogHeight}">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta property="og:locale" content="en">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@olayiwolabuilds">
<meta name="twitter:creator" content="@olayiwolabuilds">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(ogImage)}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${extraHead}<style>${STYLES}</style>
</head>
<body>
${header}
<main class="wrap">
${body}
</main>
${footer}
</body>
</html>
`;
}

/* ---------------------------------------------------------------- pages --- */

function projectPage(project, index) {
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const url = `${SITE}/work/${project.slug}`;
  const card = socialCard(project);
  const ogAlt = `${project.title}: ${project.category} by ${site.name}`;

  const crumbs = `
<nav class="crumbs" aria-label="Breadcrumb">
<ol itemscope itemtype="https://schema.org/BreadcrumbList">
<li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem"><a itemprop="item" href="/"><span itemprop="name">Home</span></a><meta itemprop="position" content="1"></li>
<li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem"><a itemprop="item" href="/work"><span itemprop="name">Work</span></a><meta itemprop="position" content="2"></li>
<li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem"><span itemprop="name">${esc(project.title)}</span><meta itemprop="position" content="3"></li>
</ol>
</nav>`;

  const body = `${crumbs}
<article itemscope itemtype="https://schema.org/CreativeWork" itemid="${esc(url)}">
<meta itemprop="url" content="${esc(url)}">
<meta itemprop="inLanguage" content="en">
<p class="kicker" itemprop="genre">${esc(project.category)}</p>
<h1 itemprop="name">${esc(project.title)}</h1>
<p class="meta">
<span itemprop="creator" itemscope itemtype="https://schema.org/Person"><a itemprop="url" href="/"><span itemprop="name">${esc(site.name)}</span></a></span>
<span>${esc(project.role)}</span>
<span>${esc(project.year)}</span>
</p>
<p class="lede" itemprop="description">${esc(project.summary)}</p>
<figure>
<img itemprop="image" src="${esc(project.image)}" alt="${esc(`${project.title} screenshot`)}" width="1366" height="768" fetchpriority="high" decoding="async">
<figcaption>${esc(project.title)} &mdash; ${esc(project.category)}</figcaption>
</figure>
<ul class="facts">
${project.facts
  .map((fact) => `<li><div><dd>${esc(fact.value)}</dd><dt>${esc(fact.label)}</dt></div></li>`)
  .join("\n")}
</ul>
<h2>What I built</h2>
<ul class="built">
${project.highlights.map((item) => `<li>${esc(item)}</li>`).join("\n")}
</ul>
${project.story.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("\n")}
<h2>Stack &amp; tools</h2>
<p class="stack"><strong>Built with:</strong> <span itemprop="keywords">${esc(project.tools)}</span></p>
<div class="actions">
<a class="btn" href="${esc(project.link)}" target="_blank" rel="noopener noreferrer" itemprop="sameAs">Visit ${esc(project.title)} &#8599;</a>
<a class="btn btn--ghost" href="/work">All case studies</a>
</div>
</article>
<nav class="pager" aria-label="More case studies">
<a href="/work/${esc(prev.slug)}"><span>Previous</span>${esc(prev.title)}</a>
<a href="/work/${esc(next.slug)}"><span>Next</span>${esc(next.title)}</a>
</nav>`;

  return {
    path: `dist/work/${project.slug}/index.html`,
    html: shell({
      title: project.metaTitle,
      description: project.metaDescription,
      canonical: url,
      ogImage: card.url,
      ogWidth: card.width,
      ogHeight: card.height,
      ogAlt,
      body,
    }),
  };
}

function indexPage() {
  const url = `${SITE}/work`;
  const description =
    "Case studies from Olayiwola Abdullah: Aqinode, Kayla, LANShare, Lyrics-TUI, Syncro and Vibe Checker — what each one does, how it was built and why.";

  const body = `
<nav class="crumbs" aria-label="Breadcrumb">
<ol itemscope itemtype="https://schema.org/BreadcrumbList">
<li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem"><a itemprop="item" href="/"><span itemprop="name">Home</span></a><meta itemprop="position" content="1"></li>
<li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem"><span itemprop="name">Work</span><meta itemprop="position" content="2"></li>
</ol>
</nav>
<p class="kicker">Case studies</p>
<h1>Things I&rsquo;ve shipped</h1>
<p class="lede">Six projects, from a production AI platform to single-purpose command-line tools. Each page covers what the thing does, the decisions behind it, and the stack it runs on.</p>
<ul class="cards">
${projects
  .map(
    (project) => `<li class="card">
<img src="${esc(project.image)}" alt="${esc(`${project.title} screenshot`)}" width="1366" height="768" loading="lazy" decoding="async">
<div>
<p class="kicker">${esc(project.category)}</p>
<h2><a href="/work/${esc(project.slug)}">${esc(project.title)}</a></h2>
<p>${esc(project.summary)}</p>
<a class="more" href="/work/${esc(project.slug)}">Read the ${esc(project.title)} case study &#8594;</a>
</div>
</li>`
  )
  .join("\n")}
</ul>
<div class="actions"><a class="btn btn--ghost" href="/">Back to the portfolio</a></div>`;

  return {
    path: "dist/work/index.html",
    html: shell({
      title: `Work — Case studies | ${site.name}`,
      description,
      canonical: url,
      ogImage: `${SITE}/og.jpg`,
      ogWidth: 1366,
      ogHeight: 768,
      ogAlt: `Case studies by ${site.name}`,
      body,
    }),
  };
}

/* ------------------------------------------------------------- sitemap ---- */

function sitemap() {
  const entries = [
    { loc: `${SITE}/`, priority: "1.0", changefreq: "monthly" },
    { loc: `${SITE}/work`, priority: "0.9", changefreq: "monthly" },
    ...projects.map((project) => ({
      loc: `${SITE}/work/${project.slug}`,
      priority: "0.8",
      changefreq: "yearly",
    })),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
}

/* ---------------------------------------------------------------- write --- */

const pages = [...projects.map(projectPage), indexPage()];
for (const page of pages) {
  mkdirSync(page.path.slice(0, page.path.lastIndexOf("/")), { recursive: true });
  writeFileSync(page.path, page.html);
}
writeFileSync("dist/sitemap.xml", sitemap());

console.log(
  `static pages: ${projects.length} case studies + /work index; sitemap ${projects.length + 2} URLs`
);
