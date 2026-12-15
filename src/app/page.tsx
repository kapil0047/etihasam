import Image from "next/image";
import Link from "next/link";
import { db } from "@/db";
import { getGalleryItems } from "@/lib/gallery";
import { listOfferings } from "@/lib/catalog";
import { config } from "@/lib/config";
import { flagship, howItWorks, original, partnerships } from "@/content/site";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StickyBookBar } from "@/components/StickyBookBar";
import { CinematicStory } from "@/components/home/CinematicStory";
import { HomeStage } from "@/components/home/HomeStage";
import { StaticRing } from "@/components/home/StaticRing";
import { HowItWorks } from "@/components/home/HowItWorks";
import { VideoFeature } from "@/components/home/VideoFeature";
import { Section } from "@/components/Section";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export const dynamic = "force-dynamic";

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="placeholder-tag">{children}</span>;
}

export default async function Home() {
  const [items, offers] = await Promise.all([getGalleryItems(db), listOfferings(db)]);
  const fl = offers.find((o) => o.slug === flagship.slug);
  const hospitality = offers.filter((o) => o.kind === "hotel" || o.kind === "service");
  const eligibility = fl?.eligibility ?? "Exclusively for Club Mahindra members at Club Mahindra Udaipur.";
  const contact = config.contact;

  return (
    <>
      {/* 01 — Minimal premium navigation */}
      <SiteHeader overlay />
      <main id="main" className="pb-24 md:pb-0">
        {/* 02–03 — The boy in the headset, and the cinematic passage into history */}
        <CinematicStory />

        {/* 04 — The interactive historical gallery */}
        <HomeStage items={items} ring={<StaticRing />} />

        {/* 05 — The Legacy of Maharana */}
        <section aria-labelledby="flagship-h" className="navy-glow relative overflow-hidden">
          <div className="mx-auto grid max-w-[1500px] gap-12 px-5 py-24 sm:px-8 md:py-36 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-20 lg:px-12">
            <div data-reveal="image" className="frame-gold relative aspect-[16/11] overflow-hidden rounded-[6px]">
              <Image src="/media/g/stage-figure.jpg" alt="Placeholder: a warrior figure in a beam of warm stage light" fill sizes="(min-width: 1024px) 56vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-deep/50 to-transparent" />
              <Tag>Placeholder · approved Maharana Pratap artwork needed</Tag>
            </div>
            <div data-reveal>
              <p className="eyebrow">{flagship.eyebrow}</p>
              <h2 id="flagship-h" className="mt-5 text-5xl sm:text-6xl lg:text-7xl">
                The Legacy of <em className="accent">Maharana</em>
              </h2>
              <p className="mt-5 font-display text-2xl italic text-text/90">{flagship.strap}</p>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">{flagship.question}</p>
              <p className="mt-4 max-w-lg leading-relaxed text-muted">{flagship.body[1]}</p>
              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-6 text-sm">
                <div>
                  <dt className="text-muted/80">Venue</dt>
                  <dd className="mt-1 text-text">{fl?.venue?.name ?? "Club Mahindra Udaipur"}</dd>
                </div>
                <div>
                  <dt className="text-muted/80">Duration</dt>
                  <dd className="mt-1 text-text">{fl?.duration ?? "Approximately 8–10 minutes"}</dd>
                </div>
                <div>
                  <dt className="text-muted/80">Participation</dt>
                  <dd className="mt-1 text-text">One Explorer at a time</dd>
                </div>
                <div>
                  <dt className="text-muted/80">Payment</dt>
                  <dd className="mt-1 text-text">Reserve online, pay later</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-muted/80">Eligibility</dt>
                  <dd className="mt-1 text-text">{eligibility}</dd>
                </div>
              </dl>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/book/the-legacy-of-maharana" className="btn btn-gold" data-magnetic>
                  Book Your Slot
                </Link>
                <Link href="/experiences/the-legacy-of-maharana" className="btn btn-ghost">
                  Explore Experience
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 06 — How the experience works */}
        <Section id="how-it-works" tone="deep" labelledBy="how-h">
          <div className="mb-16 max-w-3xl md:mb-20" data-reveal>
            <p className="eyebrow">{howItWorks.eyebrow}</p>
            <h2 id="how-h" className="mt-5 text-5xl sm:text-6xl lg:text-7xl">
              How <em className="accent">History</em> Comes Alive
            </h2>
            <p className="mt-6 max-w-xl text-lg text-muted">{original.oneOfAKind.sub}</p>
          </div>
          <HowItWorks />
        </Section>

        {/* 07 — Original experience videos (and where Etihasam has been shown) */}
        <Section id="videos" labelledBy="videos-h" wide>
          <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
            <div className="max-w-2xl">
              <p className="eyebrow">Original footage</p>
              <h2 id="videos-h" className="mt-5 text-5xl sm:text-6xl">
                See it through their <em className="accent">eyes.</em>
              </h2>
              <p className="mt-5 text-lg text-muted">Unedited moments from Etihasam showcases — visitors, the headset and the story in the room.</p>
            </div>
            <Link href="/gallery" className="btn btn-ghost">
              Full gallery
            </Link>
          </div>
          <div className="mt-14 grid gap-10 md:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] md:items-start">
            {original.videos
              .slice()
              .sort((a) => (a.orientation === "portrait" ? -1 : 1))
              .map((v) => (
                <div key={v.slug} data-reveal>
                  <VideoFeature {...v} />
                </div>
              ))}
          </div>
          <h3 className="mt-24 font-sans text-sm font-medium uppercase tracking-[0.2em] text-muted" data-reveal>
            Where Etihasam has been experienced
          </h3>
          <ul className="-mx-5 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:thin] sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
            {original.showcases.map((s) => (
              <li key={s.title} className="w-[68vw] shrink-0 snap-start sm:w-[40vw] lg:w-auto" data-reveal>
                <div className="hover-zoom relative aspect-[3/4] overflow-hidden rounded-[4px] bg-navy-2 ring-1 ring-champagne/20">
                  <Image src={s.image} alt={`Photograph from ${s.title}`} fill sizes="(min-width:1024px) 16vw, 68vw" className="object-cover" />
                </div>
                <p className="mt-3 text-sm text-text/85">{s.title}</p>
              </li>
            ))}
          </ul>
        </Section>

        {/* 08 — Kumbhalgarh Fort showcase */}
        <section id="kumbhalgarh" aria-labelledby="kum-h" className="relative isolate overflow-hidden bg-deep">
          <div className="absolute inset-0 -z-10" data-reveal="image">
            <Image src="/media/art/kumbhalgarh.jpg" alt="" fill sizes="100vw" className="object-cover opacity-80" />
          </div>
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-deep via-deep/80 to-deep/10" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-deep to-transparent" />
          <div className="mx-auto max-w-[1500px] px-5 py-28 sm:px-8 md:py-40 lg:px-12">
            <div className="max-w-2xl" data-reveal>
              <p className="eyebrow">{flagship.kumbhalgarh.eyebrow}</p>
              <h2 id="kum-h" className="mt-5 text-5xl sm:text-6xl lg:text-7xl">
                Where his story began, the <em className="accent">legend</em> came alive.
              </h2>
              <p className="mt-7 text-lg leading-relaxed text-text/85">{flagship.kumbhalgarh.paragraphs[0]}</p>
              <p className="mt-4 leading-relaxed text-muted">{flagship.kumbhalgarh.paragraphs[1]}</p>
              <p className="mt-4 leading-relaxed text-muted">{flagship.kumbhalgarh.paragraphs[4]}</p>
              <p className="mt-8 font-display text-2xl italic text-champagne">{flagship.kumbhalgarh.closer}</p>
              <p className="mt-8 border-l border-champagne/40 pl-4 text-sm text-muted">{flagship.kumbhalgarh.note}</p>
              <Link href="/experiences/the-legacy-of-maharana#kumbhalgarh" className="btn-link mt-6">
                The full Kumbhalgarh story <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
          <span className="placeholder-tag !left-auto !right-3 !top-auto bottom-3">Illustration · showcase photographs needed</span>
        </section>

        {/* 09 — Artistry and craftsmanship */}
        <Section id="craft" labelledBy="craft-h" wide>
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end" data-reveal>
            <div>
              <p className="eyebrow">{flagship.craft.eyebrow}</p>
              <h2 id="craft-h" className="mt-5 text-5xl sm:text-6xl">
                Every detail has a <em className="accent">story</em> of its own.
              </h2>
            </div>
            <p className="max-w-xl text-lg leading-relaxed text-muted lg:justify-self-end">{flagship.craft.intro[1]}</p>
          </div>
          <ul className="-mx-5 mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 [scrollbar-width:thin] sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12" aria-label="Craft and creative talent (swipe for more)">
            {flagship.craft.items.map((c, i) => (
              <li key={c.key} className="w-[78vw] max-w-[420px] shrink-0 snap-start" data-reveal style={{ "--reveal-delay": `${i * 0.08}s` } as React.CSSProperties}>
                <div className="hover-zoom relative aspect-[4/5] overflow-hidden rounded-[6px] ring-1 ring-champagne/20">
                  <Image src={c.image} alt="" fill sizes="420px" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/20 to-transparent" />
                  <span className="absolute left-5 top-5 font-display text-2xl italic text-champagne">{String(i + 1).padStart(2, "0")}</span>
                  <Tag>Placeholder</Tag>
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <h3 className="text-3xl">{c.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-text/80">{c.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-3xl font-display text-2xl italic leading-snug text-text/90 sm:text-3xl" data-reveal>
            “{flagship.craft.belief}”
          </p>
        </Section>

        {/* 10 — Club Mahindra Udaipur */}
        <section id="club-mahindra" aria-labelledby="cm-h" className="bg-navy-2">
          <div className="mx-auto grid max-w-[1500px] gap-12 px-5 py-24 sm:px-8 md:py-32 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-20 lg:px-12">
            <div data-reveal className="lg:order-2">
              <div data-reveal="image" className="frame-gold relative aspect-[5/4] overflow-hidden rounded-[6px]">
                <Image src="/media/g/resort-courtyard.jpg" alt="Placeholder: a resort courtyard with arches at dusk" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
                <Tag>Placeholder · Club Mahindra Udaipur photographs needed</Tag>
              </div>
            </div>
            <div data-reveal>
              <p className="eyebrow">{flagship.hospitality.eyebrow}</p>
              <h2 id="cm-h" className="mt-5 text-5xl sm:text-6xl">
                A legendary experience finds a new <em className="accent">home.</em>
              </h2>
              <p className="mt-7 text-lg leading-relaxed text-text/85">{flagship.hospitality.paragraphs[0]}</p>
              <p className="mt-4 leading-relaxed text-muted">{flagship.hospitality.paragraphs[2]}</p>
              <p className="mt-6 rounded-[6px] border border-champagne/25 bg-deep/40 p-4 text-sm text-text/90">
                <span className="mr-2 text-champagne">Who can book:</span>
                {eligibility}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/book/the-legacy-of-maharana" className="btn btn-gold" data-magnetic>
                  Check Availability
                </Link>
                <Link href="/experiences/the-legacy-of-maharana#hospitality" className="btn btn-ghost">
                  About the launch
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 11 — Vision and mission (ivory) */}
        <Section id="vision" tone="ivory" labelledBy="vision-h">
          <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
            <div data-reveal>
              <p className="eyebrow">Our vision</p>
              <h2 id="vision-h" className="mt-5 text-4xl leading-[1.1] text-dark sm:text-5xl">
                Aware of our past, conscious of our present, sensible towards our <em className="accent">future.</em>
              </h2>
              <p className="mt-7 text-lg leading-relaxed text-dark/80">{original.vision}</p>
            </div>
            <div data-reveal>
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
          <ul className="mt-20 grid gap-px overflow-hidden rounded-[6px] bg-dark/10 md:grid-cols-3">
            {original.pillars.map((p, i) => (
              <li key={p.key} className="bg-ivory p-8 lg:p-10" data-reveal style={{ "--reveal-delay": `${i * 0.1}s` } as React.CSSProperties}>
                <Image src={p.icon} alt="" width={64} height={64} className="h-14 w-auto" />
                <h3 className="mt-6 text-3xl text-dark">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-dark/75">{p.body}</p>
              </li>
            ))}
          </ul>
        </Section>

        {/* 12 — Founders and our story */}
        <section id="founders" aria-labelledby="founders-h" className="bg-[#efe9dd] text-dark on-ivory">
          <div className="mx-auto max-w-[1360px] px-5 py-24 sm:px-8 md:py-32 lg:px-12">
            <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
              <div data-reveal>
                <p className="eyebrow">Our story</p>
                <h2 id="founders-h" className="mt-5 text-5xl text-dark sm:text-6xl">
                  It began with a <em className="accent">capstone project</em> at NYU.
                </h2>
                <p className="mt-7 text-lg leading-relaxed text-dark/80">{flagship.origin}</p>
                <ul className="mt-12 space-y-6">
                  {original.founders.map((f) => (
                    <li key={f.name} className="flex items-start gap-5">
                      <span aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-full border border-gold-deep/40 bg-ivory font-display text-2xl italic text-gold-deep">
                        {f.initials}
                      </span>
                      <div>
                        <p className="font-display text-2xl text-dark">{f.name}</p>
                        <p className="text-sm uppercase tracking-[0.16em] text-gold-deep">{f.role}</p>
                        <p className="mt-1 text-sm leading-relaxed text-dark/70">{f.credential}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <Link href="/our-story" className="btn btn-ink mt-10">
                  Read our story
                </Link>
              </div>
              <ol className="relative border-l border-gold-deep/30 pl-8">
                {original.journey.map((j, i) => (
                  <li key={j.title} className="relative pb-10 last:pb-0" data-reveal style={{ "--reveal-delay": `${i * 0.05}s` } as React.CSSProperties}>
                    <span aria-hidden className="absolute -left-[2.35rem] top-1.5 size-3 rounded-full border border-gold-deep bg-[#efe9dd]" />
                    <p className="font-display text-sm italic text-gold-deep">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-1 text-2xl text-dark first-letter:uppercase">{j.title}</h3>
                    <p className="mt-2 leading-relaxed text-dark/75">{j.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 13 — Hospitality and partnership opportunities */}
        <Section id="partner" labelledBy="partner-h" wide>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <div data-reveal>
              <p className="eyebrow">Hospitality &amp; partnerships</p>
              <h2 id="partner-h" className="mt-5 text-5xl sm:text-6xl">
                Bring a <em className="accent">story</em> to your space.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-muted">{partnerships.intro}</p>
              <ul className="mt-10 divide-y divide-white/10 border-y border-white/10">
                {partnerships.sectors.map((s) => (
                  <li key={s.name} className="flex items-baseline justify-between gap-4 py-4">
                    <span className="font-display text-2xl">{s.name}</span>
                    <span className={`text-xs uppercase tracking-[0.16em] ${s.status === "active" ? "text-champagne" : "text-muted/70"}`}>
                      {s.status === "active" ? "Active" : "Coming soon"}
                    </span>
                  </li>
                ))}
              </ul>
              <Link href="/partnerships" className="btn-link mt-6">
                About partnerships <span aria-hidden>→</span>
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {hospitality.slice(0, 2).map((o) => (
                <Link key={o.slug} href={`/hospitality#${o.slug}`} className="group block" data-reveal>
                  <div className="hover-zoom relative aspect-[4/3] overflow-hidden rounded-[6px] ring-1 ring-champagne/15">
                    <Image src={o.image} alt={o.imageAlt} fill sizes="(min-width:640px) 30vw, 100vw" className="object-cover" />
                    <Tag>Placeholder</Tag>
                  </div>
                  <p className="eyebrow mt-4">
                    {o.location} · {o.kind === "hotel" ? "Hotel" : "Service"} {o.isDemo && <span className="demo-tag ml-2">Demo</span>}
                  </p>
                  <h3 className="mt-2 text-2xl transition-colors group-hover:text-champagne">{o.slug === "s7-hospitality" ? config.hospitality.displayName : o.title}</h3>
                  <p className="mt-2 text-sm text-muted">{o.summary}</p>
                </Link>
              ))}
              <Link href="/hospitality" className="group relative flex min-h-48 flex-col justify-end overflow-hidden rounded-[6px] border border-white/10 p-6 transition-colors hover:border-champagne/50" data-reveal>
                <p className="eyebrow">Hotels &amp; exclusive services</p>
                <p className="mt-3 font-display text-3xl">All hospitality offerings <span aria-hidden className="text-champagne transition-transform group-hover:translate-x-1">→</span></p>
              </Link>
              <Link href="/wildlife-packages" className="group relative isolate flex min-h-48 flex-col justify-end overflow-hidden rounded-[6px] p-6" data-reveal>
                <Image src="/images/placeholders/wildlife-dawn.jpg" alt="" fill sizes="(min-width:640px) 30vw, 100vw" className="-z-10 object-cover opacity-60 transition-transform duration-1000 group-hover:scale-105" />
                <span className="absolute inset-0 -z-10 bg-gradient-to-t from-deep via-deep/50 to-transparent" />
                <p className="eyebrow">Wildlife packages</p>
                <p className="mt-3 font-display text-3xl">Beyond the fort walls <span aria-hidden className="text-champagne">→</span></p>
              </Link>
            </div>
          </div>
        </Section>

        {/* 14 — Booking and enquiries */}
        <Section id="book" tone="ivory" labelledBy="book-h">
          <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <div data-reveal>
              <p className="eyebrow">Visit</p>
              <h2 id="book-h" className="mt-5 text-5xl text-dark sm:text-6xl">
                Step into the <em className="accent">story</em> yourself.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-dark/80">
                Check the daily slots for The Legacy of Maharana at Club Mahindra Udaipur and reserve online — you pay later, at the venue. Verify your mobile number once; no password and no card details.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/book/the-legacy-of-maharana" className="btn btn-ink">
                  Check Availability
                </Link>
                <Link href="/booking/find" className="btn btn-ghost">
                  Manage a booking
                </Link>
              </div>
              <dl className="mt-12 space-y-4 border-t border-dark/15 pt-8 text-dark/80">
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-gold-deep">Call</dt>
                  <dd className="mt-1">
                    <a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`} className="underline-offset-4 hover:underline">
                      {contact.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-gold-deep">Write</dt>
                  <dd className="mt-1 space-x-4">
                    <a href={`mailto:${contact.email}`} className="underline-offset-4 hover:underline">
                      {contact.email}
                    </a>
                    {contact.email2 && (
                      <a href={`mailto:${contact.email2}`} className="underline-offset-4 hover:underline">
                        {contact.email2}
                      </a>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
            <div data-reveal>
              <h3 className="mb-6 font-display text-3xl text-dark">Send an enquiry</h3>
              <EnquiryForm kind="general" />
            </div>
          </div>
        </Section>
      </main>
      {/* 15 — Premium footer */}
      <SiteFooter />
      <StickyBookBar label="Check Availability" note="Legacy of Maharana · Udaipur" showAfter={600} />
    </>
  );
}
