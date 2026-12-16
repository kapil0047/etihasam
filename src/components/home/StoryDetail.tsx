import Link from "next/link";
import Image from "next/image";
import type { GalleryItem } from "@/lib/gallery";

type Nav =
  | { kind: "buttons"; onPrev: () => void; onNext: () => void; onClose: () => void }
  | { kind: "links"; prevHref: string; nextHref: string; closeHref: string };

/** State 3 — the selected story. Dominant landscape image, prominent title,
    narrower description alongside (desktop), compact navigation. */
export function StoryDetail({
  item,
  index,
  total,
  nav,
  headingRef,
  titleId,
}: {
  item: GalleryItem;
  index: number;
  total: number;
  nav: Nav;
  headingRef?: React.Ref<HTMLHeadingElement>;
  titleId: string;
}) {
  const pill = "inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-white/25 px-4 text-sm hover:border-gold-light hover:text-gold-light";
  const close = "inline-flex h-11 items-center justify-center rounded-full bg-ivory px-5 text-sm font-medium text-ink hover:bg-white";
  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 pb-16 pt-4 sm:px-8">
      <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between bg-gradient-to-b from-ink via-ink/90 to-transparent px-4 pb-6 pt-3 sm:-mx-8 sm:px-8">
        <p className="text-sm tabular-nums text-stone" aria-label={`Story ${index + 1} of ${total}`}>
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </p>
        <div className="flex items-center gap-2">
          {nav.kind === "buttons" ? (
            <>
              <button type="button" className={pill} onClick={nav.onPrev} aria-label="Previous story">
                ←
              </button>
              <button type="button" className={pill} onClick={nav.onNext} aria-label="Next story">
                →
              </button>
              <button type="button" className={close} onClick={nav.onClose} data-autofocus>
                Close
              </button>
            </>
          ) : (
            <>
              <Link className={pill} href={nav.prevHref} aria-label="Previous story">
                ←
              </Link>
              <Link className={pill} href={nav.nextHref} aria-label="Next story">
                →
              </Link>
              <Link className={close} href={nav.closeHref}>
                Close
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="anim-detail-in mx-auto" style={{ maxWidth: "max(min(100%, (100svh - 320px) * 1.7778), 340px)" }}>
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md shadow-[0_0_0_1px_rgba(214,183,122,0.35),0_30px_80px_rgba(0,0,0,0.6)] sm:aspect-[16/9]">
          <Image src={item.image} alt={item.alt} fill priority sizes="(min-width: 1180px) 1120px, 100vw" className="object-cover" />
          {item.placeholder && <span className="placeholder-tag">Development placeholder image</span>}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-12">
          <div>
            <p className="eyebrow">{item.kicker}</p>
            <h2 id={titleId} ref={headingRef} tabIndex={-1} className="mt-3 text-4xl outline-none sm:text-5xl lg:text-6xl">
              {item.title}
            </h2>
            {item.isDemo && <p className="mt-3"><span className="demo-tag">Demo listing</span></p>}
          </div>
          <div className="text-[1.0625rem] leading-relaxed text-ivory/85">
            <p>{item.summary}</p>
            {item.facts.length > 0 && (
              <dl className="mt-6 divide-y divide-white/10 border-y border-white/10 text-sm">
                {item.facts.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 py-3">
                    <dt className="text-stone">{k}</dt>
                    <dd className="text-ivory">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={item.action.href} className="btn btn-gold">
                {item.action.label}
              </Link>
              {item.secondary && (
                <Link href={item.secondary.href} className="btn btn-ghost">
                  {item.secondary.label}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
