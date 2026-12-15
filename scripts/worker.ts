/**
 * Long-running notification worker. Polls the persisted job queue and sends
 * due confirmations, reminders and cancellations. Run one or more instances
 * (jobs are claimed with FOR UPDATE SKIP LOCKED, so duplicates are safe):
 *
 *   npm run worker            # loop forever (default every 30s)
 *   npm run worker -- --once  # one pass, for system cron / Task Scheduler
 */
import "dotenv/config";
import { createDb } from "../src/db";
import { processDueJobs } from "../src/lib/notifications";

async function main() {
  const { db, pool } = createDb(process.env.DATABASE_URL!);
  const once = process.argv.includes("--once");
  const intervalMs = Number(process.env.WORKER_INTERVAL_MS || 30_000);
  let stopping = false;
  const stop = () => {
    stopping = true;
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);

  do {
    try {
      const s = await processDueJobs(db);
      if (s.claimed) console.log(`[worker] ${new Date().toISOString()} claimed=${s.claimed} sent=${s.sent} retried=${s.retried} failed=${s.failed} skipped=${s.skipped}`);
    } catch (e) {
      console.error("[worker] pass failed:", (e as Error).message);
    }
    if (once || stopping) break;
    await new Promise((r) => setTimeout(r, intervalMs));
  } while (!stopping);
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
