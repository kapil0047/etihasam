import { fmtDate, fmtTime } from "./time";
import { config } from "./config";
import { signToken } from "./crypto";

type Ctx = {
  reference: string;
  reservationId: number;
  offeringTitle: string;
  venueName: string;
  tz: string;
  startsAt: Date;
  endsAt: Date;
  partySize: number;
  arrival?: string | null;
};

/** Signed link to view/cancel a booking. Valid until 30 days after the slot. */
export function manageToken(reservationId: number, endsAt: Date) {
  return signToken({ r: reservationId, exp: Math.floor(endsAt.getTime() / 1000) + 30 * 86400 }, "manage");
}
export function manageUrl(reservationId: number, endsAt: Date) {
  return `${config.siteUrl}/booking/manage?t=${manageToken(reservationId, endsAt)}`;
}

const when = (c: Ctx) => `${fmtDate(c.startsAt, c.tz)}, ${fmtTime(c.startsAt, c.tz)} IST`.replace(" IST", c.tz === "Asia/Kolkata" ? " IST" : ` (${c.tz})`);
const guests = (n: number) => `${n} guest${n === 1 ? "" : "s"}`;

export function confirmationSms(c: Ctx, includeArrival: boolean) {
  const lines = [
    `Etihasam: booking ${c.reference} confirmed.`,
    `${c.offeringTitle} at ${c.venueName}, ${when(c)}, ${guests(c.partySize)}. Pay later — nothing charged online.`,
  ];
  if (includeArrival && c.arrival) lines.push(`Arrival: ${c.arrival}`);
  lines.push(`View or cancel: ${manageUrl(c.reservationId, c.endsAt)}`);
  return lines.join(" ");
}

export function reminderSms(c: Ctx) {
  return [
    `Etihasam reminder: ${c.offeringTitle} starts ${fmtTime(c.startsAt, c.tz)} on ${fmtDate(c.startsAt, c.tz)} at ${c.venueName}.`,
    c.arrival ? `Arrival: ${c.arrival}` : "",
    `Ref ${c.reference}.`,
  ]
    .filter(Boolean)
    .join(" ");
}

export function cancellationSms(c: Ctx) {
  return `Etihasam: booking ${c.reference} for ${c.offeringTitle} on ${fmtDate(c.startsAt, c.tz)} at ${fmtTime(c.startsAt, c.tz)} has been cancelled. Your places have been released.`;
}
export type { Ctx as MessageCtx };
