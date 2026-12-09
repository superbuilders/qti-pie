/**
 * A fresh installation keeps nothing a run before left in its secrets folder (`installFresh`): the
 * folder is made anew, readable by its owner alone and empty, whatever it held (a population's
 * state and a password among it, or a folder of its own) or whether it stood at all, before the
 * installation reaches its cluster. The cluster here is none, a socket folder no server listens
 * in, so the installation is refused at its first statement's connection, the folder made anew.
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
import { installFresh } from "#plan-budget/install.ts";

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
});
