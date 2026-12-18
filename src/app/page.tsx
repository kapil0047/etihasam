import Image from "next/image";
import Link from "next/link";
import { db } from "@/db";
import { getAvailability } from "@/lib/availability";
import { formatPrice, getOffering, listOfferings } from "@/lib/catalog";
import { config } from "@/lib/config";
import { tzLabel } from "@/lib/time";
import { centralIdea, difference, flagship, howItWorks, original, partnerships } from "@/content/site";
import { wheelItems } from "@/content/wheel";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StickyBookBar } from "@/components/StickyBookBar";
import { ArrowRight } from "@/components/Ornaments";
import { EtihasamScrollExperience } from "@/components/home/EtihasamScrollExperience";
import { WheelOfHistory } from "@/components/home/WheelOfHistory";
import { HowItWorks } from "@/components/home/HowItWorks";
import { VideoFeature } from "@/components/home/VideoFeature";
import { Maharana360Viewer } from "@/components/home/Maharana360Viewer";
import { ManuscriptPageTurn } from "@/components/home/ManuscriptPageTurn";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export const dynamic = "force-dynamic";

/** "Chapter IV · The Legacy of Maharana" — the running head of every chapter. */
function ChapterLabel({ n, children, className = "" }: { n: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={`ch-label ${className}`}>
      <span>Chapter {n}</span>
      <span aria-hidden className="ch-label-dot" />
      <span>{children}</span>
    </p>
  );
}

function Placeholder({ children }: { children: React.ReactNode }) {
  return <span className="placeholder-tag">{children}</span>;
}

function photoCredit(slug: string) {
  const it = wheelItems.find((w) => w.slug === slug);
  if (!it) return null;
  const c = it.credit;
  return `${it.title} · Photo: ${c.author}, ${c.license}`;
}

