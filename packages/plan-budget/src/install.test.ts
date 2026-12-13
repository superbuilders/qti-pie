/**
 * A fresh installation keeps nothing a run before left and touches nothing of another's
 * (`installFresh`). Its secrets folder is made anew, readable by its owner alone and empty,
 * whatever it held (a population's state and a password among it, or a folder of its own) or
 * whether it stood at all, before the installation reaches its cluster: the cluster here is none,
 * a socket folder no server listens in, so the installation is refused at its first statement's
 * connection, the folder made anew. The roles it drops are its own alone, its role space's and
 * then its owner, among a cluster's that holds other installations whose names start with its
 * own. And its migration runs without the parent's password command, with the installation's
 * settings over the composition's.
 *
 * @module
 */
import { mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Result } from "effect";
import { installationRolesOf, installFresh, migrationEnvOf } from "#plan-budget/install.ts";

/**
 * The databases a cluster holds installations of, each name the one before and `_` and more.
 */
const databases = ["pb", "pb_x", "pb_x_y"] as const;

/**
 * The roles an installation of `database` makes, as grizzle and the install name them: its owner,
 * and its role space's runner and login.
 *
 * @param database - The installation's database.
 * @returns Its roles.
 */
const rolesMadeBy = (database: string) => ({
  owner: `${database}_owner`,
  space: [`${database}__login`, `${database}__runner`],
});

/**
 * What the secrets folder holds before the installation.
 */
type Held = "absent" | "empty" | "nested" | "state";

/**
 * The secrets folder as a run before left it.
 *
 * @param folder - The folder.
 * @param held - What it holds.
 */
const leave = (folder: string, held: Held): void => {
  switch (held) {
    case "absent": {
      return;
    }
    case "empty": {
      mkdirSync(folder);

      return;
    }
    case "nested": {
      mkdirSync(path.join(folder, "kept"), { recursive: true });
      writeFileSync(path.join(folder, "kept", "note"), "left");

      return;
    }
    case "state": {
      mkdirSync(folder);
      writeFileSync(path.join(folder, "population.json"), '{"copies":99}');
      writeFileSync(path.join(folder, "owner.password"), "old");

      return;
    }
  }
};

