import { and, eq, gt, asc } from "drizzle-orm";
import { createDb, type DB } from "@/db";
import { slots } from "@/db/schema";
import { seed } from "@/db/seed-data";
import type { SendResult, SmsProvider } from "@/lib/sms";

export function testDb() {
  return createDb(process.env.DATABASE_URL!);
}

/** A controllable clock: tests pass `clock.now` everywhere. */
export class Clock {
  constructor(public now: Date) {}
  advance(ms: number) {
    this.now = new Date(this.now.getTime() + ms);
    return this.now;
  }
}

export async function reseed(db: DB, now: Date) {
  return seed(db, { now, reset: true });
}

/** Fresh future slot with a chosen capacity. */
export async function freshSlot(db: DB, offeringId: number, startsAt: Date, capacity: number) {
  const s = await db
    .select()
    .from(slots)
    .where(and(eq(slots.offeringId, offeringId), gt(slots.startsAt, startsAt)))
    .orderBy(asc(slots.startsAt))
    .limit(1);
  const [row] = await db
    .insert(slots)
    .values({ offeringId, venueId: s[0].venueId, startsAt, endsAt: new Date(startsAt.getTime() + 30 * 60_000), capacity })
    .onConflictDoUpdate({ target: [slots.offeringId, slots.startsAt], set: { capacity, booked: 0, status: "open" } })
    .returning();
  return row;
}

/** Records sends; can be told to fail the next N calls. */
export class FakeSms implements SmsProvider {
  readonly name = "fake";
  sent: { to: string; body: string; purpose: string }[] = [];
  failNext = 0;
  retryable = true;
  async send(to: string, body: string, meta: { purpose: string }): Promise<SendResult> {
    if (this.failNext > 0) {
      this.failNext--;
      return { ok: false, error: "simulated outage", retryable: this.retryable };
    }
    this.sent.push({ to, body, purpose: meta.purpose });
    return { ok: true, id: `fake-${this.sent.length}` };
  }
}
