/**
 * The planning budget's command line as an operator runs it, a process of its own: `verdicts` exits
 * 1 when any barred action fails (over its bar, or no record of it read) and 0 when every one is
 * within its bar, its pages flat; and `memory`, whose watcher cannot connect to a cluster where
 * none listens, is refused naming the watcher's connection and its repair.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";

/**
 * The command, by its path.
 */
const script = fileURLToPath(new URL("main.ts", import.meta.url));

/**
 * A scratch folder, removed when the scope closes.
 */
const scratch = Effect.acquireRelease(
  Effect.sync(() => mkdtempSync(path.join(os.tmpdir(), "plan-budget-main-"))),
  (made) =>
    Effect.sync(() => {
      rmSync(made, { force: true, recursive: true });
    }),
);

/**
 * A record line of the second check: action `a` measured at one population.
 *
 * @param size - The population's size.
 * @param cpuMs - The action's database time.
 * @returns The line.
 */
const lineOf = (size: number, cpuMs: number): string =>
  JSON.stringify({
    composition: "c",
    record: {
      action: "a",
      child: `pbf${String(size)}`,
      cpuMs,
      execMs: cpuMs,
      kind: "measured",
      load: 1,
      pages: 100,
      pid: 1,
      planMs: 0,
      queuedMs: 0,
      samples: 1,
      size,
      statements: 1,
      waits: {},
      wallMs: cpuMs,
    },
  });

/**
 * Each way of running `verdicts` over action `a`'s records at 1x and 10x: `a` within its bar at
 * both, over it at 10x, or a bar naming an action no record names.
 */
const verdictRuns = {
  over: { bar: "a=100", tenCpuMs: 150 },
  unrecorded: { bar: "b=100", tenCpuMs: 12 },
  within: { bar: "a=100", tenCpuMs: 12 },
} as const;

describe("the planning budget's command line", () => {
  it.effect("verdicts exits 1 when any barred action fails and 0 when every one passes", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "verdicts over an action measured flat at 1x and 10x, within its bar at both, over it at 10x, or barred under another name",
          caseHang: Duration.seconds(120),
          coverage: requiredInSpace<"over" | "unrecorded" | "within">([
            "over",
            "unrecorded",
            "within",
          ] as const),
          generator: (source) => ({
            given: source.draw(element(["over", "unrecorded", "within"] as const)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "the verdicts command's line in main.ts: it exits 1 when any action fails, an action failing over its bar at a scale or with no record read",
          },
          suite: "plan-budget/verdicts-exit",
        },
        ({ given }, c) =>
          Effect.scoped(
            Effect.gen(function* verdictsExit() {
              c.note(given);
              const folder = yield* scratch;
              const records = path.join(folder, "records.jsonl");
              const { bar, tenCpuMs } = verdictRuns[given];

              yield* Effect.sync(() => {
                writeFileSync(records, `${lineOf(1, 10)}\n${lineOf(10, tenCpuMs)}\n`);
              });

              const ran = yield* Effect.sync(() =>
                spawnSync(
                  process.execPath,
                  [script, "verdicts", "--record", records, "--bar", bar],
                  { encoding: "utf8" },
                ),
              );

              switch (given) {
                case "within": {
                  assert.strictEqual(ran.status, 0, ran.stdout + ran.stderr);

                  return;
                }
                case "over":
                case "unrecorded": {
                  assert.strictEqual(ran.status, 1, ran.stdout + ran.stderr);
                  assert.include(ran.stdout + ran.stderr, "FAIL");

                  return;
                }
              }
            }),
          ),
      ),
    ),
  );

  it.effect("memory is refused naming the watcher's connection where no cluster listens", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "memory over a socket folder no server listens in, every action's login named or every login the migrations serve",
          caseHang: Duration.seconds(120),
          coverage: requiredInSpace<"every" | "named">(["every", "named"] as const),
          generator: (source) => ({
            logins: source.draw(element(["every", "named"] as const)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "WatchFailed's connect rule: the watcher's session is the scratch cluster's superuser over its socket, and a session that cannot connect is refused with that repair",
          },
          suite: "plan-budget/memory-watcher",
        },
        ({ logins }, c) =>
          Effect.scoped(
            Effect.gen(function* watcherRefused() {
              c.note(logins);
              const folder = yield* scratch;
              const socket = path.join(folder, "socket");

              yield* Effect.sync(() => {
                mkdirSync(socket);
              });

              const ran = yield* Effect.sync(() =>
                spawnSync(
                  process.execPath,
                  [
                    script,
                    "memory",
                    "--migrations",
                    path.join(folder, "migrations"),
                    ...(logins === "named" ? ["--login", "pb_probe__x"] : []),
                  ],
                  {
                    encoding: "utf8",
                    env: {
                      ...process.env,
                      PLAN_BUDGET_DATABASE: "pb_probe",
                      PLAN_BUDGET_PORT: "5432",
                      PLAN_BUDGET_SOCKET: socket,
                    },
                  },
                ),
              );

              assert.strictEqual(ran.status, 1, ran.stdout + ran.stderr);
              assert.include(
                ran.stdout + ran.stderr,
                "Watching the watcher's session failed (connect)",
              );
            }),
          ),
      ),
    ),
  );
});
