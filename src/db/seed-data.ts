import { sql } from "drizzle-orm";
import type { DB } from "./index";
import { blackoutDates, offerings, slots, staffUsers, venues } from "./schema";
import { hashPassword } from "../lib/crypto";
import { addDaysToDay, localDay, zonedToUtc } from "../lib/time";

/**
 * Development seed. Real records come from the approved document
 * (the flagship and its venue). Everything else is flagged
 * `isDemo` and is hidden when DEMO_CONTENT=false.
 */
export async function seed(db: DB, opts: { now?: Date; reset?: boolean; staff?: { email: string; password: string } } = {}) {
  const now = opts.now ?? new Date();
  if (opts.reset) {
    await db.execute(sql`TRUNCATE notification_jobs, reservations, slots, blackout_dates, enquiries, offerings, venues,
      otp_challenges, rate_limits, sms_outbox, dev_settings RESTART IDENTITY CASCADE`);
  }

  const [cmu] = await db
    .insert(venues)
    .values({
      slug: "club-mahindra-udaipur",
      name: "Club Mahindra Udaipur",
      city: "Udaipur",
      region: "Rajasthan",
      timezone: "Asia/Kolkata",
      address: "Club Mahindra Udaipur, Rajasthan",
      arrivalInstructions: "Please arrive 15 minutes before your time and ask at the resort reception for the Etihasam experience.",
      reminderLeadMinutes: 120,
      isDemo: false,
    })
    .returning();

  const offeringRows = await db
    .insert(offerings)
    .values([
      {
        slug: "the-legacy-of-maharana",
        kind: "experience",
        status: "published",
        bookingMode: "slots",
        title: "The Legacy of Maharana",
        subtitle: "India's first film you can walk into.",
        summary:
          "A pioneering cinematic mixed-reality experience that brings the extraordinary story of Maharana Pratap to life. Experience his courage, conviction and enduring legacy through a narrative that unfolds around you.",
        venueId: cmu.id,
        location: "Club Mahindra Udaipur",
        image: "/media/g/maharana.jpg",
        imageAlt: "Maharana Pratap in armour and saffron turban beside his horse, from The Legacy of Maharana film",
        eligibility: "Exclusively for Club Mahindra members at Club Mahindra Udaipur. Membership may be checked on arrival.",
        duration: "Approximately 8–10 minutes",
        inclusions: ["Walk-through cinematic narrative", "One Explorer at a time — members of your party take turns"],
        maxPartySize: 6,
        sortOrder: 1,
      },
      {
        slug: "demo-upcoming-story",
        kind: "experience",
        status: "upcoming",
        bookingMode: "enquiry",
        title: "Demo: The Next Story",
        subtitle: "In development",
        summary: "Demo listing for the upcoming-experiences layout. Replace with an announced title, or delete.",
        image: "/images/placeholders/chhatri-dusk.jpg",
        imageAlt: "Placeholder: cenotaphs at dusk",
        isDemo: true,
        sortOrder: 40,
      },
    ])
    .returning();
  const flagship = offeringRows.find((o) => o.slug === "the-legacy-of-maharana")!;

  // Demo schedule (client to supply the real one): every 30 min, 11:00–20:30 IST.
  const tz = "Asia/Kolkata";
  const today = localDay(now, tz);
  const slotRows: (typeof slots.$inferInsert)[] = [];
  for (let d = 0; d < 21; d++) {
    const day = addDaysToDay(today, d);
    for (let h = 11; h <= 20; h++) {
      for (const m of [0, 30]) {
        const startsAt = zonedToUtc(day, `${String(h).padStart(2, "0")}:${m ? "30" : "00"}`, tz);
        slotRows.push({ offeringId: flagship.id, venueId: cmu.id, startsAt, endsAt: new Date(startsAt.getTime() + 30 * 60_000), capacity: 3, isDemo: true });
      }
    }
  }
  const inserted = await db.insert(slots).values(slotRows).returning();
  // Make the schedule realistic: a few full and closed times.
  const fl = inserted.filter((s) => s.offeringId === flagship.id && s.startsAt > now);
  for (const [i, s] of fl.entries()) {
    if (i % 7 === 3) await db.execute(sql`UPDATE slots SET booked = capacity WHERE id = ${s.id}`);
    else if (i % 11 === 5) await db.execute(sql`UPDATE slots SET booked = capacity - 1 WHERE id = ${s.id}`);
    else if (i % 23 === 9) await db.execute(sql`UPDATE slots SET status = 'closed' WHERE id = ${s.id}`);
  }
  await db.insert(blackoutDates).values({ venueId: cmu.id, day: addDaysToDay(today, 5), reason: "Venue closed (demo blackout)" });

  if (opts.staff?.email && opts.staff.password) {
    await db
      .insert(staffUsers)
      .values({ email: opts.staff.email.toLowerCase(), passwordHash: hashPassword(opts.staff.password) })
      .onConflictDoUpdate({ target: staffUsers.email, set: { passwordHash: hashPassword(opts.staff.password) } });
  }
  return { flagship, venue: cmu };
}
