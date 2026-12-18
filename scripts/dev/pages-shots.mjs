// Full-length captures of the main pages, with reveal content shown.
//   node scripts/dev/pages-shots.mjs [outDir] [width] [height]
import { chromium } from "playwright";

const BASE = process.env.BASE ?? "http://localhost:3000";
const OUT = process.argv[2] ?? "docs/screenshots/manuscript";
const W = Number(process.argv[3] ?? 1440);
const H = Number(process.argv[4] ?? 900);
const PAGES = (process.env.PAGES ?? "/experiences,/experiences/the-legacy-of-maharana,/gallery,/our-story,/partnerships,/journal,/contact,/book/the-legacy-of-maharana,/image-credits").split(",");
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "msedge" });
const mobile = W < 768;
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: mobile, hasTouch: mobile });
for (const path of PAGES) {
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const res = await p.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await p.evaluate(async () => {
    document.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("is-in"));
    document.querySelectorAll("img[loading=lazy]").forEach((i) => (i.loading = "eager"));
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 100));
    }
    window.scrollTo(0, 0);
  });
  await p.waitForTimeout(1200);
  const overflowX = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const name = path.replace(/^\//, "").replaceAll("/", "-") || "home";
  await p.screenshot({ path: `${OUT}/${W}-${name}.png`, fullPage: true });
  console.log(res.status(), path, `overflowX=${overflowX}`, errors.length ? `ERRORS ${errors.slice(0, 3).join(" | ")}` : "");
  await p.close();
}
await browser.close();
