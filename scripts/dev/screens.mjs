// Captures review screenshots with Playwright.
//   node scripts/dev/screens.mjs <label> [baseUrl]
// Writes docs/screenshots/<label>/<page>-<width>.png (viewport) and
// <page>-<width>-full.png (full page) for each viewport below.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import path from "node:path";

const label = process.argv[2] ?? "current";
const base = process.argv[3] ?? "http://localhost:3000";
const out = path.join("docs", "screenshots", label);
mkdirSync(out, { recursive: true });

const onlyW = process.env.WIDTHS ? process.env.WIDTHS.split(",").map(Number) : null;
const allViewports = [
  { w: 390, h: 844, mobile: true },
  { w: 768, h: 1024, mobile: true },
  { w: 1440, h: 900, mobile: false },
  { w: 1920, h: 1080, mobile: false },
];
const viewports = onlyW ? allViewports.filter((v) => onlyW.includes(v.w)) : allViewports;
const pages = (process.env.PAGES ? JSON.parse(process.env.PAGES) : null) ?? [
  ["home", "/"],
  ["flagship", "/experiences/the-legacy-of-maharana"],
  ["booking", "/book/the-legacy-of-maharana"],
  ["our-story", "/our-story"],
  ["gallery", "/gallery"],
];

const browser = await chromium.launch({ args: process.env.GL === "sw" ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : [] });
for (const vp of viewports) {
  const ctx = await browser.newContext({
    viewport: { width: vp.w, height: vp.h },
    deviceScaleFactor: 1,
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const [name, url] of pages) {
    await page.goto(base + url, { waitUntil: "networkidle", timeout: 90_000 }).catch(() => {});
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(out, `${name}-${vp.w}.png`), timeout: 120_000 });
    if (name !== "home" && name !== "booking") {
      // Walk the page so scroll-driven reveals run, then capture it whole.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(out, `${name}-${vp.w}-full.png`), fullPage: true, timeout: 180_000 });
    }
  }
  if (errors.length) console.log(`${vp.w}px page errors:`, errors.slice(0, 5));
  await ctx.close();
}
await browser.close();
console.log("Saved to", out);
