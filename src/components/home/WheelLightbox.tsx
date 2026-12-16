"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { wheel, wheelImage, type WheelItem } from "@/content/wheel";

/**
 * Fullscreen viewer for a Wheel of History image: the large photograph, its
 * story and credit, with previous / next / close. Focus moves in and is kept
 * inside; Escape closes; the arrow keys and a horizontal swipe change image.
 */
export function WheelLightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: WheelItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const item = items[index];
  const total = items.length;
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState<string | null>(null);
  const go = (d: number) => onIndex((index + d + total) % total);
  const goRef = useRef(go);
  const closeCb = useRef(onClose);
  useEffect(() => {
    goRef.current = go;
    closeCb.current = onClose;
  });

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    html.dataset.lightbox = "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeCb.current();
      } else if (e.key === "ArrowRight") goRef.current(1);
      else if (e.key === "ArrowLeft") goRef.current(-1);
      else if (e.key === "Tab" && ref.current) {
        const f = Array.from(
          ref.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),[tabindex]:not([tabindex='-1'])"),
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = prev;
      delete html.dataset.lightbox;
    };
  }, []);

  // Warm the neighbours so previous / next feel instant.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 900px)").matches;
    for (const d of [1, -1]) {
      const n = items[(index + d + total) % total];
      const img = new Image();
      img.src = wide ? wheelImage.full(n.slug) : wheelImage.md(n.slug);
    }
  }, [index, items, total]);

  // Horizontal swipe on the image.
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);

  const ringName = wheel.rings[item.ring].name;
  const landscape = item.size[0] >= item.size[1];
  const c = item.credit;

  return (
    <div
      ref={ref}
      className="woh-lightbox fixed inset-0 z-[70] overflow-y-auto overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="woh-lb-title"
    >
      <div className="woh-lightbox-bg" aria-hidden="true" onClick={onClose} />
      <div className="relative mx-auto flex min-h-full max-w-[1500px] flex-col px-4 pb-10 pt-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between gap-4">
          <p className="font-cinzel text-[0.72rem] tracking-[0.28em] text-champagne/85">
            {ringName.toUpperCase()}
            <span className="ml-3 text-muted">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </p>
          <button ref={closeRef} type="button" onClick={onClose} className="woh-lb-btn" aria-label="Close the story">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div
          className={`mt-4 grid flex-1 items-center gap-8 lg:mt-6 lg:gap-14 ${
            landscape ? "lg:grid-cols-[minmax(0,1.7fr)_minmax(19rem,1fr)]" : "lg:grid-cols-[minmax(0,1.15fr)_minmax(19rem,1fr)]"
          }`}
        >
          <figure
            className="woh-lb-figure relative mx-auto w-full touch-pan-y"
            onPointerDown={(e) => {
              swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
            }}
            onPointerUp={(e) => {
              const s = swipe.current;
              swipe.current = null;
              if (!s || s.id !== e.pointerId) return;
              const dx = e.clientX - s.x;
              const dy = e.clientY - s.y;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
            }}
            onPointerCancel={() => (swipe.current = null)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP renditions with their own srcset */}
            <img
              key={item.slug}
              src={wheelImage.full(item.slug)}
              srcSet={`${wheelImage.md(item.slug)} 1280w, ${wheelImage.full(item.slug)} ${item.size[0]}w`}
              sizes={landscape ? "(min-width: 1024px) 62vw, 100vw" : "(min-width: 1024px) 40vw, 100vw"}
              width={item.size[0]}
              height={item.size[1]}
              alt={item.alt}
              decoding="async"
              onLoad={() => setLoaded(item.slug)}
              data-loaded={loaded === item.slug ? "" : undefined}
              className="woh-lb-img mx-auto block h-auto max-h-[58svh] w-auto max-w-full object-contain lg:max-h-[78svh]"
              draggable={false}
            />
          </figure>

          <div className="woh-lb-text max-w-xl" key={`t-${item.slug}`}>
            <p className="font-cinzel text-[0.7rem] tracking-[0.24em] text-champagne/80">{item.place.toUpperCase()}</p>
            <h2 id="woh-lb-title" className="mt-3 font-display text-4xl leading-[1.05] text-ivory sm:text-5xl">
              {item.title}
            </h2>
            <div className="woh-rule mt-5" aria-hidden="true" />
            <p className="mt-5 text-[1.02rem] leading-relaxed text-text/85 sm:text-lg">{item.story}</p>
            <p className="mt-6 text-[0.78rem] leading-relaxed text-muted">
              {c.author === "Etihasam" ? (
                <>© Etihasam · {c.source}</>
              ) : (
                <>
                  {c.author} ·{" "}
                  {c.licenseUrl ? (
                    <a href={c.licenseUrl} className="underline decoration-champagne/40 underline-offset-2 hover:text-champagne" rel="license noopener" target="_blank">
                      {c.license}
                    </a>
                  ) : (
                    c.license
                  )}{" "}
                  ·{" "}
                  {c.sourceUrl ? (
                    <a href={c.sourceUrl} className="underline decoration-champagne/40 underline-offset-2 hover:text-champagne" rel="noopener" target="_blank">
                      {c.source}
                    </a>
                  ) : (
                    c.source
                  )}
                  {" · resized"}
                </>
              )}
              <br />
              <Link href="/image-credits" className="underline decoration-champagne/30 underline-offset-2 hover:text-champagne">
                All image credits
              </Link>
            </p>

            <div className="mt-8 flex items-center gap-3">
              <button type="button" className="woh-lb-btn" onClick={() => go(-1)} aria-label="Previous story">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button type="button" className="woh-lb-btn" onClick={() => go(1)} aria-label="Next story">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <p className="ml-2 text-sm text-muted" aria-hidden="true">
                Next: {items[(index + 1) % total].title}
              </p>
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {`${item.title}, ${index + 1} of ${total}`}
      </p>
    </div>
  );
}
