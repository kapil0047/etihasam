import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, asc, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { blackoutDates, offerings, slots, venues } from "@/db/schema";
import { replanReminders } from "@/lib/notifications";
import { requireStaff } from "@/lib/staff-auth";
import { addDaysToDay, fmtTime, localDay, zonedToUtc } from "@/lib/time";
import { Badge, btn, btnGhost, Card, Flash, H1, input, Table, Td } from "@/components/staff/ui";

export const metadata = { title: "Slots & blackouts" };
const back = (o: number, m: string) => redirect(`/staff/slots?o=${o}&m=${encodeURIComponent(m)}`);

async function generate(fd: FormData) {
  "use server";
  await requireStaff();
  const oid = Number(fd.get("offeringId"));
  const [o] = await db.select().from(offerings).where(eq(offerings.id, oid));
  if (!o?.venueId) back(oid, "This offering has no venue.");
  const [v] = await db.select().from(venues).where(eq(venues.id, o!.venueId!));
  const from = String(fd.get("from"));
  const to = String(fd.get("to"));
  const times = String(fd.get("times")).split(/[,\s]+/).filter((x) => /^\d{1,2}:\d{2}$/.test(x));
  const minutes = Math.max(5, Number(fd.get("duration")) || 30);
  const capacity = Math.max(1, Number(fd.get("capacity")) || 1);
  if (!from || !to || to < from || !times.length) back(oid, "Check the dates and times (HH:MM, comma separated).");
  const rows: (typeof slots.$inferInsert)[] = [];
  for (let d = from; d <= to && rows.length < 2000; d = addDaysToDay(d, 1)) {
    for (const t of times) {
      const startsAt = zonedToUtc(d, t.padStart(5, "0"), v.timezone);
      rows.push({ offeringId: oid, venueId: v.id, startsAt, endsAt: new Date(startsAt.getTime() + minutes * 60_000), capacity, isDemo: false });
    }
  }
  const ins = await db.insert(slots).values(rows).onConflictDoNothing().returning({ id: slots.id });
  revalidatePath("/staff/slots");
  back(oid, `Created ${ins.length} slot(s); ${rows.length - ins.length} already existed.`);
}

async function updateSlot(fd: FormData) {
  "use server";
  await requireStaff();
  const id = Number(fd.get("id"));
  const oid = Number(fd.get("o"));
  const op = String(fd.get("op"));
  const [s] = await db.select().from(slots).where(eq(slots.id, id));
  if (!s) back(oid, "Slot not found.");
  if (op === "capacity") {
    const cap = Number(fd.get("capacity"));
    const r = await db.update(slots).set({ capacity: cap }).where(and(eq(slots.id, id), sql`${slots.booked} <= ${cap}`)).returning();
    back(oid, r.length ? "Capacity updated." : `Capacity can't go below the ${s.booked} place(s) already booked.`);
  }
  if (op === "toggle") {
    await db.update(slots).set({ status: s.status === "open" ? "closed" : "open" }).where(eq(slots.id, id));
    back(oid, s.status === "open" ? "Slot closed to new bookings (existing bookings kept)." : "Slot reopened.");
  }
  if (op === "move") {
    const [v] = await db.select().from(venues).where(eq(venues.id, s.venueId));
    const day = String(fd.get("day"));
    const time = String(fd.get("time"));
    const startsAt = zonedToUtc(day, time, v.timezone);
    const len = s.endsAt.getTime() - s.startsAt.getTime();
    await db.update(slots).set({ startsAt, endsAt: new Date(startsAt.getTime() + len) }).where(eq(slots.id, id));
    const n = await replanReminders(db, { slotId: id });
    back(oid, `Slot moved. ${n} reminder(s) rescheduled. Tell affected guests about the change.`);
  }
  if (op === "delete") {
    const r = await db.delete(slots).where(and(eq(slots.id, id), eq(slots.booked, 0))).returning();
    back(oid, r.length ? "Slot deleted." : "Slots with bookings can't be deleted — close it instead.");
  }
}

async function blackout(fd: FormData) {
  "use server";
  await requireStaff();
  const oid = Number(fd.get("o"));
  if (fd.get("op") === "delete") {
    await db.delete(blackoutDates).where(eq(blackoutDates.id, Number(fd.get("id"))));
    back(oid, "Blackout removed.");
  }
  const [o] = await db.select().from(offerings).where(eq(offerings.id, oid));
  await db.insert(blackoutDates).values({
    venueId: o.venueId!,
    offeringId: fd.get("allOfferings") === "on" ? null : oid,
    day: String(fd.get("day")),
    reason: String(fd.get("reason") || "") || null,
  });
  back(oid, "Blackout date added. Existing bookings on that day are not cancelled automatically.");
}

