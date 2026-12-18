// Checks the home page's scroll-played film (EtihasamScrollExperience):
// frame accuracy forwards and backwards, held frame when scrolling stops,
// the painted-button controls, header fit and overflow, at several sizes.
//   node scripts/dev/esx-checks.mjs <outDir> [WxH,...]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE || "http://localhost:3000";
const out = process.argv[2] || "docs/screenshots/scroll-film";
const sizes = (process.argv[3] || "390x844,430x932,768x1024,1440x900,1920x1080").split(",").map((s) => s.split("x").map(Number));
const POINTS = (process.env.POINTS || "0,0.1,0.2,0.35,0.5,0.65,0.8,1").split(",").map(Number);
mkdirSync(out, { recursive: true });

const b = await chromium.launch({ channel: process.env.CHANNEL ?? "msedge" });
let fails = 0;
const fail = (m) => {
  fails++;
  console.log("  FAIL", m);
};

for (const [w, h] of sizes) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 800 ? 2 : 1, isMobile: w < 800, hasTouch: w < 800 });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(BASE + "/", { waitUntil: "load" });
  await p.waitForSelector(".esx[data-ready]");
  await p.waitForTimeout(600);
  const info = await p.evaluate(() => {
    const hdr = document.querySelector(".site-header").getBoundingClientRect();
    const sec = document.querySelector(".esx").getBoundingClientRect();
    const box = document.querySelector("[data-box]").getBoundingClientRect();
    const wide = matchMedia("(min-width: 900px) and (min-aspect-ratio: 5/4)").matches;
    return {
      hdr: Math.round(hdr.bottom),
      cssHdr: getComputedStyle(document.querySelector(".esx")).getPropertyValue("--hdr").trim(),
      secTop: Math.round(sec.top + scrollY),
      box: [box.left, box.top, box.width, box.height].map(Math.round),
      wide,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  console.log(`${w}x${h}`, JSON.stringify(info));
  if (info.secTop !== 0) fail(`section starts at ${info.secTop}, not 0`);
  if (info.box[1] < info.hdr - 1) fail(`picture (${info.box[1]}) under the header (${info.hdr})`);
  if (info.box[1] + info.box[3] > h + 1) fail("picture runs off the bottom");
  if (info.overflow > 0) fail(`horizontal overflow ${info.overflow}px`);

  // Controls at frame 0.
  if (info.wide) {
    const hot = await p.evaluate(() => {
      const box = document.querySelector("[data-box]").getBoundingClientRect();
      const r = (sel) => {
        const e = document.querySelector(sel).getBoundingClientRect();
        return [((e.left - box.left) / box.width) * 1920, ((e.top - box.top) / box.height) * 1080, ((e.right - box.left) / box.width) * 1920, ((e.bottom - box.top) / box.height) * 1080].map(Math.round);
      };
      const top = (sel) => {
        const e = document.querySelector(sel).getBoundingClientRect();
        const el = document.elementFromPoint(e.left + e.width / 2, e.top + e.height / 2);
        return el?.closest(sel) ? "hit" : el?.className;
      };
      return { explore: r(".esx-hot-explore"), watch: r(".esx-hot-watch"), hitE: top(".esx-hot-explore"), hitW: top(".esx-hot-watch") };
    });
    console.log("  controls (frame px):", JSON.stringify(hot), "painted: explore [91,738,437,817] watch [487,737,740,820]");
    if (hot.hitE !== "hit" || hot.hitW !== "hit") fail("painted buttons are not clickable at frame 0");
  }

  const at = async (q, tag) => {
    const run = info.wide ? 4.5 : 3.0;
    await p.evaluate((y) => window.scrollTo(0, y), Math.round(q * run * h));
    const want = Math.round(q * 359);
    const t0 = Date.now();
    let s;
    for (;;) {
      s = await p.evaluate(() => ({ f: +document.querySelector(".esx").dataset.frame, x: document.querySelector(".esx").dataset.exact }));
      if ((s.f === want && s.x === "1") || Date.now() - t0 > 10000) break;
      await p.waitForTimeout(50);
    }
    const ms = Date.now() - t0;
    const ok = s.f === want && s.x === "1";
    if (!ok) fail(`${tag} ${Math.round(q * 100)}%: frame ${s.f} (exact ${s.x}), wanted ${want}`);
    return { want, got: s.f, ms };
  };

  const fwd = [];
  for (const q of POINTS) {
    const r = await at(q, "forward");
    fwd.push(`${Math.round(q * 100)}%→${r.got}${r.got === r.want ? "" : "≠" + r.want} (${r.ms}ms)`);
    await p.screenshot({ path: `${out}/${w}x${h}-${String(Math.round(q * 100)).padStart(3, "0")}.png` });
    if (q === 0.35 || q === 1) {
      // Invisible controls must not catch clicks once the camera has moved.
      const caught = await p.evaluate(() => {
        const box = document.querySelector("[data-box]").getBoundingClientRect();
        const x = box.left + box.width * (264 / 1920), y = box.top + box.height * (777 / 1080);
        const el = document.elementFromPoint(x, y);
        return !!el?.closest(".esx-hot, [data-actions]") || (getComputedStyle(document.querySelector("[data-actions]")).visibility !== "hidden" && !document.querySelector(".esx").matches("[data-controls=off]"));
      });
      if (caught) fail(`controls still active at ${q * 100}%`);
    }
  }
  console.log("  forward:", fwd.join("  "));
  const rev = [];
  for (const q of [...POINTS].reverse()) {
    const r = await at(q, "reverse");
    rev.push(`${Math.round(q * 100)}%→${r.got}${r.got === r.want ? "" : "≠" + r.want}`);
    if (q === 0.5 || q === 0.2 || q === 0) await p.screenshot({ path: `${out}/${w}x${h}-rev-${String(Math.round(q * 100)).padStart(3, "0")}.png` });
  }
  console.log("  reverse:", rev.join("  "));

  // Hold: after scrolling stops, the frame stays put.
  await at(0.42, "hold");
  const a = await p.evaluate(() => document.querySelector(".esx").dataset.frame);
  await p.waitForTimeout(1500);
  const c = await p.evaluate(() => document.querySelector(".esx").dataset.frame);
  if (a !== c) fail(`frame moved while idle: ${a} → ${c}`);

  // After the hold the next chapter follows.
  const run = info.wide ? 4.5 + 0.5 : 3.0 + 0.35;
  await p.evaluate((y) => window.scrollTo(0, y), Math.round(run * h + 40));
  await p.waitForTimeout(400);
  const nextTop = await p.evaluate(() => Math.round(document.getElementById("experience").getBoundingClientRect().top));
  if (nextTop > h || nextTop < -h) fail(`next chapter not in view after the film (top ${nextTop})`);
  await p.screenshot({ path: `${out}/${w}x${h}-after.png` });
  if (errors.length) fail("page errors: " + errors.join(" | "));
  await ctx.close();
}
await b.close();
console.log(fails ? `${fails} problem(s)` : "all checks passed");
process.exit(fails ? 1 : 0);
