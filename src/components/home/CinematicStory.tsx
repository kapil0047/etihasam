"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { story } from "@/content/site";
import { LogoMark } from "@/components/Logo";

/**
 * The opening of the home page: five scroll-driven scenes.
 *   01 The present     — a visitor in the headset (real Etihasam footage)
 *   02 The discovery   — the client's monument line art rises, gold light grows
 *   03 Through the lens — the view passes through a headset lens
 *   04 Enter the past  — Kumbhalgarh at dusk, in parallax depth
 *   05 The legend      — The Legacy of Maharana
 *
 * One GSAP ScrollTrigger maps scroll position to progress (0–1); every layer is
 * a pure function of that progress, so the sequence is fully reversible.
 * Without JavaScript, with reduced motion, Save-Data or ?lite=1, the same markup
 * lays out as stacked, static scenes (see .story rules in globals.css).
 */

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const inQuad = (t: number) => t * t;

const SCENES = ["The present", "The discovery", "Through the lens", "Enter the past", "The legend"];
const SCENE_AT = [0, 0.17, 0.38, 0.58, 0.82];

export function CinematicStory() {
  const outer = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<"cine" | "static">("static");
  const [scene, setScene] = useState(0);

  // Decide between the cinematic and the static presentation.
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const lite = new URLSearchParams(location.search).get("lite") === "1" || !!nav.connection?.saveData;
    const decide = () => setMode(reduce.matches || lite ? "static" : "cine");
    decide();
    reduce.addEventListener("change", decide);
    return () => reduce.removeEventListener("change", decide);
  }, []);

  // Scroll-driven sequence.
  useEffect(() => {
    if (mode !== "cine" || !outer.current) return;
    let killed = false;
    let cleanup = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (killed || !outer.current) return;
      gsap.registerPlugin(ScrollTrigger);

      // Scene layers are marked with data-l and looked up once here.
      const el: Record<string, HTMLElement | null> = {};
      outer.current.querySelectorAll<HTMLElement>("[data-l]").forEach((n) => (el[n.dataset.l!] = n));
      let geo = { dx: 0, mobile: false };
      const measure = () => {
        const f = el.frame;
        if (!f) return;
        const prev = f.style.transform;
        f.style.transform = "none";
        const b = f.getBoundingClientRect();
        f.style.transform = prev;
        geo = { dx: window.innerWidth / 2 - (b.left + b.width / 2), mobile: window.innerWidth < 768 };
      };
      measure();

      let lastScene = -1;
      let videoWanted = true;
      const apply = (p: number) => {
        // 01 → 02: hero copy leaves, the frame moves to centre and draws closer.
        const o1 = 1 - seg(p, 0.1, 0.17);
        if (el.s1) {
          el.s1.style.opacity = String(o1);
          el.s1.style.transform = `translateY(${-40 * (1 - o1)}px)`;
          el.s1.style.visibility = o1 <= 0.01 ? "hidden" : "visible";
        }
        const dp = inOut(seg(p, 0.1, 0.36));
        if (el.frame) {
          const sc = 1 + (geo.mobile ? 0.16 : 0.3) * dp;
          el.frame.style.transform = `translate3d(${geo.dx * dp}px, ${geo.mobile ? 30 * dp : 0}px, 0) scale(${sc})`;
          el.frame.style.setProperty("--glow", String(0.25 + 0.75 * dp));
        }
        if (el.dim) el.dim.style.opacity = String((geo.mobile ? 0.72 : 0.3) * dp);
        const la = outCubic(seg(p, 0.13, 0.32));
        if (el.lineart) {
          el.lineart.style.opacity = String(la * 0.95);
          el.lineart.style.clipPath = `inset(${(1 - la) * 100}% 0 0 0)`;
          el.lineart.style.transform = `translate3d(0, ${24 * (1 - la)}px, 0)`;
        }
        const o2 = seg(p, 0.2, 0.25) * (1 - seg(p, 0.33, 0.37));
        if (el.s2) {
          el.s2.style.opacity = String(o2);
          el.s2.style.transform = `translateY(${20 * (1 - seg(p, 0.2, 0.25)) - 20 * seg(p, 0.33, 0.37)}px)`;
          el.s2.style.visibility = o2 <= 0.01 ? "hidden" : "visible";
        }
        // 03: the present fades, a headset appears and we pass through its lens.
        const mo = 1 - seg(p, 0.37, 0.42);
        if (el.media) {
          el.media.style.opacity = String(mo);
          el.media.style.visibility = mo <= 0.01 ? "hidden" : "visible";
        }
        videoWanted = mo > 0.01;
        const lensIn = seg(p, 0.36, 0.41);
        const lensOut = seg(p, 0.57, 0.6);
        if (el.lens) {
          el.lens.style.opacity = String(lensIn * (1 - lensOut));
          el.lens.style.visibility = lensIn * (1 - lensOut) <= 0.01 ? "hidden" : "visible";
        }
        const z = seg(p, 0.42, 0.58);
        const k = Math.min(1, window.innerWidth / 760);
        const s = k * 0.62 * Math.pow(70, inQuad(z));
        const cx = 500 - 105 * inOut(Math.min(1, z * 1.6));
        if (el.lensRig) el.lensRig.style.transform = `translate3d(${(500 - cx) * s}px, 0, 0) scale(${s})`;
        // 04: the past, in depth.
        if (el.past) el.past.style.opacity = p > 0.355 ? "1" : "0";
        const pp = seg(p, 0.46, 0.86);
        if (el.sky) el.sky.style.transform = `translate3d(0, ${-3 * pp}%, 0) scale(${1.08 - 0.05 * pp})`;
        if (el.far) el.far.style.transform = `translate3d(0, ${4 - 4 * pp}%, 0) scale(${1.08 - 0.05 * pp})`;
        // The summit palace sits at ~76% of the illustration's width: drift it into the arch.
        if (el.wall) el.wall.style.transform = `translate3d(0, ${6 - 6 * pp}%, 0) scale(${1.16 - 0.1 * pp})`;
        if (el.arches) {
          el.arches.style.transform = `scale(${1.9 - 0.62 * outCubic(pp)})`;
          el.arches.style.opacity = String(seg(p, 0.5, 0.6));
        }
        const o4a = seg(p, 0.61, 0.66) * (1 - seg(p, 0.77, 0.81));
        const o4b = seg(p, 0.65, 0.7) * (1 - seg(p, 0.77, 0.81));
        if (el.s4a) {
          el.s4a.style.opacity = String(o4a);
          el.s4a.style.transform = `translateY(${16 * (1 - seg(p, 0.61, 0.66))}px)`;
        }
        if (el.s4b) {
          el.s4b.style.opacity = String(o4b);
          el.s4b.style.transform = `translateY(${16 * (1 - seg(p, 0.65, 0.7))}px)`;
        }
        // 05: the legend.
        if (el.veil) el.veil.style.opacity = String(0.74 * seg(p, 0.8, 0.87));
        const o5 = outCubic(seg(p, 0.83, 0.9));
        if (el.s5) {
          el.s5.style.opacity = String(o5);
          el.s5.style.transform = `translateY(${30 * (1 - o5)}px)`;
          el.s5.style.visibility = o5 <= 0.01 ? "hidden" : "visible";
        }
        if (el.hint) el.hint.style.opacity = String(1 - seg(p, 0.01, 0.05));
        if (el.skip) el.skip.style.opacity = String(1 - seg(p, 0.9, 0.95));
        let sc = 0;
        SCENE_AT.forEach((a, i) => p >= a && (sc = i));
        if (sc !== lastScene) {
          lastScene = sc;
          setScene(sc);
        }
        // Only decode video while it can be seen.
        const v = el.video as HTMLVideoElement | null;
        if (v) {
          if (videoWanted && inView && v.paused) v.play().catch(() => {});
          else if ((!videoWanted || !inView) && !v.paused) v.pause();
        }
      };

      let inView = true;
      const io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        apply(proxy.p);
      });
      io.observe(outer.current);

      const proxy = { p: 0 };
      const tween = gsap.to(proxy, {
        p: 1,
        ease: "none",
        onUpdate: () => apply(proxy.p),
        scrollTrigger: {
          trigger: outer.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.7,
          invalidateOnRefresh: true,
          onRefresh: () => {
            measure();
            apply(proxy.p);
          },
        },
      });
      apply(0);

      // Gentle golden motes; paused off-screen, sparse on phones.
      const stopMotes = startMotes(el.canvas as HTMLCanvasElement | null, () => inView && videoWanted);

      cleanup = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        io.disconnect();
        stopMotes();
      };
    })();
    return () => {
      killed = true;
      cleanup();
    };
  }, [mode]);

  const skip = () => {
    const o = outer.current;
    if (!o) return;
    const end = o.offsetTop + o.offsetHeight;
    window.scrollTo({ top: end, behavior: "auto" });
    document.getElementById("gallery")?.focus({ preventScroll: true });
  };

  return (
    <section ref={outer} id="story" className="story" data-static={mode === "static" || undefined} aria-label="Step into history">
      <div className="story-stage">
        <div className="story-bg" aria-hidden />

        {/* 04 — the past (layered illustration of Kumbhalgarh) */}
        <div data-l="past" className="story-past" aria-hidden>
          {/* eslint-disable @next/next/no-img-element */}
          <img data-l="sky" src="/media/art/kumbhalgarh/sky.svg" alt="" className="story-layer" loading="lazy" />
          <img data-l="far" src="/media/art/kumbhalgarh/far.svg" alt="" className="story-layer" loading="lazy" />
          <img data-l="wall" src="/media/art/kumbhalgarh/wall-centred.svg" alt="" className="story-layer" loading="lazy" />
          <img data-l="arches" src="/media/art/kumbhalgarh/arches.svg" alt="" className="story-layer story-arches" loading="lazy" />
          {/* eslint-enable @next/next/no-img-element */}
          <div data-l="veil" className="story-veil" />
        </div>

        {/* 01–02 — the present: real footage of a visitor in the headset */}
        <div data-l="media" className="story-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-l="lineart" src="/media/monument-lineart.png" alt="" aria-hidden className="story-lineart" />
          <div data-l="frame" className="story-frame">
            <div className="story-frame-clip">
              <video
                data-l="video"
                className="story-video"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/media/stills/palace-hand.jpg"
                aria-label="A visitor wearing the Etihasam headset raises a hand inside the story, in a corridor of Udaipur City Palace"
              >
                <source src="/media/video/hero-palace-480.mp4" type="video/mp4" media="(max-width: 767px)" />
                <source src="/media/video/hero-palace-720.mp4" type="video/mp4" />
              </video>
              <div className="story-grade" aria-hidden />
              <div data-l="dim" className="story-dim" aria-hidden />
            </div>
            <span className="story-frame-line" aria-hidden />
            <p className="story-credit">Real Etihasam footage · Udaipur City Palace</p>
          </div>
          <canvas data-l="canvas" className="story-motes" aria-hidden />
        </div>

        {/* 03 — through the lens: one pre-drawn image, moved only by a GPU transform */}
        <div data-l="lens" className="story-lens" aria-hidden>
          <div data-l="lensRig" className="story-lens-rig">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/art/headset-lens.svg" alt="" width={1000} height={1000} />
          </div>
        </div>

        {/* Scene copy */}
        <div data-l="s1" className="story-s1">
          <p className="eyebrow">{story.label}</p>
          <h1 className="story-h1">
            {story.headline[0]}
            <br />
            <em className="accent">{story.headline[1]}</em>
          </h1>
          <p className="story-lede">{story.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={story.primary.href} className="btn btn-gold" data-magnetic>
              {story.primary.label}
            </a>
            <Link href={story.secondary.href} className="btn btn-ghost">
              {story.secondary.label}
            </Link>
          </div>
        </div>

        <div data-l="s2" id="story-discovery" className="story-s2">
          <p className="story-question">
            What if you could walk <em className="accent">inside history?</em>
          </p>
        </div>

        <div className="story-s4">
          <p data-l="s4a" className="story-line">
            {story.past[0]}
          </p>
          <p data-l="s4b" className="story-line story-line-2">
            <em className="accent">{story.past[1]}</em>
          </p>
        </div>

        <div data-l="s5" className="story-s5">
          <LogoMark size={64} className="mb-6 opacity-90" />
          <p className="eyebrow">{story.legendEyebrow}</p>
          <h2 className="story-legend">
            The Legacy of <em className="accent">Maharana</em>
          </h2>
          <p className="story-legend-lines">
            {story.legendLines[0]}
            <br />
            {story.legendLines[1]}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/experiences/the-legacy-of-maharana" className="btn btn-ghost">
              Explore Experience
            </Link>
            <Link href="/book/the-legacy-of-maharana" className="btn btn-gold" data-magnetic>
              Book Your Slot
            </Link>
          </div>
        </div>

        {/* Chrome */}
        <ol className="story-progress" aria-hidden>
          {SCENES.map((s, i) => (
            <li key={s} data-active={scene === i || undefined}>
              <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span className="story-progress-label">{s}</span>
            </li>
          ))}
        </ol>
        <div data-l="hint" className="story-hint" aria-hidden>
          <span>Scroll to enter</span>
          <span className="story-hint-line" />
        </div>
        <button data-l="skip" type="button" className="story-skip btn btn-ghost !min-h-[40px] !px-4 text-sm" onClick={skip}>
          Skip experience <span aria-hidden>↓</span>
        </button>
      </div>
    </section>
  );
}

/** Sparse golden dust drifting upward. Returns a stop function. */
function startMotes(canvas: HTMLCanvasElement | null, active: () => boolean) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const n = window.innerWidth < 768 ? 16 : 38;
  let w = 0;
  let h = 0;
  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const motes = Array.from({ length: n }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.6,
    v: 0.00012 + Math.random() * 0.00028,
    a: 0.15 + Math.random() * 0.5,
    ph: Math.random() * 6.28,
  }));
  let raf = 0;
  let last = performance.now();
  const tick = (t: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(64, t - last);
    last = t;
    if (!active()) return;
    ctx.clearRect(0, 0, w, h);
    for (const m of motes) {
      m.y -= m.v * dt;
      if (m.y < -0.02) {
        m.y = 1.02;
        m.x = Math.random();
      }
      const x = (m.x + Math.sin(t / 2400 + m.ph) * 0.006) * w;
      ctx.globalAlpha = m.a * (0.6 + 0.4 * Math.sin(t / 900 + m.ph));
      ctx.fillStyle = "#d4b477";
      ctx.beginPath();
      ctx.arc(x, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  raf = requestAnimationFrame(tick);
  window.addEventListener("resize", resize);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
  };
}
