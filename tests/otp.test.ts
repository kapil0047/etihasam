import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { readVerifiedPhone, requestOtp, verifyOtp } from "@/lib/otp";
import { normalisePhone } from "@/lib/phone";
import { Clock, testDb } from "./helpers";

const { db, pool } = testDb();
const clock = new Clock(new Date("2026-12-11T04:30:00Z"));
const phone = "+919876543210";

beforeEach(async () => {
  clock.now = new Date("2026-12-11T04:30:00Z");
  await db.execute(sql`TRUNCATE otp_challenges, rate_limits, sms_outbox, dev_settings`);
});
afterAll(() => pool.end());

describe("phone validation", () => {
  it("normalises Indian mobiles and rejects bad input with readable errors", () => {
    expect(normalisePhone("91", "098765 43210")).toEqual({ ok: true, e164: "+919876543210" });
    expect(normalisePhone("91", "12345")).toMatchObject({ ok: false });
    expect(normalisePhone("91", "5876543210")).toMatchObject({ ok: false, error: expect.stringContaining("start with") });
    expect(normalisePhone("44", "07700 900123")).toEqual({ ok: true, e164: "+447700900123" });
  });
});

describe("OTP verification (demo adapter)", () => {
  it("verifies the right code once and issues a phone token", async () => {
    const r = await requestOtp(db, phone, { now: clock.now });
    expect(r.ok && r.demoCode).toMatch(/^\d{6}$/);
    if (!r.ok || !r.demoCode) return;
    const wrong = await verifyOtp(db, phone, r.demoCode === "000000" ? "111111" : "000000", { now: clock.now });
    expect(wrong.ok).toBe(false);
    const good = await verifyOtp(db, phone, r.demoCode, { now: clock.now });
    expect(good.ok).toBe(true);
    if (good.ok) expect(readVerifiedPhone(good.token, clock.now)).toBe(phone);
    const reuse = await verifyOtp(db, phone, r.demoCode, { now: clock.now });
    expect(reuse.ok).toBe(false);
    const outbox = await db.execute<{ to_masked: string }>(sql`SELECT to_masked FROM sms_outbox`);
    expect(outbox.rows[0].to_masked).not.toContain("98765");
  });

  it("expires codes and locks after five wrong attempts", async () => {
    const r = await requestOtp(db, phone, { now: clock.now });
    if (!r.ok || !r.demoCode) throw new Error();
    for (let i = 0; i < 5; i++) await verifyOtp(db, phone, "999999" === r.demoCode ? "888888" : "999999", { now: clock.now });
    expect((await verifyOtp(db, phone, r.demoCode, { now: clock.now })).ok).toBe(false);

    const r2 = await requestOtp(db, phone, { now: clock.now });
    if (!r2.ok || !r2.demoCode) throw new Error();
    clock.advance(11 * 60_000);
    const late = await verifyOtp(db, phone, r2.demoCode, { now: clock.now });
    expect(late.ok).toBe(false);
  });

  it("rate-limits code requests per number", async () => {
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await requestOtp(db, phone, { now: clock.now }));
    expect(results.slice(0, 3).every((r) => r.ok)).toBe(true);
    expect(results[3]).toMatchObject({ ok: false, status: 429 });
    clock.advance(11 * 60_000);
    expect((await requestOtp(db, phone, { now: clock.now })).ok).toBe(true);
  });

  it("phone tokens expire", async () => {
    const r = await requestOtp(db, phone, { now: clock.now });
    if (!r.ok || !r.demoCode) throw new Error();
    const good = await verifyOtp(db, phone, r.demoCode, { now: clock.now });
    if (!good.ok) throw new Error();
    expect(readVerifiedPhone(good.token, new Date(clock.now.getTime() + 31 * 60_000))).toBeNull();
  });
});
