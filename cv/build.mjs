// Regenerates the two CV PDFs from the HTML in this folder.
// Run from the repo root: node cv/build.mjs
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const source = path.join(here, "olayiwola-abdullah_CV.html");

// The HTML reads ?variant=ai; no query means the full-stack CV.
const variants = [
  { query: "", file: "olayiwola-abdullah_CV.pdf" },
  { query: "?variant=ai", file: "olayiwola-abdullah-ai_CV.pdf" },
];

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu", "--font-render-hinting=none"],
});

for (const variant of variants) {
  const page = await browser.newPage();
  await page.goto(`file://${source}${variant.query}`, {
    waitUntil: "networkidle0",
  });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(root, "public", variant.file);
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
  await page.close();
  console.log(`wrote ${path.relative(root, out)}`);
}

await browser.close();
