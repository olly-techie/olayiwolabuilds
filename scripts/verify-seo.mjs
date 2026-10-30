// Post-build SEO guard. The inline JSON-LD is allow-listed in the CSP by a
// sha256 hash; editing the JSON without updating that hash makes browsers
// silently drop the structured data. This runs after `vite build` (npm
// postbuild) and fails the build instead of shipping a silent regression.
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";

const fail = (msg) => {
  console.error(`SEO CHECK FAILED: ${msg}`);
  process.exit(1);
};

const distHtml = readFileSync("dist/index.html", "utf8");
const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));

/* 1. Structured data parses and carries the expected graph. */
const script = distHtml.match(
  /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
);
if (!script) fail("no inline application/ld+json script in dist/index.html");

let graph;
try {
  graph = JSON.parse(script[1]);
} catch (err) {
  fail(`ld+json is not valid JSON (${err.message})`);
}
const types = (graph["@graph"] ?? []).map((node) => node["@type"]);
for (const required of ["Person", "WebSite", "ProfilePage"]) {
  if (!types.includes(required)) fail(`structured data is missing ${required}`);
}

/* 2. The CSP allow-lists exactly this script body. */
const hash =
  "sha256-" +
  createHash("sha256").update(script[1]).digest("base64");
const csp = JSON.stringify(vercel);
if (!csp.includes(`'${hash}'`)) {
  fail(
    `vercel.json CSP does not allow-list the current ld+json hash.\n` +
      `Add '${hash}' to script-src in vercel.json.`
  );
}

/* 3. Crawl files and core meta survived the build. */
for (const file of ["dist/robots.txt", "dist/sitemap.xml"]) {
  if (!existsSync(file)) fail(`${file} missing from the build`);
}
if (!csp.includes("https://www.sabilytics.com")) {
  fail("CSP lost the sabilytics script/connect origins");
}

const meta = [
  ["canonical", /rel="canonical" href="https:\/\/olayiwolabuilds\.aqinode\.com\.ng\/"/],
  ["og:image", /property="og:image" content="https:\/\/olayiwolabuilds\.aqinode\.com\.ng\/og\.jpg"/],
  ["twitter:card", /name="twitter:card" content="summary_large_image"/],
  ["description", /name="description"\s+content="([^"]{120,175})"/],
];
for (const [name, re] of meta) {
  if (!re.test(distHtml)) fail(`missing or out-of-range ${name} in dist/index.html`);
}

const title = distHtml.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
if (title.length > 65) fail(`title is ${title.length} chars (limit 65)`);

console.log(`SEO OK — title ${title.length} chars, ld+json ${hash.slice(0, 20)}…`);
