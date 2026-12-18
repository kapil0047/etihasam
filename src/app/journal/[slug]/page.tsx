import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { journal } from "@/content/site";
import { PageHero, PageShell } from "@/components/PageShell";

type Props = { params: Promise<{ slug: string }> };
const published = () => journal.filter((p) => !p.draft);

export function generateStaticParams() {
  return published().map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = published().find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.excerpt, openGraph: { images: [{ url: p.image }] } } : {};
}

export default async function JournalPost({ params }: Props) {
  const { slug } = await params;
  const p = published().find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <PageShell>
      <PageHero eyebrow={p.date} title={p.title} image={p.image} />
      <article className="prose-eti mx-auto max-w-2xl px-5 py-16 text-lg leading-relaxed text-ink/85">
        {p.body.map((x) => (
          <p key={x}>{x}</p>
        ))}
      </article>
    </PageShell>
  );
}
