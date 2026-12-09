/**
 * An assembled document's `m:share` elements on the lease, PostgreSQL itself the judge (spec
 * reading `fragment-placement`; MathML 3 §4.2.7, "An element may not dominate itself"): each case
 * of `#pantry/test/share-cases.ts` is imported whole, and PostgreSQL accepts exactly the packages
 * the law oracle accepts (`#pantry/test/oracle-verdict.ts`), refusing the others under the oracle's
 * rule by the law the case names: "MathML share cycle", which reads the walk up from each placed
 * share through every element of its assembly's merged document that dominates it
 * (`PlacedShareWalk`, `#pantry/qti/overlay-queries/expression.ts`): each instance's parents, the
 * include that splices an instance in place, and each placed share that names an element reached,
 * MathML or not; or "Idref target", which a share naming nothing in its assembly breaks alone
 * (decision 428), and no "E1 derived" beside it.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { describe } from "vitest";
import { UploaderAppLayer } from "#pantry/db/layer.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { oracleVerdict } from "#pantry/test/oracle-verdict.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { hasLease } from "#pantry/test/settings.ts";
import { cases, entriesOf } from "#pantry/test/share-cases.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

describe.skipIf(!hasLease)("test/share-assembly.db.test.ts, on the lease", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("shares")),
    ),
    { excludeTestServices: true },
  )("an assembled document's shares, judged by PostgreSQL", (it) => {
    for (const drawn of cases) {
      it.effect(
        `${drawn.verdict.kind === "accepted" ? "accepts" : `refuses under ${drawn.verdict.law}`} ${drawn.name}`,
        () =>
          Effect.gen(function* oneCase() {
            const dir = yield* scopedPackage(entriesOf(drawn));
            const verdict = yield* oracleVerdict(
              yield* readEntries(PackageLocation.Directory({ path: dir })),
            );
            const outcome = yield* Effect.result(importDir(dir, nameOf(dir)));
            const shown = `${drawn.name}: ${outcome._tag === "Failure" ? outcome.failure.message : "accepted"}`;

            assert.strictEqual(verdict.kind, drawn.verdict.kind, `${drawn.name}: the oracle`);
            if (drawn.verdict.kind === "accepted" || verdict.kind === "accepted") {
              assert.isTrue(outcome._tag === "Success", shown);
            } else {
              const { rules } = verdict;
              const { law } = drawn.verdict;
              assert.isTrue(
                outcome._tag === "Failure" &&
                  outcome.failure instanceof ImportRefused &&
                  outcome.failure.rules.some((rule) => rules.has(rule)) &&
                  outcome.failure.detail.includes(`${law} (rule`) &&
                  !outcome.failure.detail.includes("E1 derived (rule"),
                shown,
              );
            }
          }).pipe(Effect.scoped),
      );
    }
  });
});
