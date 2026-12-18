"use client";

import { useEffect, useRef, useState } from "react";
import { howItWorks } from "@/content/site";
import { lazyPosters } from "@/lib/lazy-posters";

/**
 * Three chapters told with real Etihasam footage. On large screens the film
 * stays pinned on the left and changes as each chapter scrolls past; on phones
 * every chapter carries its own clip. Clips play only while visible, muted and
 * without controls (they are illustrative); reduced motion shows posters.
 */
export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [reduce] = useState(() => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const chapterRefs = useRef<(HTMLLIElement | null)[]>([]);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const mobileVids = useRef<(HTMLVideoElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    chapterRefs.current.forEach((el) => el && io.observe(el));
    // Phones: play each chapter's own clip only while it is on screen.
    const io2 = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting && !mq.matches) v.play().catch(() => {});
          else v.pause();
        }
      },
      { threshold: 0.4 },
    );
    mobileVids.current.forEach((v) => v && io2.observe(v));
    const stopPosters = root.current ? lazyPosters(root.current) : () => {};
    return () => {
      io.disconnect();
      io2.disconnect();
      stopPosters();
    };
  }, []);

  useEffect(() => {
    vids.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && !reduce && v.offsetParent !== null) v.play().catch(() => {});
      else v.pause();
    });
  }, [active, reduce]);

  return (
    <div ref={root} className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
      {/* Pinned film (desktop) */}
      <div className="hidden lg:block">
        <div className="sticky top-28">
          <div className="night frame-gold relative aspect-[4/3] overflow-hidden rounded-[6px] bg-navy-2">
            {howItWorks.chapters.map((c, i) => (
              <video
                key={c.n}
                ref={(el) => {
                  vids.current[i] = el;
                }}
                className="absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-[var(--ease-out-soft)]"
                style={{ opacity: active === i ? 1 : 0 }}
                muted
                loop
                playsInline
                preload="none"
                data-poster={c.poster}
                aria-hidden={active !== i}
                tabIndex={-1}
              >
                <source src={c.video} type="video/mp4" />
              </video>
            ))}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep/70 via-transparent to-transparent" />
            <p className="absolute bottom-4 left-5 right-5 text-sm text-text/85" aria-live="polite">
              <span className="mr-3 font-display text-lg italic text-champagne">{howItWorks.chapters[active].n}</span>
              {howItWorks.chapters[active].caption}
            </p>
          </div>
          <div className="mt-5 flex gap-2" aria-hidden>
            {howItWorks.chapters.map((c, i) => (
              <span key={c.n} className="h-px flex-1 bg-antique/25">
                <span className="block h-px bg-champagne transition-[width] duration-700" style={{ width: active >= i ? "100%" : "0%" }} />
              </span>
            ))}
          </div>
        </div>
      </div>

      <ol className="space-y-16 lg:space-y-0">
        {howItWorks.chapters.map((c, i) => (
          <li
            key={c.n}
            ref={(el) => {
              chapterRefs.current[i] = el;
            }}
            data-i={i}
            className="lg:flex lg:min-h-[78svh] lg:flex-col lg:justify-center"
          >
            <div className="frame-gold relative mb-7 aspect-[4/3] overflow-hidden rounded-[6px] bg-navy-2 lg:hidden">
              <video
                ref={(el) => {
                  mobileVids.current[i] = el;
                }}
                className="h-full w-full object-cover"
                muted
                loop
                playsInline
                preload="none"
                data-poster={c.poster}
                aria-label={c.caption}
              >
                <source src={c.video} type="video/mp4" />
              </video>
            </div>
            <p
              className="font-display text-6xl italic leading-none text-champagne/90 transition-opacity duration-700 lg:text-7xl"
              style={{ opacity: active === i ? 1 : 0.35 }}
            >
              {c.n}
            </p>
            <h3 className="mt-4 text-4xl sm:text-5xl">{c.title}</h3>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{c.body}</p>
            <p className="mt-4 text-sm text-muted/70 lg:hidden">{c.caption}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
