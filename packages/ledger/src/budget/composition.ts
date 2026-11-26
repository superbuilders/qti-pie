/**
 * The ledger's learner writes as the budgets measure them, one registry for the work budget
 * (`budget/work-budget.db.test.ts`) and the hand-run planning budget (`budget/plan-budget.ts`): the
 * result composition's login (`#ledger/test/result-level.ts` ResultSuite) at the work budget's
 * installation (`grizzle.budget.config.ts`), the content its writes run over, a seed child's whole
 * path, and every write the login serves, each budgeted by the cases that measure it
 * ({@link budgetCases}) or named unbudgeted with its reason ({@link unbudgetedWrites}), so a
 * write the login gains fails the work budget, naming it, until it is one or the other.
 *
 * The content is plan-budget's package of twenty choice items and four tests over them: `std.xml`
 * (nonlinear, simultaneous), `rate.xml` (linear, individual), `timed.xml` (std's shape under a time
 * limit) and `drill.xml` (a FastMath drill's shape, one linear, individual part whose one section
 * shuffles 210 items, each sitting in a draw of its own, §5.98.1); beside it the ledger's essay
 * (`#ledger/test/essay-item.ts`), graded by two draws of the registry's `rubric-score`, in a
 * package of its own. A seed child's sitting is a whole path: its take, its entry, each member
 * presented and saved twice (std) or answered (rate), and its finish; one in eight takes the drill
 * instead, starts it and answers its first member, and one in eight has the essay graded and its
 * first draw replied, so the ledger holds every scale's drilled sittings and graded essays.
 *
 * Each budgeted write is declared once, as the calls that ready a child for it and answer the
 * write's own call on that child ({@link BudgetCase}), and measured at both temperatures from
 * that one declaration ({@link budgetActionOf}): cold, the first thing a fresh connection does,
 * and warm, the connection's second identical call, its first the same write for a twin child
 * readied the same way, so a warm action differs from its cold one only in what its connection did
 * before it.
 *
 * @module
 */
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { Sha256 } from "@bjornpagen/grizzle";
import { factsDecoder } from "@bjornpagen/grizzle/compile";
import { Db, DbLayer, LiveSource, served } from "@bjornpagen/grizzle/runtime";
import { loginConnection } from "@qti-pie/pantry/db/connection.ts";
import { importRowsOf } from "@qti-pie/pantry/import/program.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import type { StudentAction, StudentCallFailed } from "@qti-pie/plan-budget/actions.ts";
import { cold, warm } from "@qti-pie/plan-budget/actions.ts";
import { accepted, acceptedOrHeld, opened, read } from "@qti-pie/plan-budget/calls.ts";
import {
  choiceItems,
  choicePackage,
  drillItems,
  drillTest,
  itemPathOf,
  nextOf,
  rateTest,
  stdTest,
  timedLimitSeconds,
  timedTest,
  writeChoicePackage,
} from "@qti-pie/plan-budget/content.ts";
import { Array as Arr, Effect, Layer, Option, Result } from "effect";
import { responseParamsOf } from "#ledger/served-values.ts";
import { BrowserReading } from "#ledger/sittings.ts";
import { essayXml, RUBRIC } from "#ledger/test/essay-item.ts";
import { budgetMigrations } from "#ledger/test/result-database.ts";
import { grader, ResultLevel } from "#ledger/test/result-level.ts";
import type { ResultSuite } from "#ledger/test/result-level.ts";

/**
 * The login the budgets measure, as `grizzle generate` compiled it into the work budget's scratch
 * folder.
 */
export const suite = served<typeof ResultSuite>(
  JSON.parse(readFileSync(path.join(budgetMigrations, "qti/served/result_suite.json"), "utf-8")),
  "result_suite",
);

/**
 * The login's layer for one session, made fresh for each measured connection, from pantry's
 * settings.
 */