export default async function Home() {
  const offers = await listOfferings(db);
  const fl = offers.find((o) => o.slug === flagship.slug);
  const eligibility = fl?.eligibility ?? "Exclusively for Club Mahindra members at Club Mahindra Udaipur.";
  const contact = config.contact;
  const o = await getOffering(db, flagship.slug);
  const bookable = o && o.status === "published" && o.bookingMode === "slots" && o.venue;
  const availability = bookable ? await getAvailability(db, o.id, o.venue!.id, { days: 14 }) : null;

  return (
    <>
      <SiteHeader />
      <main id="main" className="pb-24 md:pb-0">
        {/* Chapter I — the opening film, played by scrolling */}
        <EtihasamScrollExperience />

        {/* Chapter II — The Etihasam experience */}
        <section id="experience" tabIndex={-1} aria-labelledby="experience-h" className="chapter paper-ivory outline-none">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-12 lg:grid-cols-[1.05fr_auto_0.95fr] lg:gap-16">
              <div data-reveal>
                <ChapterLabel n="II">The Etihasam experience</ChapterLabel>
                <h2 id="experience-h" className="ch-h mt-6">
                  History was never meant <em className="accent">to remain on a page.</em>
                </h2>
                <p className="ch-lead mt-8">{centralIdea.paragraphs[0]}</p>
                <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink/80">{centralIdea.paragraphs[2]}</p>
              </div>
              <span aria-hidden className="ch-spine hidden lg:block" />
              <div data-reveal className="lg:pt-24">
                <p className="text-lg leading-relaxed text-ink/85">{difference.intro[1]}</p>
                <p className="mt-4 leading-relaxed text-ink/75">{difference.intro[2]}</p>
                <p className="ch-quote mt-8">{centralIdea.closer}</p>
              </div>
            </div>
            <ul className="mt-20 grid gap-x-12 gap-y-12 md:grid-cols-3">
              {original.pillars.map((p, i) => (
                <li key={p.key} className="ch-pillar" data-reveal style={{ "--reveal-delay": `${i * 0.1}s` } as React.CSSProperties}>
                  <span className="ch-pillar-n">{["i", "ii", "iii"][i]}</span>
                  <Image src={p.icon} alt="" width={64} height={64} className="mt-4 h-11 w-auto" />
                  <h3 className="mt-5 font-cinzel text-xl tracking-[0.12em] text-ink">{p.title}</h3>
                  <p className="mt-3 leading-relaxed text-ink/75">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Chapter III — How it works */}
        <section id="how-it-works" aria-labelledby="how-h" className="chapter paper-parchment">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <div className="max-w-3xl" data-reveal>
              <ChapterLabel n="III">{howItWorks.headline}</ChapterLabel>
              <h2 id="how-h" className="ch-h mt-6">
                A new way to <em className="accent">experience history.</em>
              </h2>
              <p className="ch-lead mt-7">{original.oneOfAKind.sub}</p>
            </div>
            <div className="mt-16">
              <HowItWorks />
            </div>
            <div className="mt-24 grid gap-10 md:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] md:items-start">
              {original.videos
                .slice()
                .sort((a) => (a.orientation === "portrait" ? -1 : 1))
                .map((v) => (
                  <div key={v.slug} data-reveal>
                    <VideoFeature {...v} />
                  </div>
                ))}
            </div>
          </div>
        </section>

        <ManuscriptPageTurn from="III · How it works" numeral="IV" to="The Legacy of Maharana" />

        {/* Chapter IV — The Legacy of Maharana */}
        <section id="legacy" aria-labelledby="flagship-h" className="chapter paper-ivory">
          <div className="mx-auto grid max-w-[1400px] gap-14 px-5 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20 lg:px-12">
            <figure className="m360-frame" data-reveal="image">
              <Maharana360Viewer />
              <figcaption className="caption mt-4 text-center">Maharana Pratap on Chetak, from Etihasam&apos;s production. Drag to turn him.</figcaption>
            </figure>
            <div data-reveal>
              <ChapterLabel n="IV">{flagship.eyebrow}</ChapterLabel>
              <h2 id="flagship-h" className="ch-h mt-6">
                The Legacy of <em className="accent">Maharana</em>
              </h2>
              <p className="mt-5 font-display text-2xl italic text-ink/85">{flagship.strap}</p>
              <p className="ch-lead mt-6">{flagship.question}</p>
              <p className="mt-4 max-w-xl leading-relaxed text-ink/75">{flagship.body[1]}</p>
              <dl className="ch-facts mt-9">
                <div>
                  <dt>Venue</dt>
                  <dd>{fl?.venue?.name ?? "Club Mahindra Udaipur"}</dd>
                </div>
                <div>
                  <dt>Duration</dt>
                  <dd>{fl?.duration ?? "Approximately 8–10 minutes"}</dd>
                </div>
                <div>
                  <dt>Participation</dt>
                  <dd>One Explorer at a time</dd>
                </div>
                <div>
                  <dt>Payment</dt>
                  <dd>Reserve online, pay later</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt>Who can book</dt>
                  <dd>{eligibility}</dd>
                </div>
              </dl>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="#book" className="btn btn-gold" data-magnetic>
                  Book your experience <ArrowRight />
                </Link>
                <Link href="/experiences/the-legacy-of-maharana" className="btn btn-ghost">
                  Discover the story
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Chapter V — Kumbhalgarh Fort */}
        <section id="kumbhalgarh" aria-labelledby="kum-h" className="chapter paper-parchment">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end" data-reveal>
              <div>
                <ChapterLabel n="V">{flagship.kumbhalgarh.tag}</ChapterLabel>
                <h2 id="kum-h" className="ch-h mt-6">
                  Where his <em className="accent">story began.</em>
                </h2>
              </div>
              <p className="ch-lead lg:justify-self-end">{flagship.kumbhalgarh.paragraphs[0]}</p>
            </div>
            <figure className="mt-14" data-reveal="image">
              <div className="plate hover-zoom relative aspect-[2400/612] overflow-hidden">
                <Image src="/images/wheel-of-history/kumbhalgarh-fort.webp" alt="The bastioned walls of Kumbhalgarh Fort climbing the Aravalli hills" fill sizes="(min-width: 1400px) 1300px, 100vw" className="object-cover" />
              </div>
              <figcaption className="caption mt-3">{photoCredit("kumbhalgarh-fort")} (cropped)</figcaption>
            </figure>
            <div className="mt-14 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
              <figure data-reveal="image">
                <div className="plate hover-zoom relative aspect-[4/3] overflow-hidden">
                  <Image src="/images/wheel-of-history/kumbhalgarh-chaugan-pol.webp" alt="A rounded stone bastion beside Chaugan Pol at Kumbhalgarh" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
                </div>
                <figcaption className="caption mt-3">{photoCredit("kumbhalgarh-chaugan-pol")}</figcaption>
              </figure>
              <div data-reveal>
                <p className="text-lg leading-relaxed text-ink/85">{flagship.kumbhalgarh.paragraphs[1]}</p>
                <p className="mt-4 leading-relaxed text-ink/75">{flagship.kumbhalgarh.paragraphs[2]}</p>
                <p className="mt-4 leading-relaxed text-ink/75">{flagship.kumbhalgarh.paragraphs[4]}</p>
                <p className="ch-quote mt-8">{flagship.kumbhalgarh.closer}</p>
                <p className="mt-8 border-l-2 border-antique/50 pl-4 text-sm text-ink/70">{flagship.kumbhalgarh.note}</p>
                <Link href="/experiences/the-legacy-of-maharana#kumbhalgarh" className="btn-link mt-6">
                  The full Kumbhalgarh story <ArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Chapter VI — The Wheel of History */}
        <WheelOfHistory />

        <ManuscriptPageTurn from="VI · The Wheel of History" numeral="VII" to="Behind the Legend" />

        {/* Chapter VII — Behind the legend */}
        <section id="craft" aria-labelledby="craft-h" className="chapter paper-ivory">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end" data-reveal>
              <div>
                <ChapterLabel n="VII">Behind the legend</ChapterLabel>
                <h2 id="craft-h" className="ch-h mt-6">
                  Every detail has a <em className="accent">story of its own.</em>
                </h2>
              </div>
              <p className="ch-lead lg:justify-self-end">{flagship.craft.intro[1]}</p>
            </div>
            <ol className="craft-list mt-16">
              {flagship.craft.items.map((c, i) => (
                <li key={c.key} className="craft-item" data-reveal>
                  <div className="plate hover-zoom relative aspect-[4/3] overflow-hidden">
                    <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 30vw, 90vw" className="object-cover" />
                    <Placeholder>Placeholder · production photograph needed</Placeholder>
                  </div>
                  <div>
                    <span className="craft-n">{["I", "II", "III", "IV", "V"][i]}</span>
                    <h3 className="mt-2 font-display text-3xl text-ink">{c.title}</h3>
                    <p className="mt-3 leading-relaxed text-ink/75">{c.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <blockquote className="ch-quote mx-auto mt-20 max-w-3xl text-center" data-reveal>
              “{flagship.craft.belief}”
            </blockquote>
          </div>
        </section>

        {/* Chapter VIII — Experience locations */}
        <section id="club-mahindra" aria-labelledby="cm-h" className="chapter paper-parchment">
          <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-20 lg:px-12">
            <figure data-reveal="image" className="lg:order-2">
              <div className="plate relative aspect-[5/4] overflow-hidden">
                <Image src="/images/placeholders/resort-courtyard.jpg" alt="Placeholder: a resort courtyard with arches at dusk" fill sizes="(min-width:1024px) 46vw, 100vw" className="object-cover" />
                <Placeholder>Placeholder · Club Mahindra Udaipur photographs needed</Placeholder>
              </div>
            </figure>
            <div data-reveal>
              <ChapterLabel n="VIII">Experience locations</ChapterLabel>
              <h2 id="cm-h" className="ch-h mt-6">
                A legendary experience finds a new <em className="accent">home.</em>
              </h2>
              <p className="ch-lead mt-7">{flagship.clubMahindra.paragraphs[0]}</p>
              <p className="mt-4 leading-relaxed text-ink/75">{flagship.clubMahindra.paragraphs[2]}</p>
              <div className="venue-card mt-8">
                <p className="font-cinzel text-xs tracking-[0.24em] text-antique">Now screening</p>
                <p className="mt-2 font-display text-3xl text-ink">Club Mahindra Udaipur</p>
                <p className="mt-2 text-sm text-ink/75">
                  <strong className="font-medium text-ink">Who can book:</strong> {eligibility}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href="/book/the-legacy-of-maharana" className="btn btn-gold">
                    Check availability <ArrowRight />
                  </Link>
                  <Link href="/experiences/the-legacy-of-maharana#club-mahindra" className="btn btn-ghost">
                    About the launch
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mx-auto mt-24 max-w-[1400px] px-5 sm:px-8 lg:px-12">
            <h3 className="font-cinzel text-sm tracking-[0.24em] text-antique" data-reveal>
              Where Etihasam has been experienced
            </h3>
            <p className="mt-2 text-sm text-ink/65" data-reveal>
              Past showcases and events. The experience is booked only at Club Mahindra Udaipur.
            </p>
            <ul className="-mx-5 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:thin] sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
              {original.showcases.map((s) => (
                <li key={s.title} className="w-[62vw] shrink-0 snap-start sm:w-[36vw] lg:w-auto" data-reveal>
                  <div className="plate hover-zoom relative aspect-[3/4] overflow-hidden">
                    <Image src={s.image} alt={`Photograph from ${s.title}`} fill sizes="(min-width:1024px) 16vw, 62vw" className="object-cover" />
                  </div>
                  <p className="mt-3 text-sm text-ink/80">{s.title}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Chapter IX — Our story */}
        <section id="our-story" aria-labelledby="story-h" className="chapter paper-ivory">
          <div className="mx-auto grid max-w-[1320px] gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24 lg:px-12">
            <div data-reveal className="lg:sticky lg:top-32 lg:self-start">
              <ChapterLabel n="IX">Our story</ChapterLabel>
              <h2 id="story-h" className="ch-h mt-6">
                From a capstone at NYU <em className="accent">to Etihasam.</em>
              </h2>
              <p className="ch-lead mt-7">{flagship.origin}</p>
              <Link href="/our-story" className="btn btn-ghost mt-9">
                Read our story
              </Link>
            </div>
            <ol className="timeline">
              {original.journey.map((j, i) => (
                <li key={j.title} className="timeline-item" data-reveal style={{ "--reveal-delay": `${i * 0.04}s` } as React.CSSProperties}>
                  <span className="timeline-n">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-1 font-display text-2xl text-ink first-letter:uppercase">{j.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink/75">{j.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Chapter X — Founders, vision and mission */}
        <section id="founders" aria-labelledby="founders-h" className="chapter paper-parchment">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <div className="max-w-2xl" data-reveal>
              <ChapterLabel n="X">The founders</ChapterLabel>
              <h2 id="founders-h" className="ch-h mt-6">
                Two founders, <em className="accent">one story.</em>
              </h2>
            </div>
            <ul className="mt-14 grid gap-10 md:grid-cols-2">
              {original.founders.map((f) => (
                <li key={f.name} className="founder" data-reveal>
                  <span aria-hidden className="founder-seal">
                    {f.initials}
                  </span>
                  <div>
                    <p className="font-display text-3xl text-ink">{f.name}</p>
                    <p className="mt-1 font-cinzel text-xs tracking-[0.22em] text-antique">{f.role}</p>
                    <p className="mt-3 leading-relaxed text-ink/75">{f.credential}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-20 grid gap-14 border-t border-antique/30 pt-14 lg:grid-cols-2 lg:gap-24">
              <div data-reveal>
                <p className="ch-label">
                  <span>Our vision</span>
                </p>
                <p className="mt-5 font-display text-3xl leading-snug text-ink sm:text-4xl">
                  Aware of our past, conscious of our present, sensible towards our <em className="accent">future.</em>
                </p>
                <p className="mt-6 leading-relaxed text-ink/75">{original.vision}</p>
              </div>
              <div data-reveal>
                <p className="ch-label">
                  <span>Our mission</span>
                </p>
                <p className="mt-5 font-display text-2xl text-ink">{original.mission.lead}</p>
                <ol className="mt-6 space-y-5">
                  {original.mission.points.map((m, i) => (
                    <li key={m} className="grid grid-cols-[2.5rem_1fr] gap-2 border-t border-antique/25 pt-5 text-ink/80">
                      <span className="font-cinzel text-lg text-antique">{["I", "II"][i]}</span>
                      <span className="leading-relaxed">{m}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Chapter XI — Partnerships */}
        <section id="partnerships" aria-labelledby="partners-h" className="chapter paper-ivory">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end" data-reveal>
              <div>
                <ChapterLabel n="XI">Partnerships</ChapterLabel>
                <h2 id="partners-h" className="ch-h mt-6">
                  Partner with <em className="accent">Etihasam.</em>
                </h2>
              </div>
              <p className="ch-lead lg:justify-self-end">{partnerships.intro}</p>
            </div>
            <ul className="sectors mt-14">
              {partnerships.sectors.map((s) => (
                <li key={s.name} className="sector" data-reveal>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="font-display text-3xl text-ink">{s.name}</h3>
                    <span className={s.status === "active" ? "status-active" : "status-soon"}>{s.status === "active" ? "Active" : "Coming soon"}</span>
                  </div>
                  <p className="mt-2 max-w-2xl leading-relaxed text-ink/75">{s.body}</p>
                </li>
              ))}
            </ul>
            <Link href="/partnerships#enquire" className="btn btn-gold mt-12" data-reveal>
              Partnership enquiry <ArrowRight />
            </Link>
          </div>
        </section>

        {/* Chapter XII — Book your experience */}
        <section id="book" aria-labelledby="book-h" className="chapter paper-parchment">
          <div className="mx-auto grid max-w-[1320px] gap-14 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20 lg:px-12">
            <div data-reveal>
              <ChapterLabel n="XII">Book your experience</ChapterLabel>
              <h2 id="book-h" className="ch-h mt-6">
                Your journey into <em className="accent">history begins here.</em>
              </h2>
              <p className="ch-lead mt-7">
                Choose a day and a time for The Legacy of Maharana at Club Mahindra Udaipur. Verify your mobile number once — no password, no card details — and pay later, at the venue.
              </p>
              {o?.eligibility && (
                <p className="mt-6 border-l-2 border-antique/60 pl-4 text-sm text-ink/80">
                  <strong className="font-medium text-ink">Eligibility:</strong> {o.eligibility}
                </p>
              )}
              <dl className="mt-10 space-y-4 border-t border-antique/30 pt-8 text-ink/80">
                <div>
                  <dt className="font-cinzel text-xs tracking-[0.22em] text-antique">Call</dt>
                  <dd className="mt-1">
                    <a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`} className="underline-offset-4 hover:underline">
                      {contact.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-cinzel text-xs tracking-[0.22em] text-antique">Write</dt>
                  <dd className="mt-1 flex flex-wrap gap-x-4">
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
              <p className="mt-8 text-sm text-ink/70">
                Already booked?{" "}
                <Link href="/booking/find" className="underline underline-offset-4">
                  Manage a booking
                </Link>
              </p>
            </div>
            <div data-reveal className="booking-panel">
              {bookable && availability ? (
                <>
                  <p className="font-cinzel text-xs tracking-[0.24em] text-antique">Check available slots</p>
                  <p className="mt-1 font-display text-2xl text-ink">
                    {o.title} · {o.venue!.name}
                    {o.isDemo && <span className="demo-tag ml-2 align-middle">Demo</span>}
                  </p>
                  <div className="mt-6">
                    <BookingFlow
                      offering={{
                        slug: o.slug,
                        title: o.title,
                        venue: o.venue!.name,
                        eligibility: o.eligibility,
                        duration: o.duration,
                        maxPartySize: o.maxPartySize,
                        price: formatPrice(o),
                        isDemo: o.isDemo,
                      }}
                      initial={{ timezone: availability.timezone, tzLabel: tzLabel(availability.timezone), days: availability.days }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <h3 className="font-display text-3xl text-ink">Send an enquiry</h3>
                  <p className="mt-2 text-sm text-ink/70">Online slots are not open right now. Tell us when you would like to visit and we will get back to you.</p>
                  <div className="mt-6">
                    <EnquiryForm kind="general" />
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      </main>
      {/* Chapter XIII — the last page */}
      <SiteFooter />
      <StickyBookBar label="Check Availability" note="Legacy of Maharana · Udaipur" showAfter={600} />
    </>
  );
}
