import { eq } from "drizzle-orm";
import { z } from "zod";
import type { DB } from "@/db";
import { enquiries, offerings } from "@/db/schema";
import { makeReference } from "./crypto";
import { normalisePhone } from "./phone";
import { rateLimit } from "./rate-limit";

export const enquirySchema = z.object({
  kind: z.enum(["offering", "partnership", "general"]).default("offering"),
  offeringSlug: z.string().max(80).optional().nullable(),
  topic: z.string().max(80).optional().nullable(),
  name: z.string().trim().max(80).optional().nullable(),
  countryCode: z.string().max(4),
  phone: z.string().max(20),
  email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional().nullable(),
  organisation: z.string().trim().max(120).optional().nullable(),
  preferredDate: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional().nullable(),
  partySize: z.coerce.number().int().min(1).max(200).optional().nullable(),
  message: z.string().trim().max(2000).optional().nullable(),
  website: z.string().max(0).optional().nullable(), // honeypot
});

export type EnquiryResult =
  | { ok: true; reference: string }
  | { ok: false; status: number; error: string; fieldErrors?: Record<string, string> };

export async function submitEnquiry(db: DB, raw: unknown, opts: { ip?: string; now?: Date } = {}): Promise<EnquiryResult> {
  const now = opts.now ?? new Date();
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] = i.path[0] === "email" ? "Enter a valid email address." : "Please check this field.";
    if (fieldErrors.website) return { ok: true, reference: "ENQ-RECEIVED" }; // silently drop bots
    return { ok: false, status: 400, error: "Please check the highlighted fields.", fieldErrors };
  }
  const d = parsed.data;
  const phone = normalisePhone(d.countryCode, d.phone);
  if (!phone.ok) return { ok: false, status: 400, error: phone.error, fieldErrors: { phone: phone.error } };
  if (opts.ip && !(await rateLimit(db, `enq:ip:${opts.ip}`, 10, 3600, now))) {
    return { ok: false, status: 429, error: "Too many enquiries from this connection. Please try again later." };
  }
  let offeringId: number | null = null;
  if (d.offeringSlug) {
    const [o] = await db.select({ id: offerings.id }).from(offerings).where(eq(offerings.slug, d.offeringSlug));
    offeringId = o?.id ?? null;
  }
  const message = [d.topic && !offeringId ? `Topic: ${d.topic}` : "", d.message ?? ""].filter(Boolean).join("\n");
  for (let i = 0; i < 5; i++) {
    const reference = makeReference("ENQ");
    const ins = await db
      .insert(enquiries)
      .values({
        reference,
        kind: d.kind,
        offeringId,
        name: d.name || null,
        phone: phone.e164,
        email: d.email || null,
        organisation: d.organisation || null,
        preferredDate: d.preferredDate || null,
        partySize: d.partySize ?? null,
        message: message || null,
        createdAt: now,
      })
      .onConflictDoNothing({ target: enquiries.reference })
      .returning({ reference: enquiries.reference });
    if (ins[0]) return { ok: true, reference: ins[0].reference };
  }
  return { ok: false, status: 500, error: "Something went wrong. Please try again." };
}
