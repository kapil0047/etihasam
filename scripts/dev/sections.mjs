// Captures the home page scene by scene and section by section.
//   node scripts/dev/sections.mjs <label> [width] [height] [baseUrl] [query]
// Writes docs/screenshots/<label>/home-<width>-scene-N.png for the five
// story scenes, and home-<width>-NN-<id>.png for each following section.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import path from "node:path";

const [label = "sections", w = "1440", h = "900", base = "http://localhost:3000", query = ""] = process.argv.slice(2);
const width = Number(w);
const height = Number(h);
const out = path.join("docs", "screenshots", label);
mkdirSync(out, { recursive: true });
const mobile = width < 1024;

// Software WebGL (needed for the 3D gallery) makes every frame slow; opt in with GL=sw.
const browser = await chromium.launch({ args: process.env.GL === "sw" ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : [] });
const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(base + "/" + query, { waitUntil: "networkidle", timeout: 90_000 }).catch(() => {});
await page.waitForTimeout(2500);

const scenes = [0, 0.26, 0.5, 0.74, 0.96];
for (const [i, f] of scenes.entries()) {
  await page.evaluate((f) => {
    const s = document.getElementById("story");
    window.scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) * f);
  }, f);
  await page.waitForTimeout(1600);
  await page.screenshot({ path: path.join(out, `home-${width}-scene-${i + 1}.png`), timeout: 120_000 });
}

const ids = await page.$$eval("main > section", (els) => els.map((e, i) => e.id || `section-${i}`));
let n = 0;
for (const id of ids) {
  if (id === "story") continue;
  n++;
  const loc = page.locator("main > section").nth(ids.indexOf(id));
  await loc.scrollIntoViewIfNeeded();
  // Walk through the section so reveal animations run.
  await page.evaluate(async (i) => {
    const el = document.querySelectorAll("main > section")[i];
    const top = el.getBoundingClientRect().top + scrollY;
    for (let y = top - innerHeight; y < top + el.offsetHeight; y += innerHeight / 3) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    scrollTo(0, top);
  }, ids.indexOf(id));
  await page.waitForTimeout(1500);
  if (id === "gallery") await page.screenshot({ path: path.join(out, `home-${width}-${String(n).padStart(2, "0")}-${id}.png`), timeout: 120_000 });
  else await loc.screenshot({ path: path.join(out, `home-${width}-${String(n).padStart(2, "0")}-${id}.png`), timeout: 120_000 });
}
await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(800);
await page.locator("footer").screenshot({ path: path.join(out, `home-${width}-zz-footer.png`), timeout: 120_000 });
if (errors.length) console.log("errors:", [...new Set(errors)].slice(0, 8));
await browser.close();
console.log("Saved to", out);
