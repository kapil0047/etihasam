import { db } from "@/db";
import { submitEnquiry } from "@/lib/enquiries";
import { clientIp } from "@/lib/request";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const r = await submitEnquiry(db, body, { ip: await clientIp() });
  if (!r.ok) return Response.json(r, { status: r.status });
  return Response.json({ ok: true, reference: r.reference });
}
