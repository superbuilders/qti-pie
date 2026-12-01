/**
 * `scripts/db.sh reset` makes its database afresh: it uninstalls the installation where the
 * database stands, drops the database, then creates it through the one creation
 * (`@qti-pie/plan-budget/database.ts`) and migrates. So a database made before a creation rule, as
 * one made without the libraries every session must preload, is made again under it, and grizzle
 * migrate, which refuses any session without `pg_plan_advice` at its advice stage, passes. Before,
 * reset kept a standing database, `create` printed "exists", and migrate was refused on it.
 *
 * The case runs on the lease, on a database of its own beside the lane's, `<lane>_resetprobe`,
 * through a probe composition of one relation, generated into the case's scratch folder, so the
 * migrate is one small installation's; and it drops the database and its installation when it is
 * done (`scripts/db.sh drop`).
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { preloadedLibraries } from "@qti-pie/plan-budget/database.ts";
import { Effect, FileSystem } from "effect";
import { clusterDatabase, leaseNameBytes } from "#pantry/db/connection.ts";
import { migrationClientOf } from "#pantry/test/file-database.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";
import { hasLease } from "#pantry/test/settings.ts";

/**
 * The package folder, where `scripts/db.sh` runs.
 */
const packageRoot = path.resolve(import.meta.dirname, "..", "..");

/**
 * The probe database's name after the lane's: a database of its own, its own installation's
 * role prefix.
 */
const suffix = "_resetprobe";

/**
 * A composition of one relation, its own installation in the probe database, whose role prefix is
 * the database's name: the lease's and {@link suffix}. Its installations are a module of their own
 * beside it ({@link probeInstallations}), which grizzle imports only when a command compiles them.
 */
const probeConfig = `import * as g from "@bjornpagen/grizzle";
import { migrationConnectionNow } from "#pantry/db/connection.ts";

export default g.defineConfig({
  connection: migrationConnectionNow,
  installations: () => import("./installations.ts"),
  migrations: "migrations",
  rolePrefixBytes: ${String(leaseNameBytes + suffix.length)},
});
`;

/**
 * The probe's installations: one schema of one relation, and no login.
 */
const probeInstallations = `import * as g from "@bjornpagen/grizzle";

export const schemas = [g.schema("ResetProbe", [g.relation("Probe", { id: g.natural }, ["id"])], [])] as const;

export const logins = [] as const;
`;

/**
 * The database's own settings, as `ALTER DATABASE … SET` stores them, read from the catalog any
 * role reads (`SHOW session_preload_libraries` is a superuser's or `pg_read_all_settings`'s): empty
 * where the database sets none.
 */
const ownSettings =
  "SELECT coalesce((SELECT array_to_string(setconfig, ',') FROM pg_db_role_setting WHERE setdatabase = (SELECT oid FROM pg_database WHERE datname = current_database()) AND setrole = 0), '')";

/**
 * One statement's single text value on a database, as the lane's migration identity, on a session
 * of its own.
 *
 * @param database - The database.
 * @param statement - A statement that returns one row of one text column.
 * @returns The value.
 */
const valueOn = (database: string, statement: string) =>
  Effect.acquireUseRelease(
    migrationClientOf(database).pipe(
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) =>
      Effect.promise(async () => {
        const { rows } = await client.query<Record<string, string>>(statement);

        return Object.values(rows[0] ?? {})[0] ?? "";
      }),
    (client) => Effect.promise(() => client.end()),
  );

/**
 * Run a command of the package for the probe database, its environment the run's with the probe's
 * database, config, secrets and template.
 *
 * @param command - The program and its arguments.
 * @param environment - The probe's variables.
 * @returns What it printed; fails with the command's failure.
 */
const run = (
  command: readonly [string, ...string[]],
  environment: Readonly<Record<string, string>>,
) =>
  Effect.try(() =>
    execFileSync(command[0], command.slice(1), {
      cwd: packageRoot,
      encoding: "utf-8",
      env: { ...process.env, ...environment },
      stdio: ["ignore", "pipe", "pipe"],
    }),
  );

describe.skipIf(!hasLease)("scripts/db.sh reset, on the lease", () => {
  it.effect(
    "makes a database made without the preloaded libraries afresh through the one creation, and migrates it",
    () =>
      Effect.scoped(
        Effect.gen(function* resetFresh() {
          const fs = yield* FileSystem.FileSystem;
          const lane = yield* clusterDatabase;
          const database = `${lane}${suffix}`;
          const scratch = yield* scratchDirectory("db-reset-");
          const config = `${scratch}/grizzle.config.ts`;
          const environment = {
            QTI_PIE_GRIZZLE_CONFIG: config,
            QTI_PIE_PG_DATABASE: database,
            QTI_PIE_PG_SECRETS: `${scratch}/secrets`,
            QTI_PIE_PG_TEMPLATE: "template0",
          };
          yield* fs.writeFileString(config, probeConfig);
          yield* fs.writeFileString(`${scratch}/installations.ts`, probeInstallations);
          yield* run(
            ["node_modules/.bin/grizzle", "generate", config, "--name", "init"],
            environment,
          );

          yield* Effect.acquireRelease(
            valueOn(
              "postgres",
              `CREATE DATABASE "${database}" LOCALE_PROVIDER builtin LOCALE 'C.UTF-8' ENCODING UTF8 TEMPLATE template0`,
            ),
            () => Effect.orDie(run(["scripts/db.sh", "drop"], environment)),
          );
          assert.strictEqual(
            yield* valueOn(database, ownSettings),
            "",
            "the probe database is made without the preloaded libraries",
          );

          yield* run(["scripts/db.sh", "reset"], environment);

          assert.strictEqual(
            yield* valueOn(database, ownSettings),
            `session_preload_libraries=${preloadedLibraries}`,
            "reset made the database again through the one creation",
          );
        }),
      ).pipe(Effect.provide(NodeServices.layer)),
  );
});
