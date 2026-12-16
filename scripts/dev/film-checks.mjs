import { chromium } from "playwright";
const base = "http://localhost:3000";
const b = await chromium.launch();
const out = "docs/screenshots/film";
// 1. Reduced motion → static film, no canvas drawing, no scroll lock.
for (const [name, opts] of [["reduced", { reducedMotion: "reduce", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ["lite", { viewport: { width: 1440, height: 900 } }]]) {
  const p = await (await b.newContext(opts)).newPage();
  await p.goto(base + "/" + (name === "lite" ? "?lite=1" : ""), { waitUntil: "networkidle" });
  const r = await p.evaluate(() => ({ cls: document.documentElement.className.includes("film-static"), filmH: document.getElementById("film").offsetHeight, canvasReady: !!document.querySelector("[data-film-canvas]")?.dataset.ready, stills: document.querySelectorAll(".film-static-item").length, overflowX: document.documentElement.scrollWidth > innerWidth }));
  console.log(name, JSON.stringify(r));
  await p.screenshot({ path: `${out}/static-${name}.png`, fullPage: false });
  await p.evaluate(() => scrollTo(0, document.getElementById("film").offsetHeight - innerHeight * 0.6));
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/static-${name}-2.png` });
}
// 2. Skip button, reverse scroll, memory, Web Vitals on desktop.
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
await p.addInitScript(() => {
  window.__v = { lcp: 0, cls: 0 };
  new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__v.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__v.cls += e.value))).observe({ type: "layout-shift", buffered: true });
});
const t0 = Date.now();
await p.goto(base + "/", { waitUntil: "load" });
await p.waitForTimeout(3000);
console.log("vitals(dev server)", JSON.stringify(await p.evaluate(() => window.__v)), "load ms", Date.now() - t0);
// Scroll down through the film then back up, measuring frame times.
const fps = await p.evaluate(async () => {
  const s = document.getElementById("film"); const end = s.offsetHeight - innerHeight; const times = []; let last = performance.now();
  for (let i = 0; i <= 240; i++) { const f = i <= 120 ? i / 120 : (240 - i) / 120; scrollTo(0, end * f); await new Promise((r) => requestAnimationFrame(r)); const n = performance.now(); times.push(n - last); last = n; }
  times.sort((a, b) => a - b); return { median: times[120].toFixed(1), p95: times[228].toFixed(1) };
});
console.log("frame ms while scrubbing", JSON.stringify(fps));
await p.evaluate(() => scrollTo(0, 200)); await p.waitForTimeout(500);
await p.getByRole("button", { name: /skip experience/i }).click();
await p.waitForTimeout(600);
console.log("after skip", JSON.stringify(await p.evaluate(() => ({ y: scrollY, filmEnd: document.getElementById("film").offsetHeight, focus: document.activeElement?.id, film: document.documentElement.dataset.film ?? null }))));
const n = await p.evaluate(() => performance.getEntriesByType("resource").filter((r) => r.name.includes("/media/film/d/")).length);
console.log("desktop frames fetched", n);
await b.close();