export const layerOf = Effect.gen(function* layerOfSuite() {
  const connectionOf = yield* loginConnection;
  const connection = connectionOf(suite);

  return () =>
    DbLayer.make({
      ...connection,
      login: suite,
      pool: { max: 1 },
    }).pipe(Layer.provide(LiveSource.layer({ ...connection, login: suite })));
});

const openDb = () => Db.open(suite.roles.result_runner, {});

type SuiteDb = Effect.Success<ReturnType<typeof openDb>>;

/**
 * The suite's presence role, a role of its own, which serves the beacon and the pause.
 */
const openPresenceDb = () => Db.open(suite.roles.presence_runner, {});

type PresenceDb = Effect.Success<ReturnType<typeof openPresenceDb>>;

/**
 * What a budgeted write's calls need: the sessions the login's two roles open.
 */
export type BudgetServices =
  | Effect.Services<ReturnType<typeof openDb>>
  | Effect.Services<ReturnType<typeof openPresenceDb>>;

/**
 * A call of the login, as a declaration states it: its failure the action's.
 */
type Call<A> = Effect.Effect<A, StudentCallFailed, BudgetServices>;

/**
 * The bar of every cold action of the hand-run planning budget, and of every call an action's
 * preparation and warming make there: 100 ms of database time from a fresh connection (Bjorn,
 * 2026-11-23).
 *
 * @limitKind product
 * @owner Bjorn's planning budget (edullm out/rc-cutover/PLAN.md, "The planning budget is a test")
 * @unit milliseconds of database time
 * @scope one cold action of the result composition, and each call that readies or warms one
 * @constraint the bar the hand-run planning budget judges each cold action and readying call by
 * @source edullm out/rc-cutover/PLAN.md: "100 ms of database time per student action, from a fresh connection"
 * @verified 2026-11-23
 */
export const coldBarMs = 100;

/**
 * The bar of a warm write of the hand-run planning budget: 50 ms of database time on a connection
 * that already made the call (Bjorn, 2026-11-24).
 *
 * @limitKind product
 * @owner Bjorn's ruling on the hot path (edullm-bd's work budget brief, 2026-11-26, Q4)
 * @unit milliseconds of database time
 * @scope one warm write of the result composition, at 1x and 10x
 * @constraint the bar the hand-run planning budget judges each warm write by
 * @source Bjorn, 2026-11-24 (Q4): "a submit, and every hot-path write, runs ≤ 50 ms warm and ≤ 250 ms cold at 1× and 10×"
 * @verified 2026-11-26
 */
const warmBarMs = 50;

/**
 * The presence beacon's warm bar: 10 ms of database time, flat from 1x to 100x (edullm-bd,
 * 2026-11-23).
 *
 * @limitKind product
 * @owner Bjorn's planning budget, as edullm-bd stated the beacon's (edullm out/rc-cutover/PRESENCE.md)
 * @unit milliseconds of database time
 * @scope one presence beacon, on a connection that already sent one
 * @constraint the bar the hand-run planning budget judges the warm beacon by
 * @source edullm-bd to PLAN-BUDGET, 2026-11-23: "≤ 10 ms of database time, warm, flat from 1× to 100×"
 * @verified 2026-11-23
 */
const beaconBarMs = 10;

/**
 * The seed children the budgets' population grows from, and its children at 1x.
 *
 * @limitKind measured
 * @owner the budgets' population (#ledger/budget/composition.ts)
 * @unit children
 * @scope the work budget's and the hand-run planning budget's population at 1x
 * @evidence the hand-run planning budget's population, 1894 children at 1x from 20 seed children (PLAN-BUDGET, 2026-11-23)
 * @recorded 2026-11-23
 */
export const population = { seedUnits: 20, unitsAt1x: 1894 } as const;

/**
 * The decision every seeded sitting is taken under: the seed its members' processing draws from.
 */
const DECISION = "7d3c2a4e-58b1-4f6a-9c0d-2b8e5f1a6c34";

