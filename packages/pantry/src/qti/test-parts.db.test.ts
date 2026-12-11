/**
 * A test's count of parts against its parts (QTI 3.0.1 §5.98: a test holds one or more test parts):
 * a test that states no part (`TestRoot.parts` 0) is refused, and so is one whose part stands at an
 * ordinal its count does not reach, where every part is otherwise gapless from 0 and every scope
 * and identifier is held. A part and a member that share an identifier are refused too, by
 * `TestIdentifier`'s key (QTI 3.0.1: a section's or item ref's identifier "must not be the
 * identifier of any testPart"). The tests are written by hand (`#pantry/qti/written-items.ts`), and
 * the oracle is the count each states.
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
import type { insertTestWrite } from "#pantry/qti/logins.ts";
import { itemFacts, itemText, testFacts, testText } from "#pantry/qti/written-items.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";
import { bounded } from "#pantry/test/deadline.ts";
import { textDigestOf } from "#pantry/import/extract.ts";

/**
 * A hand-written package's name: any digest serves, the facts written by hand under it, so the
 * digest of its label.
 *
 * @param label - The package's label.
 * @returns Its name.
 */
const nameOf = (label: string) => textDigestOf(label);

/**
 * The rows of one `insertTestWrite` call, as its member takes them.
 */
type TestInsert = Parameters<
  gRuntime.MemberHandle<typeof insertTestWrite>["once"]
>[0]["facts"]["insert"];

describe("qti/test-parts.db.test.ts, on a copy of the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, NodeServices.layer).pipe(
      Layer.provideMerge(fileDatabaseOf("test_parts")),
    ),
    { excludeTestServices: true },
  )("a test's parts against its count", (it) => {
    it.effect(
      "stores a test of one part counted 1, and refuses one counted 0, one whose second part its count of 1 does not reach, and one whose member shares its part's identifier",
      () =>
        Effect.gen(function* testParts() {
          const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});
          yield* db.workload.insertItemWrite.once({
            facts: {
              insert: itemFacts(
                nameOf("pparts"),
                "pparts",
                itemText("pparts", "Which letter is first?"),
              ),
            },
            params: {},
          });
          const write = (insert: TestInsert) =>
            Effect.result(db.workload.insertTestWrite.once({ facts: { insert }, params: {} }));
          const lawsOf = (outcome: Effect.Success<ReturnType<typeof write>>) =>
            Result.isFailure(outcome) &&
            outcome.failure._tag === "refused" &&
            outcome.failure.refused.kind !== "above" &&
            outcome.failure.refused.kind !== "missing"
              ? Arr.dedupe(outcome.failure.refused.laws.map(({ law }) => law.entry.name))
              : [];

          const counted = testFacts(
            nameOf("pcounted"),
            "pcounted",
            testText("pcounted", nameOf("pparts"), "SCORE"),
            nameOf("pparts"),
            "SCORE",
          );
          assert.isTrue(Result.isSuccess(yield* write(counted)), "one part, counted 1");

          const none = testFacts(
            nameOf("pnone"),
            "pnone",
            testText("pnone", nameOf("pparts"), "SCORE"),
            nameOf("pparts"),
            "SCORE",
          );
          assert.include(
            lawsOf(
              yield* write({
                ...none,
                TestPart: none.TestPart.map((part) => ({ ...part, parts: 0n })),
                TestRoot: none.TestRoot.map((root) => ({ ...root, parts: 0n })),
              }),
            ),
            "Test facts",
            "a test counted 0 parts",
          );

          const over = testFacts(
            nameOf("pover"),
            "pover",
            testText("pover", nameOf("pparts"), "SCORE"),
            nameOf("pparts"),
            "SCORE",
          );
          const second = { ...over.TestPart[0], ordinal: 1n, part: "P2", start: 9n };
          assert.include(
            lawsOf(
              yield* write({
                ...over,
                Scope: [...over.Scope, { ...over.Scope[0], scopeKind: "part", start: 9n }],
                TestIdentifier: [
                  ...over.TestIdentifier,
                  { ...over.TestIdentifier[0], identifier: "P2", start: 9n },
                ],
                TestPart: [...over.TestPart, second],
              }),
            ),
            "Test facts",
            "a second part at ordinal 1 of a test counted 1",
          );

          const shared = testFacts(
            nameOf("pshared"),
            "pshared",
            testText("pshared", nameOf("pparts"), "SCORE"),
            nameOf("pparts"),
            "SCORE",
          );
          assert.include(
            lawsOf(
              yield* write({
                ...shared,
                TestIdentifier: shared.TestIdentifier.map((row) =>
                  row.scopeKind === "member" ? { ...row, identifier: "P" } : row,
                ),
                TestMember: shared.TestMember.map((member) => ({ ...member, item: "P" })),
              }),
            ),
            "Test facts",
            "a member named as the test's part",
          );
        }).pipe(bounded),
    );
  });
});
