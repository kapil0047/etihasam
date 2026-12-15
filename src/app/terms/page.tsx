import type { Metadata } from "next";
import { brand, legalDraftNotice } from "@/content/site";
import { PageHero, PageShell } from "@/components/PageShell";

export const metadata: Metadata = { title: "Terms of use", robots: { index: false } };

export default function Page() {
  return (
    <PageShell>
      <PageHero eyebrow={brand.company} title="Terms of use" />
      <article className="prose-eti mx-auto max-w-2xl px-5 pb-24 text-ivory/85">
        <p className="rounded-md border border-warn/50 px-4 py-3 text-sm text-warn">{legalDraftNotice}</p>
        <p>Online reservations hold places in a dated slot; payment is taken later at the venue where a price applies. Eligibility conditions shown before booking apply on arrival. You can cancel through the link in your confirmation message.</p>
      </article>
    </PageShell>
  );
}
