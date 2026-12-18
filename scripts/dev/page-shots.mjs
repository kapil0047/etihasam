// Viewport screenshots of pages at several widths (no state changes).
//   node scripts/dev/page-shots.mjs <outDir> <w1xh1,w2xh2> </path1,/path2> [full]
import { chromium } from "playwright";

const [OUT, SIZES = "1440x900,390x844", PATHS = "/", FULL] = process.argv.slice(2);
const BASE = process.env.BASE ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "msedge" });
for (const size of SIZES.split(",")) {
  const [w, h] = size.split("x").map(Number);
  const mobile = w < 768;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
  for (const path of PATHS.split(",")) {
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const res = await p.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await p.waitForTimeout(2200);
    const overflowX = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const name = path.replace(/^\//, "").replaceAll("/", "-") || "home";
    await p.screenshot({ path: `${OUT}/${w}-${name}.png`, fullPage: FULL === "full" });
    console.log(res.status(), size, path, `overflowX=${overflowX}`, errors.length ? `ERRORS: ${errors.slice(0, 2).join(" | ")}` : "");
    await p.close();
  }
  await ctx.close();
}
await browser.close();
