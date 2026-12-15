import { sql } from "drizzle-orm";
import type { DB } from "./index";
import { blackoutDates, offerings, slots, staffUsers, venues } from "./schema";
import { hashPassword } from "../lib/crypto";
import { addDaysToDay, localDay, zonedToUtc } from "../lib/time";

/**
 * Development seed. Real records come from the approved document
 * (the flagship and its hospitality venue). Everything else is flagged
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
  const [lodge] = await db
    .insert(venues)
    .values({
      slug: "demo-wildlife-lodge",
      name: "Demo Wildlife Lodge",
      city: "Sawai Madhopur",
      region: "Rajasthan",
      timezone: "Asia/Kolkata",
      arrivalInstructions: "Demo: report to the lodge desk 30 minutes before departure.",
      reminderLeadMinutes: 120,
      isDemo: true,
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
        image: "/images/placeholders/stage-figure.jpg",
        imageAlt: "Placeholder: a warrior figure in a beam of warm stage light",
        eligibility: "Exclusively for Club Mahindra members at Club Mahindra Udaipur. Membership may be checked on arrival.",
        duration: "Approximately 8–10 minutes",
        inclusions: ["Walk-through cinematic narrative", "One Explorer at a time — members of your party take turns"],
        maxPartySize: 6,
        sortOrder: 1,
      },
      {
        slug: "s7-hospitality",
        kind: "service",
        status: "published",
        bookingMode: "enquiry",
        title: "Hospitality services",
        summary:
          "Stays, guest arrangements and hospitality support around an Etihasam visit. Share your dates and party size, and the team will confirm what can be arranged.",
        location: "Udaipur and Rajasthan",
        image: "/images/placeholders/lantern-dining.jpg",
        imageAlt: "Placeholder: lantern-lit evening dining",
        sortOrder: 10,
      },
      {
        slug: "demo-private-screening",
        kind: "service",
        status: "published",
        bookingMode: "enquiry",
        title: "Demo: Private group session",
        summary: "Demo listing. A reserved session for a family or group, arranged on request.",
        location: "Udaipur",
        image: "/images/placeholders/audience-generations.jpg",
        imageAlt: "Placeholder: an audience in a dim auditorium",
        isDemo: true,
        sortOrder: 11,
      },
      {
        slug: "demo-heritage-haveli",
        kind: "hotel",
        status: "published",
        bookingMode: "enquiry",
        title: "Demo: Heritage Haveli Udaipur",
        summary: "Demo listing. A heritage stay near the lakes, with arrangements for guests attending an Etihasam experience.",
        location: "Udaipur, Rajasthan",
        image: "/images/placeholders/heritage-suite.jpg",
        imageAlt: "Placeholder: an arched heritage suite",
        isDemo: true,
        sortOrder: 20,
      },
      {
        slug: "demo-lakeside-retreat",
        kind: "hotel",
        status: "published",
        bookingMode: "enquiry",
        title: "Demo: Lakeside Retreat",
        summary: "Demo listing. Lake-view rooms with evening dining and transfers on request.",
        location: "Udaipur, Rajasthan",
        image: "/images/placeholders/udaipur-lake.jpg",
        imageAlt: "Placeholder: a palace silhouette over a lake",
        isDemo: true,
        sortOrder: 21,
      },
      {
        slug: "demo-ranthambore-weekend",
        kind: "wildlife",
        status: "published",
        bookingMode: "slots",
        title: "Demo: Ranthambore Weekend",
        summary: "Demo package with configured departures. Two nights near the reserve with guided zone drives.",
        venueId: lodge.id,
        location: "Ranthambore, Rajasthan",
        image: "/images/placeholders/wildlife-dawn.jpg",
        imageAlt: "Placeholder: a forest horizon at dawn",
        duration: "2 nights, 3 days",
        season: "October – June",
        inclusions: ["Two zone drives", "Lodge stay", "Naturalist briefing"],
        eligibility: "Guests aged 5 and above. Government ID required at the gate.",
        priceAmount: 2450000,
        priceNote: "per person (demo price)",
        maxPartySize: 6,
        isDemo: true,
        sortOrder: 30,
      },
      {
        slug: "demo-aravalli-trails",
        kind: "wildlife",
        status: "published",
        bookingMode: "enquiry",
        title: "Demo: Aravalli Forest Trails",
        summary: "Demo package. Guided forest walks and birding in the Aravalli hills, arranged on enquiry.",
        location: "Kumbhalgarh Wildlife Sanctuary region",
        image: "/images/placeholders/jungle-track.jpg",
        imageAlt: "Placeholder: a track through dense forest",
        duration: "1 day",
        season: "September – March",
        inclusions: ["Guided walk", "Breakfast"],
        isDemo: true,
        sortOrder: 31,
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
  const safari = offeringRows.find((o) => o.slug === "demo-ranthambore-weekend")!;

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
    if (d % 2 === 1) {
      const startsAt = zonedToUtc(day, "06:00", tz);
      slotRows.push({ offeringId: safari.id, venueId: lodge.id, startsAt, endsAt: new Date(startsAt.getTime() + 3 * 3600_000), capacity: 8, isDemo: true });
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
  return { flagship, safari, venue: cmu, lodge };
}
