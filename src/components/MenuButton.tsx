"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { nav } from "@/content/site";
import { FloralRule } from "./Ornaments";

/** Full-screen menu on the native <dialog> (focus trap, Escape, inert page).
    Links sit low in the panel so they are reachable with one thumb. */
export function MenuButton() {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    ref.current?.close();
  }, [pathname]);

  return (
    <>
      <button type="button" className="btn btn-ghost !min-h-[44px] !px-4 text-[0.9375rem]" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        Menu
      </button>
      <dialog
        ref={ref}
        aria-label="Site menu"
        className="paper m-0 h-dvh max-h-none w-full max-w-none p-0 text-ink backdrop:bg-ink/40 anim-fade-up"
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
      >
        <div className="mx-auto flex h-full max-w-[720px] flex-col px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 sm:px-8">
          <div className="flex items-center justify-between">
            <span className="eyebrow">Etihasam</span>
            <button type="button" className="btn btn-ghost !min-h-[44px] text-[0.9375rem]" onClick={() => ref.current?.close()} autoFocus>
              Close
            </button>
          </div>
          <nav aria-label="Main" className="mt-auto overflow-y-auto pt-6">
            <ul>
              {nav.map((n, i) => (
                <li key={n.href} className="border-b border-antique/25 last:border-b-0">
                  <Link
                    href={n.href}
                    aria-current={pathname === n.href ? "page" : undefined}
                    className="group flex min-h-[52px] items-baseline gap-4 py-1.5 font-display text-[2rem] leading-tight transition-colors duration-300 hover:text-burgundy aria-[current=page]:italic aria-[current=page]:text-copper sm:text-4xl"
                  >
                    <span className="w-6 font-sans text-xs tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <FloralRule centered className="my-5" />
          <div className="grid grid-cols-2 gap-3">
            <Link href="/book/the-legacy-of-maharana" className="btn btn-gold">
              Check availability
            </Link>
            <Link href="/booking/find" className="btn btn-ghost">
              Manage a booking
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
