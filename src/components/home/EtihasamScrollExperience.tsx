"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, FloralRule } from "@/components/Ornaments";
import { FrameStore, clamp } from "@/lib/frame-store";
import { WatchFilm } from "./WatchFilm";

/**
 * The home page's opening: the client's 15-second film (360 frames, 24 fps),
 * played by scrolling. Frames are WebP stills on a canvas; scroll position
 * picks the frame (frameIndex = round(progress × 359)), forwards and back,
 * and the picture holds when scrolling stops.
 *
 * The film's first frame is the home page itself (heading, text and two
 * buttons painted into it). On wide screens it is shown whole, and the two
 * painted buttons are made real by invisible HTML controls laid exactly over
 * them; on phones the painted left page is cropped away and the same words
 * are set in HTML above the picture. Both disappear as the camera moves off
 * the page (frame 27).
 *
 * Layout is decided in CSS (`.esx` in globals.css) with the same media query
 * as WIDE below, so the server render, the first paint and the script agree.
 */

const COUNT = 360;
const LAST = COUNT - 1;
/** The camera starts to move at frame 29; the controls go just before. */
const CONTROLS_UNTIL = 27;
const WIDE = "(min-width: 900px) and (min-aspect-ratio: 5/4)";
const BASE = "/animations/etihasam";
const frameUrl = (set: "desktop" | "mobile") => (i: number) => `${BASE}/${set}/frame-${String(i).padStart(3, "0")}.webp`;

/** Scroll lengths, in viewport heights: the frames, then a short hold on the last one. */
const RUN = { wide: 4.5, narrow: 3.0 };
const HOLD = { wide: 0.5, narrow: 0.35 };

/**
 * Phones: which part of the 1920×1080 frame to show, as [frame, centre x,
 * width] (full height, so the 6:5 box shows width × width/1.2). Chosen frame
 * by frame so the boy and headset, the flag, and Maharana Pratap with Chetak
 * stay in view; eased between the keys.
 */
const VIEW: [number, number, number][] = [
  [0, 1400, 1040],
  [28, 1400, 1040],
  [60, 1248, 1296],
  [82, 1160, 1296],
  [104, 1262, 1296],
  [130, 1010, 1296],
  [152, 1120, 1296],
  [182, 1250, 1296],
  [206, 1272, 1296],
  [240, 1160, 1296],
  [264, 1196, 1296],
  [290, 1210, 1296],
  [LAST, 1248, 1296],
];
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Words over the film's later scenes, timed to its frames: [fade in from, to],
 * [fade out from, to]. The opening has none: its words are painted into the
 * video. The discovery waits until the painted page has left the picture;
 * the legend goes as Maharana Pratap is revealed; the reveal stays to the end.
 */
const CAPS: { in: [number, number]; out?: [number, number] }[] = [
  { in: [76, 88], out: [106, 116] }, // The discovery: golden light, the headset fills the picture
  { in: [142, 154], out: [192, 204] }, // Mewar: the battlefield and the Bhagwa flag
  { in: [208, 216], out: [228, 238] }, // The legend: his shadow
  { in: [294, 314] }, // The reveal: title
  { in: [302, 322] }, // The reveal: words and buttons
];
/** The header steps aside from the headset to the reveal, and returns for booking. */
const QUIET: [number, number] = [100, 300];
const ramp = (f: number, a: number, b: number) => smooth(clamp((f - a) / (b - a)));
function capOpacity(c: (typeof CAPS)[number], f: number) {
  return ramp(f, c.in[0], c.in[1]) * (c.out ? 1 - ramp(f, c.out[0], c.out[1]) : 1);
}
/**
 * Wide screens: the film covers the whole stage. The opening frame may be
 * cropped only so far that its painted words and buttons (SAFE, in frame
 * pixels) stay whole; any spare width goes on the left, beside the painted
 * page. From the moment the camera moves it eases to a full cover, framed
 * on FOCUS_Y. Mirrors .esx-plate in globals.css.
 */
