import { and, asc, eq, inArray, ne, type SQL } from "drizzle-orm";
import type { DB } from "@/db";
import { offerings, venues, type Offering, type Venue } from "@/db/schema";
import { config } from "./config";

export type PublicOffering = Offering & { venue: Venue | null };

/** Published + upcoming offerings visible on the public site. Demo records
    appear only when DEMO_CONTENT=true and are always labelled. */
export async function listOfferings(
  db: DB,
  opts: { kinds?: Offering["kind"][]; statuses?: Offering["status"][] } = {},
): Promise<PublicOffering[]> {
  const conds: SQL[] = [inArray(offerings.status, opts.statuses ?? ["published", "upcoming"])];
  conds.push(inArray(offerings.kind, opts.kinds ?? ["experience"]));
  if (!config.demoContent) conds.push(eq(offerings.isDemo, false));
  const rows = await db
    .select({ o: offerings, v: venues })
    .from(offerings)
    .leftJoin(venues, eq(venues.id, offerings.venueId))
    .where(and(...conds))
    .orderBy(asc(offerings.sortOrder), asc(offerings.id));
  return rows.map((r) => ({ ...r.o, venue: r.v }));
}

export async function getOffering(db: DB, slug: string): Promise<PublicOffering | null> {
  const conds: SQL[] = [eq(offerings.slug, slug), ne(offerings.status, "draft"), eq(offerings.kind, "experience")];
  if (!config.demoContent) conds.push(eq(offerings.isDemo, false));
  const [r] = await db
    .select({ o: offerings, v: venues })
    .from(offerings)
    .leftJoin(venues, eq(venues.id, offerings.venueId))
    .where(and(...conds));
  return r ? { ...r.o, venue: r.v } : null;
}

export function formatPrice(o: Pick<Offering, "priceAmount" | "currency" | "priceNote">) {
  if (o.priceAmount == null) return o.priceNote || null;
  const amt = new Intl.NumberFormat("en-IN", { style: "currency", currency: o.currency, maximumFractionDigits: 0 }).format(o.priceAmount / 100);
  return o.priceNote ? `${amt} ${o.priceNote}` : amt;
}
