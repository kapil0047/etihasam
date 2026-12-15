import { and, eq, gt, inArray, sql } from "drizzle-orm";
import type { DB } from "@/db";
import { notificationJobs, offerings, reservations, slots, venues, type NotificationJob } from "@/db/schema";
import { cancellationSms, confirmationSms, reminderSms, type MessageCtx } from "./messages";
import { getSmsProvider, type SmsProvider } from "./sms";

/** Retry delays after attempt 1, 2, 3, 4 (bounded). */
export const RETRY_BACKOFF_MS = [60_000, 5 * 60_000, 15 * 60_000, 60 * 60_000];
const STALE_LOCK_MS = 5 * 60_000;

type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];
type Exec = DB | Tx;

export function reminderTime(startsAt: Date, leadMinutes: number) {
  return new Date(startsAt.getTime() - leadMinutes * 60_000);
}

/**
 * Called inside the booking transaction. Always queues an immediate
 * confirmation. If the booking is made inside the reminder window, the
 * confirmation carries the arrival details and the reminder is recorded as
 * `suppressed` (visible to staff, never sent).
 */
export async function queueBookingNotifications(tx: Exec, ctx: MessageCtx, leadMinutes: number, now: Date) {
  const remindAt = reminderTime(ctx.startsAt, leadMinutes);
  const insideWindow = remindAt.getTime() <= now.getTime();
  await tx.insert(notificationJobs).values([
    {
      reservationId: ctx.reservationId,
      kind: "confirmation",
      dedupeKey: `confirmation:${ctx.reservationId}`,
      body: confirmationSms(ctx, insideWindow),
      runAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      reservationId: ctx.reservationId,
      kind: "reminder",
      dedupeKey: `reminder:${ctx.reservationId}`,
      body: reminderSms(ctx),
      runAt: insideWindow ? now : remindAt,
      status: insideWindow ? "suppressed" : "pending",
      lastError: insideWindow ? "Booked inside the reminder window — arrival details were included in the confirmation." : null,
      createdAt: now,
      updatedAt: now,
    },
  ]);
}

