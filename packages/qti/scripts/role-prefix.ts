/**
 * The one check scripts/db.sh makes of `QTI_PIE_PG_DATABASE` before it names it in any statement:
 * the database's name is its installation's role prefix, so it must be one grizzle admits
 * (`rolePrefixOf`). Run as `node scripts/role-prefix.ts <name>`: exit 0 where grizzle admits it,
 * else grizzle's words for the fault on standard error and exit 2.
 *
 * @module
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Result } from "effect";

if (import.meta.main) {
  const [name = ""] = process.argv.slice(2);
  const prefix = gRuntime.rolePrefixOf(name);

  if (Result.isFailure(prefix)) {
    process.stderr.write(
      `QTI_PIE_PG_DATABASE is '${name}', which names the installation's role prefix; grizzle admits a role prefix only with ${gRuntime.rolePrefixFaultText(prefix.failure)}.\n`,
    );
    process.exitCode = 2;
  }
}