/**
 * The seed an item session the budget begins draws under: a seed is a SHA-256, 32 raw bytes, as
 * the take computes one, so it is the digest of its name's UTF-8 bytes.
 */
const SEED = Sha256.ofBytes(new TextEncoder().encode("work-budget"));

/**
 * The essay's package and its document there.
 */
const essayPackage = "work-budget-essay";

const ESSAY = "items/essay.xml";

/**
 * The essay's response, which its own rule finds no empty essay, so its draws wait.
 */
const ESSAY_RESPONSE = "A push to the left.";

/**
 * The person whose value the budget's `evaluate` records.
 */
const SCORER = "user_workbudget";

/**
 * The stage every sitting and item session the budget writes is at.
 */
const STAGE = 1n;

/**
 * A stage's controls as an item session's begin writes them: edullm's `direct` policy's, one
 * attempt, its feedback once closed, no solution and no validation.
 */
const directControl = {
  maxAttempts: 1n,
  showFeedback: true,
  showSolution: false,
  validateResponses: false,
} as const;

/**
 * Grizzle's decoder of a write's facts, the one admission of the host rows a preparation writes.
 */
const decoder = Result.getOrThrow(factsDecoder(ResultLevel));

/**
 * A relation's host rows as the write takes them.
 *
 * @param relation - The relation.
 * @param rows - Its rows.
 * @returns Them, admitted.
 */
const rowsOf = <K extends Parameters<typeof decoder.decode>[0]>(
  relation: K,
  rows: readonly unknown[],
) => Result.getOrThrow(decoder.decode(relation, rows));

const sittingOf = (child: string) => ({ child, stage: STAGE });

const choice = (value: string) =>
  responseParamsOf({
    RESPONSE: {
      baseType: "identifier",
      cardinality: "single",
      values: [{ baseType: "identifier", value }],
    },
  });

const withDb = <A>(f: (db: SuiteDb) => Call<A>): Call<A> => opened(openDb(), f);

const withPresenceDb = <A>(f: (db: PresenceDb) => Call<A>): Call<A> => opened(openPresenceDb(), f);

const [firstItem = "q01", secondItem = "q02"] = choiceItems;

/**
 * A sitting taken as the test runtime takes one (`takeSitting`): its test session and each member's
 * item session, at the decision's seed.
 */
const take = (child: string, test: string) =>
  withDb((db) =>
    accepted(
      "takeSitting",
      db.workload.takeSitting.once({
        facts: {},
        params: { ...sittingOf(child), package: choicePackage, path: test, seed: DECISION },
      }),
    ),
  );

/**
 * A sitting taken as an application takes one, only where the child holds no unended sitting of
 * the test (`takeGuarded`).
 */
const takeGuarded = (child: string, test: string) =>
  withDb((db) =>
    accepted(
      "takeGuarded",
      db.workload.takeGuarded.once({
        facts: {},
        params: { ...sittingOf(child), package: choicePackage, path: test, seed: DECISION },
      }),
    ),
  );

/**
 * A candidate session entered at the member `item` names, the first at the start and the one last
 * presented on a resumption.
 */
const enter = (child: string, item: string) =>
  withDb((db) =>
    accepted(
      "enterTest",
      db.workload.enterTest.once({ facts: {}, params: { ...sittingOf(child), item } }),
    ),
  );

/**
 * A timed test entered at its first member, its first budget the test's whole limit, in
 * microseconds.
 */
const enterTimed = (child: string) =>
  withDb((db) =>
    accepted(
      "enterTimedTest",
      db.workload.enterTimedTest.once({
        facts: {},
        params: {
          ...sittingOf(child),
          item: firstItem,
          remaining: BigInt(timedLimitSeconds) * 1_000_000n,
        },
      }),
    ),
  );

const present = (child: string, item: string) =>
  withDb((db) =>
    accepted(
      "presentItem",
      db.workload.presentItem.once({ facts: {}, params: { ...sittingOf(child), item } }),
    ),
  );

