import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { venues } from "@/db/schema";
import { replanReminders } from "@/lib/notifications";
import { requireStaff } from "@/lib/staff-auth";
import { Badge, btn, Card, Flash, H1, input } from "@/components/staff/ui";

export const metadata = { title: "Venues" };

async function save(fd: FormData) {
  "use server";
  await requireStaff();
  const id = Number(fd.get("id") || 0);
  const lead = Math.max(0, Math.min(7 * 24 * 60, Number(fd.get("reminderLeadMinutes") || 120)));
  const tz = String(fd.get("timezone") || "Asia/Kolkata");
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
  } catch {
    redirect(`/staff/venues?m=${encodeURIComponent("Unknown timezone: " + tz)}`);
  }
  const values = {
    name: String(fd.get("name") || "").trim(),
    slug: String(fd.get("slug") || "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    city: String(fd.get("city") || "").trim(),
    region: String(fd.get("region") || "").trim() || null,
    timezone: tz,
    address: String(fd.get("address") || "").trim() || null,
    arrivalInstructions: String(fd.get("arrivalInstructions") || "").trim() || null,
    reminderLeadMinutes: lead,
    active: fd.get("active") === "on",
    isDemo: fd.get("isDemo") === "on",
  };
  let msg = "Venue saved.";
  if (id) {
    const [before] = await db.select().from(venues).where(eq(venues.id, id));
    await db.update(venues).set(values).where(eq(venues.id, id));
    if (before && before.reminderLeadMinutes !== lead) {
      const n = await replanReminders(db, { venueId: id });
      msg = `Venue saved. ${n} pending reminder${n === 1 ? "" : "s"} rescheduled to the new lead time.`;
    }
  } else await db.insert(venues).values(values);
  revalidatePath("/staff/venues");
  redirect(`/staff/venues?m=${encodeURIComponent(msg)}`);
}

function VenueForm({ v }: { v?: typeof venues.$inferSelect }) {
  const f = (name: string, label: string, val?: string | number | null, type = "text") => (
    <label className="block text-sm">
      <span className="label">{label}</span>
      <input name={name} type={type} defaultValue={val ?? ""} className={input} required={["name", "slug", "city"].includes(name)} />
    </label>
  );
  return (
    <form action={save} className="grid gap-4 md:grid-cols-3">
      <input type="hidden" name="id" value={v?.id ?? ""} />
      {f("name", "Name", v?.name)}
      {f("slug", "Slug", v?.slug)}
      {f("city", "City", v?.city)}
      {f("region", "Region", v?.region)}
      {f("timezone", "Timezone (IANA)", v?.timezone ?? "Asia/Kolkata")}
      {f("reminderLeadMinutes", "SMS reminder lead time (minutes)", v?.reminderLeadMinutes ?? 120, "number")}
      <label className="block text-sm md:col-span-3">
        <span className="label">Address</span>
        <input name="address" defaultValue={v?.address ?? ""} className={input} />
      </label>
      <label className="block text-sm md:col-span-3">
        <span className="label">Arrival instructions (sent in confirmation/reminder SMS)</span>
        <textarea name="arrivalInstructions" defaultValue={v?.arrivalInstructions ?? ""} className={input} rows={2} />
      </label>
      <div className="flex flex-wrap items-center gap-5 md:col-span-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={v?.active ?? true} className="h-4 w-4" /> Active
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isDemo" defaultChecked={v?.isDemo ?? false} className="h-4 w-4" /> Demo record
        </label>
        <button className={btn}>{v ? "Save venue" : "Add venue"}</button>
      </div>
    </form>
  );
}

export default async function VenuesPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  await requireStaff();
  const { m } = await searchParams;
  const list = await db.select().from(venues).orderBy(asc(venues.id));
  return (
    <>
      <H1>Venues</H1>
      <Flash msg={m} />
      <div className="mt-6 space-y-4">
        {list.map((v) => (
          <Card key={v.id}>
            <details>
              <summary className="cursor-pointer list-none">
                <span className="font-display text-2xl">{v.name}</span>{" "}
                <span className="text-sm text-ink/70">
                  {v.city} · {v.timezone} · reminder {v.reminderLeadMinutes} min before
                </span>{" "}
                {!v.active && <Badge tone="warn">Inactive</Badge>} {v.isDemo && <Badge tone="warn">Demo</Badge>}
              </summary>
              <div className="mt-5">
                <VenueForm v={v} />
              </div>
            </details>
          </Card>
        ))}
        <Card>
          <h2 className="mb-4 font-display text-2xl">Add a venue</h2>
          <VenueForm />
        </Card>
      </div>
    </>
  );
}
