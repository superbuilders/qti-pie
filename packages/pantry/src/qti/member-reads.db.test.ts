/**
 * "Variable declared" over a test's prefixed reads through its members (spec reading
 * `package-item-ref`, PANTRY-FIX's witness carried to design T): a test whose outcome processing
 * reads `i.SCORE` through a `qti-package:` member names a variable the item declares in its own
 * package, and is stored; one that reads `i.SCORX` names none, and is refused on that law, storing
 * nothing. The item and the tests are written by hand (`#pantry/qti/written-items.ts`), so the
 * oracle is QTI 3.0.1 §6.9.40 over the item as written.
 *
 * @module
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Array as Arr, Effect, Layer, Result } from "effect";
import { describe } from "vitest";
import { UploaderAppLayer } from "#pantry/db/layer.ts";
import { UploaderLogin } from "#pantry/db/served.ts";
import { itemFacts, itemText, testFacts, testText } from "#pantry/qti/written-items.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";
import { bounded } from "#pantry/test/deadline.ts";

describe("qti/member-reads.db.test.ts, on a copy of the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, NodeServices.layer).pipe(
      Layer.provideMerge(fileDatabaseOf("member_reads")),
    ),
    { excludeTestServices: true },
  )("a test's read of a member's variable, in the item's own package", (it) => {
    it.effect(
      "stores a test reading i.SCORE, which its qti-package: item declares, and refuses one reading i.SCORX under Variable declared",
      () =>
        Effect.gen(function* memberReads() {
          const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});
          const item = itemText("pmember", "Which letter is first?");
          yield* db.workload.insertItemWrite.once({
            facts: { insert: itemFacts("pmember", item) },
            params: {},
          });

          const declared = testText("pdeclared", "pmember", "SCORE");
          const stored = yield* Effect.result(
            db.workload.insertTestWrite.once({
              facts: { insert: testFacts("pdeclared", declared, "pmember", "SCORE") },
              params: {},
            }),
          );
          assert.isTrue(Result.isSuccess(stored), `i.SCORE is the item's: ${String(stored)}`);

          const undeclared = testText("pundeclared", "pmember", "SCORX");
          const refused = yield* Effect.result(
            db.workload.insertTestWrite.once({
              facts: { insert: testFacts("pundeclared", undeclared, "pmember", "SCORX") },
              params: {},
            }),
          );
          assert.deepStrictEqual(
            Result.isFailure(refused) &&
              refused.failure._tag === "refused" &&
              refused.failure.refused.kind !== "above" &&
              refused.failure.refused.kind !== "missing"
              ? Arr.dedupe(refused.failure.refused.laws.map(({ law }) => law.entry.name))
              : refused,
            ["Variable declared"],
            "i.SCORX names no variable of the item, which declares RESPONSE and SCORE",
          );
        }).pipe(bounded),
    );
  });
});
