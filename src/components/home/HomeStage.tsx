"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { GalleryItem } from "@/lib/gallery";
import { hero } from "@/content/site";
import { useCapability } from "./useCapability";
import { StoryOverlay } from "./StoryOverlay";
import { FallbackGallery } from "./FallbackGallery";
import type { SceneMode } from "./ImmersiveScene";

const ImmersiveScene = dynamic(() => import("./ImmersiveScene"), { ssr: false, loading: () => null });

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type UrlState = { gallery: boolean; story: string | null };
function readUrl(): UrlState {
  const p = new URLSearchParams(window.location.search);
  const story = p.get("story");
  return { gallery: p.get("view") === "gallery" || !!story, story };
}
function urlFor(gallery: boolean, story?: string | null) {
  const p = new URLSearchParams(window.location.search);
  p.delete("view");
  p.delete("story");
  if (gallery) p.set("view", "gallery");
  if (story) p.set("story", story);
  const q = p.toString();
  return `${window.location.pathname}${q ? `?${q}` : ""}`;
}

export function HomeStage({ items, ring }: { items: GalleryItem[]; ring: ReactNode }) {
  const [cap, setCap] = useCapability();
  const [mode, setMode] = useState<SceneMode>("ring");
  const [story, setStory] = useState<string | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const [focusSlug, setFocusSlug] = useState<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [rotateReq, setRotateReq] = useState({ n: 0, dir: 0 });
  const anchorRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const lastFocusSlug = useRef<string | null>(null);
  // The gallery follows the opening story: load the WebGL layer only once the
  // visitor is within about one screen of it (or arrives by a gallery link).
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "120% 0px 120% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const use3d = cap === "3d" && near;

  useEffect(() => {
    const id = window.setTimeout(() => setSlow(true), 2500);
    return () => window.clearTimeout(id);
  }, []);
  const showFallback = cap === "lite" || (!sceneReady && slow);

  const index = useMemo(() => (story ? items.findIndex((i) => i.slug === story) : -1), [items, story]);

  // Initial URL (direct links such as /?story=kumbhalgarh-fort) and Back/Forward.
  useEffect(() => {
    const apply = () => {
      const u = readUrl();
      const validStory = u.story && items.some((i) => i.slug === u.story) ? u.story : null;
      setMode((m) => (u.gallery ? (m === "entering" ? m : "gallery") : "ring"));
      setStory((prev) => {
        if (prev && !validStory) restoreFocus(prev);
        return validStory;
      });
    };
    apply();
    // The gallery now follows the opening story: bring it into view for direct links.
    // Wait for the story above to settle into its scroll layout first.
    if (readUrl().gallery) window.setTimeout(() => sectionRef.current?.scrollIntoView({ block: "start" }), 250);
    window.addEventListener("popstate", apply);
    return () => window.removeEventListener("popstate", apply);
  }, [items]);

  // Lock page scroll only while the story dialog is open.
  useEffect(() => {
    if (!story) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [story]);

  function restoreFocus(slug: string) {
    lastFocusSlug.current = slug;
    setSelectedSlug(null);
    setFocusSlug(slug);
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`[data-gallery-slug="${CSS.escape(slug)}"]`);
      el?.focus({ preventScroll: true });
    });
  }

  const enter = useCallback(() => {
    if (mode !== "ring") return;
    window.history.pushState({ eti: "gallery" }, "", urlFor(true));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setMode("gallery");
      return;
    }
    setMode("entering");
    // Fallback ring zooms for 0.9s; the WebGL flight reports back itself, with a safety net.
    window.setTimeout(() => setMode((m) => (m === "entering" ? "gallery" : m)), !use3d || !sceneReady ? 900 : 4200 + 1500);
  }, [mode, use3d, sceneReady]);

  const backToRing = useCallback(() => {
    if (window.history.state?.eti === "gallery") window.history.back();
    else {
      window.history.replaceState(null, "", urlFor(false));
      setMode("ring");
    }
    requestAnimationFrame(() => document.getElementById("enter-gallery")?.focus({ preventScroll: true }));
  }, []);

  const openStory = useCallback(
    (slug: string) => {
      lastFocusSlug.current = slug;
      setSelectedSlug(slug);
      window.history.pushState({ eti: "story" }, "", urlFor(true, slug));
      setStory(slug);
      if (mode !== "gallery") setMode("gallery");
    },
    [mode],
  );

  const closeStory = useCallback(() => {
    const slug = story;
    if (window.history.state?.eti === "story") {
      window.history.back(); // popstate restores state + focus
      return;
    }
    window.history.replaceState({ eti: "gallery" }, "", urlFor(true));
    setStory(null);
    if (slug) restoreFocus(slug);
  }, [story]);

  const step = useCallback(
    (d: number) => {
      if (index < 0) return;
      const next = items[(index + d + items.length) % items.length];
      window.history.replaceState(window.history.state, "", urlFor(true, next.slug));
      lastFocusSlug.current = next.slug;
      setSelectedSlug(next.slug);
      setStory(next.slug);
    },
    [index, items],
  );

  const inGallery = mode === "gallery";
  const entering = mode === "entering";
  const ringVisible = mode === "ring" || entering;
  const showStatic = !use3d || !sceneReady;

  return (
    <section
      ref={sectionRef}
      id="gallery"
      tabIndex={-1}
      aria-labelledby="gallery-h"
      className="relative isolate h-[100svh] min-h-[600px] scroll-mt-0 overflow-clip bg-deep"
      data-mode={mode}
    >
      {/* Warm halo behind the ring */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 46%, rgba(16,38,56,0.85), rgba(8,20,31,0.6) 45%, rgba(5,13,20,1) 75%)",
        }}
      />

      {/* Ring anchor: defines ring size/position for both the HTML and WebGL rings. */}
      <div
        ref={anchorRef}
        className="ring-anchor absolute left-1/2 top-[calc(50%+8px)] -translate-x-1/2 -translate-y-1/2 max-md:top-[calc(88px+min(47vw,31svh))]"
        style={{ width: "var(--D)", height: "var(--D)" }}
      >
        <div
          className="absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-[var(--ease-cine)]"
          style={{
            opacity: showStatic && ringVisible ? (entering && !use3d ? 0 : 1) : 0,
            transform: entering && !use3d ? "scale(2.6)" : "none",
          }}
        >
          {ring}
        </div>
      </div>

      {use3d && (
        <SceneBoundary onError={() => setCap("lite")}>
          <ImmersiveScene
            items={items}
            mode={mode}
            anchorRef={anchorRef}
            focusSlug={focusSlug}
            selectedSlug={selectedSlug}
            rotateReq={rotateReq}
            onReady={() => setSceneReady(true)}
            onEntered={() => setMode("gallery")}
            onSelect={openStory}
            onFail={() => setCap("lite")}
          />
        </SceneBoundary>
      )}

      {/* Centre type inside the ring */}
      <div
        className="pointer-events-none absolute left-1/2 top-[calc(50%+8px)] z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center transition-opacity duration-500 max-md:top-[calc(88px+min(47vw,31svh))]"
        style={{ width: "calc(var(--D) * 0.5)", opacity: ringVisible && !entering ? 1 : 0, visibility: inGallery ? "hidden" : "visible" }}
      >
        <p className="eyebrow mb-[calc(var(--D)*0.02)] !text-[max(0.625rem,calc(var(--D)*0.013))]">The Etihasam gallery</p>
        <h2 id="gallery-h" className="display text-text" style={{ fontSize: "calc(var(--D) * 0.084)", lineHeight: 1.02 }}>
          Step Into <em className="font-normal italic text-champagne">Stories.</em>
        </h2>
        <button
          id="enter-gallery"
          type="button"
          onClick={enter}
          className="pointer-events-auto mt-[calc(var(--D)*0.03)] inline-flex min-h-11 items-center gap-2 rounded-full border border-champagne/60 bg-deep/40 px-5 text-sm tracking-wide text-text backdrop-blur transition-colors duration-300 hover:bg-champagne hover:text-deep"
          aria-describedby="hero-support"
        >
          Enter gallery <span aria-hidden>→</span>
        </button>
      </div>
      {/* The whole dark opening is also a pointer target (keyboard users use the button). */}
      {mode === "ring" && (
        <div
          aria-hidden
          onClick={enter}
          className="absolute left-1/2 top-[calc(50%+8px)] z-[5] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full max-md:top-[calc(88px+min(47vw,31svh))]"
          style={{ width: "calc(var(--D) * 0.44)", height: "calc(var(--D) * 0.44)" }}
        />
      )}

      {/* Captions: one each side on desktop, below the ring on phones */}
      <div
        className="transition-opacity duration-500"
        style={{ opacity: mode === "ring" ? 1 : 0, visibility: mode === "ring" ? "visible" : "hidden" }}
      >
        <p id="hero-support" className="absolute left-6 top-1/2 hidden max-w-[13rem] -translate-y-1/2 text-[0.9375rem] leading-snug text-text/80 lg:block">
          {hero.captionLeft}
        </p>
        <p className="absolute right-6 top-1/2 hidden max-w-[13rem] -translate-y-1/2 text-[0.9375rem] leading-snug text-text/80 lg:block">
          {hero.captionRight}{" "}
          <Link href="/gallery" className="text-champagne underline">
            Videos &amp; photographs
          </Link>
        </p>
        <div className="absolute inset-x-0 top-[calc(116px+2*min(47vw,31svh))] px-5 text-center md:top-auto md:bottom-10 lg:hidden">
          <p className="mx-auto max-w-sm text-[0.9375rem] leading-snug text-ivory/85">{hero.captionLeft}</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-snug text-stone">{hero.captionRight}</p>
        </div>
      </div>

      {/* Gallery UI */}
      {(inGallery || entering) && (
        <GalleryChrome
          visible={inGallery}
          items={items}
          use3d={use3d && sceneReady}
          onBack={backToRing}
          onOpen={openStory}
          onFocusItem={setFocusSlug}
          onRotate={(dir) => setRotateReq((r) => ({ n: r.n + 1, dir }))}
        />
      )}
      {inGallery && showFallback && <FallbackGallery items={items} onOpen={openStory} />}

      {story && index >= 0 && (
        <StoryOverlay item={items[index]} index={index} total={items.length} onClose={closeStory} onPrev={() => step(-1)} onNext={() => step(1)} />
      )}

      <style>{`
        [data-mode] { --D: min(104svh, 94vw, calc(100vw - 30rem)); }
        @media (max-width: 1023px) { [data-mode] { --D: min(100svh, 94vw); } }
        @media (max-width: 767px) { [data-mode] { --D: min(94vw, 62svh); } }
      `}</style>
    </section>
  );
}

