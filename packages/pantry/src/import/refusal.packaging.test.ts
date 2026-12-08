import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { describe } from "vitest";
import { UploaderAppLayer } from "#pantry/db/layer.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { materialize, packagingVerdicts } from "#pantry/test/fixtures.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

describe("import/refusal.packaging.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("refusals")),
    ),
    {
      excludeTestServices: true,
    },
  )("the retired guards' packaging fixtures, refused under the rules their laws keep", (it) => {
    for (const [name, rules] of packagingVerdicts) {
      it.effect(`refuses ${name} under rules that meet ${rules.join(", ")}`, () =>
        Effect.gen(function* refusesFixture() {
          const dir = yield* materialize(name);
          const failure = yield* Effect.flip(importDir(dir, nameOf(dir)));

          assert.instanceOf(failure, ImportRefused, `${name}: refused by another error`);

          if (!(failure instanceof ImportRefused)) {
            return;
          }

          yield* Effect.log(`${name} refused under ${failure.rules.join(", ")}`, failure.detail);

          const expected: readonly string[] = rules;

          assert.isTrue(
            failure.rules.some((rule) => expected.includes(rule)),
            `${name}: the refusal names ${failure.rules.join(", ")}, none of ${rules.join(", ")}`,
          );
        }),
      );
    }
  });
});
