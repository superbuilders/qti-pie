/**
 * A test file's database dropped while a login's session still stands in it, on the lease: the drop
 * (`#pantry/test/file-database.ts` databaseDropped) terminates the session and succeeds, since the
 * owner that drops holds the privileges of every role it makes (`scripts/db.sh` sets its
 * `createrole_self_grant` to `inherit` before any role is made), the installation's logins and a
 * role made after the reset alike, as a test makes one. A backend outlives its client's close by an
 * exit PostgreSQL announces by no event, so the session the case leaves open stands for every
 * backend a released layer leaves behind; without the self-grant PostgreSQL refuses to end it,
 * 42501 (CORE's t5075 and R1's t5169, 2026-11-28), and left to the drop's wait alone it may outlast
 * the wait, 55006 (FORM-AUDIO's t4941). And dropped while an autovacuum worker stands in it, a
 * backend of no role the owner may not terminate, which the drop leaves to PostgreSQL to end, where
 * a drop `WITH (FORCE)` is refused whole (42501, ISEE-PARTS's ledger4, 2026-12-05).
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, ConfigProvider, Effect, Function, Option, Redacted, Result } from "effect";
import { Client, DatabaseError } from "pg";
import { createDatabaseStatements, preloadedLibraries } from "@qti-pie/plan-budget/database.ts";
import {
  clusterDatabase,
  installationConnection,
  migrationConnection,
} from "#pantry/db/connection.ts";
import {
  FileDatabaseRefused,
  databaseDropped,
  fileDatabase,
  migrationClientOf,
} from "#pantry/test/file-database.ts";
import { hasLease } from "#pantry/test/settings.ts";
import type { WritingFile } from "#pantry/test/writing-files.ts";

/**
 * The file's database's suffix.
 */
const file: WritingFile = "drops";

/**
 * Every login of the lease's installation, beside whether the owner holds its privileges (its
 * `USAGE`, PostgreSQL's inherited membership), read on the maintenance database.
 */
const loginsHeld = Effect.acquireUseRelease(
  migrationClientOf("postgres").pipe(
    Effect.tap((client) => Effect.promise(() => client.connect())),
  ),
  (client) =>
    Effect.gen(function* read() {
      const lane = yield* clusterDatabase;
      const { role } = yield* migrationConnection;
      const { rows } = yield* Effect.promise(() =>
        client.query<{ held: boolean; rolname: string }>(
          "SELECT rolname, pg_has_role($1, oid, 'USAGE') AS held FROM pg_roles WHERE rolcanlogin AND starts_with(rolname, $2) ORDER BY rolname",
          [role, `${lane}__`],
        ),
      );

      return rows;
    }),
  (client) => Effect.promise(() => client.end()),
);

/**
 * Whether a database by `name` stands on the server.
 *
 * @param name - The database.
 */
const standing = (name: string) =>
  Effect.acquireUseRelease(
    migrationClientOf("postgres").pipe(
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) =>
      Effect.map(
        Effect.promise(() =>
          client.query<{ found: boolean }>(
            "SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = $1) AS found",
            [name],
          ),
        ),
        ({ rows }) => rows[0]?.found === true,
      ),
    (client) => Effect.promise(() => client.end()),
  );

/**
 * A client of `database` as `login`, by the transport the migration identity reads and the
 * login's own password ({@link installationConnection}'s, for its role). The caller connects it and
 * ends it.
 *
 * @param login - The login.
 * @param database - The database.
 */
const loginClientOf = (login: string, database: string) =>
  Effect.gen(function* loginClient() {
    const { transport } = yield* migrationConnection;
    const { password } = yield* installationConnection;
    const secret = yield* password(login);

    return new Client({
      database,
      host: transport.host,
      password: Redacted.value(secret),
      port: transport.port,
      ssl: { ca: Arr.ensure(transport.ca), servername: transport.servername },
      user: login,
    });
  });

/**
 * One statement as the lane's owner on the maintenance database, on a session of its own: a
 * session of the owner's, so the defaults it set for its sessions (`createrole_self_grant`) hold.
 *
 * @param statement - The statement.
 * @param values - Its parameters.
 */
