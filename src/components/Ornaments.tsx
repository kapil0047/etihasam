/** Small engraved details shared across the manuscript pages. All decorative. */

/** GoldenSpearDivider — the antique-gold Rajput bhala under the header: a fine
    shaft across the page ending in a detailed spearhead (ferrule rings, bead,
    tapered socket, leaf blade with engraved midrib). With `reveal` it draws
    from left to right on load (about 1.2 s) and a restrained metallic light
    passes along it; reduced motion shows it complete. Decorative only. */
export function GoldenSpearDivider({ className = "", reveal = false }: { className?: string; reveal?: boolean }) {
  return (
    <div aria-hidden className={`spear ${reveal ? "spear-reveal" : ""} ${className}`}>
      <span className="spear-shaft" />
      <svg viewBox="0 0 176 24" className="spear-head h-[22px] w-[162px] shrink-0 text-antique" fill="none">
        <defs>
          <linearGradient id="bhala-blade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e2bf77" />
            <stop offset="0.48" stopColor="#b98637" />
            <stop offset="1" stopColor="#80561f" />
          </linearGradient>
          <linearGradient id="bhala-socket" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d2a95e" />
            <stop offset="1" stopColor="#8a5f24" />
          </linearGradient>
        </defs>
        <path d="M0 12h104" stroke="currentColor" strokeWidth="1.3" />
        {/* ferrule rings and bead */}
        <rect x="50" y="9.2" width="2.4" height="5.6" rx="0.7" fill="#9c7230" />
        <rect x="58" y="8.6" width="3.2" height="6.8" rx="0.8" fill="#9c7230" />
        <rect x="64" y="7.8" width="2.6" height="8.4" rx="0.8" fill="#c39a50" />
        <rect x="69.4" y="8.6" width="3.2" height="6.8" rx="0.8" fill="#9c7230" />
        <circle cx="78" cy="12" r="2.6" fill="#c39a50" stroke="#7a5320" strokeWidth="0.6" />
        {/* tapered socket with engraved chevrons */}
        <path d="M82 9.4 L108 10.6 L108 13.4 L82 14.6 Z" fill="url(#bhala-socket)" stroke="#7a5320" strokeWidth="0.6" />
        <path d="M88 10 l2 2 -2 2 M96 10.4 l1.6 1.6 -1.6 1.6 M102.5 10.8 l1.2 1.2 -1.2 1.2" stroke="#f3dca6" strokeWidth="0.6" />
        {/* leaf-shaped blade with engraved midrib and inlaid lozenge */}
        <path d="M107 12 C116 4.2 136 2.6 175 12 C136 21.4 116 19.8 107 12 Z" fill="url(#bhala-blade)" stroke="#6f4a1b" strokeWidth="0.7" />
        <path d="M110 12 H170" stroke="#6f4a1b" strokeWidth="0.7" />
        <path d="M113 9.2 C126 6.4 144 6.6 162 10.4 M113 14.8 C126 17.6 144 17.4 162 13.6" stroke="#f6e2b1" strokeWidth="0.45" opacity="0.8" />
        <path d="M118 12 l7 -3.4 l7 3.4 l-7 3.4 Z" fill="#f2dca6" stroke="#6f4a1b" strokeWidth="0.5" />
      </svg>
      {reveal && <span className="spear-sheen" />}
    </div>
  );
}

/** @deprecated name kept for existing call sites. */
export const BhalaRule = GoldenSpearDivider;

/** A small floral ornament between two short gold rules. */
export function FloralRule({ className = "", centered = false }: { className?: string; centered?: boolean }) {
  return (
    <div aria-hidden className={`ornament-rule ${centered ? "is-centered" : ""} ${className}`}>
      <svg viewBox="0 0 40 24" className="h-[18px] w-[30px]" fill="currentColor">
        <path d="M20 3c2.4 3 2.6 6.6 0 10.6C17.4 9.6 17.6 6 20 3Z" />
        <path d="M20 13.6c-3.8-.4-7.4-2.6-9.4-6 4 0 7.4 2.2 9.4 6Z" opacity=".85" />
        <path d="M20 13.6c3.8-.4 7.4-2.6 9.4-6-4 0-7.4 2.2-9.4 6Z" opacity=".85" />
        <path d="M20 13.6c-2.8 1-6.2.8-9.4-1.4M20 13.6c2.8 1 6.2.8 9.4-1.4" stroke="currentColor" strokeWidth="1" fill="none" />
        <path d="M14 18.4c2-1.6 4-2.4 6-2.4s4 .8 6 2.4" stroke="currentColor" strokeWidth="1.1" fill="none" />
        <circle cx="20" cy="20.6" r="1.4" />
      </svg>
    </div>
  );
}

/** Diagonal arrow used on the header's availability action. */
export function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`h-[0.95em] w-[0.95em] ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" />
    </svg>
  );
}

/** Right arrow used on primary story actions. */
export function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 16" className={`btn-arrow h-[0.9em] w-[1.15em] ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 8h15M12 3.5 16.5 8 12 12.5" />
    </svg>
  );
}