export async function queueCancellation(tx: Exec, ctx: MessageCtx, now: Date) {
  await tx
    .update(notificationJobs)
    .set({ status: "cancelled", lastError: "Booking cancelled", updatedAt: now })
    .where(and(eq(notificationJobs.reservationId, ctx.reservationId), inArray(notificationJobs.status, ["pending", "failed"])));
  await tx
    .insert(notificationJobs)
    .values({
      reservationId: ctx.reservationId,
      kind: "cancellation",
      dedupeKey: `cancellation:${ctx.reservationId}`,
      body: cancellationSms(ctx),
      runAt: now,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({ target: notificationJobs.dedupeKey });
}

async function loadCtx(db: Exec, reservationId: number) {
  const [row] = await db
    .select({ r: reservations, s: slots, v: venues, o: offerings })
    .from(reservations)
    .innerJoin(slots, eq(slots.id, reservations.slotId))
    .innerJoin(venues, eq(venues.id, slots.venueId))
    .innerJoin(offerings, eq(offerings.id, slots.offeringId))
    .where(eq(reservations.id, reservationId));
  return row;
}

export function ctxFrom(row: NonNullable<Awaited<ReturnType<typeof loadCtx>>>): MessageCtx {
  return {
    reference: row.r.reference,
    reservationId: row.r.id,
    offeringTitle: row.o.title,
    venueName: row.v.name,
    tz: row.v.timezone,
    startsAt: row.s.startsAt,
    endsAt: row.s.endsAt,
    partySize: row.r.partySize,
    arrival: row.v.arrivalInstructions,
  };
}

/**
 * Re-plan unsent reminders after a venue's lead time or a slot's start time
 * changes. Sent, cancelled and suppressed reminders are left alone.
 */
export async function replanReminders(db: DB, filter: { venueId?: number; slotId?: number }, now = new Date()) {
  const conds = [eq(reservations.status, "confirmed"), gt(slots.startsAt, now)];
  if (filter.venueId) conds.push(eq(slots.venueId, filter.venueId));
  if (filter.slotId) conds.push(eq(slots.id, filter.slotId));
  const rows = await db
    .select({ r: reservations, s: slots, v: venues, o: offerings })
    .from(reservations)
    .innerJoin(slots, eq(slots.id, reservations.slotId))
    .innerJoin(venues, eq(venues.id, slots.venueId))
    .innerJoin(offerings, eq(offerings.id, slots.offeringId))
    .where(and(...conds));
  let updated = 0;
  for (const row of rows) {
    const ctx = ctxFrom(row);
    const at = reminderTime(row.s.startsAt, row.v.reminderLeadMinutes);
    const res = await db
      .update(notificationJobs)
      .set({ runAt: at > now ? at : now, body: reminderSms(ctx), updatedAt: now })
      .where(and(eq(notificationJobs.dedupeKey, `reminder:${row.r.id}`), eq(notificationJobs.status, "pending")))
      .returning({ id: notificationJobs.id });
    updated += res.length;
  }
  return updated;
}

export type ProcessSummary = { claimed: number; sent: number; retried: number; failed: number; skipped: number };

/**
 * Claim due jobs with FOR UPDATE SKIP LOCKED so concurrent workers never pick
 * the same job, send them, and record the outcome. Safe to run from a
 * long-lived worker, a cron HTTP call, or right after a booking.
 */
export async function processDueJobs(
  db: DB,
  opts: { now?: Date; sms?: SmsProvider; limit?: number; reservationId?: number } = {},
): Promise<ProcessSummary> {
  const now = opts.now ?? new Date();
  const sms = opts.sms ?? getSmsProvider(db);
  const limit = opts.limit ?? 50;
  const staleBefore = new Date(now.getTime() - STALE_LOCK_MS).toISOString();
  const resFilter = opts.reservationId ? sql`AND reservation_id = ${opts.reservationId}` : sql``;
  const claimed = await db.execute<{ id: number }>(sql`
    UPDATE notification_jobs SET status = 'sending', locked_at = ${now.toISOString()}, attempts = attempts + 1, updated_at = ${now.toISOString()}
    WHERE id IN (
      SELECT id FROM notification_jobs
      WHERE ((status = 'pending' AND run_at <= ${now.toISOString()})
          OR (status = 'sending' AND locked_at < ${staleBefore}))
        ${resFilter}
      ORDER BY run_at
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING id`);
  const summary: ProcessSummary = { claimed: claimed.rows.length, sent: 0, retried: 0, failed: 0, skipped: 0 };

  for (const { id } of claimed.rows) {
    const [job] = await db.select().from(notificationJobs).where(eq(notificationJobs.id, id));
    const row = await loadCtx(db, job.reservationId);
    const finish = (set: Partial<NotificationJob>) =>
      db
        .update(notificationJobs)
        .set({ ...set, lockedAt: null, updatedAt: now })
        .where(and(eq(notificationJobs.id, id), eq(notificationJobs.status, "sending")));

    if (!row) {
      await finish({ status: "failed", lastError: "Reservation not found" });
      summary.failed++;
      continue;
    }
    if (job.kind !== "cancellation" && row.r.status === "cancelled") {
      await finish({ status: "cancelled", lastError: "Booking cancelled" });
      summary.skipped++;
      continue;
    }
    if (job.kind === "reminder" && row.s.startsAt <= now) {
      await finish({ status: "expired", lastError: "Experience already started" });
      summary.skipped++;
      continue;
    }

    const result = await sms.send(row.r.phone, job.body, { purpose: job.kind, idempotencyKey: job.dedupeKey });
    if (result.ok) {
      await finish({ status: "sent", sentAt: now, provider: sms.name, providerMessageId: result.id, lastError: null });
      summary.sent++;
      continue;
    }
    const canRetry = result.retryable && job.attempts < job.maxAttempts;
    if (canRetry) {
      const delay = RETRY_BACKOFF_MS[Math.min(job.attempts - 1, RETRY_BACKOFF_MS.length - 1)];
      await finish({ status: "pending", runAt: new Date(now.getTime() + delay), provider: sms.name, lastError: result.error });
      summary.retried++;
    } else {
      await finish({ status: "failed", provider: sms.name, lastError: result.error });
      summary.failed++;
    }
  }
  return summary;
}

/** Staff action: put a failed job back in the queue. */
export async function retryJob(db: DB, jobId: number, now = new Date()) {
  return db
    .update(notificationJobs)
    .set({ status: "pending", runAt: now, maxAttempts: sql`${notificationJobs.attempts} + 3`, updatedAt: now })
    .where(and(eq(notificationJobs.id, jobId), eq(notificationJobs.status, "failed")))
    .returning({ id: notificationJobs.id });
}
