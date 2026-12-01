/**
 * The suite's graded calls, as an application makes them: an item stage's answer or skip
 * (`answerStage`); an answer or a skip (`answerItem`), with
 * the ends its move into a later part makes; an end through a part (`endPart`) and a presentation
 * (`present`), which ends every part it leaves, each a graded end (`endPartGraded`); and an
 * evaluator's call with the completion it makes (`completeSitting`), each the served read clocked
 * on the database's instant, the
 * pure grade and the one graded write, over the suite's login, the programs compiled from the
 * documents the suite published (`#ledger/grading/programs.ts` programCache), by their path in the
 * suite's one package.
 *
 * @module
 */
import type { SittingKeyValue } from "#ledger/keys.ts";
import type * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Array as Arr, Effect, Option, Schema } from "effect";
import { answerItem, answerStageItem } from "#ledger/grading/answer.ts";
import type { DeclineReason, ReplyScoreValue } from "#ledger/evaluations.ts";
import { completeSitting } from "#ledger/grading/completion.ts";
import type { Posted } from "#ledger/grading/answer.ts";
import { programCache, treeInputOf } from "#ledger/grading/programs.ts";
import type { QtiPackage } from "@qti-pie/pantry/import/read.ts";
import { endPartGraded } from "#ledger/grading/end.ts";
import type { BrowserReadingValue } from "#ledger/sittings.ts";
import { SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * A document the suite's programs read that it never published: the suite's defect.
 */
class UnpublishedDocument extends Schema.TaggedError<UnpublishedDocument>()("UnpublishedDocument", {
  path: Schema.String,
}) {}

/**
 * An end or a move read of a sitting the ledger holds no visit of: the suite's defect.
 */
class NoSitting extends Schema.TaggedError<NoSitting>()("NoSitting", {
  child: Schema.String,
}) {}

/**
 * An application of an attempt as an evaluator's row names it: the attempt's key, its instant the
 * bigint a read gave it, and its operator's place in the item's document.
 */
interface Application {
  readonly at: bigint;
  readonly child: string;
  readonly operator: bigint;
  readonly package: string;
  readonly path: string;
  readonly stage: SittingKeyValue;
}

/**
 * An evaluator's call's rows: its replies, each reply's feedback, and its declines.
 */
export interface EvaluationRows {
  readonly declines: readonly (Application & {
    readonly grader: string;
    readonly reason: (typeof DeclineReason.handles)[number];
    readonly request: g.Sha256;
  })[];
  readonly feedbacks: readonly (Application & { readonly feedback: string })[];
  readonly replies: readonly (Application & {
    readonly grader: string;
    readonly request: g.Sha256;
    readonly score: ReplyScoreValue;
  })[];
}

/**
 * A sitting as a call names it.
 */
export interface SittingCall {
  readonly child: string;
  readonly stage: SittingKeyValue;
}

/**
 * A document of a package as the compiler reads it, from its tree as the import read it, the tree
 * its publish stores, so each element compiles at the `start` it is stored at.
 *
 * @param read - The package, as the import read it.
 * @param path - The document's path.
 * @returns Its root and digest; a path the package holds no document at dies, the suite's defect.
 */
export const packageInputOf = (read: QtiPackage, path: string) =>
  Option.match(
    Arr.findFirst(read.documents, (listed) => listed.path === path),
    {
      onNone: () => Effect.die(new UnpublishedDocument({ path })),
      onSome: (listed) => treeInputOf(listed.tree),
    },
  );

/**
 * The compiled programs of a package's documents ({@link packageInputOf}).
 *
 * @param read - The package, as the import read it.
 * @returns The programs.
 */
export const programsOfPackage = (read: QtiPackage) =>
  programCache().over(({ path }) => packageInputOf(read, path));

/**
 * A save's admission anchor as a suite's own write of a save states it: the attempt the answer read
 * finds its item session at (`savedOn`), or none (`savedFirst`), as `#ledger/grading/save.ts`
 * saveParamsOf states it, for a suite that drives the save write itself to hold the save's laws.
 *
 * @param read - The answer read of the saved member (`answerInputs`), its rows.
 * @returns The anchor's parameters.
 */
export const saveAnchorOf = <E, R>(
  read: Effect.Effect<Iterable<{ readonly attempts: readonly { readonly at: bigint }[] }>, E, R>,
) =>
  Effect.map(read, (rows) => {
    const latest = Arr.head(Arr.fromIterable(rows)).pipe(
      Option.flatMap(({ attempts }) => Option.fromNullishOr(attempts[0])),
    );

    return Option.isSome(latest)
      ? { savedFirst: [], savedOn: [{ prior: latest.value.at }] }
      : { savedFirst: [{ first: true } as const], savedOn: [] };
  });

/**
 * The suite's graded calls over its login.
 *
 * @param read - The suite's package, as the import read it.
 * @returns `answer`, `answerStage`, `endPart`, `evaluate` and `present`.
 */
export const gradedCallsOf = (read: QtiPackage) =>
  Effect.gen(function* gradedCalls() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const programs = programsOfPackage(read);

    /**
     * The one row of a sitting's end or move read.
     *
     * @param child - The sitting's child.
     * @param rows - The read's rows.
     * @returns The row; a sitting with none dies, the suite's defect.
     */
    const theRow = <Row>(child: string, rows: Iterable<Row>) =>
      Option.match(Arr.head(Arr.fromIterable(rows)), {
        onNone: () => Effect.die(new NoSitting({ child })),
        onSome: Effect.succeed,
      });

    /**
     * The read of a move to the member `item` names in the sitting the call names, given whether
     * it ends a part (`ending`, the parts it would end): only where it does, the sitting as the
     * grade of those ends reads it (`moveInputs`).
     *
     * @param call - The sitting.
     * @param item - The member's item ref.
     * @param ending - The parts the move would end, read first.
     * @returns The read's row, or none where the move ends no part.
     */
    const moveRead = <E, R>(
      call: SittingCall,
      item: string,
      ending: Effect.Effect<Iterable<unknown>, E, R>,
    ) =>
      Effect.flatMap(ending, (parts) =>
        Arr.isReadonlyArrayEmpty(Arr.fromIterable(parts))
          ? Effect.succeed(Option.none())
          : Effect.map(
              Effect.flatMap(
                db.workload.moveInputs.once({
                  facts: {},
                  params: { child: call.child, item, stage: call.stage },
                }),
                (rows) => theRow(call.child, rows),
              ),
              Option.some,
            ),
      );

    /**
     * An answer, or a skip where `posted` is the default submission, to the member whose item ref
     * is `item`, moving to the member `next` names where it names one, which ends every part the
     * move leaves.
     *
     * @param call - The sitting, the item ref, the browser's reading and the next member.
     * @param posted - What the candidate submitted.
     * @returns The write's outcome, the refusal or the closed session.
     */
    const answer = (
      call: SittingCall & {
        readonly given: BrowserReadingValue;
        readonly item: string;
        readonly next: readonly { readonly item: string }[];
      },
      posted: Posted,
    ) =>
      answerItem(
        {
          move: Option.match(Arr.head(call.next), {
            onNone: () => Effect.succeed(Option.none()),
            onSome: ({ item }) =>
              moveRead(
                call,
                item,
                db.workload.answerEnding.once({
                  facts: {},
                  params: { child: call.child, item: call.item, next: item, stage: call.stage },
                }),
              ),
          }),
          read: Effect.map(
            db.workload.answerInputs.once({
              facts: {},
              params: { child: call.child, item: call.item, stage: call.stage },
            }),
            (rows) => Arr.head(Arr.fromIterable(rows)),
          ),
          write: (params) =>
            db.workload.answerGraded.once({ facts: {}, params: { ...call, ...params } }),
        },
        posted,
        programs,
      );

    /**
     * An answer, or a skip where `posted` is the default submission, of the item of an item stage
     * the call names by its package and document, graded (`answerStageItem`): its item session's
     * read, the pure grade of the item answered alone and the item-stage graded write.
     *
     * @param call - The stage, and the item's package and document.
     * @param posted - What the candidate submitted.
     * @returns The write's outcome, the refusal or the closed session.
     */
    const answerStage = (
      call: SittingCall & { readonly package: string; readonly path: string },
      posted: Posted,
    ) =>
      answerStageItem(
        {
          read: Effect.map(db.workload.itemAnswerInputs.once({ facts: {}, params: call }), (rows) =>
            Arr.head(Arr.fromIterable(rows)),
          ),
          write: (params) =>
            db.workload.itemAnswerGraded.once({ facts: {}, params: { ...call, ...params } }),
        },
        posted,
        programs,
      );

    /**
     * An end of the sitting through the part `part` names (its `qti-test-part` identifier), graded,
     * by `by`: `candidate`, the candidate's submission of a part, or `event`, the delivery's
     * "expected event" (§2.5), a forced end, which names the test's last part.
     *
     * @param call - The sitting, the part and who ends it.
     * @returns The write's outcome.
     */
    const endPart = (
      call: SittingCall & { readonly by: "candidate" | "event"; readonly part: string },
    ) =>
      endPartGraded(
        {
          read: Effect.flatMap(
            db.workload.endInputs.once({
              facts: {},
              params: { child: call.child, part: call.part, stage: call.stage },
            }),
            (rows) => Effect.map(theRow(call.child, rows), Option.some),
          ),
          write: (params) =>
            db.workload.endPartGraded.once({ facts: {}, params: { ...call, ...params, next: [] } }),
        },
        programs,
      );

    /**
     * A presentation of the member `item` names, graded: the ends of every part it leaves.
     *
     * @param call - The sitting and the member's item ref.
     * @returns The write's outcome.
     */
    const present = (call: SittingCall & { readonly item: string }) =>
      endPartGraded(
        {
          read: moveRead(
            call,
            call.item,
            db.workload.moveEnding.once({
              facts: {},
              params: { child: call.child, item: call.item, stage: call.stage },
            }),
          ),
          write: (params) =>
            db.workload.presentGraded.once({ facts: {}, params: { ...call, ...params, next: [] } }),
        },
        programs,
      );

    /**
     * An evaluator's call on the sitting: its replies, feedbacks and declines, and the completion
     * of every pending grade its replies answer, in one write. A decline is never the grade's
     * input: what it declines stays pending.
     *
     * @param call - The sitting.
     * @param rows - The call's rows, as the evaluator's write takes them.
     * @returns The write's outcome.
     */
    const evaluate = (call: SittingCall, rows: EvaluationRows) =>
      completeSitting(
        {
          read: Effect.flatMap(
            db.workload.evaluationInputs.once({ facts: {}, params: call }),
            (found) =>
              Option.match(Arr.head(Arr.fromIterable(found)), {
                onNone: () => Effect.die(new NoSitting({ child: call.child })),
                onSome: Effect.succeed,
              }),
          ),
          write: (params) =>
            db.workload.evaluationGraded.once({
              facts: {},
              params: { ...call, ...rows, ...params },
            }),
        },
        rows.replies.map(({ at, operator, path, score }) => ({
          at,
          feedback:
            rows.feedbacks.find(
              (each) => each.at === at && each.operator === operator && each.path === path,
            )?.feedback ?? "",
          operator,
          path,
          score,
        })),
        rows.declines.map(({ at, operator, path }) => ({ at, operator, path })),
        programs,
      );

    return { answer, answerStage, endPart, evaluate, present } as const;
  });
