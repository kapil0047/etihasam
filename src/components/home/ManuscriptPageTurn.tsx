"use client";

import { useEffect, useRef } from "react";

/**
 * ManuscriptPageTurn — a leaf of the manuscript turns, right to left, as the
 * reader scrolls from one chapter to the next. The leaf carries the chapter
 * just read; turning it reveals the numeral and name of the next one.
 *
 * Purely decorative (aria-hidden): the chapters themselves carry the
 * headings. With reduced motion or no JavaScript the leaf rests already
 * turned, so the next chapter's name is simply shown.
 */
export function ManuscriptPageTurn({ from, to, numeral }: { from: string; to: string; numeral: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || document.documentElement.classList.contains("film-static")) return;
    let killed = false;
    let kill = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (killed) return;
      gsap.registerPlugin(ScrollTrigger);
      const leaf = el.querySelector<HTMLElement>(".pt-leaf")!;
      const shade = el.querySelector<HTMLElement>(".pt-shade")!;
      el.dataset.live = "1";
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 78%",
        end: "bottom 38%",
        scrub: 0.6,
        onUpdate: (self) => {
          const t = self.progress;
          const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          leaf.style.transform = `rotateY(${(-180 * e).toFixed(2)}deg)`;
          leaf.style.setProperty("--bend", String(Math.sin(Math.PI * e)));
          shade.style.opacity = String(0.5 * Math.sin(Math.PI * e));
        },
      });
      kill = () => st.kill();
    })();
    return () => {
      killed = true;
      kill();
    };
  }, []);

  return (
    <div ref={root} className="pt" aria-hidden>
      <div className="pt-book">
        <div className="pt-page pt-left">
          <span className="pt-orn" />
        </div>
        <div className="pt-page pt-right">
          <span className="pt-numeral">{numeral}</span>
          <span className="pt-name">{to}</span>
        </div>
        <span className="pt-shade" />
        <div className="pt-leaf">
          <div className="pt-face">
            <span className="pt-was">{from}</span>
          </div>
          <div className="pt-face pt-back" />
        </div>
        <span className="pt-spine" />
      </div>
    </div>
  );
}
