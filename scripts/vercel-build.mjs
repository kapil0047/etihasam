// Vercel build: on production deploys, apply database migrations and seed an
// empty database (the seed skips itself once venues exist), then build Next.js.
import { execSync } from "node:child_process";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });

if (process.env.VERCEL_ENV === "production" && process.env.DATABASE_URL) {
  run("npx tsx scripts/migrate.ts");
  run("npx tsx scripts/seed.ts");
} else {
  console.log("[vercel-build] Not production or no DATABASE_URL: skipping migrations.");
}
run("npx next build");
