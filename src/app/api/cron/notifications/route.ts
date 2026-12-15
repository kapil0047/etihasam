import { db } from "@/db";
import { config } from "@/lib/config";
import { safeEqual } from "@/lib/crypto";
import { processDueJobs } from "@/lib/notifications";

/** For hosted schedulers (Vercel Cron, GitHub Actions, cron-job.org…):
    call every minute with `Authorization: Bearer $CRON_SECRET`. */
async function run(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const secret = config.cronSecret;
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) return new Response("Unauthorized", { status: 401 });
  const summary = await processDueJobs(db, { limit: 100 });
  return Response.json({ ok: true, ...summary });
}
export const GET = run;
export const POST = run;