const SAFE = { x0: 40, y0: 138, x1: 1920, y1: 836, cy: 487 };
const FOCUS_Y: [number, number][] = [
  [0, 487],
  [28, 487],
  [64, 500],
  [120, 520],
  [150, 470],
  [212, 470],
  [260, 430],
  [300, 400],
  [359, 410],
];
function openingRect(W: number, H: number) {
  const s = Math.min(Math.max(W / 1920, H / 1080), H / (SAFE.y1 - SAFE.y0), W / (SAFE.x1 - SAFE.x0));
  const w = 1920 * s;
  const h = 1080 * s;
  const y = Math.min(Math.max(H - h, H / 2 - SAFE.cy * s), Math.max(0, (H - h) / 2));
  return { x: W - w, y, w, h };
}
function wideRect(f: number, W: number, H: number) {
  const a = openingRect(W, H);
  const s = Math.max(W / 1920, H / 1080);
  const w = 1920 * s;
  const h = 1080 * s;
  let k = 0;
  while (k < FOCUS_Y.length - 2 && FOCUS_Y[k + 1][0] <= f) k++;
  const fy = FOCUS_Y[k][1] + (FOCUS_Y[k + 1][1] - FOCUS_Y[k][1]) * smooth(clamp((f - FOCUS_Y[k][0]) / (FOCUS_Y[k + 1][0] - FOCUS_Y[k][0])));
  const b = { x: clamp(W / 2 - 960 * s, W - w, 0), y: clamp(H / 2 - fy * s, H - h, 0), w, h };
  const t = ramp(f, 28, 64);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t };
}

function viewAt(f: number) {
  let k = 0;
  while (k < VIEW.length - 2 && VIEW[k + 1][0] <= f) k++;
  const [f0, x0, w0] = VIEW[k];
  const [f1, x1, w1] = VIEW[k + 1];
  const t = smooth(clamp((f - f0) / (f1 - f0)));
  const w = w0 + (w1 - w0) * t;
  const h = w / 1.2;
  const cx = x0 + (x1 - x0) * t;
  return {
    sx: clamp(cx - w / 2, 0, 1920 - w),
    sy: (1080 - h) / 2,
    sw: w,
    sh: h,
  };
}