describe("a fresh installation's secrets folder", () => {
  it.effect(
    "is made anew, empty and its owner's alone, before the cluster is reached, whatever a run before left in it",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a secrets folder absent, empty, holding a population's state and a password, or holding a folder of its own",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<Held>(["absent", "empty", "nested", "state"] as const),
            generator: (source) => ({
              held: source.draw(element(["absent", "empty", "nested", "state"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "installFresh's contract: a fresh installation keeps nothing a run before kept, its secrets folder made anew with mode 700",
            },
            suite: "plan-budget/install-secrets",
          },
          ({ held }, c) =>
            Effect.scoped(
              Effect.gen(function* freshSecrets() {
                c.note(held);
                const scratch = yield* Effect.acquireRelease(
                  Effect.sync(() => mkdtempSync(path.join(os.tmpdir(), "plan-budget-install-"))),
                  (made) =>
                    Effect.sync(() => {
                      rmSync(made, { force: true, recursive: true });
                    }),
                );
                const secrets = path.join(scratch, "secrets");
                const socket = path.join(scratch, "socket");

                yield* Effect.sync(() => {
                  mkdirSync(socket);
                  leave(secrets, held);
                });

                const installed = yield* Effect.result(
                  installFresh({
                    ca: path.join(scratch, "ca.crt"),
                    config: "grizzle.config.ts",
                    database: "pb_probe",
                    env: {},
                    extensions: [],
                    grizzle: "grizzle",
                    lockWait: 1,
                    packageDir: scratch,
                    port: 5432,
                    secrets,
                    socket,
                    superuser: "postgres",
                  }),
                );

                assert.strictEqual(
                  Result.match(installed, {
                    onFailure: ({ step }) => step,
                    onSuccess: () => "installed",
                  }),
                  "pg_stat_statements: connect",
                );
                assert.deepStrictEqual(readdirSync(secrets), []);
                assert.strictEqual(statSync(secrets).mode % 0o1000, 0o700);
              }),
            ),
        ),
      ),
  );

  it.effect(
    "drops the installation's own roles, its role space's and then its owner, and no other installation's",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "an installation of pb, pb_x or pb_x_y on a cluster holding the others' roles, its own left whole, in part or not at all, the catalog's order as it lists or reversed",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<"both" | "none" | "owner" | "space">([
              "both",
              "none",
              "owner",
              "space",
            ] as const),
            generator: (source) => ({
              database: source.draw(element(databases)),
              left: source.draw(element(["both", "none", "owner", "space"] as const)),
              reversed: source.draw(element([false, true] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "an installation's roles as grizzle's role prefix and pantry's db.sh name them: its owner <database>_owner and its role space <database>__, the space dropped before the owner who owns it",
            },
            suite: "plan-budget/install-roles",
          },
          ({ database, left, reversed }, c) =>
            Effect.sync(() => {
              c.note(left);
              const own = rolesMadeBy(database);
              const kept = [
                ...(left === "both" || left === "space" ? own.space : []),
                ...(left === "both" || left === "owner" ? [own.owner] : []),
              ];
              const others = databases.flatMap((other) =>
                other === database ? [] : [rolesMadeBy(other).owner, ...rolesMadeBy(other).space],
              );
              const cluster = ["postgres", ...others, ...kept].toSorted();

              assert.deepStrictEqual(
                installationRolesOf(database, reversed ? cluster.toReversed() : cluster),
                kept,
              );
            }),
        ),
      ),
  );

  it.effect(
    "migrates without the parent's password command, the installation's settings over the composition's",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a parent environment with or without a password command, and a composition's settings none or one that names the installation's database",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<
              "set/none" | "set/overlapping" | "unset/none" | "unset/overlapping"
            >(["set/none", "set/overlapping", "unset/none", "unset/overlapping"] as const),
            generator: (source) => ({
              command: source.draw(element(["set", "unset"] as const)),
              composition: source.draw(element(["none", "overlapping"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "pantry's migration connection reads QTI_PIE_PG_PASSWORD_COMMAND before QTI_PIE_PG_MIGRATION_PASSWORD, so the migration's environment holds no command and the installation's own settings",
            },
            suite: "plan-budget/install-migration-env",
          },
          ({ command, composition }, c) =>
            Effect.sync(() => {
              c.note(`${command}/${composition}`);
              const env = migrationEnvOf(
                {
                  PATH: "/bin",
                  ...(command === "set" ? { QTI_PIE_PG_PASSWORD_COMMAND: "op-password" } : {}),
                },
                {
                  ca: "/ca.crt",
                  database: "pb",
                  env:
                    composition === "overlapping"
                      ? { QTI_PIE_PG_DATABASE: "elsewhere", QTI_PIE_X: "1" }
                      : {},
                  port: 5493,
                  secrets: "/secrets/pb",
                },
                "pb_owner",
                "secret",
              );

              assert.deepStrictEqual(env, {
                PATH: "/bin",
                QTI_PIE_PG_CA: "/ca.crt",
                QTI_PIE_PG_DATABASE: "pb",
                QTI_PIE_PG_HOST: "localhost",
                QTI_PIE_PG_MIGRATION_PASSWORD: "secret",
                QTI_PIE_PG_MIGRATION_ROLE: "pb_owner",
                QTI_PIE_PG_PORT: "5493",
                QTI_PIE_PG_ROUTING: "direct",
                QTI_PIE_PG_SECRETS: "/secrets/pb",
                ...(composition === "overlapping" ? { QTI_PIE_X: "1" } : {}),
              });
            }),
        ),
      ),
  );
});
