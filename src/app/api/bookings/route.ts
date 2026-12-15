import { after } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { db } from "@/db";
import { createReservation, getReservationDetail } from "@/lib/booking";
import { processDueJobs } from "@/lib/notifications";
import { VERIFIED_COOKIE, readVerifiedPhone } from "@/lib/otp";
import { normalisePhone } from "@/lib/phone";
import { reservationView } from "@/lib/reservation-view";

const schema = z.object({
  slotId: z.number().int().positive(),
  partySize: z.number().int().min(1).max(50),
  guestName: z.string().trim().max(80).optional(),
  countryCode: z.string().max(4),
  phone: z.string().max(20),
  idempotencyKey: z.string().min(8).max(100),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false, code: "INVALID", message: "Please check your booking details." }, { status: 400 });
  const d = parsed.data;
  const p = normalisePhone(d.countryCode, d.phone);
  const verified = readVerifiedPhone((await cookies()).get(VERIFIED_COOKIE)?.value);
  if (!p.ok || !verified || verified !== p.e164) {
    return Response.json({ ok: false, code: "VERIFY", message: "Please verify your mobile number to confirm." }, { status: 401 });
  }
  const r = await createReservation(db, { slotId: d.slotId, partySize: d.partySize, phone: p.e164, guestName: d.guestName, idempotencyKey: d.idempotencyKey });
  if (!r.ok) return Response.json(r, { status: r.code === "SOLD_OUT" ? 409 : r.code === "NOT_FOUND" ? 404 : 400 });

  // Send the confirmation straight away; the scheduled worker retries if this fails.
  if (!r.replay) {
    const id = r.reservation.id;
    after(async () => {
      try {
        await processDueJobs(db, { reservationId: id, limit: 5 });
      } catch (e) {
        console.error("[bookings] immediate confirmation send failed; worker will retry:", (e as Error).message);
      }
    });
  }
  const detail = await getReservationDetail(db, r.reservation.id);
  return Response.json({ ok: true, replay: r.replay, reservation: reservationView(detail!) });
}
