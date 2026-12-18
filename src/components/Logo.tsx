import Image from "next/image";
import Link from "next/link";
import lockup from "../../public/brand/etihasam-lockup.png";
import header from "../../public/brand/etihasam-header.png";
import icon from "../../public/brand/etihasam-icon.png";

/** The full original lockup (gold emblem, wordmark, tagline) at its original
    proportions and colours. The dark wordmark sits directly on the ivory page. */
export function LogoPlaque({ size = "md", href = "/" }: { size?: "sm" | "md" | "lg"; href?: string | null }) {
  const h = size === "lg" ? 150 : size === "md" ? 84 : 56;
  const img = <Image src={lockup} alt="Etihasam — Syncing Generations with Wisdom" height={h} style={{ width: "auto", height: h }} />;
  if (!href) return img;
  return (
    <Link href={href} aria-label="Etihasam home" className="inline-block rounded-[6px]">
      {img}
    </Link>
  );
}

/** Header lockup: the client's emblem above the ETIHASAM wordmark, as in the
    approved homepage reference (the tagline is too fine to read at this size). */
export function LogoHeader() {
  return (
    <Link href="/" aria-label="Etihasam home" className="inline-flex shrink-0 rounded-[6px]">
      <Image src={header} alt="Etihasam" priority className="logo-header h-[46px] w-auto transition-[height] duration-500 ease-[var(--ease-out-soft)] sm:h-[54px] lg:h-[62px]" sizes="120px" />
    </Link>
  );
}

/** The gold emblem alone, for decorative use. */
export function LogoMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  return <Image src={icon} alt="" width={Math.round(size * (icon.width / icon.height))} height={size} className={className} />;
}
