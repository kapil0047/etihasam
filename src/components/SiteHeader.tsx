"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { LogoHeader } from "./Logo";
import { MenuButton } from "./MenuButton";
import { ArrowUpRight, GoldenSpearDivider } from "./Ornaments";
import { primaryNav } from "@/content/site";

/** HeritageHeader — the manuscript header from the approved reference: original
    logo at left, four chapters in the centre, the burgundy availability action
    at right and the golden bhala beneath (drawn in on first load). Once the
    visitor scrolls it stays put as a compact bar. On small screens the centre
    links move into the menu. */
// The header mounts with every page. The first page of a visit appears at
// once (a fade from transparent would hold back its first paint); later pages,
// reached by navigating inside the site, fade in (see .page-in).
let firstPageShown = false;

export function SiteHeader() {
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);

  useLayoutEffect(() => {
    if (firstPageShown) document.documentElement.dataset.navigated = "1";
    firstPageShown = true;
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-compact={compact || undefined}
      className="site-header sticky top-0 z-50 bg-ivory/[0.94] backdrop-blur-md transition-shadow duration-500 data-[compact]:shadow-[0_10px_30px_-24px_rgb(48_23_15/0.5)]"
    >
      <div className="mx-auto max-w-[1560px] px-4 sm:px-6 lg:px-10">
        <div className="header-row grid h-[70px] grid-cols-[auto_1fr_auto] items-center gap-3 transition-[height] duration-500 ease-[var(--ease-out-soft)] sm:h-[78px] lg:h-[88px]">
          <LogoHeader />
          <nav aria-label="Primary" className="hidden justify-self-center lg:block">
            <ul className="flex items-center gap-12 text-[1.0625rem] xl:gap-16">
              {primaryNav.map((n) => {
                const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className="relative inline-flex min-h-[44px] items-center text-ink transition-colors hover:text-burgundy aria-[current=page]:text-burgundy after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-antique after:transition-transform after:duration-500 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
                    >
                      {n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="col-start-3 flex items-center gap-2">
            <Link href="/book/the-legacy-of-maharana" className="btn btn-gold !min-h-[44px] !gap-2 !px-4 text-[0.9375rem] sm:!px-6 sm:text-[1.0625rem]">
              <span className="sm:hidden">Availability</span>
              <span className="hidden sm:inline">Check availability</span>
              <ArrowUpRight />
            </Link>
            <div className="lg:hidden">
              <MenuButton />
            </div>
          </div>
        </div>
        <GoldenSpearDivider reveal className="-mt-1 pb-1" />
      </div>
    </header>
  );
}
