// Behaviour checks for the Wheel of History. Needs the dev server on :3000.
//   node scripts/dev/wheel-checks.mjs
import { chromium } from "playwright";

const BASE = process.env.BASE ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "msedge" });
const results = [];
const ok = (name, pass, detail = "") => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `  — ${detail}` : ""}`);
};
const angles = (p) =>
  p.evaluate(() => Object.fromEntries([...document.querySelectorAll(".woh-ring")].map((r) => [r.dataset.ring, parseFloat(r.style.getPropertyValue("--a") || "0")])));
const centreWheel = (p) =>
  p.evaluate(() => {
    const b = document.querySelector(".woh-wheel").getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + b.top + b.height / 2 - innerHeight / 2, behavior: "instant" });
  });

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await centreWheel(p);
  await p.waitForTimeout(1500);

  // scroll down advances, scroll up reverses
  const a0 = await angles(p);
  await p.mouse.move(40, 450);
  await p.mouse.wheel(0, 500);
  await p.waitForTimeout(1400);
  const a1 = await angles(p);
  ok(
    "scroll down: outer and inner turn clockwise, middle counter-clockwise",
    a1.outer - a0.outer > 5 && a1.inner - a0.inner > 5 && a1.middle - a0.middle < -5,
    `Δ outer ${(a1.outer - a0.outer).toFixed(1)}°, middle ${(a1.middle - a0.middle).toFixed(1)}°, inner ${(a1.inner - a0.inner).toFixed(1)}°`,
  );
  await p.mouse.wheel(0, -500);
  await p.waitForTimeout(1400);
  const a2 = await angles(p);
  ok(
    "scroll up: the rotation reverses",
    a2.outer < a1.outer - 5 && a2.middle > a1.middle + 5 && a2.inner < a1.inner - 5,
    `Δ outer ${(a2.outer - a1.outer).toFixed(1)}°, middle ${(a2.middle - a1.middle).toFixed(1)}°, inner ${(a2.inner - a1.inner).toFixed(1)}°`,
  );
  ok("inner ring turns faster than outer", Math.abs(a1.inner - a0.inner) > Math.abs(a1.outer - a0.outer));

  // hover pauses that ring only, without a jump
  await centreWheel(p);
  await p.waitForTimeout(800);
  const box = await p.locator(".woh-ring[data-ring='middle'] .woh-card").nth(2).boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 3 });
  await p.waitForTimeout(700);
  const h1 = await angles(p);
  await p.waitForTimeout(1500);
  const h2 = await angles(p);
  const hov = await p.evaluate(() => {
    const t = document.querySelector(".woh-ring[data-ring='middle'] .woh-item:hover .woh-card-title");
    return { title: t ? getComputedStyle(t).opacity : null, dimmed: getComputedStyle(document.querySelector(".woh-ring[data-ring='outer'] .woh-card")).filter };
  });
  ok("hover pauses its ring", Math.abs(h2.middle - h1.middle) < 0.15, `middle moved ${(h2.middle - h1.middle).toFixed(2)}°, outer moved ${(h2.outer - h1.outer).toFixed(2)}°`);
  ok("other rings keep turning", Math.abs(h2.outer - h1.outer) > 0.5);
  ok("hover shows the title and dims the rest", hov.title === "1" && hov.dimmed.includes("brightness"), JSON.stringify(hov));
  await p.mouse.move(40, 450);
  await p.waitForTimeout(900);
  const h3 = await angles(p);
  ok("ring resumes from where it paused (no jump)", Math.abs(h3.middle - h2.middle) < 3, `moved ${(h3.middle - h2.middle).toFixed(2)}° in 0.9 s`);

  // drag turns the rings and does not open a story
  const wb = await p.locator(".woh-wheel").boundingBox();
  const cx = wb.x + wb.width / 2;
  const cy = wb.y + wb.height / 2;
  const d0 = await angles(p);
  await p.mouse.move(cx + wb.width * 0.36, cy);
  await p.mouse.down();
  for (let k = 1; k <= 12; k++) {
    const t = (k / 12) * (Math.PI / 3);
    await p.mouse.move(cx + Math.cos(t) * wb.width * 0.36, cy + Math.sin(t) * wb.width * 0.36);
  }
  await p.mouse.up();
  await p.waitForTimeout(900);
  const d1 = await angles(p);
  const opened = await p.evaluate(() => !!document.querySelector(".woh-lightbox"));
  ok("drag turns the rings", d1.outer - d0.outer > 30, `outer +${(d1.outer - d0.outer).toFixed(1)}°`);
  ok("a drag does not open a story", !opened);

  // keyboard: Tab into a card, Enter opens, focus is trapped, Escape returns focus
  await p.evaluate(() => document.querySelector(".woh-ring[data-ring='inner'] .woh-card").focus());
  await p.waitForTimeout(400);
  const k1 = await angles(p);
  await p.waitForTimeout(1000);
  const k2 = await angles(p);
  ok("keyboard focus pauses its ring", Math.abs(k2.inner - k1.inner) < 0.15);
  const ring = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  ok("focused card shows a visible outline", ring === "solid", ring);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(900);
  const lb = await p.evaluate(() => ({ title: document.querySelector("#woh-lb-title")?.textContent, focus: document.activeElement?.getAttribute("aria-label"), modal: document.querySelector("[role=dialog]")?.getAttribute("aria-modal") }));
  ok("Enter opens the story dialog with focus inside", lb.focus === "Close the story" && lb.modal === "true", JSON.stringify(lb));
  let trapped = true;
  for (let k = 0; k < 8; k++) {
    await p.keyboard.press("Tab");
    trapped = trapped && (await p.evaluate(() => !!document.activeElement.closest(".woh-lightbox")));
  }
  ok("Tab stays inside the dialog", trapped);
  await p.keyboard.press("ArrowLeft");
  await p.waitForTimeout(500);
  const prev = await p.evaluate(() => document.querySelector("#woh-lb-title")?.textContent);
  ok("ArrowLeft goes to the previous story", prev !== lb.title, `${lb.title} → ${prev}`);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(700);
  const back = await p.evaluate(() => ({ focus: document.activeElement?.className, url: location.search, scrollLock: document.documentElement.style.overflow }));
  ok("Escape closes and returns focus to the card", back.focus === "woh-card" && back.url === "" && back.scrollLock === "", JSON.stringify(back));
  ok("no page errors (desktop)", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}

// deep links
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/?wheel=haldighati`, { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  const t = await p.evaluate(() => document.querySelector("#woh-lb-title")?.textContent);
  ok("?wheel=haldighati opens that story", t === "Haldighati", t);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(600);
  ok("closing a deep-linked story cleans the URL", (await p.evaluate(() => location.search)) === "");
  await p.goto(`${BASE}/?view=gallery`, { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  const g = await p.evaluate(() => ({ top: Math.round(document.querySelector("#gallery").getBoundingClientRect().top), url: location.search }));
  ok("old ?view=gallery address lands on the wheel", g.top >= 0 && g.top <= 100 && g.url === "", JSON.stringify(g));
  await ctx.close();
}

// reduced motion
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await centreWheel(p);
  await p.waitForTimeout(800);
  const r0 = await angles(p);
  await p.evaluate(() => window.scrollBy(0, 300));
  await p.waitForTimeout(900);
  const r1 = await angles(p);
  const v = await p.evaluate(() => ({ src: document.querySelector(".woh-centre-video").getAttribute("src"), poster: !!document.querySelector(".woh-centre-video").poster }));
  ok("reduced motion: rings stay still while scrolling", r0.outer === r1.outer && r1.outer === 0, JSON.stringify(r1));
  ok("reduced motion: centre shows the still, no film is loaded", !v.src && v.poster, JSON.stringify(v));
  await p.evaluate(() => document.querySelector(".woh-cta").scrollIntoView({ block: "center" }));
  await p.waitForTimeout(500);
  const cb = await p.locator(".woh-cta").boundingBox();
  await p.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2);
  await p.waitForTimeout(500);
  const o = await p.evaluate(() => ({ open: !!document.querySelector(".woh-lightbox"), veil: !!document.querySelector(".woh-veil") }));
  ok("reduced motion: the CTA opens the first story directly", o.open && !o.veil, JSON.stringify(o));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
