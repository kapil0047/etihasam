import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { getAvailability } from "@/lib/availability";
import { formatPrice, getOffering } from "@/lib/catalog";
import { tzLabel } from "@/lib/time";
import { SiteHeader } from "@/components/SiteHeader";
import { BookingFlow } from "@/components/booking/BookingFlow";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const o = await getOffering(db, (await params).slug);
  return { title: o ? `Check slots — ${o.title}` : "Check slots", robots: { index: false } };
}

/** Lightweight booking route: no gallery/3D code is imported here. */
export default async function BookPage({ params }: Props) {
  const { slug } = await params;
  const o = await getOffering(db, slug);
  if (!o || o.status !== "published" || o.bookingMode !== "slots" || !o.venue) notFound();
  const a = await getAvailability(db, o.id, o.venue.id, { days: 14 });
  const isDemoSchedule = a!.days.some((d) => d.slots.length > 0);
  return (
    <>
      <SiteHeader />
      <main id="main" className="min-h-dvh bg-ivory text-ink on-ivory">
        <div className="mx-auto max-w-[760px] px-5 pb-10 pt-8 sm:px-8 sm:pt-12">
          <Link href={o.kind === "experience" ? `/experiences/${o.slug}` : `/wildlife-packages#${o.slug}`} className="text-sm text-ink/70 underline">
            ← {o.title}
          </Link>
          <p className="eyebrow mt-6">Check available slots</p>
          <h1 className="mt-2 text-4xl sm:text-5xl">{o.title}</h1>
          <p className="mt-2 text-ink/75">
            {o.venue.name} · {o.venue.city}
            {o.isDemo && <span className="demo-tag ml-2">Demo</span>}
          </p>
          {o.eligibility && (
            <p className="mt-4 rounded-lg border-l-4 border-gold-deep bg-ivory-2 px-4 py-3 text-sm">
              <strong>Eligibility:</strong> {o.eligibility}
            </p>
          )}
          {isDemoSchedule && process.env.DEMO_CONTENT !== "false" && (
            <p className="mt-3 text-xs text-[#7a5c27]">Development: the schedule shown is seeded demo data, hidden when DEMO_CONTENT=false.</p>
          )}
          <div className="mt-8">
            <BookingFlow
              offering={{
                slug: o.slug,
                title: o.title,
                venue: o.venue.name,
                eligibility: o.eligibility,
                duration: o.duration,
                maxPartySize: o.maxPartySize,
                price: formatPrice(o),
                isDemo: o.isDemo,
              }}
              initial={{ timezone: a!.timezone, tzLabel: tzLabel(a!.timezone), days: a!.days }}
            />
          </div>
          <p className="mt-10 text-xs text-ink/60">
            Reserve online, pay later. No card details are requested. Prefer to talk to us?{" "}
            <Link className="underline" href={`/enquire?offering=${o.slug}`}>
              Send an enquiry
            </Link>
            .
          </p>
        </div>
      </main>
    </>
  );
}
