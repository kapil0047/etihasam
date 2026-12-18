import Link from "next/link";
import { brand } from "@/content/site";
import { config } from "@/lib/config";
import { LogoPlaque } from "./Logo";
import { FloralRule } from "./Ornaments";
import { FooterPanorama } from "./FooterPanorama";

const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: "Experience",
    links: [
      ["/experiences/the-legacy-of-maharana", "The Legacy of Maharana"],
      ["/experiences", "All experiences"],
      ["/gallery", "Gallery & the Wheel of History"],
      ["/book/the-legacy-of-maharana", "Check availability"],
      ["/booking/find", "Manage a booking"],
    ],
  },
  {
    title: "Etihasam",
    links: [
      ["/our-story", "Our story"],
      ["/partnerships", "Partnerships"],
      ["/journal", "Journal"],
      ["/careers", "Careers"],
    ],
  },
];

export function SiteFooter() {
  const c = config.contact;
  const social = Object.entries(c.social).filter(([, v]) => v);
  return (
    <footer className="paper relative overflow-hidden border-t border-antique/40">
      <FloralRule centered className="absolute inset-x-0 -top-[9px] [&>svg]:bg-[var(--page)] [&>svg]:px-1" />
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
              <p className="eyebrow !text-[0.8rem]">{col.title}</p>
              <ul className="mt-5 space-y-1 text-[0.9375rem]">
                {col.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="inline-block py-1.5 text-ink/85 transition-colors hover:text-burgundy">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <p className="eyebrow !text-[0.8rem]">Contact</p>
            <address className="mt-5 space-y-3 text-[0.9375rem] not-italic text-ink/85">
              {c.phone && (
                <p>
                  <a href={`tel:${c.phone.replace(/[^+\d]/g, "")}`} className="transition-colors hover:text-burgundy">
                    {c.phone}
                  </a>
                </p>
              )}
              {[c.email, c.email2].filter(Boolean).map((e) => (
                <p key={e}>
                  <a href={`mailto:${e}`} className="transition-colors hover:text-burgundy">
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
                    <a href={v} className="capitalize text-ink/85 hover:text-burgundy" rel="noopener" target="_blank">
                      {k}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="-mx-5 mt-16 sm:-mx-8 lg:-mx-12">
          <FooterPanorama />
        </div>
        <div className="flex flex-col gap-4 border-t border-antique/30 pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {brand.company}. All rights reserved. · <span className="italic">{brand.tagline}</span>
          </p>
          <ul className="flex flex-wrap gap-5">
            <li>
              <Link href="/privacy" className="hover:text-burgundy">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-burgundy">
                Terms
              </Link>
            </li>
            <li>
              <Link href="/image-credits" className="hover:text-burgundy">
                Image credits
              </Link>
            </li>
            <li>
              <Link href="/staff" className="hover:text-burgundy">
                Staff
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
