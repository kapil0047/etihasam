// Interaction checks for the scroll film: wheel (slow and fast), touch swipes,
// the painted-button controls, Skip, keyboard, and the still version.
// Also records a short video of scrolling down and back up.
//   node scripts/dev/esx-interactions.mjs <outDir>
import { chromium } from "playwright";
import { mkdirSync, readdirSync, renameSync } from "node:fs";

const BASE = process.env.BASE || "http://localhost:3000";
const out = process.argv[2] || "docs/screenshots/scroll-film";
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: process.env.CHANNEL ?? "msedge" });
let fails = 0;
const fail = (m) => (fails++, console.log("  FAIL", m));
const frame = (p) => p.evaluate(() => +document.querySelector(".esx").dataset.frame);
const ready = async (p) => {
  await p.goto(BASE + "/", { waitUntil: "load" });
  await p.waitForSelector(".esx[data-ready]");
  await p.waitForTimeout(2200);
};

// 1. Desktop wheel: slow steps (trackpad-like) and fast flicks; frames move with scroll, never backwards on a downward scroll.
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out + "/_rec", size: { width: 1440, height: 900 } } });
  const p = await ctx.newPage();
  await ready(p);
  const seen = [];
  for (let i = 0; i < 40; i++) {
    await p.mouse.wheel(0, 30);
    await p.waitForTimeout(40);
    seen.push(await frame(p));
  }
  const back = seen.some((f, i) => i && f < seen[i - 1]);
  console.log("slow wheel (40 × 30px):", seen.filter((_, i) => i % 5 === 4).join(" "));
  if (back) fail("frame went backwards during a slow downward scroll");
  if (seen.at(-1) <= 0) fail("slow scrolling did not advance the film");
  const jumps = seen.map((f, i) => (i ? f - seen[i - 1] : 0));
  console.log("  largest step between samples:", Math.max(...jumps), "frames");
  // Fast: big flicks down to the end, then back up.
  const fast = [];
  for (let i = 0; i < 12; i++) {
    await p.mouse.wheel(0, 400);
    await p.waitForTimeout(60);
    fast.push(await frame(p));
  }
  await p.waitForTimeout(800);
  const end = await frame(p);
  console.log("fast wheel down:", fast.join(" "), "→ settles at", end);
  const up = [];
  for (let i = 0; i < 12; i++) {
    await p.mouse.wheel(0, -400);
    await p.waitForTimeout(60);
    up.push(await frame(p));
  }
  await p.waitForTimeout(800);
  console.log("fast wheel up:", up.join(" "), "→ settles at", await frame(p));
  if (up.some((f, i) => i && f > up[i - 1])) fail("frame went forwards during an upward scroll");
  // A slow pass down and up for the recording.
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(500);
  for (let i = 0; i < 90; i++) {
    await p.mouse.wheel(0, 50);
    await p.waitForTimeout(45);
  }
  await p.waitForTimeout(600);
  for (let i = 0; i < 90; i++) {
    await p.mouse.wheel(0, -50);
    await p.waitForTimeout(30);
  }
  await p.waitForTimeout(600);
  await ctx.close();
  const f = readdirSync(out + "/_rec").find((n) => n.endsWith(".webm"));
  if (f) renameSync(`${out}/_rec/${f}`, `${out}/recording-desktop-1440.webm`);
}

// 2. Phone: touch swipes through the film and back.
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, recordVideo: { dir: out + "/_rec", size: { width: 390, height: 844 } } });
  const p = await ctx.newPage();
  await ready(p);
  const cdp = await ctx.newCDPSession(p);
  // A finger drag (touch events, so the browser's own touch scrolling and momentum apply).
  const swipe = async (dy) => {
    const y0 = dy < 0 ? 620 : 300;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 200, y: y0 }] });
    for (let i = 1; i <= 12; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 200, y: y0 + (dy * i) / 12 }] });
      await p.waitForTimeout(16);
    }
    await p.waitForTimeout(60);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const down = [];
  for (let i = 0; i < 11; i++) {
    await swipe(-260);
    await p.waitForTimeout(700);
    down.push(await frame(p));
  }
  console.log("touch swipes down:", down.join(" "));
  if (down.some((f, i) => i && f < down[i - 1])) fail("touch: frame went backwards while swiping down");
  if (down.at(-1) < 300) fail("touch: swipes did not reach the end of the film");
  const up = [];
  for (let i = 0; i < 11; i++) {
    await swipe(260);
    await p.waitForTimeout(700);
    up.push(await frame(p));
  }
  console.log("touch swipes up:", up.join(" "));
  if (up.some((f, i) => i && f > up[i - 1])) fail("touch: frame went forwards while swiping up");
  // Phone controls are real HTML at the top.
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(500);
  const vis = await p.evaluate(() => {
    const a = document.querySelector(".esx-copy a[href='/experiences/the-legacy-of-maharana']");
    const r = a.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), hit: !!document.elementFromPoint(r.left + 10, r.top + r.height / 2)?.closest("a") };
  });
  console.log("phone Explore button:", JSON.stringify(vis));
  if (!vis.hit || vis.h < 44) fail("phone Explore button not tappable");
  await ctx.close();
  const f = readdirSync(out + "/_rec").find((n) => n.endsWith(".webm"));
  if (f) renameSync(`${out}/_rec/${f}`, `${out}/recording-phone-390.webm`);
}

