import type { Metadata } from "next";
import { partnerships } from "@/content/site";
import { PageHero, PageShell } from "@/components/PageShell";
import { Section } from "@/components/Section";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export const metadata: Metadata = { title: "Partnerships", description: partnerships.intro };

export default function PartnershipsPage() {
  const active = partnerships.sectors.filter((s) => s.status === "active");
  const soon = partnerships.sectors.filter((s) => s.status === "coming-soon");
  return (
    <PageShell>
      <PageHero eyebrow="Partnerships" title={partnerships.headline} intro={partnerships.intro} image="/images/placeholders/chhatri-dusk.jpg" />
      <Section labelledBy="act-h">
        <h2 id="act-h" className="text-4xl">
          Active partnerships
        </h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {active.map((s) => (
            <li key={s.name} className="rounded-md border border-gold/40 bg-char-2 p-7">
              <p className="eyebrow">Active</p>
              <h3 className="mt-2 text-3xl">{s.name}</h3>
              <p className="mt-3 text-ivory/80">{s.body}</p>
            </li>
          ))}
        </ul>
        <h2 className="mt-16 text-4xl">Coming soon</h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {soon.map((s) => (
            <li key={s.name} className="rounded-md border border-white/10 p-7">
              <p className="text-xs uppercase tracking-[0.18em] text-stone">Coming soon</p>
              <h3 className="mt-2 text-3xl">{s.name}</h3>
              <p className="mt-3 text-ivory/70">{s.body}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section tone="ivory" id="enquire" labelledBy="pe-h">
        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="eyebrow">Partner with us</p>
            <h2 id="pe-h" className="mt-4 text-5xl text-ink">
              Start a conversation.
            </h2>
            <p className="mt-4 text-ink/80">Tell us about your organisation, venue or idea. We will reply on the mobile number you provide.</p>
          </div>
          <EnquiryForm kind="partnership" />
        </div>
      </Section>
    </PageShell>
  );
}
