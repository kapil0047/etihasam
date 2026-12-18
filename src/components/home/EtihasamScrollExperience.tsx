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
    let refresh: (() => void) | null = null;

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
        ctx!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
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
        box.style.transform = lift ? `translate3d(0, ${(-lift * t).toFixed(1)}px, 0)` : "";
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
        box.style.transform = "";
        return;
      }
      // How far the picture moves up once the words are gone: to the middle of the space under the header.
      const s = stage.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const shift = box.style.transform;
      box.style.transform = "";
      const b0 = box.getBoundingClientRect();
      box.style.transform = shift;
      const top = s.top + (parseFloat(getComputedStyle(stage).paddingTop) || 0);
      const mid = top + (s.bottom - top - b.height) / 2;
      lift = Math.max(0, b0.top - mid);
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
      box.style.transform = "";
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
          <div className="esx-box" data-box>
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
            <canvas className="esx-canvas" data-canvas aria-hidden />
            {/* Wide screens: the two buttons painted into the first frame, made real. */}
            <div className="esx-hot" data-hot>
              <Link href="/experiences/the-legacy-of-maharana" className="esx-hot-btn esx-hot-explore">
                <span className="sr-only">Explore the story</span>
              </Link>
              <WatchFilm className="esx-hot-btn esx-hot-watch">
                <span className="sr-only">Watch film</span>
              </WatchFilm>
            </div>
          </div>
        </div>

        <button type="button" onClick={skip} className="esx-skip">
          Skip intro <span aria-hidden>↓</span>
        </button>
      </div>
    </section>
  );
}
