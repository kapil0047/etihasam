"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import { wheel, wheelImage, wheelItems, type RingKey, type WheelItem } from "@/content/wheel";
import { WheelLightbox } from "./WheelLightbox";

/**
 * The Wheel of History — three concentric rings of photographs around a
 * turning Maharana Pratap on Chetak.
 *
 * Geometry is in fractions of the wheel diameter --D. The rings are packed so
 * that cards of neighbouring rings, which turn in opposite directions, can at
 * most brush corners (about 1.5% of D) at their closest pass.
 *
 * Motion: each ring keeps a target angle. Scrolling through the section adds
 * to it (GSAP ScrollTrigger progress), a slow drift adds to it, and a drag adds
 * to it; the drawn angle eases towards the target. A hovered or focused ring
 * stops receiving additions, so it pauses where it is and resumes from there.
 */

type Ring = { key: RingKey; r: number; w: number; h: number; dir: 1 | -1; scroll: number; drift: number };
const RINGS: Ring[] = [
  { key: "outer", r: 0.419, w: 0.113, h: 0.084, dir: 1, scroll: 72, drift: 1.4 },
  { key: "middle", r: 0.318, w: 0.068, h: 0.09, dir: -1, scroll: 96, drift: 2 },
  { key: "inner", r: 0.231, w: 0.078, h: 0.078, dir: 1, scroll: 132, drift: 2.8 },
];
const OPENING = 0.17; // radius of the central opening

const byRing = (k: RingKey) => wheelItems.filter((i) => i.ring === k);

function readWheelParam() {
  const slug = new URLSearchParams(window.location.search).get("wheel");
  const i = slug ? wheelItems.findIndex((it) => it.slug === slug) : -1;
  return i >= 0 ? i : null;
}
function urlWith(slug: string | null) {
  const p = new URLSearchParams(window.location.search);
  p.delete("wheel");
  p.delete("view");
  if (slug) p.set("wheel", slug);
  const q = p.toString();
  return `${window.location.pathname}${q ? `?${q}` : ""}${slug ? "" : window.location.hash}`;
}