const asOwner = (statement: string, values: readonly unknown[]) =>
  Effect.acquireUseRelease(
    migrationClientOf("postgres").pipe(
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) => Effect.promise(() => client.query<{ held: boolean }>(statement, [...values])),
    (client) => Effect.promise(() => client.end()),
  );

/**
 * The SQLSTATE PostgreSQL refuses `statement` with, run as the lane's owner on the maintenance
 * database on a session of its own; none where it runs.
 *
 * @param statement - The statement.
 */
const refusalOf = (statement: string) =>
  Effect.acquireUseRelease(
    migrationClientOf("postgres").pipe(
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) =>
      Effect.map(Effect.result(Effect.tryPromise(() => client.query(statement))), (ran) =>
        Result.isFailure(ran) && ran.failure.cause instanceof DatabaseError
          ? ran.failure.cause.code
          : undefined,
      ),
    (client) => Effect.promise(() => client.end()),
  );

/**
 * The statements of {@link analyzedHeld}, one simple query: a table whose analyze thresholds are 0,
 * so one row written is enough for autovacuum to analyze it, and an expression index on a function
 * that sleeps, again and again, while the backend running it stands as no role and its
 * transaction began less than a turn of the autovacuum launcher (`autovacuum_naptime`) ago, and
 * returns at once on a session of a role. An autovacuum worker stands as no role, and its ANALYZE
 * of the table, a transaction of its own, evaluates the index's expression for each row it
 * samples, so it stands analyzing until a turn of the launcher past that transaction's start, far
 * past the drop the witness makes once it finds it, and no longer: a run killed before its drop
 * leaves a worker that holds an autovacuum slot and the shared catalogs' horizon one turn at most,
 * then ends its ANALYZE, after which the table's thresholds ask no other. The start is the
 * transaction's (`transaction_timestamp`), not the backend's: the ANALYZE runs the expression as
 * the table's owner, and `pg_stat_activity` shows a role a backend of no role's pid and role
 * alone, its `backend_start` null. The owner's session that builds the index and writes the rows
 * runs it as a role. Every name the function reads is `pg_catalog`'s, the one schema an autovacuum
 * worker's search path keeps.
 */
const analyzedHeldStatements = [
  "CREATE SCHEMA roleless",
  "CREATE FUNCTION roleless.held(x integer) RETURNS integer IMMUTABLE LANGUAGE plpgsql AS $$ BEGIN WHILE NOT EXISTS (SELECT FROM pg_catalog.pg_stat_activity WHERE pid = pg_catalog.pg_backend_pid() AND usesysid IS NOT NULL) AND pg_catalog.clock_timestamp() < pg_catalog.transaction_timestamp() + pg_catalog.current_setting('autovacuum_naptime')::pg_catalog.interval LOOP PERFORM pg_catalog.pg_sleep(0.1); END LOOP; RETURN x; END $$",
  "CREATE TABLE roleless.analyzed (x integer) WITH (autovacuum_analyze_threshold = 0, autovacuum_analyze_scale_factor = 0)",
  "CREATE INDEX ON roleless.analyzed (roleless.held(x))",
  "INSERT INTO roleless.analyzed SELECT generate_series(1, 10)",
].join("; ");

/**
 * A table of `database`'s that an autovacuum worker analyzes for a turn of the launcher past its
 * ANALYZE's start ({@link analyzedHeldStatements}), made as the owner on a session that has ended
 * when this returns, so the server holds the counts of its writes, which autovacuum reads.
 * PostgreSQL sends a worker into a database it has not vacuumed at its launcher's next turn there,
 * which on the shared server came about a second after a fresh copy's first session; where the
 * worker comes before this session's counts are held, it finds nothing to analyze, and the next
 * comes a turn of the launcher (`autovacuum_naptime`) later.
 *
 * @param database - The database, a fresh copy.
 * @returns The table's oid.
 */
