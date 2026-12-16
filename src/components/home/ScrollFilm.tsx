"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { film } from "@/content/site";

/**
 * FROM THE PRESENT INTO THE LEGACY OF MEWAR — the scroll-driven film that opens
 * the home page.
 *
 * The 15-second film (360 frames, 24 fps) is served as an image sequence:
 *   /media/film/d/000–359.webp  desktop and landscape, 1440×810
 *   /media/film/m/000–179.webp  portrait, 720×1280, every second frame,
 *                               re-framed per scene to follow the subject
 * (built by scripts/dev/build-film-frames.py).
 *
 * Scroll position → film frame is a piecewise map, so each chapter gets the
 * scroll length it needs. GSAP ScrollTrigger reports progress; a
 * requestAnimationFrame loop eases toward it (no jumps) and draws the frame on
 * a canvas. Frames are fetched compressed, coarse-to-fine and nearest-first,
 * and decoded on demand into a small cache, so memory stays bounded.
 *
 * Reduced motion, Save-Data, ?lite=1 and very low-memory devices get a static
 * version (html.film-static, decided before first paint in the root layout),
 * as do visitors without JavaScript.
 */

// Scroll progress → source frame (0–359). Chapter boundaries follow the footage:
// boy (0–52) · fort forms (52–112) · through the lens (112–150) · Mewar (150–206)
// · silhouette and reveal (206–244) · Maharana Pratap (244–359).
const MAP: [number, number][] = [
  [0, 0],
  [0.05, 0],
  [0.18, 52],
  [0.38, 112],
  [0.52, 150],
  [0.72, 206],
  [0.86, 244],
  [0.97, 359],
  [1, 359],
];
const CHAPTER_AT = [0, 0.18, 0.38, 0.52, 0.72, 0.86];
const SRC_FRAMES = 360;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const pad = (n: number) => String(n).padStart(3, "0");

function frameAt(p: number) {
  for (let i = 1; i < MAP.length; i++) {
    const [p1, f1] = MAP[i];
    const [p0, f0] = MAP[i - 1];
    if (p <= p1) return f0 + (f1 - f0) * seg(p, p0, p1);
  }
  return SRC_FRAMES - 1;
}

/** Compressed frames in memory, a few decoded ones in an LRU cache. */
class FrameStore {
  readonly blobs: (Blob | undefined)[];
  private bitmaps = new Map<number, ImageBitmap>();
  private decoding = new Set<number>();
  private inflight = new Set<number>();
  private order: number[] = [];
  private cursor = 0;
  private alive = true;
  focus = 0;
  direction = 1;

  constructor(
    readonly set: "d" | "m",
    readonly count: number,
    private cap: number,
    private onReady: () => void,
  ) {
    this.blobs = new Array(count);
    // Coarse to fine: every 24th frame, then 12th, 6th, 3rd, then the rest.
    const seen = new Set<number>();
    for (const step of [24, 12, 6, 3, 1].map((s) => Math.max(1, Math.round((s * count) / SRC_FRAMES)))) {
      for (let i = 0; i < count; i += step) {
        if (seen.has(i)) continue;
        seen.add(i);
        this.order.push(i);
      }
    }
    if (!seen.has(count - 1)) this.order.push(count - 1);
    for (let k = 0; k < 6; k++) this.pump();
  }

  private next(): number | undefined {
    // Nearby frames in the direction of travel first, then the coarse-to-fine order.
    for (let d = 0; d < 18; d++) {
      const i = Math.round(this.focus) + d * this.direction;
      if (i >= 0 && i < this.count && !this.blobs[i] && !this.inflight.has(i)) return i;
    }
    while (this.cursor < this.order.length) {
      const i = this.order[this.cursor++];
      if (!this.blobs[i] && !this.inflight.has(i)) return i;
    }
    return undefined;
  }

