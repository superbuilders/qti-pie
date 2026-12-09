/**
 * A database of one test file's own: the run's database (`#pantry/test/run-database.ts`), the one
 * `QTI_PIE_PG_DATABASE` names, copied whole (`CREATE DATABASE … TEMPLATE`), its schemas, rows and
 * grants, under the run's roles. vitest runs a package's database files side by side, and grizzle
 * runs no call again, so each file that writes takes a copy of its own, and a transient refusal is
 * a finding of the file's own writes, never another file's. The run's migration identity copies and
 * drops them, so it needs CREATEDB and to own the run's database. While files copy it, no session
 * holds the run's database: a template is copied only while no session holds it, and copies of one
 * template run side by side.
 *
 * The one implementation for pantry's suites and the QTI database's: each package names its own
 * writing files, a closed union of suffixes of at most 18 bytes, so a copy's name, the run's (a
 * role prefix, at most grizzle's `maxRolePrefixBytes`, 43), `_` and the suffix, stays within
 * PostgreSQL's 63 (`DatabaseCopyName`).
 *
 * @module
 */
import { createDatabaseStatements } from "@qti-pie/plan-budget/database.ts";
import { Array as Arr, Effect, Layer, Option, Redacted, Result, Schema } from "effect";
import { Client, escapeIdentifier } from "pg";
import type { QueryResult, QueryResultRow } from "pg";
import {
  DatabaseCopyName,
  FileDatabase,
  clusterDatabase,
  installationConnection,
  migrationConnection,
} from "#pantry/db/connection.ts";
import { sessionErrorsTaken } from "#pantry/test/run-database.ts";

/**
 * PostgreSQL's maintenance database, which initdb makes on every server: where a file's database is
 * copied and dropped, since a template is copied only while no session holds it.
 */
const maintenanceDatabase = "postgres";

/**
 * A statement the migration identity ran on the maintenance database that PostgreSQL refused; its
 * `cause` is the driver's error, which a reporter prints beside the message, and `connected` each
 * backend standing in a database the statement names when it was refused, read on the same session
 * (`pg_stat_activity`), since a copy is refused while a session holds its template (55006), a
 * backend's termination where its role's privileges are not the migration identity's (42501), and a
 * drop while a backend outlasts PostgreSQL's wait for it (55006): the refusal names who held it.
 */
export class FileDatabaseRefused extends Schema.TaggedError<FileDatabaseRefused>()(
  "FileDatabaseRefused",
  { cause: Schema.Unknown, connected: Schema.Array(Schema.String), statement: Schema.String },
) {
  /**
   * The statement, what the migration identity needs, and the backends it met.
   */
  override get message(): string {
    const backends = this.connected.length === 0 ? "none" : this.connected.join("; ");

    return `PostgreSQL refused ${this.statement} for the run's migration identity, which needs CREATEDB and to own the run's database; backends connected to the databases it names: ${backends}`;
  }
}

/**
 * A client of a database as the run's migration identity, which owns every schema the run's
 * installation holds: verify-full TLS to the server's host against its CA, the role and the
 * password the migration connection reads. The caller connects it and ends it.
 *
 * @param database - The database it connects to.
 * @returns The client, not yet connected.
 */
export const migrationClientOf = (database: string) =>
  Effect.gen(function* migrationClientAt() {
    const connection = yield* migrationConnection;
    const { ca, host, port, servername } = connection.transport;
    const password = yield* connection.password(connection.role);

    return new Client({
      database,
      host,
      password: Redacted.value(password),
      port,
      ssl: { ca: Arr.ensure(ca), servername },
      user: connection.role,
    });
  });

/**
 * Each backend but the reader's own standing in one of `databases`, as its pid, role, kind, state
 * and database, read on `client`'s session; where the read is itself refused, its reason.
 *
 * @param client - A connected client of the maintenance database.
 * @param databases - The databases.
 * @returns The backends, in pid order.
 */
const connectedTo = (client: Client, databases: readonly string[]) =>
  Effect.map(
    Effect.result(
      Effect.tryPromise(() =>
        client.query<{ backend: string }>(
          "SELECT format('pid %s, %s, %s, %s, in %s', pid, usename, backend_type, coalesce(state, 'no state'), datname) AS backend FROM pg_stat_activity WHERE datname = ANY($1::text[]) AND pid <> pg_backend_pid() ORDER BY pid",
          [[...databases]],
        ),
      ),
    ),
    (read) =>
      Result.isSuccess(read)
        ? read.success.rows.map(({ backend }) => backend)
        : [`unread: ${read.failure.message}`],
  );

/**
 * One statement, with its parameters, run on a session of the maintenance database
 * ({@link onMaintenance}); a refusal fails with {@link FileDatabaseRefused}.
 */
type Run = <Row extends QueryResultRow>(
  statement: string,
  values: readonly unknown[],
) => Effect.Effect<QueryResult<Row>, FileDatabaseRefused>;

/**
 * Statements on one session of the maintenance database, as the run's migration identity
 * ({@link migrationClientOf}), each run in `use`'s order by the {@link Run} it is given.
 *
 * @param databases - The databases the statements name, whose backends a refusal reports.
 * @param use - The statements.
 * @returns What `use` returns, once the session has ended; a refusal fails with
 *   {@link FileDatabaseRefused}.
 */
