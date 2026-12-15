import type { Metadata } from "next";
import { brand } from "@/content/site";
import { config } from "@/lib/config";
import { PageShell } from "@/components/PageShell";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export const metadata: Metadata = { title: "Contact", description: `Contact ${brand.name}, a brand of ${brand.company}.` };
export const dynamic = "force-dynamic";

export default function ContactPage() {
  const c = config.contact;
  return (
    <PageShell>
      <div className="bg-ivory text-ink on-ivory">
        <div className="mx-auto grid max-w-[1100px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1fr_1.2fr] md:py-20">
          <div>
            <p className="eyebrow">Contact</p>
            <h1 className="mt-3 text-5xl">Get in touch.</h1>
            <p className="mt-4 text-ink/80">
              {brand.name} is a brand of {brand.company}.
            </p>
            <dl className="mt-6 space-y-3 text-sm">
              {c.email && (
                <div>
                  <dt className="font-semibold">Email</dt>
                  <dd>
                    <a className="underline" href={`mailto:${c.email}`}>
                      {c.email}
                    </a>
                  </dd>
                </div>
              )}
              {c.phone && (
                <div>
                  <dt className="font-semibold">Phone</dt>
                  <dd>{c.phone}</dd>
                </div>
              )}
              {c.address && (
                <div>
                  <dt className="font-semibold">Address</dt>
                  <dd>{c.address}</dd>
                </div>
              )}
              {!c.email && !c.phone && <p className="text-ink/60">Direct contact details will be published shortly. Please use the form.</p>}
            </dl>
            <p className="mt-8 text-sm text-ink/70">
              Already booked? <a className="underline" href="/booking/find">Find or cancel your booking</a>.
            </p>
          </div>
          <EnquiryForm kind="general" showPartySize={false} />
        </div>
      </div>
    </PageShell>
  );
}
