/**
 * A database of one test file's own: the run's database (`#pantry/test/run-database.ts`), the one
 * `QTI_PIE_PG_DATABASE` names, copied whole by grizzle's deploy entry (`#pantry/db/lifecycle.ts`
 * databaseCopied), its schemas, rows and grants, under the run's roles. vitest
 * runs a package's database files side by side, and grizzle runs no call again, so each file that
 * writes takes a copy of its own, and a transient refusal is a finding of the file's own writes,
 * never another file's. The run's migration identity copies and drops them, so it needs CREATEDB
 * and to own the run's database. While files copy it, no session holds the run's database: a
 * template is copied only while no session holds it, and copies of one template run side by side.
 *
 * The one implementation for pantry's suites and the QTI database's: each package names its own
 * writing files, a closed union of suffixes of at most 18 bytes, so a copy's name, the run's (a
 * role prefix, at most grizzle's `maxRolePrefixBytes`, 43), `_` and the suffix, stays within
 * PostgreSQL's 63 (`DatabaseCopyName`).
 *
 * @module
 */
import * as gDeploy from "@bjornpagen/grizzle/deploy";
import path from "node:path";
import { Array as Arr, Effect, Layer, Option, Redacted, Schema } from "effect";
import { Client } from "pg";
import {
  DatabaseCopyName,
  FileDatabase,
  clusterDatabase,
  installationConnection,
  migrationConnection,
  startupUserOf,
} from "#pantry/db/connection.ts";
import { databaseCopied, databaseDropped, deploymentOf } from "#pantry/db/lifecycle.ts";
import config from "#grizzle.config.ts";

/**
 * The deployment a file's copy is made and dropped under: pantry's configuration, whose connection
 * names the copy while {@link FileDatabase} holds it, so grizzle's deploy entry acts as the run's
 * migration identity, with the role prefix's bytes the copied database's own name's, its role
 * prefix, which may be a longer installation's than pantry's lane (the ledger's result database,
 * checks'), since a copy is no installation of its own and keeps its template's roles.
 *
 * @param template - The database copied, the run's installation.
 * @returns The deployment.
 */
const deploymentAt = (template: string) => ({
  ...deploymentOf(config, path.join(import.meta.dirname, "..", "..")),
  rolePrefixBytes: new TextEncoder().encode(template).length,
});

/**
 * A client of a database as the run's migration identity, which owns every schema the run's
 * installation holds: verify-full TLS to the server's host against its CA, the role, named in the
 * startup packet as the connection's routing names it (`startupUserOf`), and the password the
 * migration connection reads. The caller connects it and ends it.
 *
 * @param database - The database it connects to.
 * @returns The client, not yet connected.
 */
export const migrationClientOf = (database: string) =>
  Effect.gen(function* migrationClientAt() {
    const connection = yield* migrationConnection;
    const { ca, host, port, servername } = connection.transport;
    const password = yield* connection.transport.credential.password(connection.role);
    const user = yield* startupUserOf(connection, connection.role);

    return new Client({
      database,
      host,
      password: Redacted.value(password),
      port,
      ssl: { ca: Arr.ensure(ca), servername },
      user,
    });
  });

/**
 * Drops a file's database where it stands, with every session in it, as grizzle's deploy entry
 * drops a database (`#pantry/db/lifecycle.ts` databaseDropped): closed to new sessions, each
 * client's backend in it ended, then dropped without FORCE, PostgreSQL ending an autovacuum worker
 * there itself; the run's roles stay, since the run's database still depends on them.
 * `scripts/db.sh` sets the owner's `createrole_self_grant` to `inherit` before any role is made, so
 * the owner holds every role it makes from its making and may end its backends.
 *
 * @param database - The file's database.
 * @returns Completes once no database by that name stands.
 */
