"use client";

import { useRef, type ReactNode } from "react";

const FILM = {
  title: "The Legacy of Mewar",
  hd: "/media/video/legacy-of-mewar-1080.mp4",
  sd: "/media/video/legacy-of-mewar-720.mp4",
  poster: "/images/manuscript/film-poster.jpg",
};

/**
 * "Watch film": an outlined circular play icon that opens the client's film in
 * a modal player. Built on the native <dialog> (focus stays inside, Escape and
 * the backdrop close it); the film loads only when opened, stops when closed,
 * and focus returns to this button.
 */
export function WatchFilm({ className = "ms-film-btn", children }: { className?: string; children?: ReactNode } = {}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  function open() {
    const d = dialog.current;
    const v = video.current;
    if (!d || !v) return;
    if (!v.getAttribute("poster")) v.poster = FILM.poster;
    if (!v.getAttribute("src")) v.src = window.matchMedia("(min-width: 900px) and (min-resolution: 1.5dppx), (min-width: 1280px)").matches ? FILM.hd : FILM.sd;
    d.showModal();
    v.play().catch(() => {
      /* autoplay with sound refused: the visible controls still work */
    });
  }

  function onClose() {
    const v = video.current;
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
    trigger.current?.focus();
  }

  return (
    <>
      <button ref={trigger} type="button" className={className} aria-haspopup="dialog" onClick={open}>
        {children ?? (
          <>
            <span aria-hidden className="ms-play">
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path d="M7.4 5.6v8.8l7-4.4z" />
              </svg>
            </span>
            Watch film
          </>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="film-title"
        aria-describedby="film-desc"
        className="film-dialog night"
        onClose={onClose}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="film-dialog-inner">
          <div className="flex items-center justify-between gap-4">
            <h2 id="film-title" className="font-display text-2xl text-text sm:text-3xl">
              {FILM.title} <span className="font-sans text-sm text-muted">· film</span>
            </h2>
            <button type="button" className="btn btn-ghost !min-h-[44px]" onClick={() => dialog.current?.close()} autoFocus>
              Close
            </button>
          </div>
          {/* Captions: the film has music and no dialogue; the description below covers it. */}
          <video ref={video} className="mt-4 aspect-video w-full rounded-[6px] bg-black" controls playsInline preload="none" />
          <p id="film-desc" className="mt-3 max-w-3xl text-sm text-muted">
            15 seconds, music only. A boy puts on a mixed-reality headset; the room gives way to the hills of Mewar and its saffron flags, until Maharana Pratap appears beside his horse.
          </p>
        </div>
      </dialog>
    </>
  );
}