  private pump() {
    if (!this.alive) return;
    const i = this.next();
    if (i === undefined) return;
    this.inflight.add(i);
    fetch(`/media/film/${this.set}/${pad(i)}.webp`)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => {
        this.blobs[i] = b;
        if (Math.abs(i - this.focus) < 3) this.onReady();
      })
      .catch(() => {})
      .finally(() => {
        this.inflight.delete(i);
        this.pump();
      });
  }

  private decode(i: number) {
    const b = this.blobs[i];
    if (!b || this.decoding.has(i) || this.bitmaps.has(i)) return;
    this.decoding.add(i);
    createImageBitmap(b)
      .then((bmp) => {
        if (!this.alive) return bmp.close();
        this.bitmaps.set(i, bmp);
        while (this.bitmaps.size > this.cap) {
          // Evict the decoded frame farthest from where the visitor is.
          let far = -1;
          let dist = -1;
          for (const k of this.bitmaps.keys()) {
            const d = Math.abs(k - this.focus);
            if (d > dist) {
              dist = d;
              far = k;
            }
          }
          this.bitmaps.get(far)?.close();
          this.bitmaps.delete(far);
        }
        this.onReady();
      })
      .catch(() => {})
      .finally(() => this.decoding.delete(i));
  }

  /** The exact frame if decoded, otherwise the nearest decoded one (and ask for the exact one). */
  get(i: number): { bmp: ImageBitmap; exact: boolean } | undefined {
    this.decode(i);
    // Decode a couple ahead in the direction of travel.
    this.decode(i + this.direction);
    this.decode(i + 2 * this.direction);
    const exact = this.bitmaps.get(i);
    if (exact) return { bmp: exact, exact: true };
    for (let d = 1; d <= 60; d++) {
      const a = this.bitmaps.get(i - d) ?? this.bitmaps.get(i + d);
      if (a) return { bmp: a, exact: false };
    }
    // Nothing decoded near: decode the nearest downloaded frame.
    for (let d = 1; d < this.count; d++) {
      if (this.blobs[i - d]) return void this.decode(i - d);
      if (this.blobs[i + d]) return void this.decode(i + d);
    }
    return undefined;
  }

  dispose() {
    this.alive = false;
    for (const b of this.bitmaps.values()) b.close();
    this.bitmaps.clear();
  }
}

type Mote = { x: number; y: number; r: number; vx: number; vy: number; a: number; tw: number };

