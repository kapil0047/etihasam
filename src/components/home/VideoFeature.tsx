"use client";

import { useRef, useState } from "react";

/** A poster that becomes a native video player on request (sound on, with
    controls). Nothing is downloaded until the visitor presses play. */
export function VideoFeature({
  src,
  poster,
  title,
  caption,
  duration,
  orientation,
}: {
  src: string;
  poster: string;
  title: string;
  caption: string;
  duration: string;
  orientation: "portrait" | "landscape";
}) {
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const aspect = orientation === "portrait" ? "aspect-[9/16]" : "aspect-video";
  return (
    <figure className="group">
      <div className={`night frame-gold relative overflow-hidden rounded-[6px] bg-navy-2 ${aspect}`}>
        {playing ? (
          <video ref={ref} className="h-full w-full bg-deep object-contain" src={src} poster={poster} controls autoPlay playsInline aria-label={title} />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="hover-zoom absolute inset-0 block h-full w-full text-left"
            aria-label={`Play video: ${title} (${duration})`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-t from-deep/85 via-deep/10 to-transparent" />
            <span className="absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-champagne/70 bg-deep/40 backdrop-blur-sm transition-all duration-500 group-hover:scale-105 group-hover:bg-champagne">
              <svg viewBox="0 0 24 24" className="ml-1 size-7 fill-champagne transition-colors duration-500 group-hover:fill-deep" aria-hidden>
                <path d="M7 4.5v15l12.5-7.5z" />
              </svg>
            </span>
            <span className="absolute bottom-4 right-4 rounded-full bg-deep/70 px-3 py-1 text-xs tabular-nums text-text/90">{duration}</span>
          </button>
        )}
      </div>
      <figcaption className="mt-5">
        <p className="font-display text-2xl leading-tight sm:text-3xl">{title}</p>
        <p className="mt-2 text-muted">{caption}</p>
      </figcaption>
    </figure>
  );
}
