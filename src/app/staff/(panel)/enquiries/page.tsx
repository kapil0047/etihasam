import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { enquiries, offerings, type Enquiry } from "@/db/schema";
import { requireStaff } from "@/lib/staff-auth";
import { fmtDateTime } from "@/lib/time";
import { Badge, btnGhost, Flash, H1, input, Table, Td } from "@/components/staff/ui";

export const metadata = { title: "Enquiries" };

async function update(fd: FormData) {
  "use server";
  await requireStaff();
  await db
    .update(enquiries)
    .set({ status: String(fd.get("status")) as Enquiry["status"], staffNote: String(fd.get("note") || "") || null })
    .where(eq(enquiries.id, Number(fd.get("id"))));
  redirect(`/staff/enquiries?status=${fd.get("filter") ?? ""}&m=Enquiry+updated.`);
}

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ status?: string; m?: string }> }) {
  await requireStaff();
  const sp = await searchParams;
  const filter = ["new", "contacted", "closed"].includes(sp.status ?? "") ? (sp.status as Enquiry["status"]) : undefined;
  const rows = await db
    .select({ e: enquiries, o: offerings })
    .from(enquiries)
    .leftJoin(offerings, eq(offerings.id, enquiries.offeringId))
    .where(filter ? eq(enquiries.status, filter) : undefined)
    .orderBy(desc(enquiries.createdAt))
    .limit(200);
  return (
    <>
      <H1>Enquiries</H1>
      <nav className="mt-4 flex gap-2 text-sm" aria-label="Filter">
        {["", "new", "contacted", "closed"].map((s) => (
          <a key={s} href={`/staff/enquiries?status=${s}`} className={`rounded-full border px-3 py-1 ${filter === s || (!filter && !s) ? "border-ink bg-ink text-ivory" : "border-ink/20"}`}>
            {s || "All"}
          </a>
        ))}
      </nav>
      <Flash msg={sp.m} />
      <div className="mt-5">
        <Table head={["Received", "Reference", "About", "Contact", "Preferred", "Message", "Status / note"]}>
          {rows.map(({ e, o }) => (
            <tr key={e.id}>
              <Td className="whitespace-nowrap">{fmtDateTime(e.createdAt, "Asia/Kolkata")}</Td>
              <Td className="font-mono text-xs">{e.reference}</Td>
              <Td>
                <Badge>{e.kind}</Badge> {o?.title ?? ""}
              </Td>
              <Td>
                {e.name && <div>{e.name}</div>}
                <a className="underline" href={`tel:${e.phone}`}>
                  {e.phone}
                </a>
                {e.email && <div className="text-xs">{e.email}</div>}
                {e.organisation && <div className="text-xs">{e.organisation}</div>}
              </Td>
              <Td className="whitespace-nowrap">
                {e.preferredDate ?? "—"}
                {e.partySize ? ` · ${e.partySize} guests` : ""}
              </Td>
              <Td className="max-w-xs whitespace-pre-wrap">{e.message}</Td>
              <Td>
                <form action={update} className="flex flex-col gap-2">
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="filter" value={filter ?? ""} />
                  <select name="status" defaultValue={e.status} className={input} aria-label="Status">
                    <option value="new">new</option>
                    <option value="contacted">contacted</option>
                    <option value="closed">closed</option>
                  </select>
                  <input name="note" defaultValue={e.staffNote ?? ""} placeholder="Staff note" className={input} aria-label="Staff note" />
                  <button className={btnGhost}>Save</button>
                </form>
              </Td>
            </tr>
          ))}
        </Table>
        {rows.length === 0 && <p className="mt-4 text-sm text-ink/70">No enquiries.</p>}
      </div>
    </>
  );
}