const analyzedHeld = (database: string) =>
  Effect.acquireUseRelease(
    migrationClientOf(database).pipe(
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) =>
      Effect.map(
        Effect.promise(async () => {
          await client.query(analyzedHeldStatements);

          return client.query<{ relation: number }>(
            "SELECT 'roleless.analyzed'::regclass::oid AS relation",
          );
        }),
        ({ rows }) => rows[0]?.relation,
      ),
    (client) => Effect.promise(() => client.end()),
  );

/**
 * The pid of a backend of no role standing in `database` and holding the lock an ANALYZE of
 * `relation` holds, `SHARE UPDATE EXCLUSIVE`, granted, where one does: read by `pg_locks`, which
 * shows every backend's locks to every role, and `pg_stat_activity`, which shows every backend's
 * database and role, each read its own snapshot.
 *
 * @param client - A connected client of the maintenance database.
 * @param database - The database.
 * @param relation - The relation's oid in it.
 */
const rolelessAnalyzing = (client: Client, database: string, relation: number) =>
  Effect.map(
    Effect.promise(() =>
      client.query<{ pid: number }>(
        "SELECT l.pid FROM pg_locks AS l JOIN pg_stat_activity AS a ON a.pid = l.pid WHERE a.datname = $1 AND a.usesysid IS NULL AND l.locktype = 'relation' AND l.database = a.datid AND l.relation = $2 AND l.mode = 'ShareUpdateExclusiveLock' AND l.granted ORDER BY l.pid LIMIT 1",
        [database, relation],
      ),
    ),
    ({ rows }) => Option.fromUndefinedOr(rows[0]?.pid),
  );

/**
 * The pause between two readings of {@link rolelessAnalyzing} that find no worker, in seconds,
 * slept by the server (`pg_sleep`).
 */
const pauseSeconds = 0.1;

/**
 * The autovacuum worker {@link rolelessAnalyzing} reads, awaited two turns of the autovacuum
 * launcher at most (`autovacuum_naptime`, as the server holds it), since its first turn in the
 * copy may come before the server holds the counts of the copy's writes and the next comes a turn
 * later: a reading, then, where it finds none, a pause the maintenance session sleeps on the
 * server, so the wait holds no timer of the client's and reads the server once a pause, as many
 * times as two turns hold pauses.
 *
 * @param client - A connected client of the maintenance database.
 * @param database - The database.
 * @param relation - The relation's oid in it.
 * @returns The worker's pid where one stood within the bound, none otherwise, and the bound in
 *   seconds.
 */
const rolelessAwaited = (client: Client, database: string, relation: number) =>
  Effect.gen(function* awaited() {
    const { rows } = yield* Effect.promise(() =>
      client.query<{ seconds: string }>(
        "SELECT (2 * extract(epoch FROM current_setting('autovacuum_naptime')::interval))::text AS seconds",
      ),
    );
    const seconds = Number(rows[0]?.seconds);
    const readings = Math.ceil(seconds / pauseSeconds);

    for (let reading = 0; reading < readings; reading += 1) {
      const worker = yield* rolelessAnalyzing(client, database, relation);

      if (Option.isSome(worker)) {
        return { seconds, worker };
      }
      yield* Effect.promise(() => client.query("SELECT pg_catalog.pg_sleep($1)", [pauseSeconds]));
    }

    return { seconds, worker: Option.none<number>() };
  });

