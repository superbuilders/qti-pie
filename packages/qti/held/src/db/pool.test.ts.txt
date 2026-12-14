/**
 * A process's share of a login's connection limit (`#pantry/db/pool.ts`), held to the limit it
 * shares: the server refuses a session past a login's CONNECTION LIMIT (53300), so the processes
 * that open it at once, each with its share, never hold more than the limit together. The oracle
 * is that bound stated over every limit and process count up to 40: a share is given exactly where
 * each process can hold a session, the processes' pools together are within the limit, and no
 * larger pool would be. pantry's own suite is held to it too: its processes, each with its share,
 * fit every login of pantry's installation (`#pantry/test/database-workers.ts`).
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Exit } from "effect";
import { poolShareOf, Processes } from "#pantry/db/pool.ts";
import { logins } from "#pantry/installations.ts";
import { databaseProcesses, databaseWorkers } from "#pantry/test/database-workers.ts";

describe("db/pool.ts, a process's share of a login's connection limit", () => {
  it("gives each of the processes the most sessions that keep them all within the limit, and refuses where one session each passes it", () => {
    const wrong: string[] = [];
    for (let connections = 1; connections <= 40; connections += 1) {
      for (let processes = 1; processes <= 40; processes += 1) {
        const share = Effect.runSyncExit(
          poolShareOf({ connections, name: "app" }, Processes.make(processes)),
        );
        if (processes > connections) {
          if (Exit.isSuccess(share)) {
            wrong.push(`${String(processes)} of ${String(connections)}: a share past the limit`);
          }
        } else if (
          !Exit.isSuccess(share) ||
          share.value.sessions * processes > connections ||
          (share.value.sessions + 1) * processes <= connections
        ) {
          wrong.push(
            `${String(processes)} of ${String(connections)}: not the largest share within it`,
          );
        }
      }
    }

    assert.deepStrictEqual(wrong, []);
  });

  it("fits pantry's suite, its workers and the child each may spawn, within every login of pantry's installation", () => {
    assert.isAtLeast(databaseWorkers, 1, "the suite runs a worker");
    for (const login of logins) {
      const share = Effect.runSyncExit(poolShareOf(login, databaseProcesses));
      assert.isTrue(
        Exit.isSuccess(share) && share.value.sessions * databaseProcesses <= login.connections,
        `${login.name}: ${String(databaseProcesses)} processes within ${String(login.connections)} sessions`,
      );
    }
  });
});
