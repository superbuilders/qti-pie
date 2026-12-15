/**
 * The startup user scripts/db.sh's psql signs a role in by, under `QTI_PIE_PG_ROUTING`: read and
 * judged as every connection of pantry's reads it (`clusterRouting`), then named as grizzle names
 * each session's role (`startupUser`), so the script and the connections reach the same branch.
 * Run as `node scripts/startup-user.ts <role>`: the startup user on standard output and exit 0, or
 * the setting's refusal on standard error and exit 2.
 *
 * @module
 */
import * as gRun from "@bjornpagen/grizzle/run";
import { Effect, Result } from "effect";
import { clusterRouting } from "#qti/db/connection.ts";

if (import.meta.main) {
  const [role = ""] = process.argv.slice(2);
  const user = Effect.runSync(
    Effect.result(Effect.map(clusterRouting, (routing) => gRun.startupUser(routing, role))),
  );

  if (Result.isSuccess(user)) {
    process.stdout.write(`${user.success}\n`);
  } else {
    process.stderr.write(`QTI_PIE_PG_ROUTING is refused: ${user.failure.message}.\n`);
    process.exitCode = 2;
  }
}
