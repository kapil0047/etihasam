import { desc } from "drizzle-orm";
import { db } from "@/db";
import { smsOutbox } from "@/db/schema";
import { config } from "@/lib/config";
import { requireStaff } from "@/lib/staff-auth";
import { fmtDateTime } from "@/lib/time";
import { Card, H1 } from "@/components/staff/ui";

export const metadata = { title: "SMS preview" };

export default async function MessagesPage() {
  await requireStaff();
  const rows = await db.select().from(smsOutbox).orderBy(desc(smsOutbox.createdAt)).limit(100);
  return (
    <>
      <H1>Local SMS preview</H1>
      <p className="mt-2 max-w-2xl text-sm text-ink/70">
        Messages captured by the <strong>demo SMS adapter</strong>. Nothing here was delivered to a phone.{" "}
        {config.smsProvider !== "demo" && <strong>A live provider ({config.smsProvider}) is configured, so new messages are not captured here.</strong>}
      </p>
      <ul className="mt-6 grid gap-3 md:grid-cols-2">
        {rows.map((m) => (
          <li key={m.id}>
            <Card>
              <p className="text-xs text-ink/60">
                {fmtDateTime(m.createdAt, "Asia/Kolkata")} · to {m.toMasked} · <strong>{m.purpose}</strong>
              </p>
              <p className="mt-2 whitespace-pre-wrap rounded-lg bg-[#e8f0e9] px-3 py-2 text-sm">{m.body}</p>
            </Card>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="mt-6 text-sm">No messages yet.</p>}
    </>
  );
}
