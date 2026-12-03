/**
 * The counted work of the read every application attaches under its read of a child's item
 * sessions (`sessionsOf`, `#ledger/served-item.ts` sessionControlOf: each session with its control,
 * its openness and its attempts), held to its bound: one key probe of the session's member control
 * a session, the Ledger's `MemberControl`, which the sealed Package stores at publication, read by
 * the session's test and item document. So a session costs a sitting of 210 members no more than
 * one of 20. Before the control was stored, every read derived each member's scopes, settings and
 * nearest ones over the whole package and joined them to the child's sessions by package alone:
 * 2,283 rows read a session at 210 members against 1,195 at 20, 561,362 pages and 1.3 s for the
 * drill's read, where it reads 18 rows a session at either (MEMBERSTART, 2026-11-25).
 *
 * And the read of a child's sittings awaiting evaluation (`awaitingEvaluationsOf`, the Delivery
 * level's `AwaitingEvaluation`: ended and not final), held to the child's own rows: ending other
 * children's sittings adds no row to it. Before it was stored by the sitting's key, every screen
 * that showed "awaiting evaluation" derived which attempts were pending for every sitting to keep
 * one, 8,425,707 pages a read at 1x (QP-SITTING-READ, 2026-11-26). So are the result page's read of
 * a sitting (`reviewOf`: each item session at its latest attempt, its credit and its marks) and
 * the player's read of its state (`sessionsOf`: each session's control, openness and counted
 * attempts): each attempt's credit is the grade's stored row, and the Delivery level's
 * `LatestAttempt`, `CountedAttempt`, `CompletedSession` and `ItemSessionOpen` are stored in the
 * learner's unit, so neither reads another child's attempts. Before, the result page totalled the
 * credit of every attempt of the database, 16.8M pages a read at 1x, and the player derived every
 * item session's state over 1.4M attempts at each question move (QP-SITTING-READ, X6).
 *
 * The work is PostgreSQL's own count, which no load moves (`#ledger/test/scanned-rows.ts`): the
 * rows every scan of a relation returns under the read's served statement. The bound is the
 * read's own count at the smaller sitting, so no
 * number here is a tuned allowance. The content is the planning budget's
 * (`@qti-pie/plan-budget/content.ts`): `rate.xml`, 20 choice items, and `drill.xml`, a FastMath
 * drill's 210, each taken as the test runtime takes one (`takeSitting`).
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assert, describe, layer } from "@effect/vitest";
import { publicationRowsOf } from "#ledger/publication.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import {
  choiceItems,
  choicePackage,
  drillItems,
  drillTest,
  rateTest,
  stdTest,
  writeChoicePackage,
} from "@qti-pie/plan-budget/content.ts";
import { Effect, FileSystem, Option } from "effect";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { gradedCallsOf } from "#ledger/test/graded-calls.ts";
import { lease, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";
import { scannedRowsOf as rowsScannedOf } from "#ledger/test/scanned-rows.ts";

/**
 * The file's copy of the result database (`#ledger/test/result-suite.ts` ResultFile).
 */
const file = "member_reads";

/**
 * This run's children, so a replay of the file meets no sitting of an earlier run.
 */
const run = randomBytes(6).toString("hex");

/**
 * The decision each sitting is taken under: the seed its members' processing draws from.
 */
const DECISION = toDecisionSeed("7d3c2a4e-58b1-4f6a-9c0d-2b8e5f1a6c34");

/**
 * The reads whose counted work this file holds.
 */
type CountedRead = "awaitingEvaluationsOf" | "reviewOf" | "sessionsOf";

/**
 * The rows a read's scans return for its parameters, on the file's copy of the result database, as
 * a grizzle session plans it (`#ledger/test/scanned-rows.ts`).
 *
 * @param read - The read's name in the suite's workload.
 * @param params - Its parameters' values in its statement's order, the child's first.
 * @returns The rows its scans returned.
 */
const scannedRowsOf = (read: CountedRead, params: readonly string[]) =>
  rowsScannedOf(file, read, params);

/**
 * The planning budget's package, published through the suite's own `publish`: accepted the first
 * time, and unchanged on a replay.
 */
