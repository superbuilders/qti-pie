/**
 * The ledger's suite fits the result composition's installation: the server refuses a session past
 * a login's CONNECTION LIMIT (53300), and the suite's workers
 * (`#ledger/test/result-connections.ts`, its Vitest configuration's `maxWorkers`) are the instances
 * of each login's kept pool (`#ledger/test/result-suite.ts` workerPool), each opening ⌊connections
 * ÷ instances⌋ sessions, so every login the installation lists gives each worker one. The oracle is
 * that bound, read off the very logins the configuration installs.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { resultWorkers } from "#ledger/test/result-connections.ts";
import { logins } from "#ledger/test/result-installations.ts";
import { workerPool } from "#ledger/test/result-suite.ts";

describe("the result composition's installation", () => {
  it("admits every worker of the suite a session of each of its logins at once", () => {
    for (const login of logins) {
      assert.isAtLeast(
        Math.floor(login.connections / workerPool.instances),
        1,
        `${login.name}: ${String(resultWorkers)} workers, a session each`,
      );
    }
  });
});
