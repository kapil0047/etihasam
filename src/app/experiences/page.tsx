import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/db";
import { listOfferings } from "@/lib/catalog";
import { PageHero, PageShell } from "@/components/PageShell";
import { PlaceholderNote, Section } from "@/components/Section";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Experiences",
  description: "Stories that take you beyond the ordinary. Cinematic mixed-reality experiences by Etihasam.",
};

export default async function ExperiencesPage() {
  const all = await listOfferings(db, { kinds: ["experience"] });
  const available = all.filter((o) => o.status === "published");
  const upcoming = all.filter((o) => o.status === "upcoming");
  return (
    <PageShell bookBar bookNote="The Legacy of Maharana">
      <PageHero eyebrow="Experiences" title="Stories that take you beyond the ordinary." image="/images/placeholders/stone-passage.jpg" />
      <Section labelledBy="avail-h">
        <h2 id="avail-h" className="text-4xl">
          Available now
        </h2>
        <ul className="mt-10 space-y-16">
          {available.map((o) => (
            <li key={o.slug} className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-center">
              <Link href={`/experiences/${o.slug}`} className="relative block aspect-[16/10] overflow-hidden rounded-md">
                <Image src={o.image} alt={o.imageAlt} fill sizes="(min-width:768px) 56vw, 100vw" className="object-cover" />
                <PlaceholderNote />
              </Link>
              <div>
                <p className="eyebrow">
                  Screening now · {o.venue?.name} {o.isDemo && <span className="demo-tag ml-2">Demo</span>}
                </p>
                <h3 className="mt-3 text-5xl">{o.title}</h3>
                {o.subtitle && <p className="mt-2 font-display text-2xl italic text-gold-light">{o.subtitle}</p>}
                <p className="mt-4 text-ivory/85">{o.summary}</p>
                {o.eligibility && (
                  <p className="mt-4 border-l border-gold/50 pl-4 text-sm">
                    <span className="text-stone">Eligibility: </span>
                    {o.eligibility}
                  </p>
                )}
                <div className="mt-7 flex flex-wrap gap-3">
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
                    Read the story
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Section>
      <Section tone="char" labelledBy="up-h">
        <h2 id="up-h" className="text-4xl">
          Upcoming
        </h2>
        {upcoming.length === 0 ? (
          <p className="mt-4 max-w-xl text-ivory/75">New stories are in development. Announcements will appear in the Journal.</p>
        ) : (
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((o) => (
              <li key={o.slug}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-md opacity-80">
                  <Image src={o.image} alt={o.imageAlt} fill sizes="(min-width:1024px) 30vw, 50vw" className="object-cover grayscale-[40%]" />
                  <PlaceholderNote />
                </div>
                <p className="eyebrow mt-4">
                  Coming soon {o.isDemo && <span className="demo-tag ml-2">Demo</span>}
                </p>
                <h3 className="mt-2 text-3xl">{o.title}</h3>
                <p className="mt-2 text-sm text-ivory/75">{o.summary}</p>
                <Link href={`/enquire?offering=${o.slug}`} className="mt-4 inline-block text-gold-light underline">
                  Register interest
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </PageShell>
  );
}
