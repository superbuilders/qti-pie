/**
 * A test file's database dropped while a login's session still stands in it, on the lease: the drop
 * `WITH (FORCE)` (`#pantry/test/file-database.ts`) ends the session and succeeds, since the owner
 * that drops holds the privileges of every role it makes (`scripts/db.sh` sets its
 * `createrole_self_grant` to `inherit` before any role is made), the installation's logins and a
 * role made after the reset alike, as a test makes one. A backend outlives its client's close by an
 * exit PostgreSQL announces by no event, so the session the case leaves open stands for every
 * backend a released layer leaves behind; without the self-grant PostgreSQL refuses to end it,
 * 42501 (CORE's t5075 and R1's t5169, 2026-11-28), and without the force the drop waits 5 s and
 * refuses, 55006 (FORM-AUDIO's t4941).
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, ConfigProvider, Effect, Function, Redacted, Result } from "effect";
import { Client } from "pg";
import { createDatabaseStatements, preloadedLibraries } from "@qti-pie/plan-budget/database.ts";
import { clusterDatabase, migrationConnection, roleConnections } from "#pantry/db/connection.ts";
import {
  FileDatabaseRefused,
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
 * login's own password ({@link roleConnections}). The caller connects it and ends it.
 *
 * @param login - The login.
 * @param database - The database.
 */
const loginClientOf = (login: string, database: string) =>
  Effect.gen(function* loginClient() {
    const { transport } = yield* migrationConnection;
    const { connectionAs } = yield* roleConnections;
    const { password } = connectionAs(login);
    const secret = Redacted.isRedacted(password) ? password : yield* password;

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
        yield* asOwner(`DROP DATABASE IF EXISTS "${template}" WITH (FORCE)`, []);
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
        yield* asOwner(`DROP DATABASE "${template}" WITH (FORCE)`, []);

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
});
