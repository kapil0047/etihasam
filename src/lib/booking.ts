import { and, eq, gt, sql } from "drizzle-orm";
import type { DB } from "@/db";
import { blackoutDates, offerings, reservations, slots, venues, type Reservation } from "@/db/schema";
import { config } from "./config";
import { makeReference, phoneHash } from "./crypto";
import { ctxFrom, queueBookingNotifications, queueCancellation } from "./notifications";
import { fmtTime, localDay } from "./time";

export type BookingInput = {
  slotId: number;
  partySize: number;
  phone: string; // verified E.164
  guestName?: string;
  idempotencyKey: string;
};

export type Alternative = { id: number; startsAt: string; time: string; day: string; remaining: number };
export type BookingResult =
  | { ok: true; reservation: Reservation; replay: boolean }
  | { ok: false; code: "SOLD_OUT"; message: string; alternatives: Alternative[] }
  | { ok: false; code: "INVALID" | "NOT_FOUND" | "CLOSED"; message: string };

class SoldOut extends Error {}
class Closed extends Error {}

/** Nearest future open slots for the same offering with enough places. */
export async function nearestAlternatives(db: DB, slotId: number, partySize: number, now = new Date(), limit = 3): Promise<Alternative[]> {
  const [orig] = await db.select().from(slots).where(eq(slots.id, slotId));
  if (!orig) return [];
  const [venue] = await db.select().from(venues).where(eq(venues.id, orig.venueId));
  const demoFilter = config.demoContent ? sql`` : sql`AND s.is_demo = false`;
  const res = await db.execute<{ id: number; starts_at: string; remaining: number }>(sql`
    SELECT s.id, s.starts_at, (s.capacity - s.booked) AS remaining
    FROM slots s
    WHERE s.offering_id = ${orig.offeringId} AND s.venue_id = ${orig.venueId}
      AND s.status = 'open' AND s.starts_at > ${now.toISOString()}
      AND s.capacity - s.booked >= ${partySize} AND s.id <> ${slotId}
      ${demoFilter}
      AND NOT EXISTS (
        SELECT 1 FROM blackout_dates b
        WHERE b.venue_id = s.venue_id AND (b.offering_id IS NULL OR b.offering_id = s.offering_id)
          AND b.day = (s.starts_at AT TIME ZONE ${venue.timezone})::date)
    ORDER BY abs(extract(epoch FROM s.starts_at - ${orig.startsAt.toISOString()}::timestamptz))
    LIMIT ${limit}`);
  return res.rows.map((r) => {
    const d = new Date(r.starts_at);
    return { id: r.id, startsAt: d.toISOString(), time: fmtTime(d, venue.timezone), day: localDay(d, venue.timezone), remaining: Number(r.remaining) };
  });
}

/**
 * Reserve places in a dated slot. One transaction: blackout check, an atomic
 * conditional capacity increment, the reservation row and its SMS jobs.
 * Replays with the same idempotency key return the original reservation.
 */
