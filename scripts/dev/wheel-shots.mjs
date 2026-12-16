// Screenshots of the Wheel of History section.
//   node scripts/dev/wheel-shots.mjs [outDir] [widths...]
// Captures, per width: the wheel at rest, a hovered card (desktop), the
// lightbox, and the CTA zoom mid-flight. Needs the dev server on :3000.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:3000";
const out = process.argv[2] ?? "docs/screenshots/wheel";
const widths = (process.argv.slice(3).length ? process.argv.slice(3) : ["1440"]).map(Number);
const heights = { 360: 780, 390: 844, 430: 932, 768: 1024, 1280: 800, 1440: 900, 1920: 1080 };
mkdirSync(out, { recursive: true });

// CHANNEL=msedge uses installed Edge, which can play the H.264 centre film.
const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});
for (const w of widths) {
  const h = heights[w] ?? 900;
  const mobile = w < 768;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  // centre the wheel in the viewport
  await page.evaluate(() => {
    const el = document.querySelector(".woh-wheel");
    const b = el.getBoundingClientRect();
    window.scrollTo(0, window.scrollY + b.top + b.height / 2 - window.innerHeight / 2);
  });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/${w}-wheel.png` });
  const info = await page.evaluate(() => {
    const wh = document.querySelector(".woh-wheel").getBoundingClientRect();
    const imgs = [...document.querySelectorAll(".woh-card img")];
    const v = document.querySelector(".woh-centre-video");
    return {
      D: Math.round(wh.width),
      top: Math.round(wh.top),
      bottom: Math.round(wh.bottom),
      vh: innerHeight,
      overflowX: document.documentElement.scrollWidth - innerWidth,
      imgsLoaded: imgs.filter((i) => i.complete && i.naturalWidth).length,
      imgs: imgs.length,
      video: v ? { src: v.currentSrc.split("/").pop(), paused: v.paused, t: +v.currentTime.toFixed(2) } : null,
      angles: [...document.querySelectorAll(".woh-ring")].map((r) => r.style.getPropertyValue("--a")),
    };
  });
  console.log(w, JSON.stringify(info));
  if (!mobile) {
    const box = await page.locator(".woh-ring[data-ring='middle'] .woh-card").first().boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/${w}-hover.png` });
    await page.mouse.move(5, 5);
  }
  // copy block
  await page.evaluate(() => document.querySelector(".woh-copy").scrollIntoView({ block: "center" }));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/${w}-copy.png` });
  if (mobile) {
    await page.evaluate(() => document.querySelector(".woh-strip").scrollIntoView({ block: "center" }));
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/${w}-strip.png` });
  }
  // lightbox via a card
  await page.evaluate(() => document.querySelector(".woh-wheel").scrollIntoView({ block: "center" }));
  await page.waitForTimeout(500);
  const ob = await page.locator(".woh-ring[data-ring='outer'] .woh-card").first().boundingBox();
  await page.mouse.click(ob.x + ob.width / 2, ob.y + ob.height / 2);
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `${out}/${w}-lightbox.png` });
  const lb = await page.evaluate(() => ({ url: location.search, title: document.querySelector("#woh-lb-title")?.textContent, focus: document.activeElement?.getAttribute("aria-label") }));
  console.log(w, "lightbox", JSON.stringify(lb));
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(900);
  const next = await page.evaluate(() => ({ url: location.search, title: document.querySelector("#woh-lb-title")?.textContent }));
  console.log(w, "next", JSON.stringify(next));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);
  const closed = await page.evaluate(() => ({ url: location.search, open: !!document.querySelector(".woh-lightbox"), focus: document.activeElement?.className }));
  console.log(w, "closed", JSON.stringify(closed));
  // CTA zoom
  await page.evaluate(() => document.querySelector(".woh-cta").scrollIntoView({ block: "center" }));
  await page.waitForTimeout(900);
  const cb = await page.locator(".woh-cta").boundingBox();
  await page.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2);
  await page.waitForTimeout(w < 768 ? 1500 : 1500);
  await page.screenshot({ path: `${out}/${w}-cta-mid.png` });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${out}/${w}-cta-open.png` });
  console.log(w, "cta", JSON.stringify(await page.evaluate(() => ({ url: location.search, title: document.querySelector("#woh-lb-title")?.textContent }))));
  await page.goBack();
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${out}/${w}-after-back.png` });
  console.log(w, "back", JSON.stringify(await page.evaluate(() => ({ url: location.search, open: !!document.querySelector(".woh-lightbox"), z: document.querySelector("[data-ring='outer']").style.getPropertyValue("--z"), veil: !!document.querySelector(".woh-veil"), ringOpacity: getComputedStyle(document.querySelector("[data-ring='outer']")).opacity, scale: getComputedStyle(document.querySelector("[data-ring='outer']")).scale }))));
  if (errors.length) console.log(w, "ERRORS", errors.slice(0, 5));
  await ctx.close();
}
await browser.close();
