import "dotenv/config";
import { sql } from "drizzle-orm";
import { createDb } from "../src/db";
import { seed } from "../src/db/seed-data";

async function main() {

  const { db, pool } = createDb(process.env.DATABASE_URL!);
  const reset = process.argv.includes("--reset");
  const existing = await db.execute<{ n: number }>(sql`SELECT count(*)::int AS n FROM venues`);
  if (existing.rows[0].n > 0 && !reset) {
    console.log("Database already seeded. Run `npm run db:seed -- --reset` to wipe and reseed demo data.");
  } else {
    await seed(db, { reset, staff: { email: process.env.STAFF_EMAIL ?? "", password: process.env.STAFF_PASSWORD ?? "" } });
    console.log("Seeded venues, offerings, demo slots and the staff account.");
  }
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
