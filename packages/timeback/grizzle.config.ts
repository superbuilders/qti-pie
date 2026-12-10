import * as g from "@bjornpagen/grizzle";
import { databaseCommand } from "@qti-pie/pantry/db/lifecycle.ts";
import { leaseNameBytes, grizzleConnection } from "@qti-pie/pantry/db/connection.ts";

/**
 * The grizzle configuration of Timeback's level (DRAFT, lane DOC-LEVEL): its one installation,
 * `Timeback` over pantry's `Qti`, with its two logins (`#timeback/installations.ts`, loaded only by
 * the commands that compile them); the committed migrations; and the migration identity's
 * connection to the server pantry's `QTI_PIE_PG_*` settings name (pantry's `grizzleConnection`).
 */
const config = g.defineConfig({
  connection: grizzleConnection,
  installations: () => import("#timeback/installations.ts"),
  migrations: "migrations",
  /**
   * The longest role prefix an installation of this config runs under: a lane's lease name.
   */
  rolePrefixBytes: leaseNameBytes,
});

export default config;

if (import.meta.main) {
  void databaseCommand(config, import.meta.dirname);
}
