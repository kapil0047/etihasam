import type { Metadata } from "next";
import Link from "next/link";
import { wheel, wheelImage, wheelItems, type RingKey } from "@/content/wheel";
import { PageHero, PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Image credits",
  description: "Sources, authors and licences of the photographs and paintings in The Etihasam Collection.",
};

const ORDER: RingKey[] = ["outer", "middle", "inner"];

export default function Page() {
  return (
    <PageShell>
      <PageHero eyebrow="The Etihasam Collection" title="Image credits" />
      <div className="mx-auto max-w-4xl px-5 pb-24 text-ivory/85">
        <p className="max-w-2xl leading-relaxed text-text/80">
          The Wheel of History on our home page brings together photographs and paintings from Wikimedia Commons and The
          Metropolitan Museum of Art, alongside Etihasam&apos;s own footage. We have resized each image, cropped it for its
          place on the wheel, and converted it to WebP and AVIF. Images licensed CC BY-SA are shared, as adapted here,
          under the same licence.
        </p>
        {ORDER.map((ring) => (
          <section key={ring} className="mt-14" aria-labelledby={`cr-${ring}`}>
            <h2 id={`cr-${ring}`} className="font-display text-3xl text-ivory">
              {wheel.rings[ring].name}
            </h2>
            <ul className="mt-6 divide-y divide-champagne/10 border-y border-champagne/10">
              {wheelItems
                .filter((i) => i.ring === ring)
                .map((i) => (
                  <li key={i.slug} className="flex gap-5 py-5">
                    {/* eslint-disable-next-line @next/next/no-img-element -- already a 480 px WebP thumbnail */}
                    <img
                      src={`${wheelImage.thumb(i.slug)}.webp`}
                      alt=""
                      width={96}
                      height={72}
                      loading="lazy"
                      className="h-[72px] w-24 shrink-0 rounded-sm border border-antique/40 object-cover"
                    />
                    <div className="min-w-0 text-sm leading-relaxed">
                      <p className="font-display text-xl text-ivory">{i.title}</p>
                      <p className="text-muted">
                        {i.credit.author} ·{" "}
                        {i.credit.licenseUrl ? (
                          <a href={i.credit.licenseUrl} rel="license noopener" target="_blank" className="underline decoration-champagne/40 underline-offset-2 hover:text-champagne">
                            {i.credit.license}
                          </a>
                        ) : (
                          i.credit.license
                        )}{" "}
                        ·{" "}
                        {i.credit.sourceUrl ? (
                          <a href={i.credit.sourceUrl} rel="noopener" target="_blank" className="break-words underline decoration-champagne/40 underline-offset-2 hover:text-champagne">
                            {i.credit.source}
                          </a>
                        ) : (
                          i.credit.source
                        )}
                      </p>
                      <p className="text-muted/80">
                        {i.credit.author === "Etihasam" ? "Frame from original footage; resized." : "Resized, cropped for the wheel, converted to WebP/AVIF."}
                      </p>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        <section className="mt-14" aria-labelledby="cr-centre">
          <h2 id="cr-centre" className="font-display text-3xl text-ivory">
            The centre
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Maharana Pratap on Chetak, turning: a 360° animation supplied by Etihasam.
          </p>
        </section>
        <p className="mt-14">
          <Link href="/#gallery" className="btn-link">
            Back to the Wheel of History <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </PageShell>
  );
}