const save = (child: string, item: string, value: string) =>
  withDb((db) =>
    Effect.flatMap(choice(value), (given) =>
      accepted(
        "saveTestItem",
        db.workload.saveTestItem.once({
          facts: {},
          params: { ...sittingOf(child), given: BrowserReading(1n), item, ...given },
        }),
      ),
    ),
  );

/**
 * An individual part's member answered, `next` the member its sitting places after it.
 */
const answer = (child: string, item: string, next: readonly { readonly item: string }[]) =>
  withDb((db) =>
    Effect.flatMap(choice("C"), (given) =>
      accepted(
        "answerTestItem",
        db.workload.answerTestItem.once({
          facts: {},
          params: { ...sittingOf(child), given: BrowserReading(1n), item, next, ...given },
        }),
      ),
    ),
  );

const beacon = (child: string) =>
  withPresenceDb((db) =>
    accepted("beaconTest", db.workload.beaconTest.once({ facts: {}, params: sittingOf(child) })),
  );

const pause = (child: string) =>
  withPresenceDb((db) =>
    accepted("pauseTest", db.workload.pauseTest.once({ facts: {}, params: sittingOf(child) })),
  );

const suspend = (child: string) =>
  withDb((db) =>
    accepted("suspendTest", db.workload.suspendTest.once({ facts: {}, params: sittingOf(child) })),
  );

const end = (child: string) =>
  withDb((db) =>
    accepted("endTest", db.workload.endTest.once({ facts: {}, params: sittingOf(child) })),
  );

/**
 * The sitting ended and finished, as every application ends one (`finishTest`).
 */
const finish = (child: string) =>
  withDb((db) =>
    accepted("finishTest", db.workload.finishTest.once({ facts: {}, params: sittingOf(child) })),
  );

/**
 * A candidate session entered where the sitting's runtime resumes it (`resumeTest`): at its first
 * place at the start, at the member last presented after.
 */
const resume = (child: string) =>
  withDb((db) =>
    accepted("resumeTest", db.workload.resumeTest.once({ facts: {}, params: sittingOf(child) })),
  );

/**
 * Each item of the package by its document.
 */
const itemOfPath: ReadonlyMap<string, string> = new Map(
  [...choiceItems, ...drillItems].map((q) => [itemPathOf(q), q]),
);

/**
 * The child's sitting's members in its order (`placesOf`, the ledger's MemberPlace), each its
 * item's identifier, as an application orders its list by.
 */
const placed = (child: string) =>
  withDb((db) =>
    Effect.map(
      read("placesOf", db.workload.placesOf.once({ facts: {}, params: { child } })),
      (rows) => Array.from(rows, (row) => itemOfPath.get(row.path) ?? row.path),
    ),
  );

/**
 * The drill's first member answered, its next the member its sitting places second, as its places
 * name them.
 *
 * @param order - The sitting's members in its order.
 * @returns The answer, for a child.
 */
const answerPlaced =
  ([head = "", second]: readonly string[]) =>
  (child: string) =>
    answer(child, head, second === undefined ? [] : [{ item: second }]);

/**
 * The child's sitting of `test`, taken and entered at its first member.
 */
const entered = (child: string, test: string) =>
  Effect.andThen(take(child, test), enter(child, firstItem));

/**
 * A child's every member presented and saved, as one who answered them all before submitting.
 */
const savedAll = (child: string) =>
  Effect.forEach(
    choiceItems.entries(),
    ([k, q]) =>
      Effect.andThen(
        k > 0 ? Effect.asVoid(present(child, q)) : Effect.void,
        save(child, q, k % 3 === 0 ? "A" : "C"),
      ),
    { discard: true },
  );

/**
 * The essay's item session begun outside any test, its stage's controls written beside it, as an
 * application's decision begins one (`begin`).
 */
