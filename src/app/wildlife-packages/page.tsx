import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { slots } from "@/db/schema";
import { formatPrice, listOfferings } from "@/lib/catalog";
import { config } from "@/lib/config";
import { PageShell } from "@/components/PageShell";
import { PlaceholderNote } from "@/components/Section";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Wildlife Packages",
  description: "Curated wildlife journeys in Rajasthan with clear seasons, inclusions and eligibility. Enquire or check available departures.",
  openGraph: { images: [{ url: "/images/placeholders/wildlife-dawn.jpg" }] },
};

/** "Check slots" is offered only when the package has genuine future inventory. */
async function hasInventory(offeringId: number) {
  const conds = [eq(slots.offeringId, offeringId), gt(slots.startsAt, new Date()), eq(slots.status, "open"), sql`${slots.booked} < ${slots.capacity}`];
  if (!config.demoContent) conds.push(eq(slots.isDemo, false));
  const r = await db.select({ id: slots.id }).from(slots).where(and(...conds)).limit(1);
  return r.length > 0;
}

export default async function WildlifePage() {
  const packages = await listOfferings(db, { kinds: ["wildlife"], statuses: ["published"] });
  const withInv = await Promise.all(packages.map(async (p) => ({ p, inv: p.bookingMode === "slots" && (await hasInventory(p.id)) })));
  return (
    <PageShell>
      <header className="relative isolate overflow-hidden">
        <Image src="/images/placeholders/wildlife-dawn.jpg" alt="Placeholder: a forest horizon at dawn" fill priority sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <span className="placeholder-tag !top-auto bottom-3">Development placeholder image</span>
        <div className="mx-auto max-w-[1440px] px-5 pb-16 pt-56 sm:px-8 md:pb-24 md:pt-80">
          <p className="eyebrow">Wildlife packages</p>
          <h1 className="mt-4 max-w-3xl text-6xl sm:text-7xl lg:text-8xl">Into the wild.</h1>
          <p className="mt-4 max-w-xl text-lg text-ivory/90">Wildlife journeys with the season, inclusions and eligibility set out before you enquire.</p>
        </div>
      </header>

      <section aria-label="Packages" className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 md:py-24">
        {withInv.length === 0 ? (
          <div className="max-w-xl">
            <h2 className="text-4xl">Packages are being finalised.</h2>
            <p className="mt-4 text-ivory/80">Tell us where and when you would like to travel and the team will be in touch.</p>
            <Link href="/enquire?offering=wildlife" className="btn btn-gold mt-6">
              Enquire
            </Link>
          </div>
        ) : (
          <ol className="divide-y divide-white/10 border-y border-white/10">
            {withInv.map(({ p, inv }, i) => {
              const price = formatPrice(p);
              return (
                <li key={p.slug} id={p.slug} className="grid gap-8 py-12 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-12">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-md">
                    <Image src={p.image} alt={p.imageAlt} fill sizes="(min-width:768px) 52vw, 100vw" className="object-cover" />
                    <PlaceholderNote />
                  </div>
                  <div>
                    <p className="eyebrow">
                      {String(i + 1).padStart(2, "0")} · {p.location} {p.isDemo && <span className="demo-tag ml-2">Demo</span>}
                    </p>
                    <h2 className="mt-3 text-4xl sm:text-5xl">{p.title}</h2>
                    <p className="mt-4 text-ivory/85">{p.summary}</p>
                    <dl className="mt-6 grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 text-sm">
                      {p.location && (<><dt className="text-stone">Destination</dt><dd>{p.location}</dd></>)}
                      {p.duration && (<><dt className="text-stone">Duration</dt><dd>{p.duration}</dd></>)}
                      {p.season && (<><dt className="text-stone">Season</dt><dd>{p.season}</dd></>)}
                      {p.inclusions.length > 0 && (<><dt className="text-stone">Includes</dt><dd>{p.inclusions.join(" · ")}</dd></>)}
                      {p.eligibility && (<><dt className="text-stone">Eligibility</dt><dd>{p.eligibility}</dd></>)}
                      {price && (<><dt className="text-stone">Price</dt><dd>{price}</dd></>)}
                    </dl>
                    <div className="mt-7 flex flex-wrap gap-3">
                      <Link href={`/enquire?offering=${p.slug}`} className="btn btn-gold">
                        Enquire about this package
                      </Link>
                      {inv && (
                        <Link href={`/book/${p.slug}`} className="btn btn-ghost">
                          Check slots
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </PageShell>
  );
}
