/**
 * The mode the environment names before the line is parsed (`modeOfEnvironment`): each of
 * `QTI_OUTPUT`, `QTI_JSON` and `QTI_JSONL` is its own setting, so one that is malformed names no
 * mode and leaves the others theirs. The oracle is the settings' own independence: `QTI_JSON=true`
 * names JSON whatever `QTI_OUTPUT` holds.
 */
import { assert, describe, it } from "@effect/vitest";
import { ConfigProvider, Effect, Option } from "effect";
import { modeOfEnvironment } from "#pantry/cli/output.ts";

describe("cli/output modeOfEnvironment", () => {
  it.effect("reads QTI_JSON=true as json beside a malformed QTI_OUTPUT", () =>
    Effect.gen(function* malformedBeside() {
      const mode = yield* modeOfEnvironment.pipe(
        Effect.provide(
          ConfigProvider.layer(
            ConfigProvider.fromUnknown({ QTI_JSON: "true", QTI_OUTPUT: "bogus" }),
          ),
        ),
      );

      assert.deepStrictEqual(mode, Option.some("json"));
    }),
  );
});