const begin = (child: string) =>
  withDb((db) =>
    accepted(
      "begin",
      db.workload.begin.once({
        facts: {
          insert: {
            StageControl: rowsOf("StageControl", [{ child, stage: STAGE, ...directControl }]),
          },
        },
        params: { child, package: essayPackage, path: ESSAY, seed: SEED, stage: STAGE },
      }),
    ),
  );

/**
 * The essay attempt a child's begun session holds, by its key.
 */
const attemptOf = (child: string) => ({ child, n: 0n, package: essayPackage, path: ESSAY });

/**
 * The essay's first attempt with its response, as its delivery records one: the attempt, its
 * snapshot and its response, written as host rows (`facts`).
 */
const attempted = (child: string) =>
  withDb((db) =>
    accepted(
      "facts",
      db.workload.facts.once({
        facts: {
          insert: {
            Attempt: rowsOf("Attempt", [attemptOf(child)]),
            ProcessedAttempt: rowsOf("ProcessedAttempt", []),
            ResponseSnapshot: rowsOf("ResponseSnapshot", [
              { ...attemptOf(child), kind: "attempt" },
            ]),
            SnapshotMultipleIdentifier: rowsOf("SnapshotMultipleIdentifier", []),
            SnapshotSingleBoolean: rowsOf("SnapshotSingleBoolean", []),
            SnapshotSingleFloat: rowsOf("SnapshotSingleFloat", []),
            SnapshotSingleString: rowsOf("SnapshotSingleString", [
              { ...attemptOf(child), value: ESSAY_RESPONSE, variable: "RESPONSE" },
            ]),
          },
        },
        params: {},
      }),
    ),
  );

/**
 * The essay's attempt graded as the write that records it grades it (`grade`): its draws wait for
 * the evaluator.
 */
const grade = (child: string) =>
  withDb((db) =>
    accepted("grade", db.workload.grade.once({ facts: {}, params: attemptOf(child) })),
  );

/**
 * The graded essay's attempt as the evaluator and a person name it, with the instant of its
 * status, and the operators of its draws, which wait for the evaluator, in their order.
 */
const awaiting = (child: string) =>
  withDb((db) =>
    Effect.gen(function* awaitingOf() {
      const statuses = Arr.fromIterable(
        yield* read("statusesOf", db.workload.statusesOf.once({ facts: {}, params: { child } })),
      );
      const draws = Arr.fromIterable(
        yield* read(
          "drawsOf",
          db.workload.drawsOf.once({ facts: {}, params: { package: essayPackage } }),
        ),
      );
      const { at } = Option.getOrThrow(Arr.head(statuses));

      return {
        attempt: { ...attemptOf(child), at },
        operators: Arr.dedupe(draws.filter((row) => row.path === ESSAY).map((row) => row.operator)),
      };
    }),
  );

/**
 * The graded essay as {@link awaiting} reads it.
 */
type Awaiting = Effect.Success<ReturnType<typeof awaiting>>;

/**
 * The essay begun, attempted and graded, its first draw waiting for the evaluator.
 */
const graded = (child: string) =>
  Effect.andThen(
    Effect.andThen(Effect.andThen(begin(child), attempted(child)), grade(child)),
    awaiting(child),
  );

/**
 * A draw's application as the evaluator answers it: the attempt, the grader, the draw's operator
 * and its request, the digest of the operator's place.
 *
 * @param attempt - The graded essay's attempt.
 * @param operator - The draw's operator.
 * @returns The application.
 */
const applicationOf = (attempt: Awaiting["attempt"], operator: bigint) => ({
  ...attempt,
  grader: grader.version,
  operator,
  request: Sha256.ofBytes(new TextEncoder().encode(String(operator))),
});

/**
 * The evaluator's reply to the essay's first draw (`recordEvaluations`), which grades the attempt
 * in the same transaction.
 */
const replied = ({ attempt, operators: [operator = 0n] }: Awaiting) =>
  withDb((db) =>
    accepted(
      "recordEvaluations",
      db.workload.recordEvaluations.once({
        facts: {},
        params: {
          declines: [],
          feedbacks: [],
          replies: [{ ...applicationOf(attempt, operator), score: 1 }],
        },
      }),
    ),
  );

