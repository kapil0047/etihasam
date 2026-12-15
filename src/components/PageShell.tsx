import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { StickyBookBar } from "./StickyBookBar";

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

export function PageHero({ eyebrow, title, intro, image, imageAlt }: { eyebrow?: string; title: string; intro?: string; image?: string; imageAlt?: string }) {
  return (
    <header className="relative isolate overflow-hidden border-b border-white/5">
      {image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={imageAlt ?? ""} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55" fetchPriority="high" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
          <span className="placeholder-tag !top-auto bottom-3">Development placeholder image</span>
        </>
      )}
      <div className={`mx-auto max-w-[1440px] px-5 sm:px-8 ${image ? "pb-16 pt-40 md:pb-24 md:pt-56" : "pb-12 pt-16 md:pb-16 md:pt-24"}`}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-4 max-w-4xl text-5xl sm:text-6xl lg:text-7xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-ivory/85">{intro}</p>}
      </div>
    </header>
  );
}
