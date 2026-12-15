import { sql } from "drizzle-orm";
import type { DB } from "@/db";

/** Fixed-window counter. Returns true if the call is allowed. */
export async function rateLimit(db: DB, key: string, limit: number, windowSeconds: number, now = new Date()): Promise<boolean> {
  const cutoff = new Date(now.getTime() - windowSeconds * 1000);
  const res = await db.execute<{ count: number }>(sql`
    INSERT INTO rate_limits (key, window_start, count) VALUES (${key}, ${now.toISOString()}, 1)
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limits.window_start <= ${cutoff.toISOString()} THEN 1 ELSE rate_limits.count + 1 END,
      window_start = CASE WHEN rate_limits.window_start <= ${cutoff.toISOString()} THEN ${now.toISOString()}::timestamptz ELSE rate_limits.window_start END
    RETURNING count`);
  return Number(res.rows[0].count) <= limit;
}