describe.skipIf(!hasLease)("A test file's database, on the lease", () => {
  it.effect(
    "preloads pg_plan_advice in every fresh session, set on the copy itself, which CREATE DATABASE … TEMPLATE never copies",
    () =>
      Effect.scoped(
        Effect.gen(function* preloaded() {
          const named = yield* fileDatabase(file);
          const { loaded, own } = yield* Effect.acquireUseRelease(
            migrationClientOf(named).pipe(
              Effect.tap((client) => {
                client.on("error", Function.constVoid);

                return Effect.promise(() => client.connect());
              }),
            ),
            (client) =>
              Effect.promise(async () => {
                const settings = await client.query<{ own: string }>(
                  "SELECT coalesce((SELECT array_to_string(setconfig, ',') FROM pg_db_role_setting WHERE setdatabase = (SELECT oid FROM pg_database WHERE datname = current_database()) AND setrole = 0), '') AS own",
                );
                const library = await client.query<{ loaded: boolean }>(
                  "SELECT count(*) > 0 AS loaded FROM pg_settings WHERE name LIKE 'pg_plan_advice.%'",
                );

                return {
                  loaded: library.rows[0]?.loaded ?? false,
                  own: settings.rows[0]?.own ?? "",
                };
              }),
            (client) => Effect.promise(() => client.end()),
          );

          assert.strictEqual(own, `session_preload_libraries=${preloadedLibraries}`);
          assert.isTrue(loaded, "a fresh session of the copy has pg_plan_advice loaded");
        }),
      ).pipe(Effect.provide(NodeServices.layer)),
  );

  it.effect(
    "is dropped with a login's session still open in it: the drop ends the session, the owner holding every login's privileges",
    () =>
      Effect.gen(function* dropOpen() {
        const logins = yield* loginsHeld;
        assert.isNotEmpty(logins, "the lease's installation holds a login");
        assert.deepStrictEqual(
          logins.filter(({ held }) => !held).map(({ rolname }) => rolname),
          [],
          "the owner holds the privileges of every login of the installation (scripts/db.sh migrate)",
        );

        const [first] = logins;
        const login = first?.rolname ?? "";
        const { database, session } = yield* Effect.scoped(
          Effect.gen(function* open() {
            const named = yield* fileDatabase(file);
            const client = yield* loginClientOf(login, named);
            client.on("error", Function.constVoid);
            yield* Effect.promise(() => client.connect());
            yield* Effect.promise(() => client.query("SELECT 1"));

            return { database: named, session: client };
          }),
        );
        assert.isFalse(
          yield* standing(database),
          "the file's database is dropped, its login's session open",
        );

        const after = yield* Effect.result(Effect.tryPromise(() => session.query("SELECT 1")));
        assert.isTrue(Result.isFailure(after), "the login's session was ended with its database");
        yield* Effect.ignore(Effect.tryPromise(() => session.end()));
      }).pipe(Effect.provide(NodeServices.layer)),
  );
  it.effect(
    "is dropped with a session open of a role the owner made after the reset: the owner holds it from its making, and the drop ends the session",
    () =>
      Effect.gen(function* dropLater() {
        const lane = yield* clusterDatabase;
        const { role: owner } = yield* migrationConnection;
        const probe = `${lane}__drop_probe`;
        const password = "drop-probe-password";
        yield* asOwner(`DROP ROLE IF EXISTS "${probe}"`, []);
        yield* asOwner(`CREATE ROLE "${probe}" LOGIN PASSWORD '${password}'`, []);

        const { rows } = yield* asOwner("SELECT pg_has_role($1, $2, 'USAGE') AS held", [
          owner,
          probe,
        ]);
        assert.isTrue(
          rows[0]?.held === true,
          "the owner holds the privileges of a role it made after the reset, from its making (createrole_self_grant)",
        );

        const { transport } = yield* migrationConnection;
        const { database, session } = yield* Effect.scoped(
          Effect.gen(function* open() {
            const named = yield* fileDatabase(file);
            yield* asOwner(`GRANT CONNECT ON DATABASE "${named}" TO "${probe}"`, []);

            const client = new Client({
              database: named,
              host: transport.host,
              password,
              port: transport.port,
              ssl: { ca: Arr.ensure(transport.ca), servername: transport.servername },
              user: probe,
            });
            client.on("error", Function.constVoid);
            yield* Effect.promise(() => client.connect());
            yield* Effect.promise(() => client.query("SELECT 1"));

            return { database: named, session: client };
          }),
        );
        assert.isFalse(
          yield* standing(database),
          "the file's database is dropped, the later role's session open",
        );

        const after = yield* Effect.result(Effect.tryPromise(() => session.query("SELECT 1")));
        assert.isTrue(
          Result.isFailure(after),
          "the later role's session was ended with its database",
        );
        yield* Effect.ignore(Effect.tryPromise(() => session.end()));
        yield* asOwner(`DROP ROLE "${probe}"`, []);
      }).pipe(Effect.provide(NodeServices.layer)),
  );
  it.effect(
    "is refused while a session holds its template, the refusal naming that session's backend",
    () =>
      Effect.gen(function* heldTemplate() {
        const lane = yield* clusterDatabase;
        const template = `${lane}_held`;
        yield* databaseDropped(template);
        const [create] = createDatabaseStatements(`"${template}"`, { template: "template0" });
        yield* asOwner(create, []);

        const refused = yield* Effect.scoped(
          Effect.gen(function* hold() {
            const holder = yield* Effect.acquireRelease(
              migrationClientOf(template).pipe(
                Effect.tap((client) => Effect.promise(() => client.connect())),
              ),
              (client) => Effect.promise(() => client.end()),
            );
            const { rows } = yield* Effect.promise(() =>
              holder.query<{ pid: number }>("SELECT pg_backend_pid() AS pid"),
            );
            const copied = yield* Effect.result(
              Effect.scoped(fileDatabase(file)).pipe(
                Effect.provide(
                  ConfigProvider.layer(
                    ConfigProvider.fromUnknown({ ...process.env, QTI_PIE_PG_DATABASE: template }),
                  ),
                ),
              ),
            );

            return { copied, pid: rows[0]?.pid };
          }),
        );
        yield* databaseDropped(template);

        const connected =
          Result.isFailure(refused.copied) && refused.copied.failure instanceof FileDatabaseRefused
            ? refused.copied.failure.connected
            : undefined;
        assert.isDefined(connected, "the copy of a held template is refused");
        assert.isTrue(
          connected.some((backend) => backend.startsWith(`pid ${String(refused.pid)}, `)),
          `the refusal names the holding session's backend, pid ${String(refused.pid)}: ${connected.join("; ")}`,
        );
      }).pipe(Effect.provide(NodeServices.layer)),
  );
  it.effect(
    "is dropped while an autovacuum worker stands in it, a backend of no role the owner may not terminate: PostgreSQL ends it at the drop, where WITH (FORCE) is refused",
    () =>
      Effect.gen(function* dropRoleless() {
        const { rows } = yield* asOwner(
          "SELECT current_setting('autovacuum') = 'on' AND current_setting('track_counts') = 'on' AS held",
          [],
        );
        assert.isTrue(
          rows[0]?.held === true,
          "the server runs autovacuum and counts the writes it reads (autovacuum, track_counts)",
        );

        const { database, forced, worker } = yield* Effect.scoped(
          Effect.gen(function* stand() {
            const named = yield* fileDatabase(file);
            const relation = yield* analyzedHeld(named);
            assert.isDefined(relation, "the copy holds the table an autovacuum worker analyzes");

            const maintenance = yield* Effect.acquireRelease(
              migrationClientOf("postgres").pipe(
                Effect.tap((client) => Effect.promise(() => client.connect())),
              ),
              (client) => Effect.promise(() => client.end()),
            );
            const awaited = yield* rolelessAwaited(maintenance, named, relation);
            assert.isTrue(
              Option.isSome(awaited.worker),
              `an autovacuum worker stands analyzing the copy's table within two turns of the launcher, ${String(awaited.seconds)} s`,
            );
            const analyzing = Option.getOrThrow(awaited.worker);

            return {
              database: named,
              forced: yield* refusalOf(`DROP DATABASE "${named}" WITH (FORCE)`),
              worker: analyzing,
            };
          }),
        );
        assert.strictEqual(
          forced,
          "42501",
          `a drop WITH (FORCE) is refused while the autovacuum worker, pid ${String(worker)}, stands, the owner holding no pg_signal_backend`,
        );
        assert.isFalse(
          yield* standing(database),
          "the file's database is dropped with its autovacuum worker standing in it",
        );

        const { rows: after } = yield* asOwner(
          "SELECT EXISTS (SELECT FROM pg_stat_activity WHERE pid = $1) AS held",
          [worker],
        );
        assert.isFalse(
          after[0]?.held === true,
          `the autovacuum worker, pid ${String(worker)}, was ended by PostgreSQL at the drop`,
        );
      }).pipe(Effect.provide(NodeServices.layer)),
  );
});