function GalleryChrome({
  visible,
  items,
  use3d,
  onBack,
  onOpen,
  onFocusItem,
  onRotate,
}: {
  visible: boolean;
  items: GalleryItem[];
  use3d: boolean;
  onBack: () => void;
  onOpen: (slug: string) => void;
  onFocusItem: (slug: string) => void;
  onRotate: (dir: number) => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-700" style={{ opacity: visible ? 1 : 0 }}>
      <div className="pointer-events-auto absolute left-4 top-[92px] sm:left-8">
        <button type="button" onClick={onBack} className="btn btn-ghost !min-h-10 bg-ink/50 text-sm backdrop-blur">
          ← Back to the ring
        </button>
      </div>
      {use3d && (
        <div className="absolute inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] md:bottom-6">
          <p className="mb-2 text-center text-xs tracking-wide text-ivory/60" aria-hidden>
            Drag to look around · select a panel
          </p>
          <div className="pointer-events-auto mx-auto flex max-w-[1100px] items-center gap-2 px-3">
            <button type="button" className="btn btn-ghost !min-h-10 !px-3 bg-ink/60 backdrop-blur" aria-label="Look left" onClick={() => onRotate(-1)}>
              ‹
            </button>
            <nav aria-label="Gallery stories" className="min-w-0 flex-1">
              <ol className="flex snap-x gap-2 overflow-x-auto rounded-full bg-ink/60 p-1.5 backdrop-blur [scrollbar-width:none]">
                {items.map((it, i) => (
                  <li key={it.slug} className="snap-start">
                    <a
                      href={`/stories/${it.slug}`}
                      data-gallery-slug={it.slug}
                      onFocus={() => onFocusItem(it.slug)}
                      onMouseEnter={() => onFocusItem(it.slug)}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpen(it.slug);
                      }}
                      className="flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full px-3 text-sm text-ivory/85 hover:bg-white/10 hover:text-gold-light focus-visible:bg-white/10"
                    >
                      <span className="text-[11px] tabular-nums text-stone">{String(i + 1).padStart(2, "0")}</span>
                      {it.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <button type="button" className="btn btn-ghost !min-h-10 !px-3 bg-ink/60 backdrop-blur" aria-label="Look right" onClick={() => onRotate(1)}>
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
