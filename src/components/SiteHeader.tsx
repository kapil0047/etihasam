"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoPlaque } from "./Logo";
import { MenuButton } from "./MenuButton";
import { primaryNav } from "@/content/site";

/** Minimal premium navigation. On the home page it floats over the story and
    turns into a navy glass bar once the visitor scrolls; it slides away while
    scrolling down and returns on the way up. */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const pathname = usePathname();
  const [solid, setSolid] = useState(!overlay);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (overlay) setSolid(y > 40);
      if (y > 320 && y > last + 4) setHidden(true);
      else if (y < last - 4 || y <= 320) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  return (
    <>
    <header
      data-hidden={hidden || undefined}
      className={`site-header fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-out-soft)] data-[hidden]:-translate-y-full motion-reduce:data-[hidden]:translate-y-0 ${
        solid ? "border-b border-white/[0.06] bg-navy/80 backdrop-blur-xl" : "border-b border-transparent bg-gradient-to-b from-deep/70 to-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-10">
        <LogoPlaque size="sm" />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[0.9375rem]">
            {primaryNav.map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href.split("#")[0]) && !n.href.startsWith("/#");
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className="relative py-2 text-text/85 transition-colors hover:text-champagne aria-[current=page]:text-champagne after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-champagne after:transition-transform after:duration-500 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/book/the-legacy-of-maharana" className="btn btn-gold !min-h-[40px] !px-4 text-sm" aria-label="Check Availability">
            <span className="hidden sm:inline">Check Availability</span>
            <span className="sm:hidden" aria-hidden>Book</span>
          </Link>
          <MenuButton />
        </div>
      </div>
    </header>
    {!overlay && <div aria-hidden className="h-[82px]" />}
    </>
  );
}
