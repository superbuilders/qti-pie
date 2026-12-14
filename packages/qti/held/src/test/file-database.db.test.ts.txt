/**
 * A test file's database dropped while a login's session still stands in it: the drop
 * (`#pantry/test/file-database.ts` copyDropped, grizzle's dropDatabase) terminates the session and
 * succeeds, since the owner that drops holds the privileges of every role it makes (`scripts/db.sh`
 * sets its `createrole_self_grant` to `inherit` before any role is made), the installation's logins
 * and a role made after the reset alike, as a test makes one. A backend outlives its client's close
 * by an exit PostgreSQL announces by no event, so the session the case leaves open stands for every
 * backend a released layer leaves behind; without the self-grant PostgreSQL refuses to end it,
 * 42501 (CORE's t5075 and R1's t5169, 2026-11-28), and left to the drop's wait alone it may outlast
 * the wait, 55006 (FORM-AUDIO's t4941). And dropped while an autovacuum worker stands in it, a
 * backend of no role the owner may not terminate, which the drop leaves to PostgreSQL to end, where
 * a drop `WITH (FORCE)` is refused whole (42501, ISEE-PARTS's ledger4, 2026-12-05). The worker is
 * held in the copy by a lock the case's own session holds on the maintenance database until both
 * drops have returned, so it stands at each by construction: held for a timed turn instead, it once
 * ended before the forced drop, which then dropped the copy (GEO-FORMS's gate at `2a6e2a7e`).
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, ConfigProvider, Effect, Function, Option, Redacted, Result } from "effect";
import { Client, DatabaseError } from "pg";
import * as gDeploy from "@bjornpagen/grizzle/deploy";
import {
  clusterDatabase,
  clusterRouting,
  installationConnection,
  migrationConnection,
  startupUserOf,
} from "#pantry/db/connection.ts";
import { fileDatabase, migrationClientOf } from "#pantry/test/file-database.ts";
import type { WritingFile } from "#pantry/test/writing-files.ts";

/**
 * The file's database's suffix.
 */
const file: WritingFile = "drops";

/**
 * Every login of the run's installation, beside whether the owner holds its privileges (its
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
    const connection = yield* migrationConnection;
    const { transport } = connection;
    const { password } = (yield* installationConnection).transport.credential;
    const secret = yield* password(login);
    const user = yield* startupUserOf(connection, login);

    return new Client({
      database,
      host: transport.host,
      password: Redacted.value(secret),
      port: transport.port,
      ssl: { ca: Arr.ensure(transport.ca), servername: transport.servername },
      user,
    });
  });

/**
 * One statement as the run's owner on the maintenance database, on a session of its own: a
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
 * The SQLSTATE PostgreSQL refuses `statement` with, run as the run's owner on the maintenance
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
 * that, on a backend of no role, sleeps, again and again, while any session holds the advisory lock
 * whose key is the database's oid ({@link heldLock}), and returns at once on a session of a role.
 * An autovacuum worker stands as no role, and its ANALYZE of the table evaluates the index's
 * expression for each row it samples, so it stands analyzing until the lock's holder lets it go,
 * and no longer: the holder's lock is a session's, which PostgreSQL releases when the session ends,
 * so a run killed before its drop leaves a worker that holds an autovacuum slot and the shared
 * catalogs' horizon only until the killed run's holding session has ended with its connection, a
 * pause later, after which it ends its ANALYZE and the table's thresholds ask no other.
 *
 * The lock is read, not awaited: PostgreSQL keys an advisory lock by its database as well as its
 * key, so the worker, in the copy, cannot wait on one the holder takes on the maintenance database,
 * and a holder in the copy is a session the drop terminates before it drops. The function reads the
 * granted advisory locks of the maintenance database (`postgres`) in `pg_locks`, which shows every
 * backend's locks to every role, each reading at once, where `pg_stat_activity` is held as the
 * transaction first read it; a lock of the same key some other session of the server holds on
 * another database does not hold the worker. The role it tests is its own backend's: the ANALYZE
 * runs the expression as the table's owner, and `pg_stat_activity` shows a role a backend of no
 * role's pid and role alone. The owner's session that builds the index and writes the rows runs it
 * as a role. Every name the function reads is `pg_catalog`'s, the one schema an autovacuum worker's
 * search path keeps.
 */
const analyzedHeldStatements = [
  "CREATE SCHEMA roleless",
  "CREATE FUNCTION roleless.held(x integer) RETURNS integer IMMUTABLE LANGUAGE plpgsql AS $$ BEGIN IF NOT EXISTS (SELECT FROM pg_catalog.pg_stat_activity WHERE pid = pg_catalog.pg_backend_pid() AND usesysid IS NOT NULL) THEN WHILE EXISTS (SELECT FROM pg_catalog.pg_locks AS l JOIN pg_catalog.pg_database AS d ON d.oid = l.objid WHERE l.locktype = 'advisory' AND l.database = (SELECT oid FROM pg_catalog.pg_database WHERE datname = 'postgres') AND l.classid = 0 AND l.objsubid = 1 AND l.granted AND d.datname = pg_catalog.current_database()) LOOP PERFORM pg_catalog.pg_sleep(0.1); END LOOP; END IF; RETURN x; END $$",
  "CREATE TABLE roleless.analyzed (x integer) WITH (autovacuum_analyze_threshold = 0, autovacuum_analyze_scale_factor = 0)",
  "CREATE INDEX ON roleless.analyzed (roleless.held(x))",
  "INSERT INTO roleless.analyzed SELECT generate_series(1, 10)",
].join("; ");

