import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { getOffering } from "@/lib/catalog";
import { flagship } from "@/content/site";
import { PageShell } from "@/components/PageShell";
import { PlaceholderNote, Section } from "@/components/Section";
import { FloralRule } from "@/components/Ornaments";
import { HowItWorks } from "@/components/home/HowItWorks";
import { wheelImage, wheelItems } from "@/content/wheel";

const KUMBHALGARH = ["kumbhalgarh-fort", "kumbhalgarh-aerial", "kumbhalgarh-chaugan-pol"];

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
    <div className="paper border border-antique/45 p-6 text-sm">
      <p className="eyebrow">Before you book</p>
      <dl className="mt-3 space-y-2">
        <div>
          <dt className="inline text-muted">Venue: </dt>
          <dd className="inline">{o.venue?.name ?? o.location}</dd>
        </div>
        {o.eligibility && (
          <div>
            <dt className="inline text-muted">Eligibility: </dt>
            <dd className="inline">{o.eligibility}</dd>
          </div>
        )}
        {o.duration && (
          <div>
            <dt className="inline text-muted">Duration: </dt>
            <dd className="inline">{o.duration}</dd>
          </div>
        )}
        <div>
          <dt className="inline text-muted">Payment: </dt>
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
      <header className="border-b border-antique/30">
        <div className="mx-auto grid max-w-[1360px] gap-10 px-5 pb-14 pt-12 sm:px-8 md:pt-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:px-12">
          <div>
            <p className="eyebrow">{isFlagship ? flagship.eyebrow : "Experience"}</p>
            <h1 className="mt-4 max-w-4xl text-[3.1rem] leading-[1] sm:text-7xl lg:text-[5.4rem]">
              {isFlagship ? (
                <>
                  The Legacy of <em className="accent">Maharana</em>
                </>
              ) : (
                o.title
              )}
            </h1>
            <FloralRule className="mt-7" />
            <p className="mt-6 max-w-2xl font-display text-2xl italic text-ink/85 sm:text-3xl">{isFlagship ? flagship.strap : o.subtitle}</p>
            {o.isDemo && <span className="demo-tag mt-4">Demo listing</span>}
          </div>
          <figure>
            <div className="plate relative aspect-[16/10] overflow-hidden">
              <Image src={o.image} alt={o.imageAlt} fill priority sizes="(min-width:1024px) 52vw, 100vw" className="object-cover object-[40%_center]" />
              {o.image.includes("/placeholders/") && <PlaceholderNote />}
            </div>
            {isFlagship && <figcaption className="caption mt-3">Maharana Pratap, from the film of The Legacy of Maharana.</figcaption>}
          </figure>
        </div>
      </header>

      <Section labelledBy="about-h">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 id="about-h" className="sr-only">
              About the experience
            </h2>
            {isFlagship ? (
              <div className="prose-eti text-lg leading-relaxed text-ink/85">
                <p className="font-display text-3xl leading-snug text-ink">{flagship.question}</p>
                {flagship.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                <p className="text-copper">{flagship.origin}</p>
              </div>
            ) : (
              <p className="text-lg text-ink/85">{o.summary}</p>
            )}
          </div>
          {eligibility}
        </div>
      </Section>

      {isFlagship && (
        <>
          <Section id="how-it-works" labelledBy="how-h">
            <p className="eyebrow">The experience</p>
            <h2 id="how-h" className="mt-4 mb-12 text-4xl sm:text-5xl">
              How <em className="accent">history</em> comes alive
            </h2>
            <HowItWorks />
          </Section>

          <Section tone="char" id="kumbhalgarh" labelledBy="kh-h">
            <div className="grid gap-10 md:grid-cols-2">
              <div className="space-y-6">
                {KUMBHALGARH.map((slug, i) => {
                  const w = wheelItems.find((x) => x.slug === slug)!;
                  return (
                    <figure key={slug} className={i === 0 ? "" : "inline-block w-[calc(50%-0.75rem)] align-top odd:mr-6"}>
                      <div className={`plate relative overflow-hidden ${i === 0 ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
                        <Image src={wheelImage.md(slug)} alt={w.alt} fill sizes={i === 0 ? "(min-width:768px) 48vw, 100vw" : "(min-width:768px) 24vw, 50vw"} className="object-cover" />
                      </div>
                      <figcaption className="caption mt-2 text-[0.85rem]">
                        {w.title}. {w.credit.author}, {w.credit.license}.
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
              <div>
                <p className="eyebrow">{flagship.kumbhalgarh.eyebrow}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.18em] text-muted">{flagship.kumbhalgarh.tag}</p>
                <h2 id="kh-h" className="mt-4 text-4xl sm:text-5xl">
                  {flagship.kumbhalgarh.headline}
                </h2>
                <div className="prose-eti mt-6 text-ink/85">
                  {flagship.kumbhalgarh.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                <p className="mt-6 font-display text-2xl italic text-copper">{flagship.kumbhalgarh.closer}</p>
                <p className="mt-6 rounded-md border border-antique/40 px-4 py-3 text-sm text-ink/80">
                  <strong className="text-ink">Historic showcase.</strong> {flagship.kumbhalgarh.note} To experience it now, see Club Mahindra Udaipur below.
                </p>
              </div>
            </div>
          </Section>

          <Section id="craft" labelledBy="craft-h">
            <p className="eyebrow">{flagship.craft.eyebrow}</p>
            <h2 id="craft-h" className="mt-4 max-w-3xl text-4xl sm:text-5xl">
              {flagship.craft.headline}
            </h2>
            <div className="mt-6 grid max-w-4xl gap-6 text-ink/85 md:grid-cols-2">
              {flagship.craft.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ol className="mt-14 grid gap-x-12 gap-y-9 border-t border-antique/40 pt-10 sm:grid-cols-2 lg:grid-cols-3">
              {flagship.craft.items.map((c, i) => (
                <li key={c.key}>
                  <h3 className="font-display text-2xl leading-snug">
                    <span aria-hidden className="mr-2 text-base text-copper">{String(i + 1).padStart(2, "0")}</span>
                    {c.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted">{c.body}</p>
                </li>
              ))}
            </ol>
            <blockquote className="mt-16 max-w-3xl border-l-2 border-antique pl-6 font-display text-3xl leading-snug">
              <span className="eyebrow block font-sans">Our belief</span>
              {flagship.craft.belief}
            </blockquote>
          </Section>

          <Section tone="ivory" id="club-mahindra" labelledBy="cm-h">
            <div className="grid gap-10 md:grid-cols-2 md:items-center">
              <aside aria-label="Current venue" className="paper order-last border border-antique/45 p-7 sm:p-9 md:order-none">
                <p className="eyebrow">Bookable venue</p>
                <p className="mt-3 font-display text-4xl">{o.venue?.name ?? "Club Mahindra Udaipur"}</p>
                {o.eligibility && <p className="mt-4 leading-relaxed">{o.eligibility}</p>}
                <p className="mt-4 text-sm text-muted">Reserve a dated slot online and pay later at the venue.</p>
              </aside>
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
                {bookable && (
                  <Link href={`/book/${o.slug}`} className="btn btn-gold mt-6">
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
            <div className="prose-eti mt-6 max-w-3xl text-ink/85">
              {flagship.audiences.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <p className="mt-6 font-display text-2xl italic text-copper">{flagship.audiences.closer}</p>
            {!flagship.audiences.stats.draft && (
              <dl className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
                {flagship.audiences.stats.items.map(([v, l]) => (
                  <div key={l}>
                    <dt className="text-sm text-muted">{l}</dt>
                    <dd className="font-display text-5xl text-copper">{v}</dd>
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
                <p className="mt-3 text-ink/80">A cinematic mixed-reality walk-through experience by Etihasam.</p>
                <span className="mt-4 inline-block rounded bg-parchment px-2 py-1 ring-1 ring-antique/40 text-xs uppercase tracking-[0.14em] text-copper">Etihasam original experience</span>
              </div>
              <dl className="divide-y divide-antique/30 border-y border-antique/30">
                {flagship.details.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-3">
                    <dt className="text-muted">{k}</dt>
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
