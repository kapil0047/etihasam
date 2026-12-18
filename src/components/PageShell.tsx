import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { StickyBookBar } from "./StickyBookBar";
import { FloralRule } from "./Ornaments";

export function PageShell({ children, bookBar = false, bookNote }: { children: React.ReactNode; bookBar?: boolean; bookNote?: string }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className={bookBar ? "pb-24 md:pb-0" : ""}>
        {children}
      </main>
      <SiteFooter />
      {bookBar && <StickyBookBar note={bookNote} />}
    </>
  );
}

/** A chapter opener for inner pages: ivory page, engraved eyebrow, display
    title, the floral rule and an optional captioned plate. */
export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  imageAlt,
  caption,
  placeholder = false,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: string;
  image?: string;
  imageAlt?: string;
  caption?: string;
  /** Marks a development placeholder image. */
  placeholder?: boolean;
}) {
  return (
    <header className="border-b border-antique/30">
      <div className="mx-auto max-w-[1360px] px-5 pb-12 pt-12 sm:px-8 md:pb-16 md:pt-20 lg:px-12">
        <div className={image ? "grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-16" : ""}>
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h1 className="mt-4 max-w-4xl text-[2.9rem] leading-[1.02] sm:text-6xl lg:text-7xl">{title}</h1>
            <FloralRule className="mt-7" />
            {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/85">{intro}</p>}
          </div>
          {image && (
            <figure>
              <div className="plate relative aspect-[4/3] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt={imageAlt ?? ""} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
                {placeholder && <span className="placeholder-tag">Development placeholder image</span>}
              </div>
              {caption && <figcaption className="caption mt-3">{caption}</figcaption>}
            </figure>
          )}
        </div>
      </div>
    </header>
  );
}
