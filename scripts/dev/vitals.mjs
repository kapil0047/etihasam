// Measures LCP, CLS and a click-to-paint INP proxy on the home page.
//   node scripts/dev/vitals.mjs [baseUrl]   (run against `next start`, not the dev server)
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3100";
const b = await chromium.launch();
for (const [name, opts, slow] of [
  ["mobile 390 (4G, 4× CPU)", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, true],
  ["desktop 1440", { viewport: { width: 1440, height: 900 } }, false],
]) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  if (slow) {
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  await p.addInitScript(() => {
    window.__v = { lcp: 0, el: "", cls: 0, inp: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__v.lcp = e.startTime; window.__v.el = e.element?.tagName + "." + (e.element?.className || "").toString().slice(0, 30); })).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__v.cls += e.value))).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__v.inp = Math.max(window.__v.inp, e.duration)))).observe({ type: "event", durationThreshold: 16, buffered: true });
  });
  await p.goto(base + "/", { waitUntil: "load", timeout: 120000 });
  await p.waitForTimeout(4000);
  // LCP is final at the first interaction; read it before the film reveals later titles.
  const lcp = await p.evaluate(() => ({ t: window.__v.lcp, el: window.__v.el }));
  // Scroll through the film to collect layout shifts, then interact.
  await p.evaluate(async () => { for (let y = 0; y < 3000; y += 150) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /menu/i }).first().click();
  await p.waitForTimeout(600);
  const v = await p.evaluate(() => window.__v);
  console.log(name, `LCP ${Math.round(lcp.t)} ms (${lcp.el})`, `CLS ${v.cls.toFixed(3)}`, `slowest interaction ${Math.round(v.inp)} ms`);
  await ctx.close();
}
await b.close();
