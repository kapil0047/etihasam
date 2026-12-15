import { ringPanels, RING_DIR } from "@/lib/ring-geometry";

/** Composed HTML/CSS ring. It is the first-paint poster, the no-JS view and
    the reduced-motion / no-WebGL fallback. Sized by the parent's --D. */
export function StaticRing({ className = "" }: { className?: string }) {
  const panels = ringPanels();
  return (
    <div className={`ring-stage pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      <div className="ring-tilt absolute inset-0">
        {panels.map((p, i) => (
          <div
            key={i}
            className="ring-panel"
            style={{
              width: `calc(var(--D) * ${p.width.toFixed(4)})`,
              height: `calc(var(--D) * ${p.thickness.toFixed(4)})`,
              transform: `translate(-50%, -50%) rotate(${p.angle.toFixed(4)}rad) translateY(calc(var(--D) * ${(-p.r).toFixed(4)})) rotateX(${p.tilt}deg) translateZ(calc(var(--D) * ${(p.z * 0.04).toFixed(3)}))`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${RING_DIR}/sm/${p.image}.jpg`}
              alt=""
              loading={i < 20 ? "eager" : "lazy"}
              decoding="async"
              style={{ objectPosition: `${Math.round(p.cropX * 100)}% 50%` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