// 3. Desktop controls on the painted buttons, keyboard, Skip.
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await ready(p);
  // Keyboard: Tab from the header reaches the two controls in order.
  const names = [];
  for (let i = 0; i < 12; i++) {
    await p.keyboard.press("Tab");
    names.push(await p.evaluate(() => document.activeElement?.textContent?.trim() || document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName));
  }
  console.log("tab order:", names.join(" | "));
  if (!names.includes("Explore the story") || !names.includes("Watch film")) fail("controls not reachable by keyboard");
  await p.evaluate(() => (document.activeElement)?.blur?.());
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(700);
  // Watch film opens the player; Escape closes it and returns focus.
  await p.locator(".esx-hot-watch").click();
  await p.waitForTimeout(500);
  const open = await p.evaluate(() => !!document.querySelector("dialog[open]"));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  const back = await p.evaluate(() => document.activeElement?.classList.contains("esx-hot-watch"));
  console.log("watch film: opened", open, "focus returned", back);
  if (!open || !back) fail("Watch film control");
  // Explore the story navigates to the flagship page.
  await Promise.all([p.waitForURL("**/experiences/the-legacy-of-maharana"), p.locator(".esx-hot-explore").click()]);
  console.log("explore →", new URL(p.url()).pathname);
  await p.goBack();
  await p.waitForSelector(".esx[data-ready]");
  await p.waitForTimeout(600);
  // The reveal's buttons: hidden and inert mid-film, working at the end; the header returns for the reveal.
  const run = 4.5 * 900;
  await p.evaluate((y) => window.scrollTo(0, y), Math.round(0.5 * run));
  await p.waitForTimeout(900);
  const mid = await p.evaluate(() => ({
    inert: document.querySelector("[data-cap='4']").inert,
    header: getComputedStyle(document.querySelector(".site-header")).visibility,
  }));
  await p.evaluate((y) => window.scrollTo(0, y), run);
  await p.waitForTimeout(1200);
  const end = await p.evaluate(() => ({
    inert: document.querySelector("[data-cap='4']").inert,
    header: getComputedStyle(document.querySelector(".site-header")).visibility,
  }));
  console.log("reveal buttons: mid-film", JSON.stringify(mid), "at the end", JSON.stringify(end));
  if (!mid.inert || mid.header !== "hidden" || end.inert || end.header !== "visible") fail("reveal buttons / header");
  await Promise.all([p.waitForURL("**/book/the-legacy-of-maharana"), p.locator(".esx-cap-actions a.btn").click()]);
  console.log("book your experience →", new URL(p.url()).pathname);
  await p.goBack();
  await p.waitForSelector(".esx[data-ready]");
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(600);
  // Header "Check availability" still opens booking.
  const href = await p.locator(".site-header a[href^='/book/']").first().getAttribute("href");
  console.log("check availability →", href);
  // Skip: from mid-film to the next chapter, focus moves there.
  await p.evaluate(() => window.scrollTo(0, innerHeight * 1.2));
  await p.waitForTimeout(500);
  await p.locator(".esx-skip").click();
  await p.waitForTimeout(500);
  const sk = await p.evaluate(() => ({
    top: Math.round(document.getElementById("experience").getBoundingClientRect().top),
    header: Math.round(document.querySelector(".site-header").getBoundingClientRect().bottom),
    focus: document.activeElement?.id,
  }));
  console.log("skip:", JSON.stringify(sk), "(the next chapter should start just under the sticky header)");
  if (sk.top < sk.header - 4 || sk.top > sk.header + 30 || sk.focus !== "experience") fail("Skip intro");
  await p.close();
}

// 4. Still version (reduced motion): no pin, first frame, working controls, no page errors.
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(BASE + "/", { waitUntil: "load" });
  await p.waitForTimeout(800);
  const s = await p.evaluate(() => ({
    still: document.documentElement.classList.contains("film-static"),
    spacer: !!document.querySelector(".pin-spacer"),
    nextTop: Math.round(document.getElementById("experience").getBoundingClientRect().top + scrollY),
    poster: document.querySelector(".esx-poster").currentSrc.split("/").slice(-2).join("/"),
  }));
  console.log(`reduced motion ${w}:`, JSON.stringify(s));
  if (!s.still || s.spacer || s.nextTop > h + 2) fail(`still version at ${w}`);
  if (errs.length) fail("errors: " + errs.join(" | "));
  await p.screenshot({ path: `${out}/${w}x${h}-reduced-motion.png` });
  await ctx.close();
}

await b.close();
console.log(fails ? `${fails} problem(s)` : "all interaction checks passed");
process.exit(fails ? 1 : 0);
