import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { offerings, venues, type Offering } from "@/db/schema";
import { requireStaff } from "@/lib/staff-auth";
import { Badge, btn, Card, Flash, H1, input } from "@/components/staff/ui";

export const metadata = { title: "Offerings" };

async function save(fd: FormData) {
  "use server";
  await requireStaff();
  const id = Number(fd.get("id") || 0);
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const price = s("price");
  const values = {
    slug: s("slug").toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    kind: s("kind") as Offering["kind"],
    status: s("status") as Offering["status"],
    bookingMode: s("bookingMode") as Offering["bookingMode"],
    title: s("title"),
    subtitle: s("subtitle") || null,
    summary: s("summary"),
    venueId: Number(s("venueId")) || null,
    location: s("location") || null,
    image: s("image") || "/images/placeholders/stone-passage.jpg",
    imageAlt: s("imageAlt"),
    eligibility: s("eligibility") || null,
    duration: s("duration") || null,
    season: s("season") || null,
    inclusions: s("inclusions").split("\n").map((x) => x.trim()).filter(Boolean),
    priceAmount: price ? Math.round(Number(price) * 100) : null,
    priceNote: s("priceNote") || null,
    maxPartySize: Math.max(1, Number(s("maxPartySize")) || 6),
    sortOrder: Number(s("sortOrder")) || 100,
    isDemo: fd.get("isDemo") === "on",
  };
  if (values.bookingMode === "slots" && !values.venueId) redirect(`/staff/offerings?m=${encodeURIComponent("Slot booking needs a venue.")}`);
  if (id) await db.update(offerings).set(values).where(eq(offerings.id, id));
  else await db.insert(offerings).values(values);
  revalidatePath("/", "layout");
  redirect(`/staff/offerings?m=${encodeURIComponent(`Saved “${values.title}”.`)}`);
}

function OfferingForm({ o, venueList }: { o?: Offering; venueList: { id: number; name: string }[] }) {
  const t = (name: keyof Offering | "price", label: string, val: unknown, opts: { wide?: boolean; type?: string; req?: boolean } = {}) => (
    <label className={`block text-sm ${opts.wide ? "md:col-span-3" : ""}`}>
      <span className="label">{label}</span>
      <input name={name} type={opts.type ?? "text"} step={opts.type === "number" ? "any" : undefined} defaultValue={(val as string) ?? ""} className={input} required={opts.req} />
    </label>
  );
  const sel = (name: string, label: string, val: string, options: string[]) => (
    <label className="block text-sm">
      <span className="label">{label}</span>
      <select name={name} defaultValue={val} className={input}>
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
  return (
    <form action={save} className="grid gap-4 md:grid-cols-3">
      <input type="hidden" name="id" value={o?.id ?? ""} />
      {t("title", "Title", o?.title, { req: true })}
      {t("slug", "Slug (URL)", o?.slug, { req: true })}
      {sel("kind", "Kind", o?.kind ?? "experience", ["experience", "hotel", "service", "wildlife"])}
      {sel("status", "Status", o?.status ?? "draft", ["draft", "upcoming", "published"])}
      {sel("bookingMode", "Booking", o?.bookingMode ?? "enquiry", ["enquiry", "slots"])}
      <label className="block text-sm">
        <span className="label">Venue (needed for slots)</span>
        <select name="venueId" defaultValue={o?.venueId ?? ""} className={input}>
          <option value="">—</option>
          {venueList.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
      {t("subtitle", "Subtitle", o?.subtitle)}
      {t("location", "Location / service area / destination", o?.location)}
      {t("eligibility", "Eligibility (shown before booking)", o?.eligibility)}
      <label className="block text-sm md:col-span-3">
        <span className="label">Summary</span>
        <textarea name="summary" defaultValue={o?.summary ?? ""} rows={3} className={input} required />
      </label>
      {t("duration", "Duration", o?.duration)}
      {t("season", "Season", o?.season)}
      {t("maxPartySize", "Max party size", o?.maxPartySize ?? 6, { type: "number" })}
      <label className="block text-sm">
        <span className="label">Inclusions (one per line)</span>
        <textarea name="inclusions" defaultValue={o?.inclusions.join("\n") ?? ""} rows={3} className={input} />
      </label>
      {t("price", "Price per guest, ₹ (blank = not shown)", o?.priceAmount != null ? o.priceAmount / 100 : "", { type: "number" })}
      {t("priceNote", "Price note", o?.priceNote)}
      {t("image", "Image path (e.g. /images/…)", o?.image)}
      {t("imageAlt", "Image description (alt text)", o?.imageAlt)}
      {t("sortOrder", "Sort order", o?.sortOrder ?? 100, { type: "number" })}
      <div className="flex items-center gap-5 md:col-span-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isDemo" defaultChecked={o?.isDemo ?? false} className="h-4 w-4" /> Demo record (hidden when DEMO_CONTENT=false)
        </label>
        <button className={btn}>{o ? "Save" : "Create offering"}</button>
      </div>
    </form>
  );
}

export default async function OfferingsPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  await requireStaff();
  const { m } = await searchParams;
  const [list, venueList] = await Promise.all([db.select().from(offerings).orderBy(asc(offerings.sortOrder)), db.select({ id: venues.id, name: venues.name }).from(venues)]);
  return (
    <>
      <H1>Offerings</H1>
      <p className="mt-2 text-sm text-ink/70">Experiences, hotels, exclusive services and wildlife packages. Only “published” items appear publicly; “upcoming” experiences show as coming soon.</p>
      <Flash msg={m} />
      <div className="mt-6 space-y-3">
        {list.map((o) => (
          <Card key={o.id}>
            <details>
              <summary className="cursor-pointer list-none">
                <span className="font-display text-2xl">{o.title}</span>{" "}
                <Badge tone={o.status === "published" ? "ok" : o.status === "upcoming" ? "warn" : "neutral"}>{o.status}</Badge> <Badge>{o.kind}</Badge> <Badge>{o.bookingMode === "slots" ? "slot booking" : "enquiry only"}</Badge>{" "}
                {o.isDemo && <Badge tone="warn">Demo</Badge>}
              </summary>
              <div className="mt-5">
                <OfferingForm o={o} venueList={venueList} />
              </div>
            </details>
          </Card>
        ))}
        <Card>
          <h2 className="mb-4 font-display text-2xl">New offering</h2>
          <OfferingForm venueList={venueList} />
        </Card>
      </div>
    </>
  );
}
