import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { notificationJobs, reservations, slots, blackoutDates } from "@/db/schema";
import { cancelReservation, createReservation } from "@/lib/booking";
import { getAvailability } from "@/lib/availability";
import { localDay } from "@/lib/time";
import { Clock, freshSlot, reseed, testDb } from "./helpers";

const { db, pool } = testDb();
const clock = new Clock(new Date("2026-12-11T04:30:00Z")); // 10:00 IST
let flagshipId: number;
const phone = "+919876543210";
const key = () => `k-${Math.random().toString(36).slice(2)}-${Date.now()}`;

beforeEach(async () => {
  clock.now = new Date("2026-12-11T04:30:00Z");
  const s = await reseed(db, clock.now);
  flagshipId = s.flagship.id;
});
afterAll(() => pool.end());

describe("online reservation (pay later)", () => {
  it("reserves places, records pay-later status and queues SMS jobs", async () => {
    const slot = await freshSlot(db, flagshipId, new Date("2026-12-12T12:30:00Z"), 3); // 18:00 IST next day
    const r = await createReservation(db, { slotId: slot.id, partySize: 2, phone, idempotencyKey: key() }, clock.now);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.reservation.reference).toMatch(/^ETH-[A-Z2-9]{6}$/);
    expect(r.reservation.paymentStatus).toBe("no_charge"); // no price configured for the flagship
    const [after] = await db.select().from(slots).where(eq(slots.id, slot.id));
    expect(after.booked).toBe(2);
    const jobs = await db.select().from(notificationJobs).where(eq(notificationJobs.reservationId, r.reservation.id));
    const reminder = jobs.find((j) => j.kind === "reminder")!;
    expect(jobs.find((j) => j.kind === "confirmation")!.status).toBe("pending");
    expect(reminder.status).toBe("pending");
    expect(reminder.runAt.toISOString()).toBe("2026-12-12T10:30:00.000Z"); // 2h before
  });

  it("lets exactly one of two visitors take the last place", async () => {
    const slot = await freshSlot(db, flagshipId, new Date("2026-12-12T13:00:00Z"), 1);
    const [a, b] = await Promise.all([
      createReservation(db, { slotId: slot.id, partySize: 1, phone, idempotencyKey: key() }, clock.now),
      createReservation(db, { slotId: slot.id, partySize: 1, phone: "+919812345678", idempotencyKey: key() }, clock.now),
    ]);
    const oks = [a, b].filter((x) => x.ok);
    const lost = [a, b].find((x) => !x.ok);
    expect(oks).toHaveLength(1);
    expect(lost && !lost.ok && lost.code).toBe("SOLD_OUT");
    if (lost && !lost.ok && lost.code === "SOLD_OUT") {
      expect(lost.alternatives.length).toBeGreaterThan(0);
      expect(lost.alternatives.every((x) => x.remaining >= 1)).toBe(true);
    }
    const [after] = await db.select().from(slots).where(eq(slots.id, slot.id));
    expect(after.booked).toBe(1);
  });

  it("never oversells under heavy contention", async () => {
    const slot = await freshSlot(db, flagshipId, new Date("2026-12-12T13:30:00Z"), 3);
    const results = await Promise.all(
      Array.from({ length: 12 }, (_, i) =>
        createReservation(db, { slotId: slot.id, partySize: 1, phone: `+9198765432${String(i).padStart(2, "0")}`, idempotencyKey: key() }, clock.now),
      ),
    );
    expect(results.filter((r) => r.ok)).toHaveLength(3);
    const [after] = await db.select().from(slots).where(eq(slots.id, slot.id));
    expect(after.booked).toBe(3);
  });

  it("treats double taps and retries with the same key as one booking", async () => {
    const slot = await freshSlot(db, flagshipId, new Date("2026-12-12T14:00:00Z"), 3);
    const k = key();
    const input = { slotId: slot.id, partySize: 2, phone, idempotencyKey: k };
    const [a, b] = await Promise.all([createReservation(db, input, clock.now), createReservation(db, input, clock.now)]);
    const c = await createReservation(db, input, clock.now);
    expect(a.ok && b.ok && c.ok).toBe(true);
    if (a.ok && b.ok && c.ok) {
      expect(new Set([a.reservation.id, b.reservation.id, c.reservation.id]).size).toBe(1);
      expect([a.replay, b.replay].filter(Boolean)).toHaveLength(1);
    }
    const [after] = await db.select().from(slots).where(eq(slots.id, slot.id));
    expect(after.booked).toBe(2);
    const rows = await db.select().from(reservations).where(eq(reservations.idempotencyKey, k));
    expect(rows).toHaveLength(1);
  });

  it("rejects oversize parties, blackout days and past slots", async () => {
    const slot = await freshSlot(db, flagshipId, new Date("2026-12-12T14:30:00Z"), 10);
    const big = await createReservation(db, { slotId: slot.id, partySize: 7, phone, idempotencyKey: key() }, clock.now);
    expect(!big.ok && big.code).toBe("INVALID");

    await db.insert(blackoutDates).values({ venueId: slot.venueId, day: localDay(slot.startsAt, "Asia/Kolkata"), reason: "test" });
    const closed = await createReservation(db, { slotId: slot.id, partySize: 1, phone, idempotencyKey: key() }, clock.now);
    expect(!closed.ok && closed.code).toBe("CLOSED");

    const past = await freshSlot(db, flagshipId, new Date("2026-12-11T04:00:00Z"), 3);
    const late = await createReservation(db, { slotId: past.id, partySize: 1, phone, idempotencyKey: key() }, clock.now);
    expect(late.ok).toBe(false);
  });

  it("releases capacity exactly once on cancellation", async () => {
    const slot = await freshSlot(db, flagshipId, new Date("2026-12-12T15:00:00Z"), 3);
    const r = await createReservation(db, { slotId: slot.id, partySize: 3, phone, idempotencyKey: key() }, clock.now);
    if (!r.ok) throw new Error("booking failed");
    const [c1, c2, c3] = await Promise.all([
      cancelReservation(db, r.reservation.id, "guest", clock.now),
      cancelReservation(db, r.reservation.id, "guest", clock.now),
      cancelReservation(db, r.reservation.id, "staff", clock.now),
    ]);
    expect([c1, c2, c3].filter((c) => c.ok)).toHaveLength(1);
    const [after] = await db.select().from(slots).where(eq(slots.id, slot.id));
    expect(after.booked).toBe(0);
    const jobs = await db.select().from(notificationJobs).where(eq(notificationJobs.reservationId, r.reservation.id));
    expect(jobs.filter((j) => j.kind === "cancellation")).toHaveLength(1);
    expect(jobs.find((j) => j.kind === "reminder")!.status).toBe("cancelled");
  });
});

describe("availability", () => {
  it("labels slots available, full, closed and past in the venue timezone", async () => {
    const venueId = (await db.select().from(slots).where(eq(slots.offeringId, flagshipId)).limit(1))[0].venueId;
    const a = await getAvailability(db, flagshipId, venueId, { now: clock.now, days: 7 });
    expect(a!.timezone).toBe("Asia/Kolkata");
    const all = a!.days.flatMap((d) => d.slots);
    const states = new Set(all.map((s) => s.state));
    for (const st of ["available", "full", "closed"]) expect(states.has(st as never)).toBe(true);
    expect(a!.days[0].day).toBe("2026-12-11");
    expect(a!.days[0].slots[0].time).toBe("11:00 AM");
    const blackoutDay = a!.days.find((d) => d.blackout);
    expect(blackoutDay?.slots.every((s) => s.state === "closed")).toBe(true);
    // Later the same day, earlier slots are past.
    const later = await getAvailability(db, flagshipId, venueId, { now: new Date("2026-12-11T08:00:00Z"), days: 1 });
    expect(later!.days[0].slots[0].state).toBe("past");
  });
});
