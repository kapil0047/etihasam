import { redirect } from "next/navigation";
import { and, asc, eq, gt, lt, or } from "drizzle-orm";
import { db } from "@/db";
import { notificationJobs, offerings, reservations, slots, venues } from "@/db/schema";
import { cancelReservation } from "@/lib/booking";
import { phoneHash } from "@/lib/crypto";
import { processDueJobs } from "@/lib/notifications";
import { maskPhone, normalisePhone } from "@/lib/phone";
import { requireStaff } from "@/lib/staff-auth";
import { fmtDateTime } from "@/lib/time";
import { Badge, btn, btnGhost, Card, Flash, H1, input, Table, Td } from "@/components/staff/ui";

export const metadata = { title: "Reservations" };

async function cancel(fd: FormData) {
  "use server";
  const s = await requireStaff();
  const id = Number(fd.get("id"));
  const r = await cancelReservation(db, id, "staff");
  if (r.ok) await processDueJobs(db, { reservationId: id, limit: 5 }).catch(() => {});
  console.info(`[staff] reservation ${id} cancel by staff#${s.id}: ${r.ok ? "cancelled" : "already cancelled"}`);
  redirect(`/staff/reservations?q=${encodeURIComponent(String(fd.get("q") ?? ""))}&m=${r.ok ? "Booking+cancelled+and+places+released." : "Already+cancelled."}`);
}

const base = () =>
  db
    .select({ r: reservations, s: slots, v: venues, o: offerings })
    .from(reservations)
    .innerJoin(slots, eq(slots.id, reservations.slotId))
    .innerJoin(venues, eq(venues.id, slots.venueId))
    .innerJoin(offerings, eq(offerings.id, slots.offeringId));

export default async function ReservationsPage({ searchParams }: { searchParams: Promise<{ q?: string; m?: string }> }) {
  await requireStaff();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  let results: Awaited<ReturnType<typeof base>> = [];
  if (q) {
    const ph = /\d{6,}/.test(q.replace(/\D/g, "")) ? normalisePhone(q.startsWith("+") ? q.replace(/\D/g, "").slice(0, q.replace(/\D/g, "").length - 10) || "91" : "91", q.replace(/\D/g, "").slice(-10)) : null;
    results = await base()
      .where(or(eq(reservations.reference, q.toUpperCase()), ph?.ok ? eq(reservations.phoneHash, phoneHash(ph.e164)) : undefined))
      .orderBy(asc(slots.startsAt));
  }
  const now = new Date();
  const upcoming = await base()
    .where(and(eq(reservations.status, "confirmed"), gt(slots.startsAt, now), lt(slots.startsAt, new Date(now.getTime() + 7 * 86400_000))))
    .orderBy(asc(slots.startsAt))
    .limit(200);
  const jobs = results.length === 1 ? await db.select().from(notificationJobs).where(eq(notificationJobs.reservationId, results[0].r.id)) : [];

  const Row = ({ x, full }: { x: (typeof upcoming)[number]; full: boolean }) => (
    <tr>
      <Td className="font-mono text-xs">{x.r.reference}</Td>
      <Td>{x.o.title}</Td>
      <Td className="whitespace-nowrap">{fmtDateTime(x.s.startsAt, x.v.timezone)}</Td>
      <Td>{x.r.partySize}</Td>
      <Td>
        {x.r.guestName && <div>{x.r.guestName}</div>}
        {full ? x.r.phone : maskPhone(x.r.phone)}
      </Td>
      <Td>
        <Badge tone={x.r.status === "confirmed" ? "ok" : "bad"}>{x.r.status}</Badge> <Badge>{x.r.paymentStatus.replace("_", " ")}</Badge>
      </Td>
      <Td>
        {x.r.status === "confirmed" && x.s.startsAt > now && (
          <form action={cancel}>
            <input type="hidden" name="id" value={x.r.id} />
            <input type="hidden" name="q" value={q} />
            <button className={btnGhost}>Cancel</button>
          </form>
        )}
      </Td>
    </tr>
  );

  return (
    <>
      <H1>Reservations</H1>
      <Flash msg={sp.m} />
      <Card className="mt-5">
        <form className="flex flex-wrap items-end gap-3">
          <label className="text-sm">
            <span className="label">Booking reference or full mobile number</span>
            <input name="q" defaultValue={q} className={`${input} !w-72`} placeholder="ETH-ABC234 or 9876543210" />
          </label>
          <button className={btn}>Look up</button>
        </form>
        <p className="mt-2 text-xs text-ink/60">Lookups are by exact reference or number. Full numbers are shown only in lookup results.</p>
      </Card>
      {q && (
        <div className="mt-5">
          <h2 className="mb-2 font-display text-2xl">Results</h2>
          {results.length === 0 ? (
            <p className="text-sm">No reservation matches.</p>
          ) : (
            <Table head={["Ref", "Experience", "When (venue time)", "Party", "Guest", "Status", ""]}>
              {results.map((x) => (
                <Row key={x.r.id} x={x} full />
              ))}
            </Table>
          )}
          {jobs.length > 0 && (
            <div className="mt-4">
              <h3 className="mb-2 font-semibold">SMS for this booking</h3>
              <Table head={["Kind", "Status", "Due", "Attempts", "Last error"]}>
                {jobs.map((j) => (
                  <tr key={j.id}>
                    <Td>{j.kind}</Td>
                    <Td>
                      <Badge tone={j.status === "sent" ? "ok" : j.status === "failed" ? "bad" : "neutral"}>{j.status}</Badge>
                    </Td>
                    <Td>{fmtDateTime(j.runAt, "Asia/Kolkata")}</Td>
                    <Td>
                      {j.attempts}/{j.maxAttempts}
                    </Td>
                    <Td className="text-xs">{j.lastError}</Td>
                  </tr>
                ))}
              </Table>
            </div>
          )}
        </div>
      )}
      <h2 className="mb-2 mt-8 font-display text-2xl">Next 7 days</h2>
      <Table head={["Ref", "Experience", "When (venue time)", "Party", "Guest", "Status", ""]}>
        {upcoming.map((x) => (
          <Row key={x.r.id} x={x} full={false} />
        ))}
      </Table>
    </>
  );
}
