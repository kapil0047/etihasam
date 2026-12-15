"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Adds .is-in to [data-reveal] elements as they enter the viewport.
    Elements stay visible without JavaScript (see html.js rules in globals.css). */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    const scan = () => document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    // Subtle magnetic pull on primary actions, desktop pointers only.
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.("[data-magnetic]") as HTMLElement | null;
      document.querySelectorAll<HTMLElement>("[data-magnetic][data-pulled]").forEach((el) => {
        if (el !== t) {
          el.style.translate = "";
          el.removeAttribute("data-pulled");
        }
      });
      if (!t) return;
      const b = t.getBoundingClientRect();
      const dx = (e.clientX - (b.left + b.width / 2)) / b.width;
      const dy = (e.clientY - (b.top + b.height / 2)) / b.height;
      t.style.transition = "translate 0.35s cubic-bezier(0.22,1,0.36,1)";
      t.style.translate = `${dx * 8}px ${dy * 6}px`;
      t.setAttribute("data-pulled", "");
    };
    if (fine) document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      if (fine) document.removeEventListener("pointermove", onMove);
    };
  }, [pathname]);
  return null;
}
