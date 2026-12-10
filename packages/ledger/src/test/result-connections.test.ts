/**
 * The ledger's suite fits the result composition's installation: the server refuses a session past
 * a login's CONNECTION LIMIT (53300), and the suite's workers
 * (`#ledger/test/result-connections.ts`, its Vitest configuration's `maxWorkers`) each hold one
 * session of each login they open (`#ledger/test/result-suite.ts` onePool), so the workers times
 * that pool are within every login the installation lists. The oracle is that bound, read off the
 * very logins the configuration installs.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { resultWorkers } from "#ledger/test/result-connections.ts";
import { logins } from "#ledger/test/result-installations.ts";
import { onePool } from "#ledger/test/result-suite.ts";

describe("the result composition's installation", () => {
  it("admits every worker of the suite a session of each of its logins at once", () => {
    for (const login of logins) {
      assert.isAtMost(
        resultWorkers * onePool.max,
        login.connections,
        `${login.name}: ${String(resultWorkers)} workers of ${String(onePool.max)} session`,
      );
    }
  });
});