export function ScrollFilm() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current;
    const doc = document.documentElement;
    if (!section || doc.classList.contains("film-static")) return;

    let killed = false;
    let cleanup = () => {};

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (killed) return;
      gsap.registerPlugin(ScrollTrigger);

      const q = <T extends HTMLElement>(sel: string) => section.querySelector<T>(sel);
      const canvas = q<HTMLCanvasElement>("[data-film-canvas]")!;
      const dustCanvas = q<HTMLCanvasElement>("[data-film-dust]")!;
      const ctx = canvas.getContext("2d", { alpha: false })!;
      const dctx = dustCanvas.getContext("2d")!;
      const ch = Array.from(section.querySelectorAll<HTMLElement>("[data-ch]"));
      const lines = ch.map((c) => Array.from(c.querySelectorAll<HTMLElement>("[data-line]")));
      const fill = q<HTMLElement>("[data-progress-fill]");
      const label = q<HTMLElement>("[data-chapter-label]");
      const ticks = Array.from(section.querySelectorAll<HTMLElement>("[data-tick]"));

      // ---- Frame set: portrait screens get the re-framed portrait sequence. ----
      let store: FrameStore | null = null;
      let set: "d" | "m" = "d";
      let drawn = -1;
      let dpr = 1;
      const isPortrait = () => window.innerWidth / window.innerHeight < 0.95;
      const chooseSet = () => {
        const want = isPortrait() ? "m" : "d";
        if (store && want === set) return;
        store?.dispose();
        set = want;
        const count = want === "m" ? SRC_FRAMES / 2 : SRC_FRAMES;
        store = new FrameStore(want, count, want === "m" ? 14 : 22, () => requestDraw());
        drawn = -1;
      };
      const sizeCanvas = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.round(canvas.clientWidth * dpr);
        const h = Math.round(canvas.clientHeight * dpr);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          dustCanvas.width = w;
          dustCanvas.height = h;
          drawn = -1;
        }
      };
      chooseSet();
      sizeCanvas();

      const drawFrame = (bmp: ImageBitmap, idx: number) => {
        const cw = canvas.width;
        const chh = canvas.height;
        const s = Math.max(cw / bmp.width, chh / bmp.height);
        const w = bmp.width * s;
        const h = bmp.height * s;
        ctx.drawImage(bmp, (cw - w) / 2, (chh - h) / 2, w, h);
        drawn = idx;
        if (!canvas.dataset.ready) canvas.dataset.ready = "1";
      };

      // ---- Golden dust: rises in the discovery, drifts in Mewar, embers at the reveal. ----
      const mobile = window.innerWidth < 768;
      const motes: Mote[] = Array.from({ length: mobile ? 18 : 42 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.00025,
        vy: -(0.0003 + Math.random() * 0.0009),
        a: 0.25 + Math.random() * 0.6,
        tw: Math.random() * Math.PI * 2,
      }));
      const dustLevel = (p: number) =>
        Math.max(seg(p, 0.16, 0.24) * (1 - seg(p, 0.36, 0.42)), 0.45 * seg(p, 0.54, 0.6) * (1 - seg(p, 0.7, 0.76)), 0.7 * seg(p, 0.88, 0.94));
      const drawDust = (p: number, t: number) => {
        const level = dustLevel(p);
        const w = dustCanvas.width;
        const h = dustCanvas.height;
        dctx.clearRect(0, 0, w, h);
        if (level <= 0.01) return false;
        for (const m of motes) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < -0.02) {
            m.y = 1.02;
            m.x = Math.random();
          }
          if (m.x < -0.02) m.x = 1.02;
          if (m.x > 1.02) m.x = -0.02;
          const flick = 0.6 + 0.4 * Math.sin(t / 700 + m.tw);
          dctx.globalAlpha = m.a * level * flick;
          dctx.fillStyle = p > 0.85 ? "#e9a35a" : "#e3c58a";
          dctx.beginPath();
          dctx.arc(m.x * w, m.y * h, m.r * dpr, 0, Math.PI * 2);
          dctx.fill();
        }
        dctx.globalAlpha = 1;
        return true;
      };

      // ---- Text chapters: masked line reveals, fades and gentle vertical movement. ----
      // [in-start, in-end, out-start, out-end] in scroll progress; out ≥ 1 means it stays.
      const WIN: [number, number, number, number][] = [
        [-1, 0, 0.1, 0.16], // I    Step Into History (visible on arrival)
        [0.21, 0.27, 0.34, 0.38], // II   What if history could surround you?
        [0.55, 0.61, 0.68, 0.72], // IV   Mewar. A Land of Unyielding Courage.
        [0.735, 0.775, 0.825, 0.855], // V    Some legends never fade.
        [0.885, 0.94, 2, 3], // VI   The Legacy of Maharana Pratap
      ];
      const applyText = (p: number) => {
        ch.forEach((el, c) => {
          const [a, b, o1, o2] = WIN[c];
          const tin = a < 0 ? 1 : seg(p, a, b);
          const tout = seg(p, o1, o2);
          const vis = tin * (1 - tout);
          el.style.opacity = String(1 - tout);
          el.style.transform = `translate3d(0, ${-18 * easeOut(tout)}px, 0)`;
          el.style.visibility = vis <= 0.01 ? "hidden" : "visible";
          lines[c].forEach((ln, i) => {
            const n = lines[c].length;
            const t = easeOut(clamp((tin - (i / Math.max(n, 1)) * 0.45) / 0.55));
            ln.style.transform = `translate3d(0, ${(1 - t) * 105}%, 0)`;
            ln.style.opacity = String(t);
          });
        });
        // Scrims behind text, only as strong as the text needs.
        const vis = (c: number) => {
          const [a, b, o1, o2] = WIN[c];
          return (a < 0 ? 1 : seg(p, a, b)) * (1 - seg(p, o1, o2));
        };
        section.style.setProperty("--scrim-l", String(Math.max(vis(0), vis(3) * 0.8, vis(4))));
        section.style.setProperty("--scrim-b", String(Math.max(vis(1), vis(2), vis(3) * 0.6)));
        section.style.setProperty("--end", String(seg(p, 0.975, 1)));
      };

      // ---- Interface: hidden through the headset, dimmed before the reveal. ----
      let uiState = "";
      let chapter = -1;
      const applyUi = (p: number, inView: boolean) => {
        const ui = !inView ? "" : p > 0.385 && p < 0.53 ? "hidden" : p > 0.73 && p < 0.885 ? "dim" : "on";
        if (ui !== uiState) {
          uiState = ui;
          if (ui) doc.dataset.film = ui;
          else delete doc.dataset.film;
        }
        let c = 0;
        CHAPTER_AT.forEach((at, i) => {
          if (p >= at) c = i;
        });
        if (c !== chapter) {
          chapter = c;
          if (label) label.textContent = `${film.chapters[c].n} · ${film.chapters[c].name}`;
          ticks.forEach((t, i) => t.toggleAttribute("data-active", i <= c));
        }
        if (fill) fill.style.transform = `scaleY(${p})`;
      };

      // ---- The loop: ease toward the scroll position, draw when anything changes. ----
      let target = 0;
      let current = 0;
      let inView = true;
      let raf = 0;
      let lastDir = 1;
      const tick = (t: number) => {
        raf = 0;
        const delta = target - current;
        current = Math.abs(delta) < 0.0004 ? target : current + delta * 0.14;
        if (delta !== 0) lastDir = delta > 0 ? 1 : -1;
        const src = frameAt(current);
        const st = store!;
        const idx = Math.round(set === "m" ? src / 2 : src);
        st.focus = idx;
        st.direction = lastDir;
        if (idx !== drawn) {
          const got = st.get(Math.min(idx, st.count - 1));
          // A stand-in frame is drawn but not recorded, so the exact one replaces it on arrival.
          if (got) drawFrame(got.bmp, got.exact ? idx : -1);
        }
        applyText(current);
        applyUi(current, inView);
        const dusty = inView && drawDust(current, t);
        if (current !== target || dusty) raf = requestAnimationFrame(tick);
      };
      function requestDraw() {
        if (!raf) raf = requestAnimationFrame(tick);
      }
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          target = self.progress;
          requestDraw();
        },
      });
      // The film counts as on screen until its last frame has mostly scrolled away, so the
      // sticky booking bar never covers the reveal's buttons.
      const presence = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom 35%",
        onToggle: (self) => {
          inView = self.isActive;
          requestDraw();
        },
      });
      target = trigger.progress;
      current = target;
      inView = presence.isActive;
      requestDraw();

      const onResize = () => {
        chooseSet();
        sizeCanvas();
        ScrollTrigger.refresh();
        drawn = -1;
        requestDraw();
      };
      window.addEventListener("resize", onResize);

      cleanup = () => {
        trigger.kill();
        presence.kill();
        window.removeEventListener("resize", onResize);
        if (raf) cancelAnimationFrame(raf);
        store?.dispose();
        delete doc.dataset.film;
      };
    })();

    return () => {
      killed = true;
      cleanup();
    };
  }, []);

  const skip = () => {
    const s = root.current;
    if (!s) return;
    const next = s.nextElementSibling as HTMLElement | null;
    window.scrollTo({ top: s.offsetTop + s.offsetHeight, behavior: "auto" });
    next?.focus({ preventScroll: true });
  };

  const { present, discovery, mewar, legend, reveal, stillAlt } = film;
  const Still = ({ name, alt, priority = false }: { name: string; alt: string; priority?: boolean }) => (
    <picture>
      <source media="(max-aspect-ratio: 19/20)" srcSet={`/media/film/${name}-m.jpg`} />
      <img src={`/media/film/${name}-d.jpg`} alt={alt} width={1440} height={810} fetchPriority={priority ? "high" : undefined} loading={priority ? "eager" : "lazy"} decoding="async" />
    </picture>
  );

  return (
    <section ref={root} id="film" className="film" aria-label="Film: from the present into the Legacy of Mewar">
      <div className="film-stage">
        {/* First paint and fallback: the opening frame. The canvas covers it once a frame is drawn. */}
        <picture className="film-poster">
          <source media="(max-aspect-ratio: 19/20)" srcSet="/media/film/poster-m.jpg" />
          <img src="/media/film/poster-d.jpg" alt={stillAlt.present} width={1440} height={810} fetchPriority="high" decoding="async" />
        </picture>
        <canvas data-film-canvas className="film-canvas" aria-hidden />
        <div aria-hidden className="film-scrim film-scrim-l" />
        <div aria-hidden className="film-scrim film-scrim-b" />
        <div aria-hidden className="film-vignette" />
        <canvas data-film-dust className="film-dust" aria-hidden />
        <div aria-hidden className="film-grain" />

        {/* I — The Present */}
        <div data-ch className="film-ch film-ch-1">
          <p className="film-brand">
            <span data-line>{present.brand}</span>
          </p>
          <h1 className="film-h1">
            {present.headline.map((l, i) => (
              <span key={l} className="film-mask">
                <span data-line className={i === 1 ? "italic text-champagne" : undefined}>
                  {l}
                </span>
              </span>
            ))}
          </h1>
          <p className="film-mask mt-6 max-w-[30rem] text-[1.0625rem] leading-relaxed text-text/85 sm:text-lg">
            <span data-line>{present.body}</span>
          </p>
          <div className="film-ctas">
            <Link href={present.primary.href} className="btn btn-gold" data-magnetic>
              {present.primary.label}
            </Link>
            <Link href={present.secondary.href} className="btn btn-ghost">
              {present.secondary.label}
            </Link>
          </div>
        </div>

        {/* II — The Discovery */}
        <div data-ch className="film-ch film-ch-low">
          <p className="film-quote">
            {discovery.map((l, i) => (
              <span key={l} className="film-mask">
                <span data-line className={i === 1 ? "italic" : undefined}>
                  {l}
                </span>
              </span>
            ))}
          </p>
        </div>

        {/* IV — The Land of Mewar (III is the uninterrupted passage through the lens) */}
        <div data-ch className="film-ch film-ch-low">
          <h2 className="film-cinzel">
            <span className="film-mask">
              <span data-line>{mewar.lines[0]}</span>
            </span>
          </h2>
          <p className="film-mask mt-3 font-display text-3xl italic text-text/90 sm:text-4xl">
            <span data-line>{mewar.sub}</span>
          </p>
        </div>

        {/* V — The Legend */}
        <div data-ch className="film-ch film-ch-legend">
          <p className="film-quote">
            {legend.map((l, i) => (
              <span key={l} className="film-mask">
                <span data-line className={i === 1 ? "italic" : undefined}>
                  {l}
                </span>
              </span>
            ))}
          </p>
        </div>

        {/* VI — The Grand Reveal */}
        <div data-ch className="film-ch film-ch-reveal">
          <p className="film-mask eyebrow">
            <span data-line>{reveal.eyebrow}</span>
          </p>
          <h2 className="film-title">
            {reveal.title.map((l) => (
              <span key={l} className="film-mask">
                <span data-line>{l}</span>
              </span>
            ))}
          </h2>
          <div aria-hidden className="film-rule" />
          <p className="film-mask font-display text-xl italic leading-snug text-text/90 sm:text-2xl">
            <span data-line>
              {reveal.body[0]}
              <br />
              {reveal.body[1]}
            </span>
          </p>
          <div className="film-ctas">
            <Link href={reveal.primary.href} className="btn btn-gold" data-magnetic>
              {reveal.primary.label}
            </Link>
            <Link href={reveal.secondary.href} className="btn btn-ghost">
              {reveal.secondary.label}
            </Link>
          </div>
        </div>

        <div className="film-progress" aria-hidden>
          <span className="film-progress-track">
            <span data-progress-fill className="film-progress-fill" />
          </span>
          <ol>
            {film.chapters.map((c) => (
              <li key={c.n} data-tick>
                {c.n}
              </li>
            ))}
          </ol>
          <span data-chapter-label className="film-progress-label">
            {film.chapters[0].n} · {film.chapters[0].name}
          </span>
        </div>
        <button type="button" onClick={skip} className="film-skip">
          Skip experience <span aria-hidden>↓</span>
        </button>
      </div>

      {/* Static version (reduced motion, Save-Data, low-power, no JavaScript). */}
      <div className="film-static-list">
        {[
          { name: "still-discovery", alt: stillAlt.discovery, body: <p className="film-quote">{discovery.join(" ")}</p> },
          {
            name: "still-mewar",
            alt: stillAlt.mewar,
            body: (
              <>
                <h2 className="film-cinzel">{mewar.lines[0]}</h2>
                <p className="mt-3 font-display text-3xl italic">{mewar.sub}</p>
              </>
            ),
          },
          { name: "still-legend", alt: stillAlt.legend, body: <p className="film-quote">{legend.join(" ")}</p> },
          {
            name: "still-reveal",
            alt: stillAlt.reveal,
            body: (
              <>
                <h2 className="film-title">{reveal.title.join(" ")}</h2>
                <p className="mt-4 font-display text-2xl italic">{reveal.body.join(" ")}</p>
                <div className="film-ctas">
                  <Link href={reveal.primary.href} className="btn btn-gold">
                    {reveal.primary.label}
                  </Link>
                  <Link href={reveal.secondary.href} className="btn btn-ghost">
                    {reveal.secondary.label}
                  </Link>
                </div>
              </>
            ),
          },
        ].map((s) => (
          <figure key={s.name} className="film-static-item">
            <Still name={s.name} alt={s.alt} />
            <figcaption>{s.body}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
