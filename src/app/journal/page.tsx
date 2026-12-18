import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { journal, journalSections } from "@/content/site";
import { PageHero, PageShell } from "@/components/PageShell";
import { ArrowRight } from "@/components/Ornaments";

export const metadata: Metadata = { title: "Journal", description: "Stories, insights, announcements, press and media from Etihasam." };

export default function JournalPage() {
  const posts = journal.filter((p) => !p.draft);
  return (
    <PageShell>
      <PageHero
        eyebrow="Journal"
        title={
          <>
            Stories, insights and <em className="accent">announcements.</em>
          </>
        }
        intro="Notes from the making of Etihasam's experiences, news of new stories and venues, and material for press and media."
      />
      <nav aria-label="Journal sections" className="border-b border-antique/30">
        <ul className="mx-auto flex max-w-[1360px] gap-x-8 gap-y-1 overflow-x-auto px-5 py-3 sm:px-8 lg:px-12">
          {journalSections.map((s) => (
            <li key={s.key} className="shrink-0">
              <a href={`#${s.key}`} className="inline-flex min-h-[44px] items-center text-ink/85 hover:text-burgundy">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mx-auto max-w-[1360px] px-5 pb-24 sm:px-8 lg:px-12">
        {journalSections.map((s) => {
          const list = posts.filter((p) => p.section === s.key);
          return (
            <section key={s.key} id={s.key} aria-labelledby={`${s.key}-h`} className="scroll-mt-32 border-b border-antique/25 py-14 last:border-b-0 md:py-20">
              <div className="grid gap-6 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
                <div>
                  <h2 id={`${s.key}-h`} className="text-4xl sm:text-5xl">
                    {s.title}
                  </h2>
                  <p className="mt-3 text-lg text-muted">{s.body}</p>
                </div>
                {list.length === 0 ? (
                  <div className="md:pt-3">
                    <p className="caption">No entries published yet.</p>
                    {s.key === "press" && (
                      <Link href="/contact" className="btn-link mt-3">
                        Media enquiries <ArrowRight />
                      </Link>
                    )}
                  </div>
                ) : (
                  <ul className="grid gap-10 sm:grid-cols-2">
                    {list.map((p) => (
                      <li key={p.slug}>
                        <Link href={`/journal/${p.slug}`} className="group block">
                          <span className="plate relative block aspect-[4/3] overflow-hidden">
                            <Image src={p.image} alt="" fill sizes="(min-width:1024px) 28vw, 50vw" className="object-cover" />
                          </span>
                          {p.date && <span className="mt-4 block text-sm text-muted">{p.date}</span>}
                          <span className="mt-1 block font-display text-3xl leading-tight group-hover:text-burgundy">{p.title}</span>
                          <span className="mt-2 block text-ink/80">{p.excerpt}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </PageShell>
  );
}