/**
 * The evaluator's refusal of every draw of the essay (`recordEvaluations`), which leaves its
 * rubric group a person's to score (`AwaitingHumanEvaluation`).
 */
const declined = ({ attempt, operators }: Awaiting) =>
  withDb((db) =>
    accepted(
      "recordEvaluations",
      db.workload.recordEvaluations.once({
        facts: {},
        params: {
          declines: operators.map((operator) => ({
            ...applicationOf(attempt, operator),
            reason: "refused" as const,
          })),
          feedbacks: [],
          replies: [],
        },
      }),
    ),
  );

/**
 * A person's value of the essay's rubric group (`evaluate`), once every draw declined it, which
 * grades the attempt in the same transaction.
 */
const evaluated = ({ attempt }: Awaiting) =>
  withDb((db) =>
    accepted(
      "evaluate",
      db.workload.evaluate.once({
        facts: {},
        params: { ...attempt, rubric: RUBRIC, score: 1, scorer: SCORER },
      }),
    ),
  );

/**
 * A seed child's whole path: one in eight an essay graded and its first draw replied, one in eight
 * a drill begun, one in four a rate sitting, the rest std.
 *
 * @param child - The seed child.
 * @param n - Its ordinal among the seed children from 0.
 * @returns The path's calls.
 */
export const seedPath = (child: string, n: number): Call<void> =>
  Effect.gen(function* fullPathOf() {
    const rate = n % 4 === 3;

    if (n % 8 === 5) {
      yield* Effect.flatMap(graded(child), replied);

      return;
    }

    if (n % 8 === 1) {
      yield* take(child, drillTest);
      yield* resume(child);
      yield* Effect.flatMap(placed(child), (order) => answerPlaced(order)(child));

      return;
    }

    yield* entered(child, rate ? rateTest : stdTest);

    for (const [k, q] of choiceItems.entries()) {
      if (rate) {
        yield* answer(child, q, nextOf(q));
      } else {
        if (k > 0) {
          yield* present(child, q);
        }

        yield* save(child, q, k % 3 === 0 ? "A" : "C");
        yield* save(child, q, "C");
      }
    }

    yield* finish(child);
  });

/**
 * One budgeted case as its measurements declare it: its name (the program's, or the program's with
 * the case it measures after a colon), the login's program it measures, its warm bar in the
 * hand-run planning budget, and the calls that ready a fresh child for it, which answer the
 * program's own call on that child.
 */
export interface BudgetCase {
  readonly name: string;
  readonly program: string;
  readonly warmBarMs: number;
  readonly prepare: (child: string) => Call<Call<unknown>>;
}

/**
 * A case whose readying learns nothing its call needs.
 *
 * @param ready - The readying calls.
 * @param act - The program's call.
 * @returns The preparation.
 */
const after =
  (ready: (child: string) => Call<unknown>, act: (child: string) => Call<unknown>) =>
  (child: string) =>
    Effect.as(ready(child), act(child));

/**
 * A case with nothing to ready: its call is the child's first.
 *
 * @param act - The program's call.
 * @returns The preparation.
 */
const fresh = (act: (child: string) => Call<unknown>) => (child: string) =>
  Effect.succeed(act(child));

/**
 * Every write the login serves that a learner's application makes, or its evaluator, each by the
 * cases that measure it, and the drill's order, the read its page orders its list by; in the
 * name's code point order.
 */
