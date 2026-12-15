"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { nav } from "@/content/site";

/** Full-screen menu built on the native <dialog> (focus trap, Escape, inert background). */
export function MenuButton() {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    ref.current?.close();
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost !min-h-[40px] !px-4 text-sm"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
      >
        Menu
      </button>
      <dialog
        ref={ref}
        aria-label="Site menu"
        className="navy-glow m-0 h-dvh max-h-none w-full max-w-none p-0 text-text backdrop:bg-deep/70 anim-fade-up"
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
      >
        <div className="mx-auto flex h-full max-w-[1440px] flex-col px-5 py-4 sm:px-8">
          <div className="flex items-center justify-between">
            <span className="eyebrow">Etihasam</span>
            <button type="button" className="btn btn-ghost !min-h-[40px] text-sm" onClick={() => ref.current?.close()} autoFocus>
              Close
            </button>
          </div>
          <nav aria-label="Main" className="mt-8 flex-1 overflow-y-auto">
            <ul className="space-y-1">
              {nav.map((n, i) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={pathname === n.href ? "page" : undefined}
                    className="group flex items-baseline gap-4 py-2 font-display text-4xl leading-tight transition-colors duration-300 hover:text-champagne aria-[current=page]:text-champagne aria-[current=page]:italic sm:text-5xl"
                  >
                    <span className="font-sans text-xs tabular-nums text-muted transition-colors group-hover:text-champagne">{String(i + 1).padStart(2, "0")}</span>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap gap-3 border-t border-white/10 pt-4">
            <Link href="/book/the-legacy-of-maharana" className="btn btn-gold">
              Check Availability
            </Link>
            <Link href="/booking/find" className="btn btn-ghost">
              Manage a booking
            </Link>
            <a href="tel:+919928338553" className="btn-link ml-auto text-sm">
              +91-9928338553
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
