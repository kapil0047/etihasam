import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notificationJobs, reservations, type NotificationJob } from "@/db/schema";
import { processDueJobs, retryJob } from "@/lib/notifications";
import { getDemoFailures, setDemoFailures } from "@/lib/sms";
import { config } from "@/lib/config";
import { requireStaff } from "@/lib/staff-auth";
import { fmtDateTime } from "@/lib/time";
import { Badge, btn, btnGhost, Card, Flash, H1, input, Table, Td } from "@/components/staff/ui";

export const metadata = { title: "Notifications" };

async function act(fd: FormData) {
  "use server";
  await requireStaff();
  const op = String(fd.get("op"));
  const status = String(fd.get("status") ?? "");
  let m = "";
  if (op === "retry") {
    const r = await retryJob(db, Number(fd.get("id")));
    const s = await processDueJobs(db, { limit: 20 });
    m = r.length ? `Retried. Sent ${s.sent}, failed ${s.failed}, will retry ${s.retried}.` : "Job was not in a failed state.";
  } else if (op === "run") {
    const s = await processDueJobs(db, { limit: 100 });
    m = `Worker pass: claimed ${s.claimed}, sent ${s.sent}, retrying ${s.retried}, failed ${s.failed}, skipped ${s.skipped}.`;
  } else if (op === "fail" && config.smsProvider === "demo" && !config.isProduction) {
    await setDemoFailures(db, Math.max(0, Number(fd.get("n")) || 0));
    m = "Demo adapter will fail the next sends as requested.";
  }
  redirect(`/staff/notifications?status=${status}&m=${encodeURIComponent(m)}`);
}

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ status?: string; m?: string }> }) {
  await requireStaff();
  const sp = await searchParams;
  const statuses = ["failed", "pending", "sending", "sent", "suppressed", "cancelled", "expired"];
  const filter = statuses.includes(sp.status ?? "") ? (sp.status as NotificationJob["status"]) : undefined;
  const rows = await db
    .select({ j: notificationJobs, ref: reservations.reference })
    .from(notificationJobs)
    .innerJoin(reservations, eq(reservations.id, notificationJobs.reservationId))
    .where(filter ? eq(notificationJobs.status, filter) : undefined)
    .orderBy(desc(notificationJobs.updatedAt))
    .limit(200);
  const demoFails = config.smsProvider === "demo" ? await getDemoFailures(db) : 0;
  const tone = (s: string) => (s === "sent" ? "ok" : s === "failed" ? "bad" : s === "pending" || s === "sending" ? "warn" : "neutral");
  return (
    <>
      <H1>Notifications</H1>
      <p className="mt-2 text-sm text-ink/70">
        Provider: <strong>{config.smsProvider}</strong>. Times shown in IST. Failed jobs retry automatically with back-off up to their attempt limit; retry manually here.
      </p>
      <Flash msg={sp.m} />
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        {["", ...statuses].map((s) => (
          <a key={s} href={`/staff/notifications?status=${s}`} className={`rounded-full border px-3 py-1 ${filter === s || (!filter && !s) ? "border-ink bg-ink text-ivory" : "border-ink/20"}`}>
            {s || "All"}
          </a>
        ))}
        <form action={act} className="ml-auto">
          <input type="hidden" name="status" value={filter ?? ""} />
          <button name="op" value="run" className={btn}>
            Run worker now
          </button>
        </form>
      </div>
      {config.smsProvider === "demo" && !config.isProduction && (
        <Card className="mt-4">
          <form action={act} className="flex flex-wrap items-end gap-3 text-sm">
            <input type="hidden" name="status" value={filter ?? ""} />
            <label>
              <span className="label">Demo: simulate provider outage for the next N sends</span>
              <input type="number" name="n" min={0} defaultValue={demoFails} className={`${input} !w-24`} />
            </label>
            <button name="op" value="fail" className={btnGhost}>
              Apply
            </button>
            <span className="text-ink/60">Currently failing next {demoFails}.</span>
          </form>
        </Card>
      )}
      <div className="mt-5">
        <Table head={["Booking", "Kind", "Status", "Due / sent", "Attempts", "Last error", ""]}>
          {rows.map(({ j, ref }) => (
            <tr key={j.id}>
              <Td>
                <a className="font-mono text-xs underline" href={`/staff/reservations?q=${ref}`}>
                  {ref}
                </a>
              </Td>
              <Td>{j.kind}</Td>
              <Td>
                <Badge tone={tone(j.status)}>{j.status}</Badge>
              </Td>
              <Td className="whitespace-nowrap text-xs">
                due {fmtDateTime(j.runAt, "Asia/Kolkata")}
                {j.sentAt && <div>sent {fmtDateTime(j.sentAt, "Asia/Kolkata")}</div>}
              </Td>
              <Td>
                {j.attempts}/{j.maxAttempts}
              </Td>
              <Td className="max-w-sm text-xs">{j.lastError}</Td>
              <Td>
                {j.status === "failed" && (
                  <form action={act}>
                    <input type="hidden" name="id" value={j.id} />
                    <input type="hidden" name="status" value={filter ?? ""} />
                    <button name="op" value="retry" className={btnGhost}>
                      Retry
                    </button>
                  </form>
                )}
              </Td>
            </tr>
          ))}
        </Table>
      </div>
    </>
  );
}
