import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { notificationJobs, venues } from "@/db/schema";
import { cancelReservation, createReservation } from "@/lib/booking";
import { processDueJobs, replanReminders, RETRY_BACKOFF_MS } from "@/lib/notifications";
import { Clock, FakeSms, freshSlot, reseed, testDb } from "./helpers";

const { db, pool } = testDb();
const clock = new Clock(new Date("2026-12-11T04:30:00Z"));
let flagshipId: number;
let venueId: number;
const phone = "+919876543210";
const key = () => `k-${Math.random().toString(36).slice(2)}`;
const MIN = 60_000;

async function book(startsAt: Date, party = 1) {
  const slot = await freshSlot(db, flagshipId, startsAt, 5);
  const r = await createReservation(db, { slotId: slot.id, partySize: party, phone, idempotencyKey: key() }, clock.now);
  if (!r.ok) throw new Error(r.message);
  return r.reservation;
}
const jobsFor = (id: number) => db.select().from(notificationJobs).where(eq(notificationJobs.reservationId, id));

beforeEach(async () => {
  clock.now = new Date("2026-12-11T04:30:00Z");
  const s = await reseed(db, clock.now);
  flagshipId = s.flagship.id;
  venueId = s.venue.id;
});
afterAll(() => pool.end());

describe("confirmation and reminder scheduling", () => {
  it("sends the confirmation now and the reminder at start minus lead time, once", async () => {
    const sms = new FakeSms();
    const res = await book(new Date("2026-12-12T12:30:00Z")); // tomorrow 18:00 IST
    await processDueJobs(db, { now: clock.now, sms });
    expect(sms.sent.map((s) => s.purpose)).toEqual(["confirmation"]);
    expect(sms.sent[0].body).toContain(res.reference);
    expect(sms.sent[0].body).toContain("6:00 PM IST");
    expect(sms.sent[0].body).not.toContain("Arrival:");

    clock.now = new Date("2026-12-12T10:29:00Z");
    await processDueJobs(db, { now: clock.now, sms });
    expect(sms.sent).toHaveLength(1);

    clock.now = new Date("2026-12-12T10:30:00Z");
    await processDueJobs(db, { now: clock.now, sms });
    expect(sms.sent.map((s) => s.purpose)).toEqual(["confirmation", "reminder"]);
    expect(sms.sent[1].body).toContain("Arrival:");

    clock.advance(10 * MIN);
    await processDueJobs(db, { now: clock.now, sms });
    expect(sms.sent).toHaveLength(2);
  });

  it("inside the reminder window: one confirmation with arrival details, reminder suppressed", async () => {
    const sms = new FakeSms();
    const res = await book(new Date(clock.now.getTime() + 90 * MIN));
    await processDueJobs(db, { now: clock.now, sms });
    expect(sms.sent).toHaveLength(1);
    expect(sms.sent[0].body).toContain("Arrival:");
    const reminder = (await jobsFor(res.id)).find((j) => j.kind === "reminder")!;
    expect(reminder.status).toBe("suppressed");
    clock.advance(80 * MIN);
    await processDueJobs(db, { now: clock.now, sms });
    expect(sms.sent).toHaveLength(1);
  });

  it("uses the venue's editable lead time and re-plans pending reminders when it changes", async () => {
    const res = await book(new Date("2026-12-12T12:30:00Z"));
    await db.update(venues).set({ reminderLeadMinutes: 30 }).where(eq(venues.id, venueId));
    const n = await replanReminders(db, { venueId }, clock.now);
    expect(n).toBe(1);
    const reminder = (await jobsFor(res.id)).find((j) => j.kind === "reminder")!;
    expect(reminder.runAt.toISOString()).toBe("2026-12-12T12:00:00.000Z");
    // New bookings use the new lead time directly.
    const res2 = await book(new Date("2026-12-13T12:30:00Z"));
    expect((await jobsFor(res2.id)).find((j) => j.kind === "reminder")!.runAt.toISOString()).toBe("2026-12-13T12:00:00.000Z");
  });

  it("cancellation stops the pending reminder and sends a cancellation SMS", async () => {
    const sms = new FakeSms();
    const res = await book(new Date("2026-12-12T12:30:00Z"));
    await processDueJobs(db, { now: clock.now, sms });
    await cancelReservation(db, res.id, "guest", clock.now);
    await processDueJobs(db, { now: clock.now, sms });
    clock.now = new Date("2026-12-12T11:00:00Z");
    await processDueJobs(db, { now: clock.now, sms });
    expect(sms.sent.map((s) => s.purpose)).toEqual(["confirmation", "cancellation"]);
  });
});

