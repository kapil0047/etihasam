import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { brand, centralIdea, original, ourStory } from "@/content/site";
import { PageShell } from "@/components/PageShell";
import { Section } from "@/components/Section";
import { LogoPlaque } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Our Story",
  description: "From a capstone project at NYU to a patent-filed cinematic mixed-reality platform: the story, vision, mission and founders of Etihasam.",
  openGraph: { images: [{ url: "/media/stills/imc-wearing.jpg" }] },
};

export default function OurStoryPage() {
  return (
    <PageShell>
      {/* Hero — real footage still */}
      <header className="relative isolate overflow-hidden bg-deep">
        <Image src="/media/stills/imc-wearing.jpg" alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-deep via-deep/75 to-deep/20" />
        <div className="mx-auto max-w-[1500px] px-5 pb-20 pt-28 sm:px-8 md:pb-28 md:pt-40 lg:px-12">
          <p className="eyebrow">Our story</p>
          <h1 className="mt-5 max-w-3xl text-5xl sm:text-6xl lg:text-7xl">
            The art of bringing <em className="accent">heritage</em> to life.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-text/85">{ourStory.intro}</p>
        </div>
      </header>

      <Section labelledBy="phil-h">
        <div className="grid gap-12 md:grid-cols-[auto_1fr] md:items-center">
          <LogoPlaque size="lg" href={null} />
          <div>
            <p className="eyebrow">Our philosophy</p>
            <h2 id="phil-h" className="mt-4 text-4xl sm:text-5xl">
              {brand.philosophy}
            </h2>
            <p className="mt-5 max-w-2xl text-lg text-muted">{brand.description}</p>
          </div>
        </div>
      </Section>

      {/* The platform */}
      <Section id="platform" tone="char" labelledBy="platform-h">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-20">
          <div>
            <p className="eyebrow">The platform</p>
            <h2 id="platform-h" className="mt-5 text-4xl sm:text-5xl">
              A third eye to see <em className="accent">history.</em>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted">{original.thirdEye.body}</p>
            <p className="mt-4 leading-relaxed text-muted">
              Etihasam&rsquo;s medium is a proprietary, patent-filed cinematic mixed-reality storytelling platform, built for stories that people can physically walk into.
            </p>
          </div>
          <div className="frame-gold relative aspect-[4/3] overflow-hidden rounded-[6px]">
            <Image src="/media/stills/imc-reaching.jpg" alt="A visitor reaches into the story while wearing the Etihasam headset, India Mobile Congress 2023" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </div>
        </div>
        <ul className="mt-16 grid gap-px overflow-hidden rounded-[6px] bg-white/10 md:grid-cols-3">
          {original.pillars.map((p) => (
            <li key={p.key} className="bg-navy-2 p-8">
              <Image src={p.icon} alt="" width={64} height={64} className="h-12 w-auto" />
              <h3 className="mt-5 text-3xl">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-16 grid gap-px overflow-hidden rounded-[6px] bg-white/10 sm:grid-cols-2">
          {ourStory.identities.map(([k, v]) => (
            <div key={k} className="bg-navy p-6">
              <dt className="eyebrow">{k}</dt>
              <dd className="mt-2 font-display text-2xl">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* Vision and mission */}
      <Section id="vision" tone="ivory" labelledBy="vision-h">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <p className="eyebrow">Our vision</p>
            <h2 id="vision-h" className="mt-5 text-4xl leading-[1.1] text-dark sm:text-5xl">
              Aware of our past, conscious of our present, sensible towards our <em className="accent">future.</em>
            </h2>
            <p className="mt-7 text-lg leading-relaxed text-dark/80">{original.vision}</p>
          </div>
          <div>
            <p className="eyebrow">Our mission</p>
            <p className="mt-5 font-display text-2xl text-dark sm:text-3xl">{original.mission.lead}</p>
            <ol className="mt-6 space-y-5">
              {original.mission.points.map((m, i) => (
                <li key={m} className="grid grid-cols-[2.5rem_1fr] gap-2 border-t border-dark/15 pt-5 text-dark/80">
                  <span className="font-display text-2xl italic text-gold-deep">{String(i + 1).padStart(2, "0")}</span>
                  <span className="leading-relaxed">{m}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      {/* The journey and the founders */}
      <section id="journey" aria-labelledby="journey-h" className="on-ivory bg-[#efe9dd] text-dark">
        <div className="mx-auto grid max-w-[1360px] gap-14 px-5 py-20 sm:px-8 md:py-32 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24 lg:px-12">
          <div>
            <p className="eyebrow">The startup journey</p>
            <h2 id="journey-h" className="mt-5 text-5xl text-dark sm:text-6xl">
              From a <em className="accent">capstone project</em> to E-tihasam.
            </h2>
            <h3 className="mt-14 font-sans text-xs font-medium uppercase tracking-[0.2em] text-gold-deep">Founders</h3>
            <ul className="mt-6 space-y-8">
              {original.founders.map((f) => (
                <li key={f.name} className="flex items-start gap-5">
                  <span aria-hidden className="flex size-20 shrink-0 items-center justify-center rounded-full border border-gold-deep/40 bg-ivory font-display text-3xl italic text-gold-deep">
                    {f.initials}
                  </span>
                  <div>
                    <p className="font-display text-3xl text-dark">{f.name}</p>
                    <p className="text-sm uppercase tracking-[0.16em] text-gold-deep">{f.role}</p>
                    <p className="mt-2 leading-relaxed text-dark/75">{f.credential}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <ol className="relative border-l border-gold-deep/30 pl-8">
            {original.journey.map((j, i) => (
              <li key={j.title} className="relative pb-10 last:pb-0" data-reveal>
                <span aria-hidden className="absolute -left-[2.35rem] top-1.5 size-3 rounded-full border border-gold-deep bg-[#efe9dd]" />
                <p className="font-display text-sm italic text-gold-deep">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-1 text-2xl text-dark first-letter:uppercase">{j.title}</h3>
                <p className="mt-2 leading-relaxed text-dark/75">{j.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Section labelledBy="idea-h">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <h2 id="idea-h" className="text-5xl sm:text-6xl">
            History was never meant to remain on a <em className="accent">page.</em>
          </h2>
          <div className="prose-eti text-lg text-muted">
            {centralIdea.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="deep" labelledBy="val-h">
        <h2 id="val-h" className="text-4xl">
          What guides us
        </h2>
        <ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {ourStory.values.map(([k, v]) => (
            <li key={k} className="border-t border-champagne/30 pt-4">
              <p className="font-display text-3xl text-champagne">{k}</p>
              <p className="mt-1 text-muted">{v}</p>
            </li>
          ))}
        </ul>
        <div className="mt-14 flex flex-wrap gap-3">
          <Link href="/experiences/the-legacy-of-maharana" className="btn btn-gold">
            The Legacy of Maharana
          </Link>
          <Link href="/partnerships" className="btn btn-ghost">
            Partner with us
          </Link>
        </div>
      </Section>
    </PageShell>
  );
}
