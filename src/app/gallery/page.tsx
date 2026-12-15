import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { original } from "@/content/site";
import { PageShell } from "@/components/PageShell";
import { VideoFeature } from "@/components/home/VideoFeature";

export const metadata: Metadata = {
  title: "Gallery & Videos",
  description: "Original Etihasam footage and photographs: visitors stepping into history at Udaipur City Palace, India Mobile Congress 2023 and other showcases.",
  openGraph: { images: [{ url: "/media/stills/palace-hand.jpg" }] },
};

const STILLS: { src: string; alt: string; place: string }[] = [
  { src: "/media/stills/palace-hand.jpg", alt: "A visitor in the headset raises a hand under the palace arches", place: "Udaipur City Palace" },
  { src: "/media/stills/imc-wearing.jpg", alt: "A visitor is fitted with the Etihasam headset", place: "India Mobile Congress 2023" },
  { src: "/media/stills/palace-boy.jpg", alt: "A young visitor reaches out towards the story", place: "Udaipur City Palace" },
  { src: "/media/stills/imc-reaching.jpg", alt: "A visitor reaches into the experience", place: "India Mobile Congress 2023" },
  { src: "/media/stills/palace-guide.jpg", alt: "An Etihasam guide accompanies a guest", place: "Udaipur City Palace" },
  { src: "/media/stills/imc-young-visitor.jpg", alt: "A young visitor wearing the headset", place: "India Mobile Congress 2023" },
  { src: "/media/stills/palace-walk.jpg", alt: "A visitor walks the palace corridor wearing the headset", place: "Udaipur City Palace" },
  { src: "/media/stills/imc-fitting.jpg", alt: "The team fits the headset on a visitor", place: "India Mobile Congress 2023" },
  { src: "/media/stills/palace-girl.jpg", alt: "A visitor experiences the story in the palace corridor", place: "Udaipur City Palace" },
];

export default function GalleryPage() {
  return (
    <PageShell bookBar>
      <header className="navy-glow">
        <div className="mx-auto max-w-[1500px] px-5 pb-14 pt-16 sm:px-8 md:pb-20 md:pt-24 lg:px-12">
          <p className="eyebrow">Gallery &amp; videos</p>
          <h1 className="mt-5 max-w-4xl text-5xl sm:text-6xl lg:text-7xl">
            History, <em className="accent">experienced.</em>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">
            Original footage and photographs from Etihasam showcases. Everything on this page was recorded at real events.
          </p>
        </div>
      </header>

      <section aria-labelledby="v-h" className="bg-navy">
        <div className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 md:py-24 lg:px-12">
          <h2 id="v-h" className="sr-only">
            Videos
          </h2>
          <div className="grid gap-12 md:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] md:items-start">
            {original.videos
              .slice()
              .sort((a) => (a.orientation === "portrait" ? -1 : 1))
              .map((v) => (
                <VideoFeature key={v.slug} {...v} />
              ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="s-h" className="bg-deep">
        <div className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 md:py-24 lg:px-12">
          <h2 id="s-h" className="text-4xl sm:text-5xl">
            In the <em className="accent">room</em>
          </h2>
          <ul className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3">
            {STILLS.map((s) => (
              <li key={s.src} className="mb-5 break-inside-avoid" data-reveal>
                <figure>
                  <div className="hover-zoom overflow-hidden rounded-[6px] ring-1 ring-champagne/15">
                    <Image src={s.src} alt={s.alt} width={s.place.startsWith("India") ? 1600 : 1080} height={s.place.startsWith("India") ? 900 : 1920} sizes="(min-width:1024px) 31vw, (min-width:640px) 47vw, 100vw" className="h-auto w-full" />
                  </div>
                  <figcaption className="mt-2 text-sm text-muted">{s.place}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="e-h" className="bg-navy">
        <div className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 md:py-24 lg:px-12">
          <h2 id="e-h" className="text-4xl sm:text-5xl">
            Showcases
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3">
            {original.showcases.map((s) => (
              <li key={s.title} data-reveal>
                <figure>
                  <div className="hover-zoom relative aspect-[3/4] overflow-hidden rounded-[6px] ring-1 ring-champagne/15">
                    <Image src={s.image} alt={`Photograph from ${s.title}`} fill sizes="(min-width:768px) 31vw, 47vw" className="object-cover" />
                  </div>
                  <figcaption className="mt-3 text-text/85">{s.title}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <div className="mt-16 flex flex-wrap gap-3">
            <Link href="/book/the-legacy-of-maharana" className="btn btn-gold">
              Check Availability
            </Link>
            <Link href="/experiences/the-legacy-of-maharana" className="btn btn-ghost">
              The Legacy of Maharana
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
