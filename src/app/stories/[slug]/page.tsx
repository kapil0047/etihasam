import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { getGalleryItems } from "@/lib/gallery";
import { SiteHeader } from "@/components/SiteHeader";
import { StoryDetail } from "@/components/home/StoryDetail";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const items = await getGalleryItems(db);
  const it = items.find((i) => i.slug === slug);
  if (!it) return {};
  return {
    title: it.title,
    description: it.summary.slice(0, 160),
    openGraph: { title: `${it.title} · Etihasam`, description: it.summary.slice(0, 160), images: [{ url: it.image }] },
    alternates: { canonical: `/stories/${slug}` },
  };
}

/** Direct, shareable URL for a selected story (works without JavaScript). */
export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  const items = await getGalleryItems(db);
  const index = items.findIndex((i) => i.slug === slug);
  if (index < 0) notFound();
  const prev = items[(index - 1 + items.length) % items.length];
  const next = items[(index + 1) % items.length];
  return (
    <>
      <SiteHeader />
      <main id="main" className="night min-h-dvh bg-navy">
        <StoryDetail
          item={items[index]}
          index={index}
          total={items.length}
          titleId="story-title"
          nav={{ kind: "links", prevHref: `/stories/${prev.slug}`, nextHref: `/stories/${next.slug}`, closeHref: `/#gallery` }}
        />
      </main>
    </>
  );
}