export const copyDropped = (database: DatabaseCopyName) =>
  Effect.flatMap(clusterDatabase, (template) => databaseDropped(deploymentAt(template))).pipe(
    Effect.provideService(FileDatabase, Option.some(database)),
  );

/**
 * Rebuilds every index of the file's database, as a bulk load ends (`gDeploy.reindex`, as the
 * run's migration identity, which owns them): each B-tree packed to its fillfactor, whatever order
 * its rows arrived in, so a measure of the database's bytes after it is the program's, not the
 * page splits of one insertion order. No session of the file may be in the database while it runs.
 *
 * @returns The reindex's report, one row a table. Fails with grizzle's `ReindexFailed`.
 */
export const fileReindexed = Effect.gen(function* fileReindexedOf() {
  const template = yield* clusterDatabase;

  return yield* gDeploy.reindex(deploymentAt(template), "qti");
});

/**
 * A database of one test file's own, `<run>_<file>`, which the scope drops when it closes; one a
 * killed run left is dropped first.
 *
 * The copy is grizzle's (`CREATE DATABASE … TEMPLATE`, PostgreSQL's default strategy, then the
 * pg_plan_advice preload no copy carries): a copy of the installed QTI template took 0.28 s, and
 * 0.32 s by `STRATEGY FILE_COPY`, on the shared server (lane REPIN-3, 2026-12-09). It is refused
 * while a session holds the template.
 *
 * The drop is {@link copyDropped}'s. The file's layers are released before this scope closes,
 * but a DbLayer's release (grizzle's pool end) returns once the client's sockets close, not once
 * the server's backends have exited, so the drop terminates each backend of the run's roles still
 * in the database and the server ends any autovacuum worker there. A layer whose pool was never
 * ended has its sessions terminated with the database, and its next statement fails naming the
 * termination; grizzle gives the client no proof that a pool ended, so one never used again is not
 * seen here.
 *
 * @param file - The file, which names its database: a member of its package's closed union of
 *   writing files, at most 18 bytes.
 * @returns The database's name; a name past the database-name rule (63 bytes) fails as Effect's
 *   `SchemaError` before anything is copied.
 */
export const fileDatabase = (file: string) =>
  Effect.gen(function* fileDatabaseOf() {
    const lane = yield* clusterDatabase;
    const database = yield* Schema.decodeUnknownEffect(DatabaseCopyName)(`${lane}_${file}`);

    yield* copyDropped(database);
    yield* Effect.acquireRelease(
      databaseCopied(deploymentAt(lane), lane).pipe(
        Effect.provideService(FileDatabase, Option.some(database)),
      ),
      () => Effect.orDie(copyDropped(database)),
    );

    return database;
  });

/**
 * A test file's database ({@link fileDatabase}) for every connection pantry builds in the layer's
 * scope ({@link FileDatabase}): a layer, a command line run in the test's process and a session the
 * test opens all reach it. Provide it with `Layer.provideMerge`, so the file's own effects read it
 * too; the copy is dropped when the layer's scope closes.
 *
 * @param file - The file, which names its database.
 * @returns The layer.
 */
export const fileDatabaseLayer = (file: string) =>
  Layer.unwrap(
    Effect.map(fileDatabase(file), (database) =>
      Layer.succeed(FileDatabase, Option.some(database)),
    ),
  );

/**
 * A test file's database ({@link fileDatabase}), and the installation's connection to it, which
 * every role and login of it signs in by (grizzle calls its password with the role), the run's
 * role prefix their installation's: for a suite that builds its own layers from a connection, as
 * the QTI database's do.
 *
 * @param file - The file, which names its database.
 * @returns The database and the connection, whose role space is the run's role prefix.
 */
export const fileConnections = (file: string) =>
  Effect.gen(function* fileConnectionsOf() {
    const database = yield* fileDatabase(file);
    const atFile = Effect.provideService(FileDatabase, Option.some(database));
    const connection = yield* atFile(installationConnection);

    return { connection, database };
  });
