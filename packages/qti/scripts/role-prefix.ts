/**
 * The one check scripts/db.sh makes of `QTI_PIE_PG_DATABASE` before it names it in any statement:
 * a database name pantry accepts (`DatabaseName` of `#qti/db/connection.ts`, PostgreSQL's rule for
 * a name written unquoted and kept whole). grizzle Next installs each login role under its own
 * name, so the database's name is no installation's role prefix. Run as
 * `node scripts/role-prefix.ts <name>`: exit 0 where the name is accepted, else the rule's words on
 * standard error and exit 2.
 *
 * @module
 */
import { Result, Schema } from "effect";
import { DatabaseName } from "#qti/db/connection.ts";

if (import.meta.main) {
  const [name = ""] = process.argv.slice(2);
  const judged = Schema.decodeUnknownResult(DatabaseName)(name);

  if (Result.isFailure(judged)) {
    process.stderr.write(
      `QTI_PIE_PG_DATABASE is '${name}', which is no database name pantry accepts: ${judged.failure.message}.\n`,
    );
    process.exitCode = 2;
  }
}
