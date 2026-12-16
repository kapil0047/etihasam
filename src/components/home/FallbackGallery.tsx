"use client";

import Image from "next/image";
import type { GalleryItem } from "@/lib/gallery";

/** Touch-friendly gallery used without WebGL, with reduced motion or on
    low-powered phones. Two curved rows of lit panels around a small figure. */
export function FallbackGallery({ items, onOpen }: { items: GalleryItem[]; onOpen: (slug: string) => void }) {
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)];
  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-center overflow-hidden pt-[136px] pb-[96px] md:pb-10">
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[45%]"
        style={{ background: "radial-gradient(50% 70% at 50% 100%, rgba(180,139,69,0.28), rgba(5,13,20,0) 70%)" }}
      />
      <nav aria-label="Gallery stories" className="relative space-y-4 [perspective:1200px]">
        {rows.map((row, r) => (
          <ol
            key={r}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-[8vw] pb-2 [scrollbar-width:none] sm:gap-4"
            style={{ transform: `rotateX(${r === 0 ? 4 : -4}deg)` }}
          >
            {row.map((it) => {
              const i = items.indexOf(it);
              return (
                <li key={it.slug} className="snap-center shrink-0">
                  <a
                    href={`/stories/${it.slug}`}
                    data-gallery-slug={it.slug}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpen(it.slug);
                    }}
                    className="group relative block w-[min(62vw,300px)] overflow-hidden rounded-[4px] bg-char-2 shadow-[0_0_0_1px_rgba(214,183,122,0.35),0_14px_40px_rgba(0,0,0,0.6)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
                  >
                    <span className="relative block aspect-[16/10]">
                      <Image src={it.image.replace(/\/([^/]+\.jpg)$/, "/sm/$1")} alt="" fill sizes="300px" className="object-cover opacity-90 transition-opacity group-hover:opacity-100" />
                      <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
                    </span>
                    <span className="absolute inset-x-0 bottom-0 p-3">
                      <span className="block text-[10px] uppercase tracking-[0.16em] text-gold-light">
                        {String(i + 1).padStart(2, "0")} · {it.kicker}
                      </span>
                      <span className="mt-1 block font-display text-xl leading-tight text-ivory">{it.title}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        ))}
      </nav>
      {/* Point of scale: a small neutral figure on the lit floor */}
      <svg aria-hidden viewBox="0 0 40 100" className="pointer-events-none absolute bottom-[86px] left-1/2 h-16 -translate-x-1/2 opacity-80 md:bottom-6 md:h-20">
        <ellipse cx="20" cy="96" rx="16" ry="3" fill="rgba(214,183,122,0.35)" />
        <circle cx="20" cy="12" r="7" fill="#1a2c3d" />
        <path d="M11 24 Q20 19 29 24 L31 58 L26 58 L25 94 L21 94 L20 62 L19 94 L15 94 L14 58 L9 58 Z" fill="#1a2c3d" />
      </svg>
    </div>
  );
}
