import type { Metadata } from "next";
import Link from "next/link";
import { partnerships } from "@/content/site";
import { PageHero, PageShell } from "@/components/PageShell";
import { Section } from "@/components/Section";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export const metadata: Metadata = {
  title: "Partnerships",
  description: partnerships.intro,
};

export default function PartnershipsPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Partnerships"
        title={
          <>
            Partner with <em className="accent">Etihasam.</em>
          </>
        }
        intro={partnerships.intro}
      />
      <Section labelledBy="sectors-h">
        <h2 id="sectors-h" className="sr-only">
          Partner sectors
        </h2>
        <ol className="divide-y divide-antique/30 border-y border-antique/40">
          {partnerships.sectors.map((s, i) => (
            <li key={s.name} className="grid gap-3 py-8 md:grid-cols-[3.5rem_1fr_1.2fr_auto] md:items-baseline md:gap-8">
              <span aria-hidden className="font-display text-2xl italic text-copper">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-3xl sm:text-4xl">{s.name}</h3>
              <p className="leading-relaxed text-ink/80">{s.body}</p>
              <p className={`text-xs uppercase tracking-[0.18em] ${s.status === "active" ? "text-burgundy" : "text-muted"}`}>{s.status === "active" ? "Active" : "Coming soon"}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted">
          The Legacy of Maharana is currently offered at Club Mahindra Udaipur, exclusively for its members.{" "}
          <Link href="/experiences/the-legacy-of-maharana" className="underline decoration-antique/60 hover:text-burgundy">
            Read the story
          </Link>
          .
        </p>
      </Section>
      <Section tone="char" id="enquire" labelledBy="pe-h">
        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16">
          <div>
            <p className="eyebrow">Start a conversation</p>
            <h2 id="pe-h" className="mt-4 text-5xl">
              Bring a story to your <em className="accent">place.</em>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/85">Tell us about your organisation, venue or idea. We will reply on the mobile number you provide.</p>
            <p className="mt-4 max-w-md text-sm text-muted">This sends a partnership enquiry to the Etihasam team. It is not a booking.</p>
          </div>
          <EnquiryForm kind="partnership" />
        </div>
      </Section>
    </PageShell>
  );
}
