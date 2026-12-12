/**
 * The startup user scripts/db.sh's psql signs a role in by, under `QTI_PIE_PG_ROUTING`: read and
 * judged as every connection of pantry's reads it (`clusterRouting`), then named as grizzle names
 * each session's role (`startupUserOf`), so the script and the connections reach the same branch.
 * Run as `node scripts/startup-user.ts <role>`: the startup user on standard output and exit 0, or
 * the setting's refusal on standard error and exit 2.
 *
 * @module
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect, Result } from "effect";
import { clusterRouting } from "#pantry/db/connection.ts";

if (import.meta.main) {
  const [role = ""] = process.argv.slice(2);
  const user = Effect.runSync(
    Effect.result(Effect.map(clusterRouting, (routing) => gRuntime.startupUserFor(routing, role))),
  );

  if (Result.isSuccess(user) && Result.isSuccess(user.success)) {
    process.stdout.write(`${user.success.success}\n`);
  } else {
    process.stderr.write(
      `QTI_PIE_PG_ROUTING is refused: ${Result.isFailure(user) ? user.failure.message : "grizzle names no startup user for it"}.\n`,
    );
    process.exitCode = 2;
  }
}
