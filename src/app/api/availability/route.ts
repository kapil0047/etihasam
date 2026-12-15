import { db } from "@/db";
import { getAvailability } from "@/lib/availability";
import { formatPrice, getOffering } from "@/lib/catalog";
import { tzLabel } from "@/lib/time";

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("offering") ?? "";
  const o = await getOffering(db, slug);
  if (!o || o.bookingMode !== "slots" || o.status !== "published" || !o.venueId) {
    return Response.json({ ok: false, error: "This experience is not available for online booking." }, { status: 404 });
  }
  const a = await getAvailability(db, o.id, o.venueId, { days: 14 });
  return Response.json(
    { ok: true, timezone: a!.timezone, tzLabel: tzLabel(a!.timezone), days: a!.days, price: formatPrice(o), maxPartySize: o.maxPartySize },
    { headers: { "Cache-Control": "no-store" } },
  );
}
