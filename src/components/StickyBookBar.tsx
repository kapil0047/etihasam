"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Thumb-reachable booking action on phones. Pages that use it add bottom
    padding (pb-24 md:pb-0) so it never covers content. With `showAfter`, it
    appears only once the visitor has scrolled past the opening screen. */
export function StickyBookBar({
  href = "/book/the-legacy-of-maharana",
  label = "Check Availability",
  note,
  showAfter = 0,
}: {
  href?: string;
  label?: string;
  note?: string;
  showAfter?: number;
}) {
  const [shown, setShown] = useState(showAfter === 0);
  useEffect(() => {
    if (!showAfter) return;
    const on = () => setShown(window.scrollY > showAfter);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [showAfter]);
  return (
    <div
      data-shown={shown || undefined}
      className="sticky-book fixed inset-x-0 bottom-0 z-40 translate-y-full border-t border-champagne/15 bg-deep/85 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-transform duration-500 ease-[var(--ease-out-soft)] data-[shown]:translate-y-0 md:hidden"
    >
      <div className="flex items-center gap-3">
        {note && <p className="min-w-0 flex-1 truncate text-xs text-muted">{note}</p>}
        <Link href={href} className={`btn btn-gold ${note ? "" : "w-full"}`} tabIndex={shown ? undefined : -1}>
          {label}
        </Link>
      </div>
    </div>
  );
}
