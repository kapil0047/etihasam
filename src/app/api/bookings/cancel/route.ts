import { after } from "next/server";
import { db } from "@/db";
import { cancelReservation, getReservationDetail } from "@/lib/booking";
import { verifyToken } from "@/lib/crypto";
import { processDueJobs } from "@/lib/notifications";
import { reservationView } from "@/lib/reservation-view";

export async function POST(req: Request) {
  const { token } = (await req.json().catch(() => ({}))) as { token?: string };
  const t = verifyToken<{ r: number; exp: number }>(token, "manage");
  if (!t) return Response.json({ ok: false, error: "This link is invalid or has expired. Find your booking again to cancel." }, { status: 401 });
  const before = await getReservationDetail(db, t.r);
  if (!before) return Response.json({ ok: false, error: "Booking not found." }, { status: 404 });
  if (before.s.startsAt <= new Date()) return Response.json({ ok: false, error: "This booking has already started and can no longer be cancelled online." }, { status: 400 });
  const res = await cancelReservation(db, t.r, "guest");
  if (res.ok) after(() => processDueJobs(db, { reservationId: t.r, limit: 5 }).catch(() => {}));
  const d = await getReservationDetail(db, t.r);
  return Response.json({ ok: true, alreadyCancelled: !res.ok, reservation: reservationView(d!) });
}
