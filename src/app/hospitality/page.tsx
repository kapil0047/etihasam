import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/db";
import { listOfferings } from "@/lib/catalog";
import { config } from "@/lib/config";
import { PageHero, PageShell } from "@/components/PageShell";
import { PlaceholderNote } from "@/components/Section";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Hotels & Exclusive Services",
  description: "Hospitality venues where guests can experience Etihasam, and the services our team can arrange around a visit.",
};

export default async function HospitalityPage() {
  const offers = await listOfferings(db, { kinds: ["hotel", "service"], statuses: ["published"] });
  const hotels = offers.filter((o) => o.kind === "hotel");
  const services = offers.filter((o) => o.kind === "service");
  const h = config.hospitality;

  const Card = ({ o }: { o: (typeof offers)[number] }) => {
    const isS7 = o.slug === "s7-hospitality";
    return (
      <li id={o.slug} className="grid gap-6 border-t border-white/10 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:gap-10">
        <div className="relative aspect-[4/3] overflow-hidden rounded-md">
          <Image src={o.image} alt={o.imageAlt} fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" />
          <PlaceholderNote />
        </div>
        <div>
          <p className="eyebrow">
            {o.location ?? "Service area to be confirmed"} {o.isDemo && <span className="demo-tag ml-2">Demo</span>}
          </p>
          <h3 className="mt-3 text-4xl">{isS7 ? h.displayName : o.title}</h3>
          {isS7 && h.attribution && <p className="mt-1 text-sm text-stone">{h.attribution}</p>}
          <p className="mt-4 text-ivory/85">{o.summary}</p>
          <p className="mt-4 text-sm text-stone">Availability is confirmed by the team after your enquiry. Experience slots do not include accommodation.</p>
          <Link href={`/enquire?offering=${o.slug}`} className="btn btn-gold mt-6">
            Enquire
          </Link>
        </div>
      </li>
    );
  };

  return (
    <PageShell>
      <PageHero
        eyebrow="Hotels, venues & exclusive services"
        title="Where the stories are staged."
        intro="Hospitality settings where guests can experience Etihasam, and the services our team can arrange around a visit."
        image="/images/placeholders/lantern-dining.jpg"
      />
      <section aria-labelledby="venues-h" className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8">
        <h2 id="venues-h" className="text-4xl">
          Venues
        </h2>
        <ul className="mt-6">
          <li className="grid gap-6 border-t border-white/10 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:gap-10">
            <div className="relative aspect-[4/3] overflow-hidden rounded-md">
              <Image src="/images/placeholders/resort-courtyard.jpg" alt="Placeholder: Club Mahindra Udaipur" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" />
              <PlaceholderNote />
            </div>
            <div>
              <p className="eyebrow">Udaipur, Rajasthan</p>
              <h3 className="mt-3 text-4xl">Club Mahindra Udaipur</h3>
              <p className="mt-4 text-ivory/85">
                The Legacy of Maharana was launched here exclusively for Club Mahindra members. Guests encounter the story of Maharana Pratap through Etihasam&apos;s walk-through cinematic
                mixed-reality format.
              </p>
              <p className="mt-4 text-sm text-stone">Online booking covers the experience only. Resort stays are arranged with Club Mahindra.</p>
              <Link href="/book/the-legacy-of-maharana" className="btn btn-gold mt-6">
                Check available slots
              </Link>
            </div>
          </li>
          {hotels.map((o) => (
            <Card key={o.slug} o={o} />
          ))}
        </ul>
      </section>
      <section aria-labelledby="svc-h" className="bg-char">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8">
          <h2 id="svc-h" className="text-4xl">
            Exclusive services
          </h2>
          <ul className="mt-6">
            {services.map((o) => (
              <Card key={o.slug} o={o} />
            ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
