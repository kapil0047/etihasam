import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* All timestamps are stored as UTC `timestamptz`. Display uses the venue's
   IANA timezone (e.g. Asia/Kolkata). */
const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

export const offeringKind = pgEnum("offering_kind", ["experience", "hotel", "service", "wildlife"]);
export const offeringStatus = pgEnum("offering_status", ["published", "upcoming", "draft"]);
export const bookingMode = pgEnum("booking_mode", ["slots", "enquiry"]);
export const slotStatus = pgEnum("slot_status", ["open", "closed"]);
export const reservationStatus = pgEnum("reservation_status", ["confirmed", "cancelled"]);
export const paymentStatus = pgEnum("payment_status", ["pay_later", "paid_at_venue", "no_charge"]);
export const enquiryStatus = pgEnum("enquiry_status", ["new", "contacted", "closed"]);
export const enquiryKind = pgEnum("enquiry_kind", ["offering", "partnership", "general"]);
export const jobKind = pgEnum("job_kind", ["confirmation", "reminder", "cancellation"]);
export const jobStatus = pgEnum("job_status", ["pending", "sending", "sent", "failed", "cancelled", "suppressed", "expired"]);

export const venues = pgTable("venues", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  region: text("region"),
  timezone: text("timezone").notNull().default("Asia/Kolkata"),
  address: text("address"),
  arrivalInstructions: text("arrival_instructions"),
  /** Minutes before start that the SMS reminder is sent. */
  reminderLeadMinutes: integer("reminder_lead_minutes").notNull().default(120),
  isDemo: boolean("is_demo").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const offerings = pgTable(
  "offerings",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    kind: offeringKind("kind").notNull(),
    status: offeringStatus("status").notNull().default("draft"),
    bookingMode: bookingMode("booking_mode").notNull().default("enquiry"),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    summary: text("summary").notNull(),
    venueId: integer("venue_id").references(() => venues.id),
    /** Location or service area for hotels, services and wildlife packages. */
    location: text("location"),
    image: text("image").notNull(),
    imageAlt: text("image_alt").notNull().default(""),
    eligibility: text("eligibility"),
    duration: text("duration"),
    season: text("season"),
    inclusions: jsonb("inclusions").$type<string[]>().notNull().default([]),
    /** Optional price in paise. Shown only when configured. */
    priceAmount: integer("price_amount"),
    priceNote: text("price_note"),
    currency: text("currency").notNull().default("INR"),
    maxPartySize: integer("max_party_size").notNull().default(6),
    /** Public attribution line (e.g. hospitality provider). Empty = none. */
    attribution: text("attribution"),
    isDemo: boolean("is_demo").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(100),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("offerings_kind_idx").on(t.kind, t.status)],
);

export const slots = pgTable(
  "slots",
  {
    id: serial("id").primaryKey(),
    offeringId: integer("offering_id").notNull().references(() => offerings.id),
    venueId: integer("venue_id").notNull().references(() => venues.id),
    startsAt: ts("starts_at").notNull(),
    endsAt: ts("ends_at").notNull(),
    capacity: integer("capacity").notNull(),
    booked: integer("booked").notNull().default(0),
    status: slotStatus("status").notNull().default("open"),
    isDemo: boolean("is_demo").notNull().default(false),
  },
  (t) => [
    uniqueIndex("slots_offering_start_uq").on(t.offeringId, t.startsAt),
    index("slots_venue_start_idx").on(t.venueId, t.startsAt),
    check("slots_capacity_ck", sql`${t.booked} >= 0 AND ${t.booked} <= ${t.capacity}`),
  ],
);

export const blackoutDates = pgTable(
  "blackout_dates",
  {
    id: serial("id").primaryKey(),
    venueId: integer("venue_id").notNull().references(() => venues.id),
    /** Null = applies to every offering at the venue. */
    offeringId: integer("offering_id").references(() => offerings.id),
    /** Local calendar date in the venue timezone. */
    day: date("day", { mode: "string" }).notNull(),
    reason: text("reason"),
  },
  (t) => [index("blackout_venue_day_idx").on(t.venueId, t.day)],
);

export const reservations = pgTable(
  "reservations",
  {
    id: serial("id").primaryKey(),
    reference: text("reference").notNull().unique(),
    slotId: integer("slot_id").notNull().references(() => slots.id),
    partySize: integer("party_size").notNull(),
    guestName: text("guest_name"),
    /** E.164. Never returned by public APIs. */
    phone: text("phone").notNull(),
    phoneHash: text("phone_hash").notNull(),
    status: reservationStatus("status").notNull().default("confirmed"),
    paymentStatus: paymentStatus("payment_status").notNull().default("pay_later"),
    amount: integer("amount"),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    createdAt: ts("created_at").notNull().defaultNow(),
    cancelledAt: ts("cancelled_at"),
    cancelledBy: text("cancelled_by"),
  },
  (t) => [index("reservations_phone_hash_idx").on(t.phoneHash), index("reservations_slot_idx").on(t.slotId)],
);

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  kind: enquiryKind("kind").notNull().default("offering"),
  offeringId: integer("offering_id").references(() => offerings.id),
  name: text("name"),
  phone: text("phone").notNull(),
  email: text("email"),
  organisation: text("organisation"),
  preferredDate: date("preferred_date", { mode: "string" }),
  partySize: integer("party_size"),
  message: text("message"),
  status: enquiryStatus("status").notNull().default("new"),
  staffNote: text("staff_note"),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const otpChallenges = pgTable(
  "otp_challenges",
  {
    id: serial("id").primaryKey(),
    phoneHash: text("phone_hash").notNull(),
    codeHash: text("code_hash").notNull(),
    attempts: integer("attempts").notNull().default(0),
    expiresAt: ts("expires_at").notNull(),
    consumedAt: ts("consumed_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("otp_phone_idx").on(t.phoneHash, t.createdAt)],
);

/** Fixed-window counters for rate limiting (OTP sends, verifications, forms). */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: ts("window_start").notNull(),
  count: integer("count").notNull().default(0),
});

export const notificationJobs = pgTable(
  "notification_jobs",
  {
    id: serial("id").primaryKey(),
    reservationId: integer("reservation_id").notNull().references(() => reservations.id),
    kind: jobKind("kind").notNull(),
    status: jobStatus("status").notNull().default("pending"),
    /** Prevents duplicate confirmation/reminder/cancellation per reservation. */
    dedupeKey: text("dedupe_key").notNull().unique(),
    body: text("body").notNull(),
    runAt: ts("run_at").notNull(),
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(5),
    lockedAt: ts("locked_at"),
    sentAt: ts("sent_at"),
    lastError: text("last_error"),
    provider: text("provider"),
    providerMessageId: text("provider_message_id"),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("jobs_due_idx").on(t.status, t.runAt)],
);

/** Local preview of messages sent through the demo SMS adapter. */
export const smsOutbox = pgTable("sms_outbox", {
  id: serial("id").primaryKey(),
  toMasked: text("to_masked").notNull(),
  body: text("body").notNull(),
  purpose: text("purpose").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const staffUsers = pgTable("staff_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
});

/** Test/demo hook: lets the demo SMS adapter fail on purpose. */
export const devSettings = pgTable("dev_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export type Venue = typeof venues.$inferSelect;
export type Offering = typeof offerings.$inferSelect;
export type Slot = typeof slots.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
export type Enquiry = typeof enquiries.$inferSelect;
export type NotificationJob = typeof notificationJobs.$inferSelect;
