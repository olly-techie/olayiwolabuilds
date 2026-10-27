// Regenerates public/olayiwola-abdullah_CV.pdf from the HTML in this folder.
// Run from the repo root: node cv/build.mjs
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const source = path.join(here, "olayiwola-abdullah_CV.html");
const out = path.join(root, "public", "olayiwola-abdullah_CV.pdf");

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu", "--font-render-hinting=none"],
});

const page = await browser.newPage();
await page.goto(`file://${source}`, { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
await browser.close();

console.log(`wrote ${path.relative(root, out)}`);
