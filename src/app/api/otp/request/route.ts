import { db } from "@/db";
import { requestOtp } from "@/lib/otp";
import { normalisePhone } from "@/lib/phone";
import { clientIp } from "@/lib/request";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { countryCode?: string; phone?: string };
  const p = normalisePhone(body.countryCode ?? "", body.phone ?? "");
  if (!p.ok) return Response.json({ ok: false, error: p.error, field: "phone" }, { status: 400 });
  const r = await requestOtp(db, p.e164, { ip: await clientIp() });
  if (!r.ok) return Response.json({ ok: false, error: r.error }, { status: r.status });
  return Response.json({ ok: true, demoCode: r.demoCode });
}
