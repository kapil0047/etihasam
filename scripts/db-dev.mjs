// Local development PostgreSQL using real Postgres binaries from the
// `embedded-postgres` npm package. Not used in production: set DATABASE_URL
// to your managed Postgres instead.
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import path from "node:path";

const port = Number(process.env.DEV_PG_PORT || 5433);
const databaseDir = path.resolve(".pgdata");
const pg = new EmbeddedPostgres({
  databaseDir,
  user: "etihasam",
  password: "etihasam",
  port,
  persistent: true,
  onLog: () => {},
});

const fresh = !existsSync(path.join(databaseDir, "PG_VERSION"));
if (fresh) await pg.initialise();
await pg.start();
if (fresh) {
  await pg.createDatabase("etihasam");
  await pg.createDatabase("etihasam_test");
}
console.log(`Dev Postgres ready on postgres://etihasam:etihasam@localhost:${port}/etihasam (Ctrl+C to stop)`);
const stop = async () => { await pg.stop(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
setInterval(() => {}, 1 << 30);
