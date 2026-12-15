import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { getOffering } from "@/lib/catalog";
import { flagship } from "@/content/site";
import { PageShell } from "@/components/PageShell";
import { PlaceholderNote, Section } from "@/components/Section";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const o = await getOffering(db, slug);
  if (!o || o.kind !== "experience") return {};
  return {
    title: o.title,
    description: o.summary.slice(0, 160),
    openGraph: { title: `${o.title} · Etihasam`, description: o.summary.slice(0, 160), images: [{ url: o.image }] },
  };
}

export default async function ExperiencePage({ params }: Props) {
  const { slug } = await params;
  const o = await getOffering(db, slug);
  if (!o || o.kind !== "experience") notFound();
  const isFlagship = slug === flagship.slug;
  const bookable = o.status === "published" && o.bookingMode === "slots";

  const eligibility = (
    <div className="rounded-md border border-gold/40 bg-char-2 p-5 text-sm">
      <p className="eyebrow">Before you book</p>
      <dl className="mt-3 space-y-2">
        <div>
          <dt className="inline text-stone">Venue: </dt>
          <dd className="inline">{o.venue?.name ?? o.location}</dd>
        </div>
        {o.eligibility && (
          <div>
            <dt className="inline text-stone">Eligibility: </dt>
            <dd className="inline">{o.eligibility}</dd>
          </div>
        )}
        {o.duration && (
          <div>
            <dt className="inline text-stone">Duration: </dt>
            <dd className="inline">{o.duration}</dd>
          </div>
        )}
        <div>
          <dt className="inline text-stone">Payment: </dt>
          <dd className="inline">Reserve online, pay later. No card details needed.</dd>
        </div>
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        {bookable ? (
          <Link href={`/book/${o.slug}`} className="btn btn-gold">
            Check available slots
          </Link>
        ) : (
          <Link href={`/enquire?offering=${o.slug}`} className="btn btn-gold">
            Enquire
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <PageShell bookBar={bookable} bookNote={o.venue?.name ?? undefined}>
      <header className="relative isolate overflow-hidden">
        <Image src={o.image} alt={o.imageAlt} fill priority sizes="100vw" className="-z-10 object-cover opacity-60" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-ink/10" />
        <span className="placeholder-tag !top-auto bottom-3">Development placeholder image</span>
        <div className="mx-auto max-w-[1440px] px-5 pb-16 pt-44 sm:px-8 md:pb-24 md:pt-64">
          <p className="eyebrow">{isFlagship ? flagship.eyebrow : "Experience"}</p>
          <h1 className="mt-4 max-w-4xl text-6xl sm:text-7xl lg:text-8xl">{o.title}</h1>
          <p className="mt-4 max-w-2xl font-display text-2xl italic text-gold-light sm:text-3xl">{isFlagship ? flagship.strap : o.subtitle}</p>
          {o.isDemo && <span className="demo-tag mt-4">Demo listing</span>}
        </div>
      </header>

      <Section labelledBy="about-h">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 id="about-h" className="sr-only">
              About the experience
            </h2>
            {isFlagship ? (
              <div className="prose-eti text-lg leading-relaxed text-ivory/85">
                <p className="font-display text-3xl leading-snug text-ivory">{flagship.question}</p>
                {flagship.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                <p className="text-gold-light">{flagship.origin}</p>
              </div>
            ) : (
              <p className="text-lg text-ivory/85">{o.summary}</p>
            )}
          </div>
          {eligibility}
        </div>
      </Section>

      {isFlagship && (
        <>
          <Section tone="char" id="kumbhalgarh" labelledBy="kh-h">
            <div className="grid gap-10 md:grid-cols-2">
              <div className="space-y-4">
                <div className="relative aspect-[16/10] overflow-hidden rounded-md">
                  <Image src="/images/placeholders/fort-ramparts.jpg" alt="Placeholder: Kumbhalgarh Fort walls at dusk" fill sizes="(min-width:768px) 48vw, 100vw" className="object-cover" />
                  <PlaceholderNote />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                    <Image src="/images/placeholders/birth-chamber.jpg" alt="Placeholder: the room associated with Maharana Pratap's birth" fill sizes="24vw" className="object-cover" />
                    <PlaceholderNote />
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                    <Image src="/images/placeholders/fort-gateway.jpg" alt="Placeholder: fort gateway" fill sizes="24vw" className="object-cover" />
                    <PlaceholderNote />
                  </div>
                </div>
              </div>
              <div>
                <p className="eyebrow">{flagship.kumbhalgarh.eyebrow}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.18em] text-stone">{flagship.kumbhalgarh.tag}</p>
                <h2 id="kh-h" className="mt-4 text-4xl sm:text-5xl">
                  {flagship.kumbhalgarh.headline}
                </h2>
                <div className="prose-eti mt-6 text-ivory/85">
                  {flagship.kumbhalgarh.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                <p className="mt-6 font-display text-2xl italic text-gold-light">{flagship.kumbhalgarh.closer}</p>
                <p className="mt-6 rounded-md border border-white/15 px-4 py-3 text-sm text-ivory/80">
                  <strong className="text-ivory">Historic showcase.</strong> {flagship.kumbhalgarh.note} To experience it now, see Club Mahindra Udaipur below.
                </p>
              </div>
            </div>
          </Section>

          <Section id="craft" labelledBy="craft-h">
            <p className="eyebrow">{flagship.craft.eyebrow}</p>
            <h2 id="craft-h" className="mt-4 max-w-3xl text-4xl sm:text-5xl">
              {flagship.craft.headline}
            </h2>
            <div className="mt-6 grid max-w-4xl gap-6 text-ivory/85 md:grid-cols-2">
              {flagship.craft.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ul className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {flagship.craft.items.map((c) => (
                <li key={c.key}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                    <Image src={c.key === "costume" ? "/images/placeholders/costume-detail.jpg" : c.image} alt={`Placeholder image for: ${c.title}`} fill sizes="(min-width:1024px) 30vw, 50vw" className="object-cover" />
                    <PlaceholderNote />
                  </div>
                  <h3 className="mt-4 text-2xl">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ivory/80">{c.body}</p>
                </li>
              ))}
            </ul>
            <blockquote className="mt-16 max-w-3xl border-l-2 border-gold pl-6 font-display text-3xl leading-snug">
              <span className="eyebrow block font-sans">Our belief</span>
              {flagship.craft.belief}
            </blockquote>
          </Section>

          <Section tone="ivory" id="club-mahindra" labelledBy="cm-h">
            <div className="grid gap-10 md:grid-cols-2 md:items-center">
              <div className="relative aspect-[16/10] overflow-hidden rounded-md">
                <Image src="/images/placeholders/resort-courtyard.jpg" alt="Placeholder: Club Mahindra Udaipur" fill sizes="(min-width:768px) 48vw, 100vw" className="object-cover" />
                <PlaceholderNote />
              </div>
              <div>
                <p className="eyebrow">{flagship.clubMahindra.eyebrow}</p>
                <h2 id="cm-h" className="mt-4 text-4xl text-ink sm:text-5xl">
                  {flagship.clubMahindra.headline}
                </h2>
                <div className="prose-eti mt-6 text-ink/85">
                  {flagship.clubMahindra.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                <p className="mt-6 rounded-md bg-ivory-2 px-4 py-3 text-sm text-ink">
                  <strong>Current venue.</strong> {o.eligibility}
                </p>
                {bookable && (
                  <Link href={`/book/${o.slug}`} className="btn btn-ink mt-6">
                    Check available slots
                  </Link>
                )}
              </div>
            </div>
          </Section>

          <Section labelledBy="aud-h">
            <p className="eyebrow">{flagship.audiences.eyebrow}</p>
            <h2 id="aud-h" className="mt-4 max-w-3xl text-4xl sm:text-5xl">
              {flagship.audiences.headline}
            </h2>
            <div className="prose-eti mt-6 max-w-3xl text-ivory/85">
              {flagship.audiences.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <p className="mt-6 font-display text-2xl italic text-gold-light">{flagship.audiences.closer}</p>
            {!flagship.audiences.stats.draft && (
              <dl className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
                {flagship.audiences.stats.items.map(([v, l]) => (
                  <div key={l}>
                    <dt className="text-sm text-stone">{l}</dt>
                    <dd className="font-display text-5xl text-gold-light">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </Section>

          <Section tone="char" labelledBy="det-h">
            <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
              <div>
                <p className="eyebrow">Experience details</p>
                <h2 id="det-h" className="mt-4 text-4xl">
                  The Legacy of Maharana Pratap
                </h2>
                <p className="mt-3 text-ivory/80">A cinematic mixed-reality walk-through experience by Etihasam.</p>
                <span className="mt-4 inline-block rounded bg-gold-deep/40 px-2 py-1 text-xs uppercase tracking-[0.14em] text-gold-light">Etihasam original experience</span>
              </div>
              <dl className="divide-y divide-white/10 border-y border-white/10">
                {flagship.details.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-3">
                    <dt className="text-stone">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="mt-14 max-w-3xl font-display text-3xl leading-snug">{flagship.closing}</p>
          </Section>
        </>
      )}
    </PageShell>
  );
}
