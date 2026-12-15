import type { getReservationDetail } from "./booking";
import { formatPrice } from "./catalog";
import { manageToken } from "./messages";
import { fmtDate, fmtTime, tzLabel } from "./time";

type Detail = NonNullable<Awaited<ReturnType<typeof getReservationDetail>>>;

/** Public view of a reservation. Never includes the phone number. */
export function reservationView(d: Detail) {
  const tz = d.v.timezone;
  return {
    reference: d.r.reference,
    status: d.r.status,
    offering: d.o.title,
    venue: d.v.name,
    address: d.v.address,
    date: fmtDate(d.s.startsAt, tz),
    time: fmtTime(d.s.startsAt, tz),
    timezone: tzLabel(tz, d.s.startsAt),
    startsAt: d.s.startsAt.toISOString(),
    partySize: d.r.partySize,
    eligibility: d.o.eligibility,
    paymentStatus: d.r.paymentStatus,
    paymentLabel:
      d.r.paymentStatus === "no_charge"
        ? "Pay later — no online payment. Any charges are settled at the venue."
        : d.r.paymentStatus === "pay_later"
          ? "Pay later at the venue — nothing charged online."
          : "Paid at venue",
    amount: d.r.amount != null ? formatPrice({ priceAmount: d.r.amount, currency: d.o.currency, priceNote: null }) : null,
    arrival: d.v.arrivalInstructions,
    managePath: `/booking/manage?t=${manageToken(d.r.id, d.s.endsAt)}`,
    cancellable: d.r.status === "confirmed" && d.s.startsAt > new Date(),
    isDemo: d.s.isDemo || d.o.isDemo,
  };
}
export type ReservationView = ReturnType<typeof reservationView>;
