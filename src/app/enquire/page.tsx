import type { Metadata } from "next";
import { db } from "@/db";
import { getOffering, listOfferings } from "@/lib/catalog";
import { config } from "@/lib/config";
import { PageShell } from "@/components/PageShell";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Enquire", robots: { index: false } };

type Props = { searchParams: Promise<{ offering?: string }> };

export default async function EnquirePage({ searchParams }: Props) {
  const { offering } = await searchParams;
  const o = offering ? await getOffering(db, offering) : null;
  const all = await listOfferings(db);
  const title = o ? (o.slug === "s7-hospitality" ? config.hospitality.displayName : o.title) : undefined;
  const topic = !o && offering === "wildlife" ? "Wildlife packages" : undefined;
  return (
    <PageShell>
      <div className="bg-ivory text-ink on-ivory">
        <div className="mx-auto grid max-w-[1100px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1fr_1.2fr] md:py-20">
          <div>
            <p className="eyebrow">Enquiry</p>
            <h1 className="mt-3 text-5xl">{title ? `Enquire about ${title}` : topic ? `Enquire about ${topic.toLowerCase()}` : "Send us an enquiry"}</h1>
            <p className="mt-4 text-ink/80">
              An enquiry is a message to the Etihasam team. It does not reserve a place. We reply on your mobile number to confirm what is possible.
            </p>
            {o?.eligibility && (
              <p className="mt-6 rounded-md bg-ivory-2 px-4 py-3 text-sm">
                <strong>Eligibility:</strong> {o.eligibility}
              </p>
            )}
          </div>
          <EnquiryForm
            kind="offering"
            offeringSlug={o?.slug}
            offeringTitle={title}
            topic={topic}
            choices={o ? undefined : all.filter((x) => x.kind !== "experience" || x.status === "upcoming").map((x) => ({ slug: x.slug, title: x.slug === "s7-hospitality" ? config.hospitality.displayName : x.title }))}
          />
        </div>
      </div>
    </PageShell>
  );
}
