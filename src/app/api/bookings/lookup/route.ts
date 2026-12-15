import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { reservations } from "@/db/schema";
import { getReservationDetail } from "@/lib/booking";
import { phoneHash } from "@/lib/crypto";
import { VERIFIED_COOKIE, readVerifiedPhone } from "@/lib/otp";
import { reservationView } from "@/lib/reservation-view";

/** Requires a freshly verified phone AND the booking reference. A phone number
    alone never reveals bookings. */
export async function POST(req: Request) {
  const { reference } = (await req.json().catch(() => ({}))) as { reference?: string };
  const phone = readVerifiedPhone((await cookies()).get(VERIFIED_COOKIE)?.value);
  if (!phone) return Response.json({ ok: false, code: "VERIFY", error: "Please verify your mobile number first." }, { status: 401 });
  const ref = String(reference ?? "").trim().toUpperCase();
  const [r] = await db
    .select({ id: reservations.id })
    .from(reservations)
    .where(and(eq(reservations.reference, ref), eq(reservations.phoneHash, phoneHash(phone))));
  if (!r) return Response.json({ ok: false, error: "We couldn't find a booking with that reference for this mobile number." }, { status: 404 });
  const d = await getReservationDetail(db, r.id);
  return Response.json({ ok: true, managePath: reservationView(d!).managePath });
}
