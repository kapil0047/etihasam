import Image from "next/image";
import Link from "next/link";
import lockup from "../../public/brand/etihasam-lockup.png";
import icon from "../../public/brand/etihasam-icon.png";

/** The original Etihasam lockup (gold mark, dark wordmark, tagline), rebuilt only
    from the client's own transparent files at their original proportions and
    colours. The dark wordmark needs a light surface, so it sits on ivory. */
export function LogoPlaque({ size = "md", href = "/" }: { size?: "sm" | "md" | "lg"; href?: string | null }) {
  const h = size === "lg" ? 150 : size === "md" ? 64 : 50;
  const img = (
    <span className="inline-flex items-center justify-center rounded-[12px] bg-ivory px-2.5 py-1.5 shadow-[0_0_0_1px_rgba(214,183,122,0.45),0_10px_30px_-10px_rgba(0,0,0,0.6)]">
      <Image src={lockup} alt="Etihasam — Syncing Generations with Wisdom" height={h} style={{ width: "auto", height: h }} priority={size !== "lg"} />
    </span>
  );
  if (!href) return img;
  return (
    <Link href={href} aria-label="Etihasam home" className="inline-block rounded-[12px]">
      {img}
    </Link>
  );
}

/** The gold mark alone, for dark surfaces and decorative use. */
export function LogoMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  return <Image src={icon} alt="" width={Math.round(size * (icon.width / icon.height))} height={size} className={className} />;
}
