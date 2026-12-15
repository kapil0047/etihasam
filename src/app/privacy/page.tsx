import type { Metadata } from "next";
import { brand, legalDraftNotice } from "@/content/site";
import { PageHero, PageShell } from "@/components/PageShell";

export const metadata: Metadata = { title: "Privacy policy", robots: { index: false } };

export default function Page() {
  return (
    <PageShell>
      <PageHero eyebrow={brand.company} title="Privacy policy" />
      <article className="prose-eti mx-auto max-w-2xl px-5 pb-24 text-ivory/85">
        <p className="rounded-md border border-warn/50 px-4 py-3 text-sm text-warn">{legalDraftNotice}</p>
        <p>We collect the mobile number, optional name and booking or enquiry details you give us, to verify your number, manage your reservation, send confirmations and reminders, and reply to enquiries. We do not sell personal data. Mobile numbers are not shown in public pages, analytics or ordinary logs.</p><p>To ask about or delete your data, contact us through the contact page.</p>
      </article>
    </PageShell>
  );
}
