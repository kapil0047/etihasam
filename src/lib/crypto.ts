import { createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { config } from "./config";

const b64u = (b: Buffer | string) => Buffer.from(b).toString("base64url");

export function hmac(data: string, purpose: string): string {
  return createHmac("sha256", `${config.secret}:${purpose}`).update(data).digest("base64url");
}

/** Keyed hash of a phone number, used for lookups and rate limits so the raw
    number does not have to be queried or logged. */
export function phoneHash(e164: string): string {
  return hmac(e164, "phone");
}

export function signToken<T extends object>(payload: T & { exp: number }, purpose: string): string {
  const body = b64u(JSON.stringify(payload));
  return `${body}.${hmac(body, purpose)}`;
}

export function verifyToken<T extends { exp: number }>(token: string | undefined | null, purpose: string, now = new Date()): T | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = hmac(body, purpose);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as T;
    if (typeof payload.exp !== "number" || payload.exp * 1000 < now.getTime()) return null;
    return payload;
  } catch {
    return null;
  }
}

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function makeReference(prefix: string): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return `${prefix}-${s}`;
}

export function makeOtpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashOtp(code: string, challengeSalt: string): string {
  return hmac(`${challengeSalt}:${code}`, "otp");
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const key = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [alg, saltB64, keyB64] = stored.split("$");
  if (alg !== "scrypt" || !saltB64 || !keyB64) return false;
  const key = Buffer.from(keyB64, "base64url");
  const test = scryptSync(password, Buffer.from(saltB64, "base64url"), key.length);
  return timingSafeEqual(key, test);
}

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
