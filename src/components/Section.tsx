export function Section({
  id,
  tone = "dark",
  className = "",
  children,
  labelledBy,
  wide = false,
}: {
  id?: string;
  tone?: "dark" | "char" | "deep" | "ivory";
  className?: string;
  children: React.ReactNode;
  labelledBy?: string;
  wide?: boolean;
}) {
  const bg = tone === "ivory" ? "bg-ivory text-dark on-ivory" : tone === "char" ? "bg-navy-2" : tone === "deep" ? "bg-deep" : "bg-navy";
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${bg} ${className}`}>
      <div className={`mx-auto ${wide ? "max-w-[1600px]" : "max-w-[1360px]"} px-5 py-20 sm:px-8 md:py-32 lg:px-12`}>{children}</div>
    </section>
  );
}

export function PlaceholderNote() {
  return <span className="placeholder-tag">Development placeholder image</span>;
}
