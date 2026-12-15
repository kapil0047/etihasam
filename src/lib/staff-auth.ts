import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { staffUsers } from "@/db/schema";
import { signToken, verifyPassword, verifyToken } from "./crypto";
import { rateLimit } from "./rate-limit";

const COOKIE = "eth_staff";
const TTL = 8 * 3600;

export async function staffLogin(email: string, password: string, ip?: string) {
  const e = email.trim().toLowerCase();
  if (!(await rateLimit(db, `staff:login:${ip ?? "?"}`, 10, 900)) || !(await rateLimit(db, `staff:login:${e}`, 8, 900))) {
    return { ok: false as const, error: "Too many attempts. Try again in 15 minutes." };
  }
  const [u] = await db.select().from(staffUsers).where(eq(staffUsers.email, e));
  if (!u || !verifyPassword(password, u.passwordHash)) return { ok: false as const, error: "Email or password is incorrect." };
  const token = signToken({ u: u.id, e: u.email, exp: Math.floor(Date.now() / 1000) + TTL }, "staff");
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL,
  });
  return { ok: true as const };
}

export async function staffLogout() {
  (await cookies()).delete(COOKIE);
}

export async function getStaff() {
  const t = verifyToken<{ u: number; e: string; exp: number }>((await cookies()).get(COOKIE)?.value, "staff");
  return t ? { id: t.u, email: t.e } : null;
}

/** Use at the top of every staff page and server action. */
export async function requireStaff() {
  const s = await getStaff();
  if (!s) redirect("/staff/login");
  return s;
}