export function EtihasamScrollExperience() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const doc = document.documentElement;
    if (doc.classList.contains("film-static")) return;

    const stage = section.querySelector<HTMLElement>("[data-stage]")!;
    const box = section.querySelector<HTMLElement>("[data-box]")!;
    const canvas = section.querySelector<HTMLCanvasElement>("[data-canvas]")!;
    const copy = section.querySelector<HTMLElement>("[data-copy]")!;
    const actions = section.querySelector<HTMLElement>("[data-actions]")!;
    const hot = section.querySelector<HTMLElement>("[data-hot]")!;
    const frameWrap = section.querySelector<HTMLElement>("[data-frame-wrap]")!;
    const caps = [...section.querySelectorAll<HTMLElement>("[data-cap]")];
    const scrim = section.querySelector<HTMLElement>("[data-scrim]")!;
    const shade = section.querySelector<HTMLElement>("[data-shade]")!;
    const progress = section.querySelector<HTMLElement>("[data-progress]")!;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const wideMq = window.matchMedia(WIDE);
    let alive = true;
    let wide = wideMq.matches;
    let store: FrameStore | null = null;
    let storeSet: "desktop" | "mobile" | null = null;
    let target = 0;
    let current = 0;
    let drawn = -1;
    let drawnExact = false;
    let raf = 0;
    let controlsOn = true;
    let started = false;
    let startTimer = 0;
    let lift = 0;
    let revealLift = 0;
    let refresh: (() => void) | null = null;
    let pinned = false;
    const capShown = caps.map(() => -1);
    let lastFilm = "";
    let lastShade = -1;

    // ---- frames -------------------------------------------------------
    const wantSet = (): "desktop" | "mobile" => (box.clientWidth * Math.min(window.devicePixelRatio || 1, 2) > 1000 ? "desktop" : "mobile");

    function ensureStore() {
      if (!started) return;
      const set = wantSet();
      if (store && storeSet === set) return;
      store?.dispose();
      storeSet = set;
      drawn = -1;
      store = new FrameStore({
        url: frameUrl(set),
        count: COUNT,
        cap: set === "desktop" ? 14 : 18,
        onReady: kick,
      });
      store.focus = Math.round(current);
    }

    /** Start fetching frames: on the first scroll, or a moment after load, so the first paint stays fast. */
    function start() {
      if (started || !alive) return;
      started = true;
      window.clearTimeout(startTimer);
      ensureStore();
      kick();
    }

    function sizeCanvas() {
      const r = box.getBoundingClientRect();
      const cap = wide ? 1600 / Math.max(1, r.width) : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, cap);
      const w = Math.max(1, Math.round(r.width * dpr));
      const h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        ctx!.imageSmoothingQuality = "high";
        drawn = -1;
      }
    }

    function draw(f: number) {
      if (!store) return false;
      store.focus = f;
      const got = store.get(f);
      if (!got) return false;
      const { bmp, exact } = got;
      const scale = bmp.width / 1920;
      if (wide) {
        const r = wideRect(f, canvas.width, canvas.height);
        if (r.x > 0.5 || r.y > 0.5 || r.x + r.w < canvas.width - 0.5 || r.y + r.h < canvas.height - 0.5) {
          ctx!.fillStyle = "#ddd6c4"; // the painted page's own colour, beside it
          ctx!.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx!.drawImage(bmp, 0, 0, bmp.width, bmp.height, r.x, r.y, r.w, r.h);
      } else {
        const v = viewAt(f);
        ctx!.drawImage(bmp, v.sx * scale, v.sy * scale, v.sw * scale, v.sh * scale, 0, 0, canvas.width, canvas.height);
      }
      if (canvas.dataset.on !== "1") canvas.dataset.on = "1";
      drawn = f;
      drawnExact = exact;
      return exact;
    }

    // ---- per-frame interface ---------------------------------------------
    function setControls(f: number) {
      const on = f < CONTROLS_UNTIL;
      if (on !== controlsOn) {
        controlsOn = on;
        for (const el of [hot, actions]) {
          if (on) el.removeAttribute("inert");
          else el.setAttribute("inert", "");
        }
        section!.dataset.controls = on ? "on" : "off";
      }
      if (!wide) {
        // The words fade as the left page leaves the picture; the picture rises to the middle.
        const t = smooth(clamp((f - 22) / 20));
        copy.style.opacity = String(1 - t);
        // At the reveal it rises a little more, so the title fits above it and the buttons below.
        const up = lift * t + revealLift * ramp(f, CAPS[3].in[0] - 8, CAPS[3].in[1]);
        frameWrap.style.transform = up ? `translate3d(0, ${(-up).toFixed(1)}px, 0)` : "";
      }
      setScene(f);
    }

    /** Chapter words, the shade behind them, the darker scenes' vignette, the progress line and the header. */
    function setScene(f: number) {
      let most = 0;
      caps.forEach((el, i) => {
        const o = Math.round(capOpacity(CAPS[+el.dataset.cap!], f) * 100) / 100;
        most = Math.max(most, o);
        if (o === capShown[i]) return;
        capShown[i] = o;
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0, ${((1 - o) * 14).toFixed(1)}px, 0)`;
        el.style.visibility = o > 0.01 ? "visible" : "hidden";
        // Buttons work only once they can be seen.
        if (o > 0.6) el.removeAttribute("inert");
        else el.setAttribute("inert", "");
      });
      scrim.style.opacity = most.toFixed(2);
      const sh = Math.round(ramp(f, 118, 150) * 100) / 100;
      if (sh !== lastShade) {
        lastShade = sh;
        shade.style.opacity = String(sh);
      }
      progress.style.transform = `scaleX(${(f / LAST).toFixed(4)})`;
      const film = !pinned ? "" : f >= QUIET[0] && f < QUIET[1] ? "hidden" : "on";
      if (film !== lastFilm) {
        lastFilm = film;
        if (film) doc.dataset.film = film;
        else delete doc.dataset.film;
      }
    }

    /** Keep --hdr equal to the header's real footprint (the CSS values are the usual ones), so the film starts at the very top. */
    function fitHeader() {
      const header = document.querySelector<HTMLElement>(".site-header");
      if (!header) return;
      section!.style.removeProperty("--hdr");
      const real = header.offsetHeight + (parseFloat(getComputedStyle(header).marginBottom) || 0);
      const css = parseFloat(getComputedStyle(section!).getPropertyValue("--hdr")) || 0;
      if (Math.abs(real - css) > 0.5) section!.style.setProperty("--hdr", `${real}px`);
    }

    function measureLift() {
      if (wide) {
        lift = 0;
        revealLift = 0;
        frameWrap.style.transform = "";
        return;
      }
      // How far the picture moves up once the words are gone: to the middle of the space under the header.
      const s = stage.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const shift = frameWrap.style.transform;
      frameWrap.style.transform = "";
      const b0 = box.getBoundingClientRect();
      frameWrap.style.transform = shift;
      const top = s.top + (parseFloat(getComputedStyle(stage).paddingTop) || 0);
      const mid = top + (s.bottom - top - b.height) / 2;
      lift = Math.max(0, b0.top - mid);
      // Room for the reveal: its title above the picture, its words and buttons below.
      const title = caps.find((c) => c.dataset.cap === "3");
      const body = caps.find((c) => c.dataset.cap === "4");
      const gap = 16;
      const above = (title?.offsetHeight ?? 0) + 2 * gap;
      const below = (body?.offsetHeight ?? 0) + 2 * gap;
      const centredTop = b0.top - lift;
      const freeBelow = s.bottom - (centredTop + b.height);
      revealLift = Math.max(0, Math.min(below - freeBelow, centredTop - (top + above)));
    }

    // ---- the loop ----------------------------------------------------------
    function tick() {
      raf = 0;
      if (!alive) return;
      const d = target - current;
      // Ease towards the scroll position: smooth on a wheel's coarse steps, exact once scrolling stops.
      current = Math.abs(d) < 0.6 ? target : current + d * 0.32;
      const f = Math.round(current);
      if (store) store.direction = d >= 0 ? 1 : -1;
      setControls(f);
      let settled = current === target;
      if (f !== drawn || !drawnExact) {
        const exact = draw(f);
        if (!exact) settled = false;
      }
      if (section!.dataset.frame !== String(drawn)) section!.dataset.frame = String(drawn);
      section!.dataset.exact = drawnExact ? "1" : "0";
      if (!settled || (store && !drawnExact)) raf = requestAnimationFrame(tick);
    }
    function kick() {
      if (!raf && alive) raf = requestAnimationFrame(tick);
    }

    function onProgress(p: number) {
      const run = wide ? RUN.wide : RUN.narrow;
      const hold = wide ? HOLD.wide : HOLD.narrow;
      const fp = clamp((p * (run + hold)) / run);
      target = clamp(Math.round(fp * LAST), 0, LAST);
      section!.dataset.progress = fp.toFixed(4);
      if (target > 0) start();
      store?.wake();
      kick();
    }

    // ---- set up ------------------------------------------------------------
    fitHeader();
    sizeCanvas();
    measureLift();
    section.dataset.ready = "1";
    const onFirst = () => start();
    window.addEventListener("pointerdown", onFirst, {
      once: true,
      passive: true,
    });
    window.addEventListener("keydown", onFirst, { once: true });
    const afterLoad = () => {
      startTimer = window.setTimeout(start, 1800);
    };
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });

    const onResize = () => {
      const was = wide;
      wide = wideMq.matches;
      fitHeader();
      sizeCanvas();
      measureLift();
      ensureStore();
      if (was !== wide) refresh?.();
      drawn = -1;
      setControls(Math.round(current));
      kick();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(box);
    wideMq.addEventListener("change", onResize);

    let gsapCtx: { revert: () => void } | null = null;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (!alive) return;
      gsap.registerPlugin(ScrollTrigger);
      gsapCtx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: section,
          pin: stage,
          start: "top top",
          end: () => "+=" + Math.round(window.innerHeight * (wide ? RUN.wide + HOLD.wide : RUN.narrow + HOLD.narrow)),
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => onProgress(self.progress),
          onToggle: (self) => {
            pinned = self.isActive;
            setScene(Math.round(current));
          },
          onRefresh: (self) => onProgress(self.progress),
        });
      }, section);
      refresh = () => ScrollTrigger.refresh();
      // Measure again once fonts and images have settled the page below.
      ScrollTrigger.refresh();
      document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());
      if (document.readyState !== "complete") window.addEventListener("load", () => alive && ScrollTrigger.refresh(), { once: true });
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(startTimer);
      window.removeEventListener("pointerdown", onFirst);
      window.removeEventListener("keydown", onFirst);
      window.removeEventListener("load", afterLoad);
      wideMq.removeEventListener("change", onResize);
      ro.disconnect();
      gsapCtx?.revert();
      store?.dispose();
      store = null;
      actions.removeAttribute("inert");
      hot.removeAttribute("inert");
      copy.style.opacity = "";
      frameWrap.style.transform = "";
      delete doc.dataset.film;
      delete section.dataset.ready;
    };
  }, []);

  /** Past the pinned film to the next chapter, keeping keyboard focus in step. */
  const skip = () => {
    const next = document.getElementById("experience");
    if (!next) return;
    next.scrollIntoView({ behavior: "auto", block: "start" });
    next.focus({ preventScroll: true });
  };

  return (
    <section ref={root} className="esx" aria-labelledby="hero-h" data-controls="on">
      <div className="esx-stage" data-stage>
        {/* The words of the first frame. On phones they are shown here; on wide screens the frame shows them and this stays for screen readers. */}
        <div className="esx-copy ms-copy" data-copy>
          <p className="ms-eyebrow">The Legacy of Maharana</p>
          <FloralRule className="ms-ornament" />
          <h1 id="hero-h" className="ms-title">
            <span className="ms-title-1">Step inside</span> <em className="ms-title-2">history.</em>
          </h1>
          <p className="ms-body">Walk through the world of Maharana Pratap in cinematic mixed reality.</p>
          <div className="ms-actions" data-actions>
            <Link href="/experiences/the-legacy-of-maharana" className="btn btn-gold ms-primary">
              Explore the story <ArrowRight />
            </Link>
            <WatchFilm />
          </div>
        </div>

        <div className="esx-fit">
          <div className="esx-frame" data-frame-wrap>
            <div className="esx-box" data-box>
              <div className="esx-plate">
                <picture>
                  <source media={WIDE} srcSet={`${BASE}/desktop/frame-000.webp`} />
                  <img
                    className="esx-poster"
                    src={`${BASE}/mobile/poster.webp`}
                    alt="A boy in a mixed-reality headset beside a painting of Maharana Pratap on his horse, framed in an ivory arch."
                    fetchPriority="high"
                    decoding="async"
                  />
                </picture>
              </div>
              <canvas className="esx-canvas" data-canvas aria-hidden />
              <span className="esx-shade" data-shade aria-hidden />
              <span className="esx-scrim" data-scrim aria-hidden />
              {/* Wide screens: the two buttons painted into the first frame, made real. */}
              <div className="esx-plate esx-plate-hot esx-hot" data-hot>
                <Link href="/experiences/the-legacy-of-maharana" className="esx-hot-btn esx-hot-explore">
                  <span className="sr-only">Explore the story</span>
                </Link>
                <WatchFilm className="esx-hot-btn esx-hot-watch">
                  <span className="sr-only">Watch film</span>
                </WatchFilm>
              </div>
            </div>

            {/* The chapters of the film, over its later scenes (beside the picture on phones). */}
            <div className="esx-cap esx-cap-low" data-cap="0" inert>
              <p className="esx-cap-label">The discovery</p>
              <p className="esx-cap-line">
                What if history <em>could surround you?</em>
              </p>
            </div>
            <div className="esx-cap esx-cap-low" data-cap="1" inert>
              <p className="esx-cap-label">The land of Mewar</p>
              <p className="esx-cap-line">
                Mewar. <em>A land of unyielding courage.</em>
              </p>
            </div>
            <div className="esx-cap esx-cap-low esx-cap-narrow" data-cap="2" inert>
              <p className="esx-cap-label">The legend</p>
              <p className="esx-cap-line">
                Some legends <em>never fade.</em>
              </p>
            </div>
            <div className="esx-cap esx-cap-title" data-cap="3" inert>
              <p className="esx-cap-reveal">
                The Legacy of <span>Maharana Pratap</span>
              </p>
            </div>
            <div className="esx-cap esx-cap-body" data-cap="4" inert>
              <p className="esx-cap-text">
                Some stories deserve more than to be told. <em>They deserve to be lived.</em>
              </p>
              <div className="esx-cap-actions">
                <Link href="/book/the-legacy-of-maharana" className="btn btn-gold esx-cap-btn">
                  Book your experience <ArrowRight />
                </Link>
                <Link href="/experiences/the-legacy-of-maharana" className="esx-cap-ghost esx-cap-btn">
                  Discover the story
                </Link>
              </div>
            </div>
          </div>
        </div>

        <button type="button" onClick={skip} className="esx-skip">
          Skip experience <span aria-hidden>↓</span>
        </button>
        <span className="esx-progress" data-progress aria-hidden />
      </div>
    </section>
  );
}