export const budgetCases: readonly BudgetCase[] = [
  {
    name: "answerTestItem",
    prepare: after(
      (child) => entered(child, rateTest),
      (child) => answer(child, firstItem, nextOf(firstItem)),
    ),
    program: "answerTestItem",
    warmBarMs,
  },
  {
    name: "answerTestItem:drill",
    prepare: (child) =>
      Effect.map(
        Effect.andThen(Effect.andThen(take(child, drillTest), resume(child)), placed(child)),
        (order) => answerPlaced(order)(child),
      ),
    program: "answerTestItem",
    warmBarMs,
  },
  {
    name: "beaconTest",
    prepare: after((child) => entered(child, stdTest), beacon),
    program: "beaconTest",
    warmBarMs: beaconBarMs,
  },
  { name: "begin", prepare: fresh(begin), program: "begin", warmBarMs },
  {
    name: "endTest",
    prepare: after(
      (child) =>
        Effect.andThen(entered(child, rateTest), answer(child, firstItem, nextOf(firstItem))),
      end,
    ),
    program: "endTest",
    warmBarMs,
  },
  {
    name: "enterTest",
    prepare: after(
      (child) => take(child, stdTest),
      (child) => enter(child, firstItem),
    ),
    program: "enterTest",
    warmBarMs,
  },
  {
    name: "enterTest:suspended",
    prepare: after(
      (child) => Effect.andThen(entered(child, stdTest), suspend(child)),
      (child) => enter(child, firstItem),
    ),
    program: "enterTest",
    warmBarMs,
  },
  {
    name: "enterTimedTest",
    prepare: after((child) => take(child, timedTest), enterTimed),
    program: "enterTimedTest",
    warmBarMs,
  },
  {
    name: "evaluate",
    prepare: (child) =>
      Effect.flatMap(graded(child), (waiting) => Effect.as(declined(waiting), evaluated(waiting))),
    program: "evaluate",
    warmBarMs,
  },
  {
    name: "finishTest",
    prepare: after((child) => Effect.andThen(entered(child, stdTest), savedAll(child)), finish),
    program: "finishTest",
    warmBarMs,
  },
  {
    name: "grade",
    prepare: after((child) => Effect.andThen(begin(child), attempted(child)), grade),
    program: "grade",
    warmBarMs,
  },
  {
    name: "pauseTest",
    prepare: after((child) => entered(child, stdTest), pause),
    program: "pauseTest",
    warmBarMs,
  },
  {
    name: "placesOf:drill",
    prepare: after((child) => Effect.andThen(take(child, drillTest), resume(child)), placed),
    program: "placesOf",
    warmBarMs,
  },
  {
    name: "presentItem",
    prepare: after(
      (child) => entered(child, stdTest),
      (child) => present(child, secondItem),
    ),
    program: "presentItem",
    warmBarMs,
  },
  {
    name: "recordEvaluations",
    prepare: (child) => Effect.map(graded(child), replied),
    program: "recordEvaluations",
    warmBarMs,
  },
  {
    name: "resumeTest",
    prepare: after((child) => take(child, drillTest), resume),
    program: "resumeTest",
    warmBarMs,
  },
  {
    name: "resumeTest:suspended",
    prepare: after(
      (child) =>
        Effect.andThen(Effect.andThen(take(child, drillTest), resume(child)), suspend(child)),
      resume,
    ),
    program: "resumeTest",
    warmBarMs,
  },
  {
    name: "saveTestItem",
    prepare: after(
      (child) => entered(child, stdTest),
      (child) => save(child, firstItem, "C"),
    ),
    program: "saveTestItem",
    warmBarMs,
  },
  {
    name: "suspendTest",
    prepare: after((child) => entered(child, stdTest), suspend),
    program: "suspendTest",
    warmBarMs,
  },
  {
    name: "takeGuarded",
    prepare: fresh((child) => takeGuarded(child, stdTest)),
    program: "takeGuarded",
    warmBarMs,
  },
  {
    name: "takeSitting",
    prepare: fresh((child) => take(child, stdTest)),
    program: "takeSitting",
    warmBarMs,
  },
  {
    name: "takeSitting:drill",
    prepare: fresh((child) => take(child, drillTest)),
    program: "takeSitting",
    warmBarMs,
  },
];