export default async function SlotsPage({ searchParams }: { searchParams: Promise<{ o?: string; m?: string }> }) {
  await requireStaff();
  const sp = await searchParams;
  const bookable = await db.select().from(offerings).where(eq(offerings.bookingMode, "slots")).orderBy(asc(offerings.sortOrder));
  const o = bookable.find((x) => x.id === Number(sp.o)) ?? bookable[0];
  if (!o) return <H1>No slot-bookable offerings yet</H1>;
  const [v] = await db.select().from(venues).where(eq(venues.id, o.venueId!));
  const now = new Date();
  const list = await db
    .select()
    .from(slots)
    .where(and(eq(slots.offeringId, o.id), gte(slots.startsAt, new Date(now.getTime() - 86400_000)), lt(slots.startsAt, new Date(now.getTime() + 15 * 86400_000))))
    .orderBy(asc(slots.startsAt));
  const bos = await db.select().from(blackoutDates).where(and(eq(blackoutDates.venueId, v.id), gte(blackoutDates.day, localDay(now, v.timezone)))).orderBy(asc(blackoutDates.day));
  const today = localDay(now, v.timezone);
  const byDay = new Map<string, typeof list>();
  for (const s of list) {
    const d = localDay(s.startsAt, v.timezone);
    byDay.set(d, [...(byDay.get(d) ?? []), s]);
  }
  return (
    <>
      <H1>Slots &amp; blackouts</H1>
      <form className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="label">Offering</span>
          <select name="o" defaultValue={o.id} className={input}>
            {bookable.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
        </label>
        <button className={btnGhost}>Show</button>
      </form>
      <p className="mt-2 text-sm text-ink/70">
        Venue: {v.name} · times in {v.timezone}
      </p>
      <Flash msg={sp.m} />

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-2xl">Add dated slots</h2>
          <form action={generate} className="mt-4 grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="offeringId" value={o.id} />
            <label className="text-sm">
              <span className="label">From</span>
              <input type="date" name="from" defaultValue={today} className={input} required />
            </label>
            <label className="text-sm">
              <span className="label">To</span>
              <input type="date" name="to" defaultValue={addDaysToDay(today, 6)} className={input} required />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="label">Start times (local, comma separated)</span>
              <input name="times" defaultValue="11:00, 12:00, 16:00, 17:00, 18:00" className={input} required />
            </label>
            <label className="text-sm">
              <span className="label">Length (minutes)</span>
              <input type="number" name="duration" defaultValue={30} className={input} />
            </label>
            <label className="text-sm">
              <span className="label">Capacity (places)</span>
              <input type="number" name="capacity" defaultValue={3} min={1} className={input} />
            </label>
            <button className={`${btn} sm:col-span-2 sm:justify-self-start`}>Create slots</button>
          </form>
        </Card>
        <Card>
          <h2 className="font-display text-2xl">Blackout dates</h2>
          <form action={blackout} className="mt-4 grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="o" value={o.id} />
            <label className="text-sm">
              <span className="label">Date</span>
              <input type="date" name="day" min={today} className={input} required />
            </label>
            <label className="text-sm">
              <span className="label">Reason (shown to guests)</span>
              <input name="reason" className={input} placeholder="Venue closed" />
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" name="allOfferings" className="h-4 w-4" /> Close the whole venue (all offerings)
            </label>
            <button className={`${btn} sm:justify-self-start`}>Add blackout</button>
          </form>
          <ul className="mt-4 divide-y divide-ink/10 text-sm">
            {bos.map((b) => (
              <li key={b.id} className="flex items-center justify-between py-2">
                <span>
                  {b.day} · {b.reason ?? "Closed"} {b.offeringId ? "" : <Badge>whole venue</Badge>}
                </span>
                <form action={blackout}>
                  <input type="hidden" name="o" value={o.id} />
                  <input type="hidden" name="id" value={b.id} />
                  <button name="op" value="delete" className={btnGhost}>
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <h2 className="mt-10 font-display text-3xl">Next 14 days</h2>
      {[...byDay.entries()].map(([day, ss]) => (
        <div key={day} className="mt-5">
          <h3 className="mb-2 font-semibold">
            {day} {bos.some((b) => b.day === day) && <Badge tone="bad">Blackout</Badge>}
          </h3>
          <Table head={["Time", "Booked / capacity", "Status", "Capacity", "Move", ""]}>
            {ss.map((s) => (
              <tr key={s.id} className={s.startsAt < now ? "opacity-50" : ""}>
                <Td className="font-semibold tabular-nums">{fmtTime(s.startsAt, v.timezone)}</Td>
                <Td>
                  {s.booked} / {s.capacity} {s.booked >= s.capacity && <Badge tone="warn">Full</Badge>} {s.isDemo && <Badge tone="warn">Demo</Badge>}
                </Td>
                <Td>
                  <Badge tone={s.status === "open" ? "ok" : "bad"}>{s.status}</Badge>
                </Td>
                <Td>
                  <form action={updateSlot} className="flex gap-2">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="o" value={o.id} />
                    <label className="sr-only" htmlFor={`cap-${s.id}`}>
                      Capacity
                    </label>
                    <input id={`cap-${s.id}`} type="number" name="capacity" defaultValue={s.capacity} min={s.booked} className={`${input} !w-20`} />
                    <button name="op" value="capacity" className={btnGhost}>
                      Set
                    </button>
                  </form>
                </Td>
                <Td>
                  <form action={updateSlot} className="flex gap-2">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="o" value={o.id} />
                    <input type="date" name="day" defaultValue={day} className={`${input} !w-36`} aria-label="New date" />
                    <input type="time" name="time" defaultValue={fmtTime(s.startsAt, v.timezone).replace(/(\d+):(\d+) (AM|PM)/, (_, h, mi, ap) => `${String((Number(h) % 12) + (ap === "PM" ? 12 : 0)).padStart(2, "0")}:${mi}`)} className={`${input} !w-28`} aria-label="New time" />
                    <button name="op" value="move" className={btnGhost}>
                      Move
                    </button>
                  </form>
                </Td>
                <Td>
                  <form action={updateSlot} className="flex gap-2">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="o" value={o.id} />
                    <button name="op" value="toggle" className={btnGhost}>
                      {s.status === "open" ? "Close" : "Reopen"}
                    </button>
                    {s.booked === 0 && (
                      <button name="op" value="delete" className={btnGhost}>
                        Delete
                      </button>
                    )}
                  </form>
                </Td>
              </tr>
            ))}
          </Table>
        </div>
      ))}
    </>
  );
}
