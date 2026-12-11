/**
 * The packaging fixtures in the run's database (the spec's 4.12 to 4.14), PostgreSQL the judge:
 * each fixture's verdict is the law oracle's (`#pantry/test/oracle-verdict.ts`, a second
 * implementation), and a dangling include is refused under the law it breaks.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { word } from "@bjornpagen/testing/dictionary";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Layer } from "effect";
import { describe } from "vitest";
import { UploaderAppLayer } from "#pantry/db/layer.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { materialize } from "#pantry/test/fixtures.ts";
import { importAgreesWithOracle } from "#pantry/test/oracle-verdict.ts";
import { packagingFixtures } from "#pantry/test/packaging.dictionary.ts";
import { danglingIncludeName, materializeProcessing } from "#pantry/test/processing-fixtures.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";
import { bounded } from "#pantry/test/deadline.ts";

describe("import/package.packaging.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("packaging")),
    ),
    {
      excludeTestServices: true,
    },
  )("importPackage of the packaging fixtures on the run's database", (it) => {
    it.effect("gives each drawn packaging fixture the law oracle's verdict", (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang: Duration.seconds(120),
            coverage: noCoverage,
            draw: drawn(word(packagingFixtures)),
            floor: 3,
            kept: [],
            literal: (name) => name,
            oracle: {
              kind: "second-implementation",
              name: "the law oracle's verdict over the same entries, for 12 of the packaging fixtures a run, drawn from the run's seed, one import each, so the runs between them cover the list",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "pantry/package-packaging-db",
          },
          (name) =>
            Effect.gen(function* oracleAgrees() {
              yield* importAgreesWithOracle(yield* materialize(name), name);
            }).pipe(bounded),
        ),
      ),
    );

    it.effect(`refuses ${danglingIncludeName} under xi-include, as every include`, () =>
      Effect.gen(function* includeTarget() {
        const dir = yield* materializeProcessing(danglingIncludeName);
        const refused = yield* Effect.flip(importDir(dir, nameOf(dir)));
        const named: readonly string[] =
          refused instanceof ImportRefused ? refused.rules : [refused._tag];

        assert.include(
          named,
          "xi-include",
          `${danglingIncludeName}: refused under ${named.join(", ")}, where design T stores a document alone and performs no include, so an xi:include element is refused under xi-include (0 of 3,474,331 TimeBack items hold one)`,
        );
      }).pipe(bounded),
    );
  });
});
