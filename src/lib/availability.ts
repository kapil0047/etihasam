import { and, asc, eq, gte, isNull, lt, or, sql } from "drizzle-orm";
import type { DB } from "@/db";
import { blackoutDates, slots, venues } from "@/db/schema";
import { config } from "./config";
import { addDaysToDay, fmtTime, localDay } from "./time";

export type SlotState = "available" | "full" | "closed" | "past";
export type SlotView = {
  id: number;
  startsAt: string;
  endsAt: string;
  time: string;
  remaining: number;
  capacity: number;
  state: SlotState;
};
export type DayView = { day: string; blackout: string | null; slots: SlotView[]; bookable: number };
export type Availability = { timezone: string; venueId: number; days: DayView[] };

/** Slot list for an offering grouped by local day in the venue timezone. */
export async function getAvailability(
  db: DB,
  offeringId: number,
  venueId: number,
  opts: { now?: Date; days?: number } = {},
): Promise<Availability | null> {
  const now = opts.now ?? new Date();
  const [venue] = await db.select().from(venues).where(eq(venues.id, venueId));
  if (!venue) return null;
  const tz = venue.timezone;
  const today = localDay(now, tz);
  const nDays = opts.days ?? 14;
  const lastDay = addDaysToDay(today, nDays);
  const windowStart = new Date(now.getTime() - 24 * 3600_000);
  const windowEnd = new Date(now.getTime() + (nDays + 1) * 24 * 3600_000);

  const conds = [eq(slots.offeringId, offeringId), eq(slots.venueId, venueId), gte(slots.startsAt, windowStart), lt(slots.startsAt, windowEnd)];
  if (!config.demoContent) conds.push(eq(slots.isDemo, false));
  const rows = await db.select().from(slots).where(and(...conds)).orderBy(asc(slots.startsAt));
  const blackouts = await db
    .select()
    .from(blackoutDates)
    .where(
      and(
        eq(blackoutDates.venueId, venueId),
        or(isNull(blackoutDates.offeringId), eq(blackoutDates.offeringId, offeringId)),
        gte(blackoutDates.day, today),
        sql`${blackoutDates.day} <= ${lastDay}`,
      ),
    );
  const blackoutMap = new Map(blackouts.map((b) => [b.day, b.reason || "Closed"]));

  const days: DayView[] = [];
  for (let i = 0; i < nDays; i++) {
    const day = addDaysToDay(today, i);
    const blackout = blackoutMap.get(day) ?? null;
    const daySlots = rows
      .filter((s) => localDay(s.startsAt, tz) === day)
      .map<SlotView>((s) => {
        const remaining = Math.max(0, s.capacity - s.booked);
        let state: SlotState = "available";
        if (s.startsAt <= now) state = "past";
        else if (blackout || s.status === "closed") state = "closed";
        else if (remaining === 0) state = "full";
        return {
          id: s.id,
          startsAt: s.startsAt.toISOString(),
          endsAt: s.endsAt.toISOString(),
          time: fmtTime(s.startsAt, tz),
          remaining: state === "available" ? remaining : 0,
          capacity: s.capacity,
          state,
        };
      });
    days.push({ day, blackout, slots: daySlots, bookable: daySlots.filter((s) => s.state === "available").length });
  }
  return { timezone: tz, venueId, days };
}
