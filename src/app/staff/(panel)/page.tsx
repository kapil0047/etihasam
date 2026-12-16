import Link from "next/link";
import { and, count, eq, gt, gte, lt } from "drizzle-orm";
import { db } from "@/db";
import { enquiries, notificationJobs, reservations, slots } from "@/db/schema";
import { Card, H1 } from "@/components/staff/ui";

export default async function StaffHome() {
  const now = new Date();
  const week = new Date(now.getTime() + 7 * 86400_000);
  const [[upcoming], [newEnq], [failed], [pending]] = await Promise.all([
    db.select({ n: count() }).from(reservations).innerJoin(slots, eq(slots.id, reservations.slotId)).where(and(eq(reservations.status, "confirmed"), gt(slots.startsAt, now), lt(slots.startsAt, week))),
    db.select({ n: count() }).from(enquiries).where(eq(enquiries.status, "new")),
    db.select({ n: count() }).from(notificationJobs).where(eq(notificationJobs.status, "failed")),
    db.select({ n: count() }).from(notificationJobs).where(and(eq(notificationJobs.status, "pending"), gte(notificationJobs.runAt, now))),
  ]);
  const tiles = [
    ["Confirmed bookings, next 7 days", upcoming.n, "/staff/reservations"],
    ["New enquiries", newEnq.n, "/staff/enquiries"],
    ["Failed notifications", failed.n, "/staff/notifications?status=failed"],
    ["Scheduled reminders", pending.n, "/staff/notifications?status=pending"],
  ] as const;
  return (
    <>
      <H1>Overview</H1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(([label, n, href]) => (
          <Link key={label} href={href}>
            <Card className="h-full hover:border-ink/40">
              <p className="text-sm text-ink/70">{label}</p>
              <p className={`mt-2 font-display text-5xl ${label.startsWith("Failed") && n > 0 ? "text-[#57252d]" : ""}`}>{n}</p>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
