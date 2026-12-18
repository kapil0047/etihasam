// LCP, CLS and the slowest interaction on the home page.
//   BASE=http://localhost:3100 node scripts/dev/perf.mjs [mobile]
import { chromium } from "playwright";

const BASE = process.env.BASE || "http://localhost:3100";
const mobile = process.argv[2] === "mobile";
const browser = await chromium.launch({ channel: process.env.CHANNEL || "msedge" });
// Warm the browser up on another page, in its own context (no shared cache).
{
  const warm = await browser.newPage();
  await warm.goto(BASE + "/privacy", { waitUntil: "load" });
  await warm.close();
}
const ctx = await browser.newContext(
  mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : { viewport: { width: 1440, height: 900 } },
);
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
if (mobile) {
  await cdp.send("Network.enable");
  // "Slow 4G" and a 4x slower processor, as in Lighthouse's mobile profile.
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
}
await page.addInitScript(() => {
  window.__m = { lcp: 0, lcpEl: "", cls: 0, inp: 0 };
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      window.__m.lcp = e.startTime;
      window.__m.lcpEl = e.element ? e.element.tagName + "." + (e.element.className?.baseVal ?? e.element.className) : "";
    }
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value;
  }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) if (e.duration > window.__m.inp) { window.__m.inp = e.duration; window.__m.inpName = e.name + ":" + (e.target?.className?.baseVal ?? e.target?.className ?? "").toString().slice(0, 30); }
  }).observe({ type: "event", durationThreshold: 16, buffered: true });
});
await page.goto(BASE + "/", { waitUntil: "load" });
await page.waitForTimeout(4000);
// Interactions: open and close the menu or film, tap the 360 viewer, scroll.
if (mobile) {
  await page.getByRole("button", { name: /menu/i }).first().tap();
  await page.waitForTimeout(600);
  await page.keyboard.press("Escape");
} else {
  await page.locator(mobile ? ".esx-copy .ms-film-btn" : ".esx-hot-watch").click();
  await page.waitForTimeout(800);
  await page.keyboard.press("Escape");
}
await page.waitForTimeout(500);
for (let i = 0; i < 12; i++) {
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(250);
}
const v = page.locator(".m360");
await v.scrollIntoViewIfNeeded();
await v.click({ force: true });
await page.waitForTimeout(1500);
const m = await page.evaluate(() => window.__m);
console.log(JSON.stringify({ mobile, lcp: Math.round(m.lcp), lcpEl: m.lcpEl, cls: +m.cls.toFixed(4), inp: Math.round(m.inp), inpOn: m.inpName }));
await browser.close();
