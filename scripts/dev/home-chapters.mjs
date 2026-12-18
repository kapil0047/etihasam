// Viewport screenshots of each home chapter (the hero has its own script).
//   node scripts/dev/home-chapters.mjs <outDir> <WxH,...>
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const [out = "docs/screenshots/home-chapters", sizes = "1440x900"] = process.argv.slice(2);
const BASE = process.env.BASE || "http://localhost:3000";
const IDS = (process.env.IDS || "experience,how-it-works,pt-1,legacy,kumbhalgarh,gallery,pt-2,craft,club-mahindra,our-story,founders,partnerships,book,footer").split(",");
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.CHANNEL || "msedge" });
for (const size of sizes.split(",")) {
  const [w, h] = size.split("x").map(Number);
  const mobile = w < 768;
  const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  for (const id of IDS) {
    const ok = await page.evaluate((id) => {
      let el;
      if (id === "footer") el = document.querySelector("footer");
      else if (id.startsWith("pt-")) el = document.querySelectorAll(".pt")[Number(id.slice(3)) - 1];
      else el = document.getElementById(id);
      if (!el) return false;
      const hdr = document.querySelector(".site-header")?.offsetHeight ?? 0;
      const y = el.getBoundingClientRect().top + scrollY - (id.startsWith("pt-") ? innerHeight * 0.35 : hdr);
      scrollTo(0, Math.max(0, y));
      return true;
    }, id);
    if (!ok) {
      console.log("missing", id);
      continue;
    }
    await page.waitForTimeout(1400);
    await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("is-in")));
    await page.waitForTimeout(500);
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await page.screenshot({ path: `${out}/${w}-${id}.png` });
    console.log(w, id, "overflowX", ov);
  }
  if (errors.length) console.log("errors", w, errors.slice(0, 6));
  await page.close();
}
await browser.close();
