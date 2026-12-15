import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, PageShell } from "@/components/PageShell";

export const metadata: Metadata = { title: "Careers" };

export default function CareersPage() {
  return (
    <PageShell>
      <PageHero eyebrow="Careers" title="Storytellers, artists and makers." intro="There are no open roles listed at the moment. If you would like to work with Etihasam, introduce yourself through the contact page." />
      <div className="mx-auto max-w-[1440px] px-5 pb-24 sm:px-8">
        <Link href="/contact" className="btn btn-gold">
          Contact us
        </Link>
      </div>
    </PageShell>
  );
}