const onMaintenance = <A, E, R>(
  databases: readonly string[],
  use: (run: Run) => Effect.Effect<A, E, R>,
) =>
  Effect.acquireUseRelease(
    migrationClientOf(maintenanceDatabase).pipe(
      Effect.tap((client) => {
        sessionErrorsTaken(client);

        return Effect.tryPromise({
          catch: (cause) =>
            FileDatabaseRefused.make({ cause, connected: [], statement: "connect" }),
          try: () => client.connect(),
        });
      }),
    ),
    (client) =>
      use(<Row extends QueryResultRow>(statement: string, values: readonly unknown[]) =>
        Effect.gen(function* run() {
          const ran = yield* Effect.result(
            Effect.tryPromise(() => client.query<Row>(statement, [...values])),
          );
          if (Result.isSuccess(ran)) {
            return ran.success;
          }

          const connected = yield* connectedTo(client, databases);

          return yield* FileDatabaseRefused.make({
            cause: ran.failure.cause,
            connected,
            statement,
          });
        }),
      ),
    (client) => Effect.promise(() => client.end()),
  );

/**
 * Drops `database` where it stands, with every session in it, on one session of the maintenance
 * database as the run's migration identity: the database is closed to new sessions (`ALTER
 * DATABASE … WITH ALLOW_CONNECTIONS false`, where it stands), each backend standing in it as a role
 * is terminated (`pg_terminate_backend`), and the database dropped (`DROP DATABASE IF EXISTS`).
 *
 * A backend outlives its client's close by an exit PostgreSQL announces by no event, so one may
 * still stand in the database at the drop (FORM-AUDIO's t4941, 2026-11-28, at 70% memory pressure).
 * A terminated backend exits at its next check for interrupts, not after whatever statement it
 * still runs for a client that is gone. PostgreSQL lets a role terminate only a backend of a role
 * whose privileges it has (42501 otherwise), and `scripts/db.sh` sets the owner's
 * `createrole_self_grant` to `inherit` before any role is made, so the owner holds every role it
 * makes from its making (CORE's t5075, R1's t5169).
 *
 * The backend of no role a copy meets is an autovacuum worker, which PostgreSQL sends into a
 * database it has not vacuumed: one stood in a fresh copy about a second after its first session on
 * the shared server (ISEE-PARTS's ledger4, 2026-12-05). Only a role with
 * `pg_signal_autovacuum_worker` may terminate one, and `DROP DATABASE … WITH (FORCE)` refuses the
 * whole drop (42501) unless the dropping role holds `pg_signal_backend`, which reaches every role
 * on the server and is never granted here. So no backend of no role is terminated here: the drop
 * meets it, and PostgreSQL sends each autovacuum worker it meets in the database SIGTERM itself.
 *
 * The drop then waits, as every drop does, `WITH (FORCE)` included, up to 5 s for the backends it
 * meets to exit, and refuses with 55006 past that: it sets no clock of its own, but rests on that
 * wait. Closing the database first keeps a new session from standing in it between the
 * terminations and the drop.
 *
 * @param database - The database.
 * @returns Completes once no database by that name stands; a refusal fails with
 *   {@link FileDatabaseRefused}, naming the backends still in it.
 */
export const databaseDropped = (database: string) =>
  onMaintenance([database], (run) =>
    Effect.gen(function* dropped() {
      const { rows } = yield* run<{ found: boolean }>(
        "SELECT EXISTS (SELECT FROM pg_database WHERE datname = $1) AS found",
        [database],
      );
      if (rows[0]?.found === true) {
        yield* run(`ALTER DATABASE ${escapeIdentifier(database)} WITH ALLOW_CONNECTIONS false`, []);
      }

      yield* run(
        "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND usesysid IS NOT NULL AND pid <> pg_backend_pid()",
        [database],
      );
      yield* run(`DROP DATABASE IF EXISTS ${escapeIdentifier(database)}`, []);
    }),
  );

/**
 * A database of one test file's own, `<run>_<file>`, which the scope drops when it closes; one a
 * killed run left is dropped first.
 *
 * The copy is `STRATEGY FILE_COPY`, the template's files copied whole, never `WAL_LOG`,
 * PostgreSQL's default since 15, which writes the template block by block through the WAL: a copy
 * measured 0.4 s that way against 94 to 138 s by default. A file copy checkpoints, which a test
 * server's durability (no fsync) makes cheap.
 *
 * The drop is {@link databaseDropped}'s. The file's layers are released before this scope closes,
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

    yield* databaseDropped(database);
    yield* Effect.acquireRelease(
      onMaintenance([database, lane], (run) =>
        Effect.forEach(
          createDatabaseStatements(`"${database}"`, {
            strategy: "FILE_COPY",
            template: `"${lane}"`,
          }),
          (statement) => run(statement, []),
          { discard: true },
        ),
      ),
      () => Effect.orDie(databaseDropped(database)),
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
 * @returns The database, the run's role prefix, and the connection.
 */
export const fileConnections = (file: string) =>
  Effect.gen(function* fileConnectionsOf() {
    const rolePrefix = yield* clusterDatabase;
    const database = yield* fileDatabase(file);
    const atFile = Effect.provideService(FileDatabase, Option.some(database));
    const connection = yield* atFile(installationConnection);

    return { connection, database, rolePrefix };
  });
