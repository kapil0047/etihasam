"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import type { GalleryItem } from "@/lib/gallery";
import { StoryDetail } from "./StoryDetail";

/** Accessible modal for the selected story: focus moves in, Tab is trapped,
    Escape closes, ←/→ step between stories. */
export function StoryOverlay({
  item,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}: {
  item: GalleryItem;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    ref.current?.scrollTo({ top: 0 });
  }, [item.slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft" && !(e.target instanceof HTMLInputElement)) onPrev();
      else if (e.key === "ArrowRight" && !(e.target instanceof HTMLInputElement)) onNext();
      else if (e.key === "Tab" && ref.current) {
        const f = Array.from(ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex="0"]'));
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === headingRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-ink/[0.97] backdrop-blur-sm"
    >
      <StoryDetail
        item={item}
        index={index}
        total={total}
        titleId={titleId}
        headingRef={headingRef}
        nav={{ kind: "buttons", onPrev, onNext, onClose }}
      />
    </div>,
    document.body,
  );
}
