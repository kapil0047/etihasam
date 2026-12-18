import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { brand, centralIdea, original, ourStory } from "@/content/site";
import { PageHero, PageShell } from "@/components/PageShell";
import { Section } from "@/components/Section";
import { LogoPlaque } from "@/components/Logo";
import { FloralRule } from "@/components/Ornaments";

export const metadata: Metadata = {
  title: "Our Story",
  description: "From a capstone project at NYU to a patent-filed cinematic mixed-reality platform: the story, vision, mission, founders and philosophy of Etihasam, a brand of Artflix Private Limited.",
  openGraph: { images: [{ url: "/media/stills/imc-wearing.jpg" }] },
};

export default function OurStoryPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Our story"
        title={
          <>
            The art of bringing <em className="accent">heritage</em> to life.
          </>
        }
        intro={`${ourStory.intro} ${brand.name} is a brand of ${brand.company}.`}
        image="/media/stills/imc-wearing.jpg"
        imageAlt="A visitor is fitted with the Etihasam headset at India Mobile Congress 2023"
        caption="Fitting the headset at India Mobile Congress, 2023."
      />

      {/* About Etihasam */}
      <Section id="about" labelledBy="about-h">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-20">
          <div>
            <p className="eyebrow">About Etihasam</p>
            <h2 id="about-h" className="mt-5 text-4xl sm:text-5xl">
              A third eye to see <em className="accent">history.</em>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-ink/85">{original.thirdEye.body}</p>
            <p className="mt-4 leading-relaxed text-muted">
              Etihasam&rsquo;s medium is a proprietary, patent-filed cinematic mixed-reality storytelling platform, built for stories that people can physically walk into.
            </p>
          </div>
          <figure>
            <div className="plate relative aspect-[4/3] overflow-hidden">
              <Image src="/media/stills/imc-reaching.jpg" alt="A visitor reaches into the story while wearing the Etihasam headset, India Mobile Congress 2023" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <figcaption className="caption mt-3">Reaching into the story, India Mobile Congress, 2023.</figcaption>
          </figure>
        </div>
        <dl className="mt-16 grid border-t border-antique/40 sm:grid-cols-2">
          {ourStory.identities.map(([k, v]) => (
            <div key={k} className="border-b border-antique/30 py-5 sm:odd:pr-8 sm:even:pl-8">
              <dt className="eyebrow !text-[0.78rem]">{k}</dt>
              <dd className="mt-1 font-display text-2xl">{v}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {original.pillars.map((p) => (
            <li key={p.key} className="border-t border-antique/50 pt-7">
              <Image src={p.icon} alt="" width={64} height={64} className="h-11 w-auto" />
              <h3 className="mt-5 text-3xl">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Vision and mission */}
      <Section id="vision" tone="char" labelledBy="vision-h">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <p className="eyebrow">Our vision</p>
            <h2 id="vision-h" className="mt-5 text-4xl leading-[1.1] sm:text-5xl">
              Aware of our past, conscious of our present, sensible towards our <em className="accent">future.</em>
            </h2>
            <p className="mt-7 text-lg leading-relaxed text-ink/85">{original.vision}</p>
          </div>
          <div>
            <p className="eyebrow">Our mission</p>
            <p className="mt-5 font-display text-2xl sm:text-3xl">{original.mission.lead}</p>
            <ol className="mt-6 space-y-5">
              {original.mission.points.map((m, i) => (
                <li key={m} className="grid grid-cols-[2.5rem_1fr] gap-2 border-t border-antique/40 pt-5 text-ink/85">
                  <span className="font-display text-2xl italic text-copper">{String(i + 1).padStart(2, "0")}</span>
                  <span className="leading-relaxed">{m}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      {/* Founders and the journey */}
      <Section id="founders" labelledBy="journey-h">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
          <div>
            <p className="eyebrow">Founders</p>
            <h2 id="journey-h" className="mt-5 text-5xl sm:text-6xl">
              From a <em className="accent">capstone project</em> to E-tihasam.
            </h2>
            <ul className="mt-12 space-y-8">
              {original.founders.map((f) => (
                <li key={f.name} className="flex items-start gap-5">
                  <span aria-hidden className="flex size-20 shrink-0 items-center justify-center rounded-full border border-antique/60 bg-parchment font-display text-3xl italic text-copper">
                    {f.initials}
                  </span>
                  <div>
                    <p className="font-display text-3xl">{f.name}</p>
                    <p className="text-sm uppercase tracking-[0.16em] text-copper">{f.role}</p>
                    <p className="mt-2 leading-relaxed text-ink/80">{f.credential}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-muted">Founder portraits to follow.</p>
          </div>
          <ol className="relative border-l border-antique/50 pl-8" aria-label="The startup journey">
            {original.journey.map((j, i) => (
              <li key={j.title} className="relative pb-10 last:pb-0" data-reveal>
                <span aria-hidden className="absolute -left-[2.35rem] top-1.5 size-3 rounded-full border border-antique bg-ivory" />
                <p className="font-display text-sm italic text-copper">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-1 text-2xl first-letter:uppercase">{j.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/80">{j.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Brand philosophy */}
      <Section id="philosophy" tone="char" labelledBy="phil-h">
        <div className="grid gap-12 md:grid-cols-[auto_1fr] md:items-center md:gap-16">
          <LogoPlaque size="lg" href={null} />
          <div>
            <p className="eyebrow">Brand philosophy</p>
            <h2 id="phil-h" className="mt-4 text-4xl sm:text-5xl">
              {brand.philosophy}
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/85">{brand.description}</p>
          </div>
        </div>
        <FloralRule centered className="my-16" />
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <h3 className="text-4xl leading-[1.08] sm:text-5xl">
            History was never meant to remain on a <em className="accent">page.</em>
          </h3>
          <div className="prose-eti text-lg leading-relaxed text-ink/85">
            {centralIdea.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <h3 className="mt-20 text-3xl">What guides us</h3>
        <ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {ourStory.values.map(([k, v]) => (
            <li key={k} className="border-t border-antique/45 pt-4">
              <p className="font-display text-3xl text-copper">{k}</p>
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
          <Link href="/contact" className="btn btn-ghost">
            Contact us
          </Link>
        </div>
      </Section>
    </PageShell>
  );
}
