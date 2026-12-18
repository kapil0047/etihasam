"use client";

import { useEffect, useRef } from "react";
import { FrameStore, clamp, drawCover } from "@/lib/frame-store";

/**
 * Maharana360Viewer — Maharana Pratap on Chetak, turned by the visitor.
 *
 * The client's turntable film (one full turn, 192 frames) is served as 96
 * WebP frames (scripts/dev/build-360-frames.sh): 640×524 for larger screens,
 * 420×344 for phones. A canvas draws the frame for the current angle.
 *
 *   drag / swipe     turns him, with inertia when released
 *   scrolling        turns him a quarter as the section passes
 *   arrow keys       turn him step by step (the frame is a slider)
 *
 * While nobody touches it, he turns slowly on his own (not with reduced
 * motion). Frames load only when the viewer comes near the screen; until then,
 * and without JavaScript, the first frame is shown as an image.
 */
const COUNT = 96;
const DEG = 360 / COUNT;

export function Maharana360Viewer({ className = "" }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    const still = document.documentElement.classList.contains("film-static");
    const set = window.innerWidth < 768 ? "m" : "d";

    let angle = 0; // in frames
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let idleUntil = 0;
    let visible = false;
    let raf = 0;
    let drawn = -1;
    let scrollBase: number | null = null;
    let store: FrameStore | null = null;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (w && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w;
        canvas.height = h;
        drawn = -1;
      }
    };
    const frame = () => ((Math.round(angle) % COUNT) + COUNT) % COUNT;
    const draw = () => {
      if (!store) return;
      const i = frame();
      store.focus = i;
      store.direction = velocity < 0 ? -1 : 1;
      if (i === drawn) return;
      const got = store.get(i);
      if (got) {
        drawCover(ctx, got.bmp);
        drawn = got.exact ? i : -1;
        el.dataset.ready = "1";
      }
      el.setAttribute("aria-valuenow", String(Math.round(i * DEG)));
      el.setAttribute("aria-valuetext", `${Math.round(i * DEG)} degrees`);
    };
    const scrollAngle = () => {
      if (still) return 0;
      const r = el.getBoundingClientRect();
      const p = clamp((window.innerHeight - r.top) / (window.innerHeight + r.height));
      return p * (COUNT / 4);
    };

    const tick = (t: number) => {
      raf = 0;
      if (!dragging) {
        if (Math.abs(velocity) > 0.01) {
          angle += velocity;
          velocity *= 0.94; // inertia
        } else {
          velocity = 0;
          if (!still && t > idleUntil) angle += 0.09; // a slow turn of his own
        }
      }
      // Scroll adds a quarter turn as the section passes.
      const s = scrollAngle();
      if (scrollBase === null) scrollBase = s;
      angle += s - scrollBase;
      scrollBase = s;
      draw();
      if (visible) raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !store) {
          size();
          store = new FrameStore({
            url: (i) => `/media/maharana-360/${set}/${String(i).padStart(2, "0")}.webp`,
            count: COUNT,
            cap: 24,
            loop: true,
            onReady: () => {
              drawn = -1;
              draw();
            },
          });
        }
        visible = e.isIntersecting;
        if (visible) start();
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);

    const onDown = (e: PointerEvent) => {
      dragging = true;
      velocity = 0;
      lastX = e.clientX;
      lastT = performance.now();
      el.dataset.dragging = "1";
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      // A full turn for about the width of the viewer.
      const d = (dx / Math.max(200, el.clientWidth)) * COUNT * 0.9;
      angle -= d;
      velocity = -d / Math.max(1, (now - lastT) / 16.7);
      lastX = e.clientX;
      lastT = now;
      draw();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      delete el.dataset.dragging;
      idleUntil = performance.now() + 4000;
      start();
    };
    const onKey = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 12 : 3;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") angle += step;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") angle -= step;
      else if (e.key === "Home") angle = 0;
      else return;
      e.preventDefault();
      velocity = 0;
      idleUntil = performance.now() + 6000;
      draw();
    };
    const onResize = () => {
      size();
      draw();
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
      store?.dispose();
    };
  }, []);

  return (
    <div
      ref={root}
      className={`m360 ${className}`}
      role="slider"
      tabIndex={0}
      aria-label="Maharana Pratap on Chetak. Drag, swipe or use the arrow keys to turn him."
      aria-valuemin={0}
      aria-valuemax={356}
      aria-valuenow={0}
      aria-valuetext="0 degrees"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- the first frame, replaced by the canvas */}
      <img className="m360-poster" src="/media/maharana-360/d/00.webp" alt="" width={640} height={524} loading="lazy" decoding="async" />
      <canvas ref={canvasRef} className="m360-canvas" aria-hidden />
      <span aria-hidden className="m360-hint">
        <svg viewBox="0 0 40 12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
          <path d="M4 6h32M8 2 4 6l4 4M32 2l4 4-4 4" />
        </svg>
        Drag to turn
      </span>
    </div>
  );
}