describe("delivery retries", () => {
  it("retries transient provider failures with backoff, then succeeds", async () => {
    const sms = new FakeSms();
    sms.failNext = 2;
    const res = await book(new Date("2026-12-12T12:30:00Z"));
    const s1 = await processDueJobs(db, { now: clock.now, sms });
    expect(s1.retried).toBe(1);
    let conf = (await jobsFor(res.id)).find((j) => j.kind === "confirmation")!;
    expect(conf.status).toBe("pending");
    expect(conf.lastError).toContain("simulated outage");
    expect(conf.runAt.getTime()).toBe(clock.now.getTime() + RETRY_BACKOFF_MS[0]);

    // Not yet due: nothing happens.
    await processDueJobs(db, { now: new Date(clock.now.getTime() + RETRY_BACKOFF_MS[0] - 1000), sms });
    clock.advance(RETRY_BACKOFF_MS[0]);
    await processDueJobs(db, { now: clock.now, sms });
    clock.advance(RETRY_BACKOFF_MS[1]);
    await processDueJobs(db, { now: clock.now, sms });
    conf = (await jobsFor(res.id)).find((j) => j.kind === "confirmation")!;
    expect(conf.status).toBe("sent");
    expect(conf.attempts).toBe(3);
    expect(sms.sent.filter((s) => s.purpose === "confirmation")).toHaveLength(1);
  });

  it("stops after the bounded number of attempts and marks the job failed for staff", async () => {
    const sms = new FakeSms();
    sms.failNext = 100;
    const res = await book(new Date("2026-12-14T12:30:00Z"));
    for (let i = 0; i < 8; i++) {
      await processDueJobs(db, { now: clock.now, sms });
      clock.advance(2 * 3600_000);
    }
    const conf = (await jobsFor(res.id)).find((j) => j.kind === "confirmation")!;
    expect(conf.status).toBe("failed");
    expect(conf.attempts).toBe(5);
    expect(conf.lastError).toContain("simulated outage");
  });

  it("fails immediately on a non-retryable error", async () => {
    const sms = new FakeSms();
    sms.failNext = 1;
    sms.retryable = false;
    const res = await book(new Date("2026-12-14T12:30:00Z"));
    await processDueJobs(db, { now: clock.now, sms });
    const conf = (await jobsFor(res.id)).find((j) => j.kind === "confirmation")!;
    expect(conf.status).toBe("failed");
    expect(conf.attempts).toBe(1);
  });

  it("never double-sends when several workers run at once", async () => {
    const sms = new FakeSms();
    for (let i = 0; i < 6; i++) await book(new Date(Date.parse("2026-12-15T06:00:00Z") + i * 30 * MIN));
    await Promise.all(Array.from({ length: 4 }, () => processDueJobs(db, { now: clock.now, sms })));
    expect(sms.sent).toHaveLength(6);
    const sent = await db.select().from(notificationJobs).where(and(eq(notificationJobs.kind, "confirmation"), eq(notificationJobs.status, "sent")));
    expect(sent).toHaveLength(6);
  });

  it("expires a reminder whose experience has already started", async () => {
    const sms = new FakeSms();
    sms.failNext = 100;
    const res = await book(new Date("2026-12-11T09:00:00Z")); // starts in 4.5h; reminder at 07:00Z
    clock.now = new Date("2026-12-11T09:01:00Z");
    sms.failNext = 0;
    await processDueJobs(db, { now: clock.now, sms });
    const reminder = (await jobsFor(res.id)).find((j) => j.kind === "reminder")!;
    expect(reminder.status).toBe("expired");
  });
});