export async function createReservation(db: DB, input: BookingInput, now = new Date()): Promise<BookingResult> {
  if (!input.idempotencyKey || input.idempotencyKey.length < 8 || input.idempotencyKey.length > 100) {
    return { ok: false, code: "INVALID", message: "Missing request key." };
  }
  const existing = await db.select().from(reservations).where(eq(reservations.idempotencyKey, input.idempotencyKey));
  if (existing[0]) return { ok: true, reservation: existing[0], replay: true };

  const [row] = await db
    .select({ s: slots, o: offerings, v: venues })
    .from(slots)
    .innerJoin(offerings, eq(offerings.id, slots.offeringId))
    .innerJoin(venues, eq(venues.id, slots.venueId))
    .where(eq(slots.id, input.slotId));
  if (!row || row.o.status !== "published" || row.o.bookingMode !== "slots" || !row.v.active) {
    return { ok: false, code: "NOT_FOUND", message: "This time is not available for online booking." };
  }
  if (!config.demoContent && (row.s.isDemo || row.o.isDemo)) {
    return { ok: false, code: "NOT_FOUND", message: "This time is not available for online booking." };
  }
  const p = Math.floor(input.partySize);
  if (!(p >= 1 && p <= row.o.maxPartySize)) {
    return { ok: false, code: "INVALID", message: `Party size must be between 1 and ${row.o.maxPartySize}.` };
  }

  try {
    const reservation = await db.transaction(async (tx) => {
      const day = localDay(row.s.startsAt, row.v.timezone);
      const bo = await tx
        .select({ id: blackoutDates.id })
        .from(blackoutDates)
        .where(
          and(
            eq(blackoutDates.venueId, row.v.id),
            eq(blackoutDates.day, day),
            sql`(${blackoutDates.offeringId} IS NULL OR ${blackoutDates.offeringId} = ${row.o.id})`,
          ),
        );
      if (bo.length) throw new Closed();

      // Atomic capacity check: only succeeds if enough places remain.
      const upd = await tx
        .update(slots)
        .set({ booked: sql`${slots.booked} + ${p}` })
        .where(
          and(
            eq(slots.id, row.s.id),
            eq(slots.status, "open"),
            gt(slots.startsAt, now),
            sql`${slots.booked} + ${p} <= ${slots.capacity}`,
          ),
        )
        .returning({ id: slots.id });
      if (upd.length === 0) throw new SoldOut();

      let created: Reservation | undefined;
      for (let attempt = 0; attempt < 5 && !created; attempt++) {
        const reference = makeReference("ETH");
        const ins = await tx
          .insert(reservations)
          .values({
            reference,
            slotId: row.s.id,
            partySize: p,
            guestName: input.guestName?.trim().slice(0, 80) || null,
            phone: input.phone,
            phoneHash: phoneHash(input.phone),
            paymentStatus: row.o.priceAmount ? "pay_later" : "no_charge",
            amount: row.o.priceAmount ? row.o.priceAmount * p : null,
            idempotencyKey: input.idempotencyKey,
            createdAt: now,
          })
          .onConflictDoNothing({ target: reservations.reference })
          .returning();
        created = ins[0];
      }
      if (!created) throw new Error("Could not allocate a booking reference");

      await queueBookingNotifications(
        tx,
        ctxFrom({ r: created, s: row.s, v: row.v, o: row.o }),
        row.v.reminderLeadMinutes,
        now,
      );
      return created;
    });
    return { ok: true, reservation, replay: false };
  } catch (e) {
    // A concurrent duplicate (double tap) may have committed first: whatever
    // this attempt hit, the original reservation is the answer.
    const [dupe] = await db.select().from(reservations).where(eq(reservations.idempotencyKey, input.idempotencyKey));
    if (dupe) return { ok: true, reservation: dupe, replay: true };
    if (e instanceof SoldOut) {
      return {
        ok: false,
        code: "SOLD_OUT",
        message: "Those places were just taken. Here are the nearest times with room for your party.",
        alternatives: await nearestAlternatives(db, input.slotId, p, now),
      };
    }
    if (e instanceof Closed) return { ok: false, code: "CLOSED", message: "The venue is closed on this date." };
    throw e;
  }
}

/** Cancel once. Capacity is released only by the call that flips the status. */
export async function cancelReservation(db: DB, reservationId: number, by: "guest" | "staff", now = new Date()) {
  return db.transaction(async (tx) => {
    const upd = await tx
      .update(reservations)
      .set({ status: "cancelled", cancelledAt: now, cancelledBy: by })
      .where(and(eq(reservations.id, reservationId), eq(reservations.status, "confirmed")))
      .returning();
    const r = upd[0];
    if (!r) return { ok: false as const, alreadyCancelled: true };
    await tx
      .update(slots)
      .set({ booked: sql`${slots.booked} - ${r.partySize}` })
      .where(eq(slots.id, r.slotId));
    const [row] = await tx
      .select({ s: slots, v: venues, o: offerings })
      .from(slots)
      .innerJoin(venues, eq(venues.id, slots.venueId))
      .innerJoin(offerings, eq(offerings.id, slots.offeringId))
      .where(eq(slots.id, r.slotId));
    await queueCancellation(tx, ctxFrom({ r, ...row }), now);
    return { ok: true as const, reservation: r };
  });
}

export async function getReservationDetail(db: DB, reservationId: number) {
  const [row] = await db
    .select({ r: reservations, s: slots, v: venues, o: offerings })
    .from(reservations)
    .innerJoin(slots, eq(slots.id, reservations.slotId))
    .innerJoin(venues, eq(venues.id, slots.venueId))
    .innerJoin(offerings, eq(offerings.id, slots.offeringId))
    .where(eq(reservations.id, reservationId));
  return row ?? null;
}
