/**
 * A test file's database dropped while a login's session still stands in it, on the lease: the drop
 * `WITH (FORCE)` (`#pantry/test/file-database.ts`) ends the session and succeeds, since the owner
 * that drops holds the privileges of every login of the installation (`scripts/db.sh migrate`
 * grants each one WITH INHERIT TRUE). A backend outlives its client's close by an exit PostgreSQL
 * announces by no event, so the session the case leaves open stands for every backend a released
 * layer leaves behind; without the grant PostgreSQL refuses to end it, 42501 (CORE's t5075,
 * 2026-11-28), and without the force the drop waits 5 s and refuses, 55006 (FORM-AUDIO's t4941).
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect, Function, Redacted, Result } from "effect";
import { Client } from "pg";
import { preloadedLibraries } from "@qti-pie/plan-budget/database.ts";
import { clusterDatabase, migrationConnection, roleConnections } from "#pantry/db/connection.ts";
import { fileDatabase, migrationClientOf } from "#pantry/test/file-database.ts";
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
});