const publish = Effect.scoped(
  Effect.gen(function* publishPackage() {
    const { suite } = yield* SuiteLogin;
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${choicePackage}-` });
    writeChoicePackage(dir);

    const rows = yield* publicationRowsOf(yield* readPackage(dir, choicePackage));
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const published = yield* db.workload.publish.once({
      facts: { insert: rows.insert },
      params: { package: rows.package },
    });

    assert.include(["accepted", "unchanged"], published._tag, "the package is published");
  }),
);

/**
 * A fresh child's sitting of `test`, taken, and its read of its item sessions counted.
 *
 * @param test - The test's path in the package.
 * @returns The sessions the read returned and the rows its scans returned.
 */
const measuredSitting = (test: string) =>
  Effect.gen(function* measure() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const child = `member-reads-${run}-${test}`;
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: {
        child,
        package: choicePackage,
        path: test,
        seed: DECISION,
        stage: toSittingKey(1n),
      },
    });

    assert.strictEqual(taken._tag, "accepted", `${test}: taken`);

    const sessions = [...(yield* db.workload.sessionsOf.once({ facts: {}, params: { child } }))]
      .length;

    return { rows: yield* scannedRowsOf("sessionsOf", [child]), sessions } as const;
  });

/**
 * The package as the import reads it, the tree its publish stores and its programs compile from.
 */
const packageRead = Effect.scoped(
  Effect.gen(function* read() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${choicePackage}-` });
    writeChoicePackage(dir);

    return yield* readPackage(dir, choicePackage);
  }),
);

/**
 * A fresh child's sitting of the simultaneous test, taken, entered at its first member and ended
 * with its graded submit, as the test runtime does: every member submitted and graded in
 * TypeScript, so it is final.
 *
 * @param child - The child.
 */
const endedSitting = (child: string) =>
  Effect.gen(function* end() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: choicePackage, path: stdTest, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${child}: taken`);

    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: choiceItems[0] ?? "" },
    });
    assert.strictEqual(entered._tag, "accepted", `${child}: entered`);

    const calls = yield* gradedCallsOf(yield* packageRead);
    const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "P" });
    assert.strictEqual(ended._tag, "accepted", `${child}: ended, graded and final`);
  });

describe.skipIf(Option.isNone(lease))("a sitting's reads, by key", () => {
  layer(suiteLayerOf(file), { excludeTestServices: true })(
    "a read of a child's rows reads them alone: each session one probe of its member's control, and no other child's sitting",
    (it) => {
      it.effect("reads a session of a 210-member drill in no more rows than one of 20", () =>
        Effect.gen(function* perSession() {
          yield* publish;
          const rate = yield* measuredSitting(rateTest);
          const drill = yield* measuredSitting(drillTest);

          assert.strictEqual(
            rate.sessions,
            choiceItems.length,
            "rate's sitting reads each member's",
          );
          assert.strictEqual(
            drill.sessions,
            drillItems.length,
            "drill's sitting reads each member's",
          );
          assert.isAtMost(
            drill.rows / drill.sessions,
            rate.rows / rate.sessions,
            `rows a session: ${String(drill.rows)} over ${String(drill.sessions)} at the drill, ${String(rate.rows)} over ${String(rate.sessions)} at the rate test`,
          );
        }),
      );

      it.effect(
        "reads a child's ended sitting, its review, its sessions' state and whether it awaits evaluation, in no more rows as others end",
        () =>
          Effect.gen(function* ended() {
            yield* publish;
            const child = `ended-reads-${run}`;
            yield* endedSitting(child);

            const reads = [
              ["awaitingEvaluationsOf", [child]],
              ["reviewOf", [child, "1"]],
              ["sessionsOf", [child]],
            ] as const;
            const counted = Effect.forEach(reads, ([read, params]) => scannedRowsOf(read, params));
            const alone = yield* counted;

            for (const item of choiceItems) {
              yield* endedSitting(`ended-reads-${run}-${item}`);
            }

            const among = yield* counted;

            for (const [i, [read]] of reads.entries()) {
              assert.isAtMost(
                among[i] ?? Number.POSITIVE_INFINITY,
                alone[i] ?? 0,
                `${read}: rows read ${String(among[i])} beside ${String(choiceItems.length)} other ended sittings, ${String(alone[i])} alone`,
              );
            }
          }),
      );
    },
  );
});