/**
 * Every write the login serves that no learner's application makes, nor its evaluator, with the
 * reason: the work budget refuses a write in neither list, and one in both.
 */
export const unbudgetedWrites: readonly { readonly program: string; readonly reason: string }[] = [
  {
    program: "facts",
    reason:
      "the suite's own host rows of an attempt, which the essay's readying writes; no application serves it",
  },
  {
    program: "publish",
    reason:
      "an author's publication of a package, never a learner's; the content's publication readies the budget",
  },
  {
    program: "sittingFacts",
    reason:
      "the suite's own host rows of a sitting, for its families over a moved clock; no application serves it",
  },
  {
    program: "windowFacts",
    reason:
      "the suite's own presence window as host rows, the overlap its key refuses; no application serves it",
  },
];

/**
 * A measured action's temperature: cold, the first thing a fresh connection does, or warm, its
 * connection's second identical call.
 */
export type Temperature = "cold" | "warm";

/**
 * The temperatures every budgeted case is measured at, cold first.
 */
export const temperatures: readonly Temperature[] = ["cold", "warm"];

/**
 * The twin a warm action's first call is made for: the measured child's name with `w` after it,
 * readied as the child is, so the connection's first call is the action's own for another child.
 *
 * @param child - The measured child.
 * @returns The twin.
 */
const twinOf = (child: string): string => `${child}w`;

/**
 * A measured action's name: its case's, then its temperature.
 *
 * @param write - The case.
 * @param temperature - The temperature.
 * @returns The name.
 */
export const actionNameOf = (write: BudgetCase, temperature: Temperature): string =>
  `${write.name} ${temperature}`;

/**
 * The measured action of a budgeted case at a temperature.
 *
 * @param write - The case.
 * @param temperature - Its temperature.
 * @param barMs - The action's bar.
 * @returns The action.
 */
export const budgetActionOf = (
  write: BudgetCase,
  temperature: Temperature,
  barMs: number,
): StudentAction<BudgetServices> => ({
  barMs,
  name: actionNameOf(write, temperature),
  prepare: (child) =>
    temperature === "cold"
      ? Effect.map(write.prepare(child), (act) => cold(Effect.asVoid(act)))
      : Effect.map(
          Effect.all([write.prepare(twinOf(child)), write.prepare(child)]),
          ([warmer, act]) => warm(Effect.asVoid(warmer), Effect.asVoid(act)),
        ),
});

/**
 * The essay's package, written into `dir`: its manifest and its one item.
 *
 * @param dir - An empty folder.
 */
const writeEssayPackage = (dir: string): void => {
  mkdirSync(path.join(dir, "items"), { recursive: true });
  writeFileSync(
    path.join(dir, "imsmanifest.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${essayPackage}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="essay" type="imsqti_item_xmlv3p0" href="${ESSAY}"><file href="${ESSAY}"/></resource></resources></manifest>`,
  );
  writeFileSync(path.join(dir, ESSAY), essayXml);
};

/**
 * The content, published through the login's own `publish`: plan-budget's choice package and the
 * essay's, each accepted the first time and unchanged after, since a package's content is closed
 * and its facts are already held, so no read of the installation's own tables decides whether to.
 */
export const publishContent = Effect.scoped(
  Effect.gen(function* publishPackages() {
    const layer = yield* layerOf;
    const context = yield* Layer.build(layer());

    for (const [name, write] of [
      [choicePackage, writeChoicePackage],
      [essayPackage, writeEssayPackage],
    ] as const) {
      const dir = mkdtempSync(path.join(os.tmpdir(), `${name}-`));

      write(dir);

      const rows = yield* importRowsOf(yield* readPackage(dir, name));

      yield* Effect.provide(
        opened(openDb(), (db) =>
          acceptedOrHeld(
            "publish",
            db.workload.publish.once({
              facts: { insert: rows.insert },
              params: { package: rows.package },
            }),
          ),
        ),
        context,
      );
    }
  }),
);
