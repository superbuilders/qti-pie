import * as g from "@bjornpagen/grizzle";
import { databaseCommand } from "@qti-pie/pantry/db/lifecycle.ts";
import { leaseNameBytes, grizzleConnection } from "@qti-pie/pantry/db/connection.ts";

/**
 * The grizzle configuration of Timeback's level (DRAFT, lane DOC-LEVEL): its one installation,
 * `Timeback` over pantry's `Qti`, with its five logins (`#timeback/installations.ts`, loaded only
 * by the commands that compile them): `timeback_reader_app`, every GET whose cost its input bounds,
 * by key or by page; `timeback_scan_app`, every list read whose cost the store's data bounds, under
 * upstream's 110 s; `timeback_writer_app`,
 * every write of one key; `timeback_metadata_app`, the bulk metadata call alone, one atomic call of
 * up to 850,000 keys, its own login so its `sla` and sessions are none of the writer's; and
 * `timeback_loader_app`, the bulk load until the freeze. Each login's connections are its total
 * across the QTI service's tasks (`timebackConnections`). With the committed migrations, and the
 * migration identity's connection to the server pantry's `QTI_PIE_PG_*` settings name (pantry's
 * `grizzleConnection`).
 */
const config = g.defineConfig({
  connection: grizzleConnection,
  installations: () => import("#timeback/installations.ts"),
  migrations: "migrations",
  /**
   * No pg_plan_advice: the QTI service's installation runs on PlanetScale, which offers no such
   * library, and its tests run the way it does, planned from ANALYZE'd statistics alone (grizzle's
   * ruling, 2026-12-11).
   */
  planAdvice: "absent",
  /**
   * The longest role prefix an installation of this config runs under: a lane's lease name.
   */
  rolePrefixBytes: leaseNameBytes,
});

export default config;

if (import.meta.main) {
  void databaseCommand(config, import.meta.dirname);
}