/**
 * Takes, on `client`'s session, the advisory lock {@link analyzedHeldStatements}' function reads
 * for `database`: its key the database's oid, one `bigint`, which `pg_locks` shows as `classid` 0,
 * `objid` the oid and `objsubid` 1. A lock of the session's, held until the session ends. The
 * statement takes it for each row of `pg_database` named `database`, so it asserts it answered one
 * row: where `database` is not yet made, it takes none, and the worker it was to hold goes free.
 *
 * @param client - A connected client of the maintenance database.
 * @param database - The database.
 */
const heldLock = (client: Client, database: string) =>
  Effect.map(
    Effect.promise(() =>
      client.query(
        "SELECT pg_catalog.pg_advisory_lock(oid::bigint) FROM pg_catalog.pg_database WHERE datname = $1",
        [database],
      ),
    ),
    ({ rowCount }) => {
      assert.strictEqual(rowCount, 1, `the advisory lock is taken for ${database}, which is made`);
    },
  );

/**
 * A table of `database`'s that an autovacuum worker analyzes for as long as a session holds the
 * database's lock ({@link analyzedHeldStatements}, {@link heldLock}), made as the owner on a
 * session that has ended when this returns, so the server holds the counts of its writes, which
 * autovacuum reads.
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

describe("A test file's database, on the run's database", () => {
  it.effect(
    "signs the migration identity in on the shared server under QTI_PIE_PG_ROUTING direct, its startup user the role itself, which the server signs the session in as",
    () =>
      Effect.gen(function* signedInDirect() {
        const routing = yield* clusterRouting;
        const { role } = yield* migrationConnection;
        const signedIn = yield* Effect.acquireUseRelease(
          migrationClientOf("postgres").pipe(
            Effect.tap((client) => Effect.promise(() => client.connect())),
          ),
          (client) =>
            Effect.promise(() =>
              client.query<{ current: string; session: string }>(
                "SELECT session_user AS session, current_user AS current",
              ),
            ),
          (client) => Effect.promise(() => client.end()),
        );

        assert.deepStrictEqual(routing, { kind: "direct" });
        assert.deepStrictEqual(signedIn.rows, [{ current: role, session: role }]);
      }).pipe(Effect.provide(NodeServices.layer)),
  );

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

          assert.strictEqual(own, "session_preload_libraries=pg_plan_advice");
          assert.isTrue(loaded, "a fresh session of the copy has pg_plan_advice loaded");
        }),
      ).pipe(Effect.provide(NodeServices.layer)),
  );

  it.effect(
    "is dropped with a login's session still open in it: the drop ends the session, the owner holding every login's privileges",
    () =>
      Effect.gen(function* dropOpen() {
        const logins = yield* loginsHeld;
        assert.isNotEmpty(logins, "the run's installation holds a login");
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

        const connection = yield* migrationConnection;
        const { transport } = connection;
        const user = yield* startupUserOf(connection, probe);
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
              user,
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
  it.effect("is refused while a session holds its template, by grizzle's copy", () =>
    Effect.gen(function* heldTemplate() {
      const lane = yield* clusterDatabase;
      const template = `${lane}_held`;
      yield* asOwner(`DROP DATABASE IF EXISTS "${template}"`, []);
      yield* asOwner(`CREATE DATABASE "${template}" TEMPLATE template0`, []);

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
      yield* asOwner(`DROP DATABASE IF EXISTS "${template}"`, []);

      assert.isTrue(
        Result.isFailure(refused.copied) && refused.copied.failure instanceof gDeploy.MigrateError,
        `the copy of a held template, held by pid ${String(refused.pid)}, is refused by grizzle's copy: ${Result.isFailure(refused.copied) ? String(refused.copied.failure) : "copied"}`,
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

        const { database, forced, standsAfter, worker } = yield* Effect.scoped(
          Effect.gen(function* stand() {
            const holder = yield* Effect.acquireRelease(
              migrationClientOf("postgres").pipe(
                Effect.tap((client) => Effect.promise(() => client.connect())),
              ),
              (client) => Effect.promise(() => client.end()),
            );
            const named = yield* fileDatabase(file);
            yield* heldLock(holder, named);
            const relation = yield* analyzedHeld(named);
            assert.isDefined(relation, "the copy holds the table an autovacuum worker analyzes");

            const awaited = yield* rolelessAwaited(holder, named, relation);
            assert.isTrue(
              Option.isSome(awaited.worker),
              `an autovacuum worker stands analyzing the copy's table within two turns of the launcher, ${String(awaited.seconds)} s`,
            );
            const analyzing = Option.getOrThrow(awaited.worker);
            const refused = yield* refusalOf(`DROP DATABASE "${named}" WITH (FORCE)`);

            return {
              database: named,
              forced: refused,
              standsAfter: yield* rolelessAnalyzing(holder, named, relation),
              worker: analyzing,
            };
          }),
        );
        assert.strictEqual(
          forced,
          "42501",
          `a drop WITH (FORCE) is refused while the autovacuum worker, pid ${String(worker)}, stands, the owner holding no pg_signal_backend`,
        );
        assert.deepStrictEqual(
          standsAfter,
          Option.some(worker),
          `the autovacuum worker, pid ${String(worker)}, still stands analyzing after the refused drop, held by the lock its ANALYZE reads`,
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
          `the autovacuum worker, pid ${String(worker)}, was ended by PostgreSQL at the drop, its lock held until the drop had returned`,
        );
      }).pipe(Effect.provide(NodeServices.layer)),
  );
});