export function WheelOfHistory() {
  const section = useRef<HTMLElement>(null);
  const wheelEl = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);
  const ringEls = useRef<Record<RingKey, HTMLUListElement | null>>({ outer: null, middle: null, inner: null });
  const paused = useRef<RingKey | null>(null);
  const dragged = useRef(false);
  const zoom = useRef<{ reverse: () => void } | null>(null);
  const pushed = useRef(false);
  const opener = useRef<HTMLElement | null>(null);

  const [open, setOpen] = useState<number | null>(null);

  // ---- lightbox + URL ---------------------------------------------------
  const show = useCallback((i: number, from?: HTMLElement | null) => {
    opener.current = from ?? (document.activeElement as HTMLElement | null);
    setOpen(i);
    window.history.pushState({ wheel: wheelItems[i].slug }, "", urlWith(wheelItems[i].slug));
    pushed.current = true;
  }, []);

  const move = useCallback((i: number) => {
    setOpen(i);
    window.history.replaceState({ wheel: wheelItems[i].slug }, "", urlWith(wheelItems[i].slug));
  }, []);

  const finishClose = useCallback(() => {
    setOpen(null);
    zoom.current?.reverse();
    zoom.current = null;
    const el = opener.current;
    if (el && document.contains(el)) el.focus({ preventScroll: true });
  }, []);

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back(); // popstate finishes the close
    } else {
      window.history.replaceState(null, "", urlWith(null));
      finishClose();
    }
  }, [finishClose]);

  useEffect(() => {
    const onPop = () => {
      const i = readWheelParam();
      pushed.current = false;
      if (i === null) finishClose();
      else setOpen(i);
    };
    window.addEventListener("popstate", onPop);
    // Arriving by a link: ?wheel=slug opens that story; ?view=gallery
    // (the old gallery address) lands on the wheel.
    const params = new URLSearchParams(window.location.search);
    const first = readWheelParam();
    if (first !== null || params.get("view") === "gallery") {
      section.current?.scrollIntoView({ block: "start" });
      if (first !== null) requestAnimationFrame(() => setOpen(first));
      else window.history.replaceState(null, "", urlWith(null));
    }
    return () => window.removeEventListener("popstate", onPop);
  }, [finishClose]);

  // ---- motion -------------------------------------------------------------
  useEffect(() => {
    const sec = section.current;
    const wh = wheelEl.current;
    if (!sec || !wh) return;
    const doc = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || doc.classList.contains("film-static");
    const target: Record<RingKey, number> = { outer: 0, middle: 0, inner: 0 };
    const drawn: Record<RingKey, number> = { outer: 0, middle: 0, inner: 0 };
    let progress = 0;
    let lastProgress = 0;
    let visible = false;
    let raf = 0;
    let last = 0;
    let killed = false;
    let killTrigger = () => {};

    const apply = () => {
      for (const r of RINGS) ringEls.current[r.key]?.style.setProperty("--a", `${drawn[r.key].toFixed(3)}deg`);
    };

    // Dust: a few slow motes of gold, drawn only while the wheel is on screen.
    const cv = dust.current;
    const dctx = cv?.getContext("2d") ?? null;
    type Mote = { x: number; y: number; r: number; vx: number; vy: number; p: number };
    let motes: Mote[] = [];
    let dw = 0;
    let dh = 0;
    const sizeDust = () => {
      if (!cv || !dctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      dw = cv.clientWidth;
      dh = cv.clientHeight;
      cv.width = Math.round(dw * dpr);
      cv.height = Math.round(dh * dpr);
      dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = dw < 700 ? 34 : 64;
      motes = Array.from({ length: n }, () => ({
        x: Math.random() * dw,
        y: Math.random() * dh,
        r: 0.5 + Math.random() * 1.4,
        vx: (Math.random() - 0.5) * 6,
        vy: -3 - Math.random() * 7,
        p: Math.random() * Math.PI * 2,
      }));
    };
    const drawDust = (dt: number, t: number) => {
      if (!dctx) return;
      dctx.clearRect(0, 0, dw, dh);
      for (const m of motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -4) {
          m.y = dh + 4;
          m.x = Math.random() * dw;
        }
        if (m.x < -4) m.x = dw + 4;
        if (m.x > dw + 4) m.x = -4;
        const a = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * 0.0011 + m.p));
        dctx.fillStyle = `rgba(214,183,122,${a.toFixed(3)})`;
        dctx.beginPath();
        dctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        dctx.fill();
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (killed || !visible) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      const dp = progress - lastProgress;
      lastProgress = progress;
      for (const r of RINGS) {
        if (paused.current === r.key) continue;
        target[r.key] += r.dir * (r.scroll * dp + r.drift * dt);
      }
      let moving = false;
      for (const r of RINGS) {
        const d = target[r.key] - drawn[r.key];
        drawn[r.key] += d * (1 - Math.exp(-dt * 5));
        if (Math.abs(d) > 0.01) moving = true;
      }
      if (moving) apply();
      drawDust(dt, now);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf && !reduce) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    // Drag (mouse) and sideways swipe (touch) turn the rings like gears.
    let drag: { id: number; a: number; x: number; y: number; on: boolean } | null = null;
    const centre = () => {
      const b = wh.getBoundingClientRect();
      return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 };
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const { cx, cy } = centre();
      dragged.current = false;
      drag = { id: e.pointerId, a: Math.atan2(e.clientY - cy, e.clientX - cx), x: e.clientX, y: e.clientY, on: false };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const { cx, cy } = centre();
      const a = Math.atan2(e.clientY - cy, e.clientX - cx);
      if (!drag.on) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
        drag.on = true;
        dragged.current = true;
        wh.setPointerCapture(e.pointerId);
        wh.dataset.dragging = "";
      }
      let d = ((a - drag.a) * 180) / Math.PI;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      drag.a = a;
      for (const r of RINGS) {
        target[r.key] += d * (r.key === "middle" ? -0.8 : r.key === "inner" ? 1.2 : 1);
        if (reduce) drawn[r.key] = target[r.key];
      }
      if (reduce) apply();
      else start();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (drag.on && wh.hasPointerCapture(e.pointerId)) wh.releasePointerCapture(e.pointerId);
      drag = null;
      delete wh.dataset.dragging;
      // the click that may follow this pointerup is dispatched first
      setTimeout(() => (dragged.current = false), 0);
    };
    wh.addEventListener("pointerdown", onDown);
    wh.addEventListener("pointermove", onMove);
    wh.addEventListener("pointerup", onUp);
    wh.addEventListener("pointercancel", onUp);

    // Visibility: run the loop and the centre film only near the screen.
    const vid = video.current;
    const loadVideo = () => {
      if (!vid || vid.dataset.src) return;
      const small = wh.clientWidth < 620 || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      vid.dataset.src = small ? "480" : "720";
      vid.autoplay = true;
      vid.src = `/images/wheel-of-history/centre/maharana-chetak-${vid.dataset.src}.mp4`;
    };
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        if (vid && !vid.getAttribute("poster")) vid.poster = vid.dataset.poster!;
        if (!reduce) loadVideo();
      },
      { rootMargin: "800px 0px" },
    );
    near.observe(sec);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        if (!reduce) {
          loadVideo();
          vid?.play().catch(() => {});
        }
        start();
      } else vid?.pause();
    });
    io.observe(sec);

    sizeDust();
    const ro = new ResizeObserver(() => sizeDust());
    if (cv) ro.observe(cv);

    if (!reduce) {
      (async () => {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
        if (killed) return;
        gsap.registerPlugin(ScrollTrigger);
        const st = ScrollTrigger.create({
          trigger: sec,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            progress = self.progress;
            start();
          },
        });
        progress = lastProgress = st.progress;
        killTrigger = () => st.kill();
      })();
    }

    return () => {
      killed = true;
      cancelAnimationFrame(raf);
      killTrigger();
      near.disconnect();
      io.disconnect();
      ro.disconnect();
      wh.removeEventListener("pointerdown", onDown);
      wh.removeEventListener("pointermove", onMove);
      wh.removeEventListener("pointerup", onUp);
      wh.removeEventListener("pointercancel", onUp);
    };
  }, []);

  // ---- "Explore the Legacy": the camera travels through the centre --------
  const explore = useCallback(
    async (btn: HTMLElement) => {
      const wh = wheelEl.current;
      const reduce =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("film-static");
      if (!wh || reduce) return show(0, btn);
      const b = wh.getBoundingClientRect();
      const offset = b.top + b.height / 2 - window.innerHeight / 2;
      if (Math.abs(offset) > 40) {
        window.scrollBy({ top: offset, behavior: "smooth" });
        await new Promise((r) => setTimeout(r, Math.min(900, 300 + Math.abs(offset) * 0.6)));
      }
      const { gsap } = await import("gsap");
      const q = (s: string) => wh.querySelectorAll<HTMLElement>(s);
      // The veil sits on <body> so it can cover the site header too.
      const veil = document.createElement("div");
      veil.className = "woh-veil";
      document.body.appendChild(veil);
      const rings = q(".woh-ring");
      const tl = gsap.timeline({
        defaults: { ease: "power2.in" },
        onReverseComplete: () => {
          veil.remove();
          gsap.set(rings, { clearProps: "opacity,filter,--z" });
          gsap.set(q(".woh-engrave, .woh-centre"), { clearProps: "transform,opacity" });
        },
      });
      // Rings turn through their own transform, so the zoom goes through --z.
      const out = (ring: RingKey, z: number, at: number) =>
        tl.fromTo(
          q(`[data-ring='${ring}']`),
          { "--z": 1, opacity: 1, filter: "blur(0px)" },
          { "--z": z, opacity: 0, filter: "blur(6px)", duration: 1 + at, immediateRender: false },
          at,
        );
      out("inner", 2.1, 0);
      out("middle", 2.5, 0.04);
      out("outer", 2.9, 0.08);
      tl.to(q(".woh-engrave"), { scale: 3.2, opacity: 0, duration: 1.1 }, 0)
        .to(q(".woh-centre"), { scale: 3.4, duration: 1.25, ease: "power3.in" }, 0.1)
        .to(veil, { opacity: 1, duration: 0.45, ease: "none" }, 0.95);
      await tl.then();
      zoom.current = {
        reverse: () => {
          tl.timeScale(1.8).reverse();
        },
      };
      show(0, btn);
    },
    [show],
  );

  const cardStyle = (ring: Ring, i: number, n: number): CSSProperties =>
    ({
      "--t": `${-90 + (360 * i) / n}deg`,
      "--r": ring.r,
      "--cw": ring.w,
      "--ch": ring.h,
    }) as CSSProperties;

  const openFromCard = (e: ReactMouseEvent<HTMLButtonElement>, item: WheelItem) => {
    // A drag that ends on a card must not also open it; keyboard clicks (detail 0) always open.
    if (dragged.current && e.detail !== 0) {
      e.preventDefault();
      dragged.current = false;
      return;
    }
    show(wheelItems.indexOf(item), e.currentTarget);
  };

  return (
    <section ref={section} id="gallery" className="woh woh-ivory relative overflow-hidden" aria-labelledby="woh-title">
      <canvas ref={dust} className="woh-dust" aria-hidden="true" />

      <div className="woh-stage relative">
        <div ref={wheelEl} className="woh-wheel" role="group" aria-label="The Wheel of History: 24 stories in three rings">
          <div className="woh-glow" aria-hidden="true" />
          <svg className="woh-engrave" viewBox="0 0 1000 1000" aria-hidden="true" focusable="false">
            <defs>
              <radialGradient id="woh-rim" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0.9" stopColor="#d6b77a" stopOpacity="0" />
                <stop offset="1" stopColor="#d6b77a" stopOpacity="0.55" />
              </radialGradient>
            </defs>
            <circle cx="500" cy="500" r="497" className="eg eg-line" />
            <circle cx="500" cy="500" r="490" className="eg eg-dots" />
            <circle cx="500" cy="500" r="484" className="eg eg-hair" />
            <circle cx="500" cy="500" r="368" className="eg eg-dots eg-faint" />
            <circle cx="500" cy="500" r="274" className="eg eg-dots eg-faint" />
            <circle cx="500" cy="500" r={OPENING * 1000 + 3} className="eg eg-rim" />
            <circle cx="500" cy="500" r={OPENING * 1000 - 5} className="eg eg-dots" />
            {Array.from({ length: 36 }, (_, i) => (
              <path
                key={i}
                d={`M500 ${500 - OPENING * 1000 + 8} q4 6 0 13 q-4 -7 0 -13z`}
                transform={`rotate(${i * 10} 500 500)`}
                className="eg eg-petal"
              />
            ))}
            {Array.from({ length: 4 }, (_, i) => (
              <path key={`k${i}`} d="M500 6 l6 9 -6 9 -6 -9z" transform={`rotate(${45 + i * 90} 500 500)`} className="eg eg-gem" />
            ))}
          </svg>

          <div className="woh-centre" aria-hidden="true">
            <div className="woh-centre-frame">
            <video
              ref={video}
              className="woh-centre-video"
              data-poster="/images/wheel-of-history/centre/maharana-chetak-poster.jpg"
              muted
              loop
              playsInline
              preload="none"
              disablePictureInPicture
            />
            </div>
            <span className="woh-centre-rim" />
          </div>

          {RINGS.map((ring) => {
            const list = byRing(ring.key);
            return (
              <ul
                key={ring.key}
                ref={(el) => {
                  ringEls.current[ring.key] = el;
                }}
                className="woh-ring"
                data-ring={ring.key}
                aria-label={wheel.rings[ring.key].name}
              >
                <li className="woh-track" aria-hidden="true">
                  <svg viewBox="0 0 1000 1000">
                    <circle cx="500" cy="500" r={ring.r * 1000} className="eg eg-hair" />
                    {list.map((_, i) => (
                      <path
                        key={i}
                        d={`M500 ${500 - ring.r * 1000 - 5} l4 5 -4 5 -4 -5z`}
                        transform={`rotate(${(360 * (i + 0.5)) / list.length} 500 500)`}
                        className="eg eg-gem"
                      />
                    ))}
                  </svg>
                </li>
                {list.map((item, i) => (
                  <li key={item.slug} className="woh-item" style={cardStyle(ring, i, list.length)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") paused.current = ring.key;
                    }}
                    onPointerLeave={() => {
                      if (paused.current === ring.key) paused.current = null;
                    }}
                    onFocus={() => (paused.current = ring.key)}
                    onBlur={() => (paused.current = null)}
                  >
                    <div className="woh-lift">
                      <button type="button" className="woh-card" onClick={(e) => openFromCard(e, item)} aria-label={`${item.title} — ${item.place}`}>
                        <picture>
                          <source type="image/avif" srcSet={`${wheelImage.thumb(item.slug)}.avif`} />
                          <img src={`${wheelImage.thumb(item.slug)}.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
                        </picture>
                      </button>
                      <span className="woh-card-title" aria-hidden="true">
                        {item.title}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            );
          })}
          <div className="woh-light" aria-hidden="true" />
        </div>
      </div>

      <div className="woh-copy relative mx-auto max-w-3xl px-5 text-center">
        <p className="font-cinzel text-[0.78rem] tracking-[0.34em] text-antique">THE ETIHASAM COLLECTION</p>
        <h2 id="woh-title" className="mt-5 font-display text-[clamp(3rem,7.2vw,6.25rem)] leading-[0.98] text-ink">
          The <em className="accent">Legacy</em> of Mewar
        </h2>
        <div className="woh-rule mx-auto mt-7" aria-hidden="true" />
        <p className="mt-6 text-lg text-ink/80 sm:text-xl">{wheel.body}</p>
        <button type="button" className="btn btn-gold woh-cta mt-9" onClick={(e) => explore(e.currentTarget)}>
          {wheel.cta} <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Phones: the same 24 stories as a swipeable strip, large enough to read */}
      <div className="woh-strip relative mt-14 md:hidden">
        <ul className="flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-4" aria-label="The collection">
          {wheelItems.map((item, i) => {
            const firstOfRing = i === 0 || wheelItems[i - 1].ring !== item.ring;
            return (
              <li key={item.slug} className={`shrink-0 snap-start ${firstOfRing && i ? "ml-5" : ""}`} data-ring={item.ring}>
                <p className={`h-5 font-cinzel text-[0.6rem] tracking-[0.22em] text-antique ${firstOfRing ? "" : "invisible"}`}>
                  {wheel.rings[item.ring].name.toUpperCase()}
                </p>
                <button type="button" className="woh-strip-card mt-2 block text-left" onClick={(e) => show(i, e.currentTarget)}>
                  <picture>
                    <source type="image/avif" srcSet={`${wheelImage.thumb(item.slug)}.avif`} />
                    <img src={`${wheelImage.thumb(item.slug)}.webp`} alt="" loading="lazy" decoding="async" />
                  </picture>
                  <span className="mt-2.5 block max-w-[12rem] font-display text-lg leading-tight text-ink">{item.title}</span>
                  <span className="mt-1 block max-w-[12rem] text-xs text-ink/65">{item.place}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {open !== null &&
        createPortal(<WheelLightbox items={wheelItems} index={open} onIndex={move} onClose={close} />, document.body)}
    </section>
  );
}
