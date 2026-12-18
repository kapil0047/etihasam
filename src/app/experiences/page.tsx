import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/db";
import { listOfferings } from "@/lib/catalog";
import { brand } from "@/content/site";
import { PageHero, PageShell } from "@/components/PageShell";
import { PlaceholderNote, Section } from "@/components/Section";
import { ArrowRight } from "@/components/Ornaments";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Experiences",
  description: "Stories that take you beyond the ordinary. Cinematic mixed-reality experiences by Etihasam, led by The Legacy of Maharana.",
};

const isPlaceholder = (src: string) => src.includes("/placeholders/");

export default async function ExperiencesPage() {
  const all = await listOfferings(db, { kinds: ["experience"] });
  const available = all.filter((o) => o.status === "published");
  const upcoming = all.filter((o) => o.status === "upcoming");
  return (
    <PageShell bookBar bookNote="The Legacy of Maharana">
      <PageHero
        eyebrow="Experiences"
        title={
          <>
            Stories that take you beyond the <em className="accent">ordinary.</em>
          </>
        }
        intro={brand.description}
      />

      {/* All experiences */}
      <Section labelledBy="all-h">
        <p className="eyebrow">Index</p>
        <h2 id="all-h" className="mt-4 text-4xl sm:text-5xl">
          All experiences
        </h2>
        <ol className="mt-10 divide-y divide-antique/30 border-y border-antique/30">
          {[...available, ...upcoming].map((o, i) => (
            <li key={o.slug}>
              <Link href={o.status === "published" ? `/experiences/${o.slug}` : `/enquire?offering=${o.slug}`} className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 py-5 sm:grid-cols-[3.5rem_1fr_auto]">
                <span aria-hidden className="font-display text-2xl italic text-copper">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block font-display text-3xl leading-tight group-hover:text-burgundy sm:text-4xl">{o.title}</span>
                  {o.subtitle && <span className="mt-1 block text-muted">{o.subtitle}</span>}
                </span>
                <span className={`text-xs uppercase tracking-[0.16em] ${o.status === "published" ? "text-burgundy" : "text-muted"}`}>
                  {o.status === "published" ? `Screening now${o.venue ? ` · ${o.venue.name}` : ""}` : "Coming soon"}
                  {o.isDemo && <span className="demo-tag ml-2">Demo</span>}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      {/* The Legacy of Maharana (and any other experience screening now) */}
      {available.map((o) => (
        <section key={o.slug} aria-labelledby={`${o.slug}-h`} className="paper border-y border-antique/35">
          <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-20 sm:px-8 md:grid-cols-[1.25fr_1fr] md:items-center md:py-28 lg:gap-16 lg:px-12">
            <figure>
              <Link href={`/experiences/${o.slug}`} className="plate relative block aspect-[16/10] overflow-hidden">
                <Image src={o.image} alt={o.imageAlt} fill sizes="(min-width:768px) 56vw, 100vw" className="object-cover object-[40%_center]" />
                {isPlaceholder(o.image) && <PlaceholderNote />}
              </Link>
            </figure>
            <div>
              <p className="eyebrow">
                Screening now · {o.venue?.name} {o.isDemo && <span className="demo-tag ml-2">Demo</span>}
              </p>
              <h2 id={`${o.slug}-h`} className="mt-4 text-5xl leading-[1.02] sm:text-6xl">
                {o.title}
              </h2>
              {o.subtitle && <p className="mt-3 font-display text-2xl italic text-ink/80">{o.subtitle}</p>}
              <p className="mt-5 text-lg leading-relaxed text-ink/85">{o.summary}</p>
              {o.eligibility && (
                <p className="mt-5 border-l-2 border-antique/60 pl-4 text-sm">
                  <span className="font-semibold">Who can book: </span>
                  {o.eligibility}
                </p>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                {o.bookingMode === "slots" ? (
                  <Link href={`/book/${o.slug}`} className="btn btn-gold">
                    Check available slots
                  </Link>
                ) : (
                  <Link href={`/enquire?offering=${o.slug}`} className="btn btn-gold">
                    Enquire
                  </Link>
                )}
                <Link href={`/experiences/${o.slug}`} className="btn btn-ghost">
                  Explore the story <ArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* Upcoming experiences */}
      <Section labelledBy="up-h">
        <p className="eyebrow">In development</p>
        <h2 id="up-h" className="mt-4 text-4xl sm:text-5xl">
          Upcoming experiences
        </h2>
        {upcoming.length === 0 ? (
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/80">New stories are in development. Announcements will appear in the Journal.</p>
        ) : (
          <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((o) => (
              <li key={o.slug}>
                <div className="plate relative aspect-[4/3] overflow-hidden">
                  <Image src={o.image} alt={o.imageAlt} fill sizes="(min-width:1024px) 30vw, 50vw" className="object-cover sepia-[0.25]" />
                  {isPlaceholder(o.image) && <PlaceholderNote />}
                </div>
                <p className="eyebrow mt-5">
                  Coming soon {o.isDemo && <span className="demo-tag ml-2">Demo</span>}
                </p>
                <h3 className="mt-2 text-3xl">{o.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/80">{o.summary}</p>
                <Link href={`/enquire?offering=${o.slug}`} className="btn-link mt-2">
                  Register interest
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link href="/journal" className="btn-link mt-8">
          Read the Journal <ArrowRight />
        </Link>
      </Section>
    </PageShell>
  );
}
