import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { journal } from "@/content/site";
import { PageHero, PageShell } from "@/components/PageShell";

export const metadata: Metadata = { title: "Journal", description: "Stories, insights, announcements, press and media from Etihasam." };

export default function JournalPage() {
  const posts = journal.filter((p) => !p.draft);
  return (
    <PageShell>
      <PageHero eyebrow="Journal" title="Stories, insights and announcements." />
      <section className="mx-auto max-w-[1440px] px-5 pb-24 sm:px-8">
        {posts.length === 0 ? (
          <p className="max-w-xl text-lg text-ivory/80">The first Journal entries are being prepared. Press and media enquiries are welcome through the contact page.</p>
        ) : (
          <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/journal/${p.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                    <Image src={p.image} alt="" fill sizes="(min-width:1024px) 30vw, 50vw" className="object-cover" />
                  </div>
                  <p className="mt-4 text-sm text-stone">{p.date}</p>
                  <h2 className="mt-1 text-3xl group-hover:text-gold-light">{p.title}</h2>
                  <p className="mt-2 text-ivory/75">{p.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageShell>
  );
}
