/**
 * Zero-install local PostgreSQL for development and integration tests.
 * Runs PGlite (Postgres compiled to WASM) behind a Postgres wire-protocol socket.
 *
 *   npm run db:local          # persistent data in ./.pglite, port 5433
 *   PGLITE_MEMORY=1 npm run db:local   # throwaway in-memory database
 *
 * DATABASE_URL="postgresql://postgres:postgres@localhost:5433/postgres?connection_limit=1&sslmode=disable&pgbouncer=true"
 *
 * PGlite serves one connection at a time and shares one session across clients,
 * hence connection_limit=1 and pgbouncer=true (disables named prepared statements).
 * Use a managed PostgreSQL (Neon, Supabase, Vercel Postgres) for production.
 */
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const port = Number(process.env.PGLITE_PORT ?? 5433);
const memory = process.env.PGLITE_MEMORY === "1";

async function main() {
  const db = await PGlite.create(memory ? undefined : "./.pglite");
  const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1" });
  await server.start();
  console.log(`PGlite Postgres listening on 127.0.0.1:${port} (${memory ? "in-memory" : "./.pglite"})`);

  const shutdown = async () => {
    await server.stop();
    await db.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
