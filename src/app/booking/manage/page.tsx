import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { getReservationDetail } from "@/lib/booking";
import { verifyToken } from "@/lib/crypto";
import { reservationView } from "@/lib/reservation-view";
import { SiteHeader } from "@/components/SiteHeader";
import { CancelBooking } from "@/components/booking/CancelBooking";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your booking", robots: { index: false, follow: false }, referrer: "no-referrer" };

type Props = { searchParams: Promise<{ t?: string }> };

/** Access only through a signed link (from the SMS, the confirmation screen,
    or a fresh phone verification on /booking/find). */
export default async function ManagePage({ searchParams }: Props) {
  const { t } = await searchParams;
  const tok = verifyToken<{ r: number; exp: number }>(t, "manage");
  const d = tok ? await getReservationDetail(db, tok.r) : null;
  return (
    <>
      <SiteHeader />
      <main id="main" className="min-h-dvh bg-ivory text-ink on-ivory">
        <div className="mx-auto max-w-[680px] px-5 py-12 sm:px-8">
          {!d ? (
            <>
              <h1 className="text-4xl">This link has expired or is invalid.</h1>
              <p className="mt-3 text-ink/75">Verify your mobile number to find your booking again.</p>
              <Link href="/booking/find" className="btn btn-ink mt-6">
                Find my booking
              </Link>
            </>
          ) : (
            <BookingCard v={reservationView(d)} token={t!} />
          )}
        </div>
      </main>
    </>
  );
}

function BookingCard({ v, token }: { v: ReturnType<typeof reservationView>; token: string }) {
  return (
    <>
      <p className="eyebrow">{v.status === "cancelled" ? "Cancelled booking" : "Your booking"}</p>
      <h1 className="mt-2 text-4xl">{v.offering}</h1>
      <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
        {[
          ["Reference", v.reference],
          ["Status", v.status === "cancelled" ? "Cancelled" : "Confirmed"],
          ["Venue", v.venue],
          ["Date", v.date],
          ["Time", `${v.time} (${v.timezone})`],
          ["Party size", String(v.partySize)],
          ["Payment", v.amount ? `${v.amount} — ${v.paymentLabel}` : v.paymentLabel],
          ...(v.arrival ? [["Arrival", v.arrival]] : []),
        ].map(([k, val]) => (
          <div key={k} className="grid grid-cols-[8rem_1fr] gap-3 py-3">
            <dt className="text-ink/60">{k}</dt>
            <dd className={k === "Status" && v.status === "cancelled" ? "font-semibold text-[#57252d]" : ""}>{val}</dd>
          </div>
        ))}
      </dl>
      {v.eligibility && <p className="mt-4 text-sm text-ink/75">Eligibility: {v.eligibility}</p>}
      {v.cancellable && <CancelBooking token={token} reference={v.reference} />}
    </>
  );
}
