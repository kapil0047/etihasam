import { and, desc, eq, isNull } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import type { DB } from "@/db";
import { otpChallenges } from "@/db/schema";
import { hashOtp, makeOtpCode, phoneHash, safeEqual, signToken, verifyToken } from "./crypto";
import { rateLimit } from "./rate-limit";
import { getSmsProvider, isDemoSms, type SmsProvider } from "./sms";
import { config } from "./config";

const OTP_TTL_MS = 10 * 60_000;
const MAX_ATTEMPTS = 5;
export const VERIFIED_COOKIE = "eth_pv";
const VERIFIED_TTL_S = 30 * 60;

export type OtpRequestResult =
  | { ok: true; demoCode?: string }
  | { ok: false; error: string; status: number };

export async function requestOtp(
  db: DB,
  e164: string,
  opts: { ip?: string; now?: Date; sms?: SmsProvider } = {},
): Promise<OtpRequestResult> {
  const now = opts.now ?? new Date();
  const ph = phoneHash(e164);
  // 3 codes per number per 10 min, 10 per hour; 20 per IP per hour.
  if (!(await rateLimit(db, `otp:send:10m:${ph}`, 3, 600, now)) || !(await rateLimit(db, `otp:send:1h:${ph}`, 10, 3600, now))) {
    return { ok: false, status: 429, error: "Too many codes requested for this number. Please wait a few minutes and try again." };
  }
  if (opts.ip && !(await rateLimit(db, `otp:send:ip:${opts.ip}`, 20, 3600, now))) {
    return { ok: false, status: 429, error: "Too many requests. Please try again later." };
  }
  const code = makeOtpCode();
  const salt = randomBytes(8).toString("hex");
  await db.insert(otpChallenges).values({
    phoneHash: ph,
    codeHash: `${salt}:${hashOtp(code, salt)}`,
    expiresAt: new Date(now.getTime() + OTP_TTL_MS),
    createdAt: now,
  });
  const sms = opts.sms ?? getSmsProvider(db);
  const sent = await sms.send(e164, `${code} is your Etihasam verification code. It expires in 10 minutes. Do not share it.`, { purpose: "otp" });
  if (!sent.ok) return { ok: false, status: 502, error: "We couldn't send the code just now. Please try again." };
  // Demo adapter only: surface the code so local testing needs no phone.
  return { ok: true, demoCode: isDemoSms() && !config.isProduction ? code : undefined };
}

export type OtpVerifyResult = { ok: true; token: string } | { ok: false; error: string; status: number };

export async function verifyOtp(db: DB, e164: string, code: string, opts: { now?: Date; ip?: string } = {}): Promise<OtpVerifyResult> {
  const now = opts.now ?? new Date();
  const ph = phoneHash(e164);
  if (!(await rateLimit(db, `otp:verify:${ph}`, 10, 900, now))) {
    return { ok: false, status: 429, error: "Too many attempts. Request a new code in a few minutes." };
  }
  const clean = String(code || "").replace(/\D/g, "");
  if (clean.length !== 6) return { ok: false, status: 400, error: "Enter the 6-digit code." };
  const [ch] = await db
    .select()
    .from(otpChallenges)
    .where(and(eq(otpChallenges.phoneHash, ph), isNull(otpChallenges.consumedAt)))
    .orderBy(desc(otpChallenges.createdAt))
    .limit(1);
  if (!ch || ch.expiresAt <= now) return { ok: false, status: 400, error: "That code has expired. Request a new one." };
  if (ch.attempts >= MAX_ATTEMPTS) return { ok: false, status: 429, error: "Too many incorrect attempts. Request a new code." };
  const [salt, hash] = ch.codeHash.split(":");
  if (!safeEqual(hashOtp(clean, salt), hash)) {
    await db.update(otpChallenges).set({ attempts: ch.attempts + 1 }).where(eq(otpChallenges.id, ch.id));
    const left = MAX_ATTEMPTS - ch.attempts - 1;
    return { ok: false, status: 400, error: left > 0 ? `That code isn't right. ${left} attempt${left === 1 ? "" : "s"} left.` : "Too many incorrect attempts. Request a new code." };
  }
  const consumed = await db
    .update(otpChallenges)
    .set({ consumedAt: now })
    .where(and(eq(otpChallenges.id, ch.id), isNull(otpChallenges.consumedAt)))
    .returning({ id: otpChallenges.id });
  if (consumed.length === 0) return { ok: false, status: 400, error: "That code has already been used." };
  const token = signToken({ p: e164, exp: Math.floor(now.getTime() / 1000) + VERIFIED_TTL_S }, "phone-verified");
  return { ok: true, token };
}

export function readVerifiedPhone(token: string | undefined, now = new Date()): string | null {
  return verifyToken<{ p: string; exp: number }>(token, "phone-verified", now)?.p ?? null;
}
export const verifiedCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: VERIFIED_TTL_S,
};
