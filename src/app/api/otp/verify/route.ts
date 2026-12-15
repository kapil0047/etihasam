import { cookies } from "next/headers";
import { db } from "@/db";
import { VERIFIED_COOKIE, verifiedCookieOptions, verifyOtp } from "@/lib/otp";
import { normalisePhone } from "@/lib/phone";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { countryCode?: string; phone?: string; code?: string };
  const p = normalisePhone(body.countryCode ?? "", body.phone ?? "");
  if (!p.ok) return Response.json({ ok: false, error: p.error }, { status: 400 });
  const r = await verifyOtp(db, p.e164, body.code ?? "");
  if (!r.ok) return Response.json({ ok: false, error: r.error }, { status: r.status });
  (await cookies()).set(VERIFIED_COOKIE, r.token, verifiedCookieOptions);
  return Response.json({ ok: true });
}
