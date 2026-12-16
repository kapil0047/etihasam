import Link from "next/link";
import { brand } from "@/content/site";
import { config } from "@/lib/config";
import { LogoPlaque } from "./Logo";

const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: "Experience",
    links: [
      ["/experiences/the-legacy-of-maharana", "The Legacy of Maharana"],
      ["/experiences", "All experiences"],
      ["/gallery", "Gallery & videos"],
      ["/book/the-legacy-of-maharana", "Check availability"],
      ["/booking/find", "Manage a booking"],
    ],
  },
  {
    title: "Etihasam",
    links: [
      ["/our-story", "Our story"],
      ["/journal", "Press & journal"],
      ["/careers", "Careers"],
    ],
  },
];

export function SiteFooter() {
  const c = config.contact;
  const social = Object.entries(c.social).filter(([, v]) => v);
  return (
    <footer className="relative overflow-hidden border-t border-champagne/15 bg-deep">
      <div aria-hidden className="gold-rule absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-[1500px] px-5 pb-10 pt-20 sm:px-8 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            <LogoPlaque size="md" />
            <p className="mt-8 max-w-sm font-display text-3xl leading-tight">
              History was never meant to remain on a <em className="accent">page.</em>
            </p>
            <p className="mt-4 text-sm text-muted">
              {brand.name} is a brand of {brand.company}.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-xs uppercase tracking-[0.2em] text-champagne">{col.title}</p>
              <ul className="mt-5 space-y-1 text-[0.9375rem]">
                {col.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="inline-block py-1.5 text-text/80 transition-colors hover:text-champagne">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-champagne">Contact</p>
            <address className="mt-5 space-y-3 text-[0.9375rem] not-italic text-text/80">
              {c.phone && (
                <p>
                  <a href={`tel:${c.phone.replace(/[^+\d]/g, "")}`} className="transition-colors hover:text-champagne">
                    {c.phone}
                  </a>
                </p>
              )}
              {[c.email, c.email2].filter(Boolean).map((e) => (
                <p key={e}>
                  <a href={`mailto:${e}`} className="transition-colors hover:text-champagne">
                    {e}
                  </a>
                </p>
              ))}
              {c.address && <p className="text-muted">{c.address}</p>}
            </address>
            <Link href="/contact" className="btn btn-ghost mt-6 !min-h-[40px] text-sm">
              Contact us
            </Link>
            {social.length > 0 && (
              <ul className="mt-5 flex gap-4 text-sm">
                {social.map(([k, v]) => (
                  <li key={k}>
                    <a href={v} className="capitalize text-text/80 hover:text-champagne" rel="noopener" target="_blank">
                      {k}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="mt-16 flex flex-col gap-4 border-t border-white/[0.07] pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {brand.company}. All rights reserved. · <span className="italic">{brand.tagline}</span>
          </p>
          <ul className="flex flex-wrap gap-5">
            <li>
              <Link href="/privacy" className="hover:text-champagne">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-champagne">
                Terms
              </Link>
            </li>
            <li>
              <Link href="/image-credits" className="hover:text-champagne">
                Image credits
              </Link>
            </li>
            <li>
              <Link href="/staff" className="hover:text-champagne">
                Staff
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
