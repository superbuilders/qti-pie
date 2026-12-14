/**
 * The suite's graded calls, as an application makes them: an item stage's answer or skip
 * (`answerStage`); an answer or a skip (`answerItem`), with the ends its move into a later part
 * makes, and in a test with an adaptive section the CAT 1.0 step that may decide its move, also
 * with another call's write between its CAT read and its step (`answerAfter`, a race's harness) or
 * with the parameters of the write its step decided edited (`answerEdited`, a breaking write's,
 * the laws' oracle); a start a CAT step decides (`startCat`, `#ledger/cat-step.ts` catStart), and a
 * take with its start in one write, as metis's open (`openCat`, catOpen), each of the three
 * followed, as an application follows them, by the retirement of every registration the sitting's
 * sessions found their engine holds no more (`catUnknownSections`, ruling B8); an end through a
 * part (`endPart`) and a presentation (`present`), which ends every part it leaves, each a graded
 * end (`endPartGraded`); and an evaluator's call with the completion it makes (`completeSitting`),
 * each the served read clocked on the database's instant, the pure grade and the one graded write,
 * over the suite's login, the programs compiled from the documents the suite published as they are
 * stored (`storedProgramsOf`), the rows every application's grade compiles from. A CAT step sends
 * each section the `Section` its package's files make (`#ledger/cat/registrations.ts`
 * catSectionOf), with the PNP the caller gives each child or none, and calls the engines the caller
 * gives (`CatEngines`, `gradedCallsWith`), or none (`gradedCalls`).
 *
 * @module
 */
import type { decisionSeedKey, SittingKeyValue } from "#ledger/keys.ts";
import type * as g from "@bjornpagen/grizzle";
import type { AccessForAllPnp } from "@qti-pie/afa-pnp/model.ts";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Array as Arr, Effect, Option, Schema, Struct } from "effect";
import { catSectionOf, retireSection } from "#ledger/cat/registrations.ts";
import type { CatUsagedataFile } from "#ledger/cat/registrations.ts";
import { CatEngines } from "#ledger/cat/seam.ts";
import type { CatEngine } from "#ledger/cat/seam.ts";
import { catEndPart, catOpen, catStart, nextRowsOf } from "#ledger/cat-step.ts";
import type { CatEnv, ChildPnp, NextMember, SectionRef } from "#ledger/cat-step.ts";
import { answerItem, answerStageItem } from "#ledger/grading/answer.ts";
import type { DeclineReason } from "#ledger/evaluations.ts";
import { evaluationRowsOf } from "#ledger/evaluation-programs.ts";
import type { RubricReply } from "#ledger/evaluation-programs.ts";
import { completeSitting } from "#ledger/grading/completion.ts";
import type { CatAnswerParams, Posted } from "#ledger/grading/answer.ts";
import { programCache, storedInputOf as compiledInputOf } from "#ledger/grading/programs.ts";
import type { DocumentKey } from "#ledger/grading/programs.ts";
import type { QtiPackage } from "@qti-pie/pantry/import/admit.ts";
import { endPartGraded } from "#ledger/grading/end.ts";
import { absent, foundFirst, foundRow } from "#ledger/grading/shell.ts";
import type { Found } from "#ledger/grading/shell.ts";
import type { SubmitRows } from "#ledger/grading/sitting-input.ts";
import type { BrowserReadingValue } from "#ledger/sittings.ts";
import { registrationCall } from "#ledger/test/cat-registrations.ts";
import { SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * A document the suite's programs read that it never published: the suite's defect.
 */
class UnpublishedDocument extends Schema.TaggedError<UnpublishedDocument>()("UnpublishedDocument", {
  path: Schema.String,
}) {}

/**
 * An adaptive section whose files the suite's package does not make a `Section` of (no settings
 * file, a file the package lacks, or a metadata file, which the suite never writes): the suite's
 * defect.
 */
class UnsentSection extends Schema.TaggedError<UnsentSection>()("UnsentSection", {
  path: Schema.String,
  section: Schema.BigInt,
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
  readonly package: g.Sha256;
  readonly path: string;
  readonly stage: SittingKeyValue;
}

/**
 * An evaluator's call as a case states it: its replies, each to an application, with the grader
 * version whose prompt it sent, the SHA-256 of its request and the grader's reply, and its
 * declines. Every application is of the call's one learner, which the write states once as its
 * `child` parameter, so each row is sent without its own.
 */
export interface EvaluationRows {
  readonly declines: readonly (Application & {
    readonly grader: string;
    readonly reason: (typeof DeclineReason.handles)[number];
    readonly request: g.Sha256;
  })[];
  readonly replies: readonly {
    readonly application: Application;
    readonly grader: string;
    readonly reply: RubricReply;
    readonly request: g.Sha256;
  }[];
}

/**
 * A sitting as a call names it.
 */
export interface SittingCall {
  readonly child: string;
  readonly stage: SittingKeyValue;
}

/**
 * An answer's call: the sitting, the answered member's item ref, the browser's reading and the
 * member the candidate names next.
 */
interface AnswerCall extends SittingCall {
  readonly given: BrowserReadingValue;
  readonly item: string;
  readonly next: NextMember;
}

/**
 * The suite's runner, `result_runner`, opened over its login.
 */
const openRunner = Effect.gen(function* openRunner() {
  const { suite } = yield* SuiteLogin;

  return yield* gRuntime.Db.open(suite.roles.result_runner, {});
});

/**
 * The suite's runner, over the generated file's login or its compile for a moved clock alike.
 */
type RunnerDb = Effect.Success<typeof openRunner>;

/**
 * A published document as the compiler reads it from the text it is stored as, as every
 * application's grade reads it: its text as the runner reads it (`storedDocumentOf`, pantry's
 * `documentTextOf`), read as the compiler reads it (`#ledger/grading/programs.ts` storedInputOf).
 *
 * @param db - The suite's runner, which reads the document's rows.
 * @param key - The document.
 * @returns Its root and digest; a document the read finds no text of dies, the suite's defect.
 */
export const storedInputOf = (db: RunnerDb, key: DocumentKey) =>
  Effect.flatMap(db.workload.storedDocumentOf.once({ facts: {}, params: key }), (rows) =>
    Option.match(
      Arr.head(Arr.fromIterable(rows)).pipe(
        Option.filter(({ document }) => Arr.isReadonlyArrayNonEmpty(Arr.fromIterable(document))),
      ),
      {
        onNone: () => Effect.die(new UnpublishedDocument({ path: key.path })),
        onSome: ({ document, rubrics }) => compiledInputOf(key, document, rubrics),
      },
    ),
  );

/**
 * The compiled programs of the documents the suite published, each compiled from the rows it is
 * stored as ({@link storedInputOf}), once a document.
 *
 * @param db - The suite's runner, which reads each document's rows.
 * @returns The programs.
 */
export const storedProgramsOf = (db: RunnerDb) =>
  programCache().over((key) => storedInputOf(db, key));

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
 * The suite's graded calls over its login, each grading by the programs of the documents as they
 * are stored ({@link storedProgramsOf}), and each CAT step sending the `Section` the files `fileOf`
 * gives make and the child's PNP `pnps` holds, and calling the engines given.
 *
 * @param fileOf - A file of the suite's package by its path, its bytes, or none.
 * @param engines - The engines a CAT step calls, by roster name.
 * @param pnps - The PNP of each child that has one, by the child.
 * @returns `answer`, `answerAfter`, `answerEdited`, `answerStage`, `endPart`, `evaluate`,
 *   `openCat`, `present` and `startCat`.
 */
const gradedCallsOver = (
  fileOf: (path: string) => Option.Option<Uint8Array>,
  engines: ReadonlyMap<string, CatEngine>,
  pnps: ReadonlyMap<string, AccessForAllPnp>,
) =>
  Effect.gen(function* gradedCalls() {
    const login = yield* SuiteLogin;
    const db = yield* openRunner;
    const programs = storedProgramsOf(db);

    /**
     * The `Section` a registration sends: its settings file's content and its usage data file's
     * where it references one, as the package holds them.
     *
     * @param registration - The registration.
     * @returns The `Section`; a section the package's files make none of dies, the suite's defect.
     */
    const sectionOf = (registration: SectionRef) =>
      Effect.gen(function* catSection() {
        const unsent = Effect.die(
          new UnsentSection({ path: registration.path, section: registration.section }),
        );
        const files = Arr.fromIterable(
          yield* db.workload.catSectionFilesOf.once({
            facts: {},
            params: { path: registration.path, testPackage: registration.testPackage },
          }),
        ).filter((each) => each.section === registration.section);
        const bytesOf = (role: "settings" | "usagedata") =>
          Option.match(Option.fromNullishOr(files.find((each) => each.role === role)), {
            onNone: () => Effect.succeed<CatUsagedataFile>({ kind: "unreferenced" }),
            onSome: ({ target }) =>
              Option.match(fileOf(target), {
                onNone: () => unsent,
                onSome: (bytes) => Effect.succeed<CatUsagedataFile>({ bytes, kind: "referenced" }),
              }),
          });
        if (files.some((each) => each.role === "metadata")) {
          return yield* unsent;
        }

        const settings = yield* bytesOf("settings");
        if (settings.kind === "unreferenced") {
          return yield* unsent;
        }

        return catSectionOf({
          metadata: { kind: "unreferenced" },
          settings: settings.bytes,
          usagedata: yield* bytesOf("usagedata"),
        });
      });

    /**
     * What a CAT step reads beside its row: whether an engine returned an identifier before
     * (`catLuid`), the child's PNP in `pnps`, the programs, and each registration's `Section`.
     */
    const env = {
      luidTaken: (engine: string, luid: string) =>
        Effect.map(
          db.workload.catLuid.once({ facts: {}, params: { engine, identifier: luid } }),
          (holders) => Arr.fromIterable(holders).length > 0,
        ),
      pnpOf: (child: string) =>
        Effect.succeed(
          Option.match(Option.fromNullishOr(pnps.get(child)), {
            onNone: (): ChildPnp => ({ kind: "unstated" }),
            onSome: (pnp): ChildPnp => ({ kind: "stated", pnp }),
          }),
        ),
      programs,
      sectionOf,
    } satisfies CatEnv<unknown, unknown>;

    /**
     * The CAT read of the sitting the call names (`catInputs`), its one row, `absent` where its
     * test has no adaptive section; the application gives no section prior data.
     *
     * @param call - The sitting.
     * @returns The read.
     */
    const catRead = (call: SittingCall) =>
      Effect.map(
        db.workload.catInputs.once({
          facts: {},
          params: { catPriorDataOf: [], child: call.child, stage: call.stage },
        }),
        foundFirst,
      );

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
     * @returns The read's row, `absent` where the move ends no part.
     */
    const moveRead = <E, R>(
      call: SittingCall,
      item: string,
      ending: Effect.Effect<Iterable<unknown>, E, R>,
    ) =>
      Effect.flatMap(ending, (parts) =>
        Arr.isReadonlyArrayEmpty(Arr.fromIterable(parts))
          ? Effect.succeed<Found<SubmitRows>>(absent)
          : Effect.map(
              Effect.flatMap(
                db.workload.moveInputs.once({
                  facts: {},
                  params: { child: call.child, item, stage: call.stage },
                }),
                (rows) => theRow(call.child, rows),
              ),
              (rows): Found<SubmitRows> => foundRow(rows),
            ),
      );

    /**
     * The retirement of every registration the sitting's sessions found their engine holds no
     * more (`catUnknownSections`), as an application follows a step's write with it: a
     * registration call of `retireSection` each, on the engines given, so the registration ends as
     * the engine answers its `endSection`, `unknown` where it holds no such section. One another
     * call retired first lives no more, its retirement refused (`none`), and is left.
     *
     * @param call - The sitting.
     * @returns Nothing; a retirement refused otherwise dies, the suite's defect.
     */
    const retireUnknown = (call: SittingCall) =>
      Effect.gen(function* retireUnknownSections() {
        const unknown = yield* db.workload.catUnknownSections.once({
          facts: {},
          params: { child: call.child, stage: call.stage },
        });
        for (const registration of unknown) {
          const key = {
            path: registration.path,
            section: registration.section,
            testPackage: registration.testPackage,
          };
          const sent = yield* sectionOf(registration);
          yield* registrationCall(
            engines,
            (state) => retireSection({ key, section: sent, state }),
            key,
          ).pipe(
            Effect.catchTag("CatRegistrationRefused", (refused) =>
              refused.reason === "none" ? Effect.void : Effect.die(refused),
            ),
          );
        }
      }).pipe(Effect.provideService(SuiteLogin, login));

    /**
     * An answer, or a skip where `posted` is the default submission, to the member whose item ref
     * is `item`, moving to the member `next` names where it names one, which ends every part the
     * move leaves, with `between` run after its CAT read and before its step, as a write another
     * call commits between the two runs, and the parameters of a write a CAT step decided sent
     * as `edit` makes them, a breaking write's harness; then the retirement of every registration
     * its sessions found unknown to their engine ({@link retireUnknown}).
     *
     * @param call - The sitting, the item ref, the browser's reading and the next member.
     * @param posted - What the candidate submitted.
     * @param between - What runs between the CAT read and the step.
     * @param edit - The parameters a CAT step's write is sent, from those its grade built.
     * @returns The write's outcome, the refusal or the closed session.
     */
    const answerWith = <E, R>(
      call: AnswerCall,
      posted: Posted,
      between: Effect.Effect<unknown, E, R>,
      edit: (params: CatAnswerParams) => CatAnswerParams,
    ) =>
      answerItem(
        {
          cat: Effect.tap(catRead(call), () => between),
          catWrite: (params) =>
            db.workload.catAnswerGraded.once({ facts: {}, params: { ...call, ...edit(params) } }),
          move: (item) =>
            moveRead(
              call,
              item,
              db.workload.answerEnding.once({
                facts: {},
                params: { child: call.child, item: call.item, next: item, stage: call.stage },
              }),
            ),
          next: call.next,
          read: Effect.map(
            db.workload.answerInputs.once({
              facts: {},
              params: { child: call.child, item: call.item, stage: call.stage },
            }),
            foundFirst,
          ),
          write: (params) =>
            db.workload.answerGraded.once({
              facts: {},
              params: { ...call, ...params, next: nextRowsOf(call.next) },
            }),
        },
        posted,
        env,
      ).pipe(
        Effect.provideService(CatEngines, engines),
        Effect.tap(() => retireUnknown(call)),
      );

    /**
     * An answer with `between` run after its CAT read and before its step, as a write another
     * call commits between the two runs: a race's harness ({@link answerWith}).
     *
     * @param call - The sitting, the item ref, the browser's reading and the next member.
     * @param posted - What the candidate submitted.
     * @param between - What runs between the CAT read and the step.
     * @returns The write's outcome, the refusal or the closed session.
     */
    const answerAfter = <E, R>(
      call: AnswerCall,
      posted: Posted,
      between: Effect.Effect<unknown, E, R>,
    ) => answerWith(call, posted, between, (params) => params);

    /**
     * An answer whose CAT step's write is sent the parameters `edit` makes of those its grade
     * built: a breaking write's harness, the laws' oracle ({@link answerWith}).
     *
     * @param call - The sitting, the item ref, the browser's reading and the next member.
     * @param posted - What the candidate submitted.
     * @param edit - The parameters the write is sent, from those its grade built.
     * @returns The write's outcome, the refusal or the closed session.
     */
    const answerEdited = (
      call: AnswerCall,
      posted: Posted,
      edit: (params: CatAnswerParams) => CatAnswerParams,
    ) => answerWith(call, posted, Effect.void, edit);

    /**
     * An answer, or a skip where `posted` is the default submission, to the member whose item ref
     * is `item`, moving to the member `next` names where it names one, which ends every part the
     * move leaves.
     *
     * @param call - The sitting, the item ref, the browser's reading and the next member.
     * @param posted - What the candidate submitted.
     * @returns The write's outcome, the refusal or the closed session.
     */
    const answer = (call: AnswerCall, posted: Posted) => answerAfter(call, posted, Effect.void);

    /**
     * A start the CAT step decides (`catStart`): where the sitting's test begins with an adaptive
     * section the take placed nothing before, its entry, and the start at the member it presents
     * with the step's rows; else nothing written, the start the suite's own at the member it names;
     * then the retirement of every registration its sessions found unknown to their engine
     * ({@link retireUnknown}).
     *
     * @param call - The sitting.
     * @returns The write's outcome, or the static start.
     */
    const startCat = (call: SittingCall) =>
      catStart(
        {
          read: catRead(call),
          write: (params) =>
            db.workload.catStart.once({ facts: {}, params: { ...call, ...params } }),
        },
        env,
      ).pipe(
        Effect.provideService(CatEngines, engines),
        Effect.tap(() => retireUnknown(call)),
      );

    /**
     * A sitting taken and started in one write, as metis's open (`catOpen`): its CAT read before
     * the take, under the seed the call gives the take (`catOpenInputs`), the step's entry of the
     * test's first adaptive section where no member stands before it, and the take with the start
     * after it (`catOpen`), at the member the step presents or the take places first; the
     * application gives no section prior data. Then the retirement of every registration its
     * sessions found unknown to their engine ({@link retireUnknown}).
     *
     * @param call - The sitting, its test and its decision's seed.
     * @returns The write's outcome.
     */
    const openCat = (
      call: SittingCall & {
        readonly package: g.Sha256;
        readonly path: string;
        readonly seed: g.Marked<g.Uuid, typeof decisionSeedKey>;
      },
    ) =>
      catOpen(
        {
          read: Effect.map(
            db.workload.catOpenInputs.once({
              facts: {},
              params: { ...call, catPriorDataOf: [] },
            }),
            foundFirst,
          ),
          write: (params) =>
            db.workload.catOpen.once({ facts: {}, params: { ...call, ...params } }),
        },
        env,
      ).pipe(
        Effect.provideService(CatEngines, engines),
        Effect.tap(() => retireUnknown(call)),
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
      call: SittingCall & { readonly package: g.Sha256; readonly path: string },
      posted: Posted,
    ) =>
      answerStageItem(
        {
          read: Effect.map(
            db.workload.itemAnswerInputs.once({ facts: {}, params: call }),
            foundFirst,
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
     * "expected event" (§2.5), a forced end, which names the test's last part. Where the sitting's
     * test has an adaptive section, the end's CAT step meets each session of a part it ends
     * (`catEndPart`), its engines called in process, and its write holds the step's strata.
     *
     * @param call - The sitting, the part and who ends it.
     * @returns The write's outcome.
     */
    const endPart = (
      call: SittingCall & { readonly by: "candidate" | "event"; readonly part: string },
    ) =>
      catEndPart(
        {
          by: call.by,
          cat: catRead(call),
          catWrite: (params) =>
            db.workload.catEndPartGraded.once({
              facts: {},
              params: { ...call, ...params, next: [] },
            }),
          read: Effect.flatMap(
            db.workload.endInputs.once({
              facts: {},
              params: { child: call.child, part: call.part, stage: call.stage },
            }),
            (rows) =>
              Effect.map(theRow(call.child, rows), (row): Found<SubmitRows> => foundRow(row)),
          ),
          write: (params) =>
            db.workload.endPartGraded.once({ facts: {}, params: { ...call, ...params, next: [] } }),
        },
        env,
      ).pipe(Effect.provideService(CatEngines, engines));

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
              params: {
                ...call,
                ...evaluationRowsOf(
                  rows.replies.map((replied) => ({
                    ...replied,
                    application: Struct.omit(replied.application, ["child"]),
                  })),
                ),
                declines: rows.declines.map((declined) => Struct.omit(declined, ["child"])),
                ...params,
              },
            }),
        },
        rows.replies.map(({ application, reply }) => ({
          at: application.at,
          operator: application.operator,
          package: application.package,
          path: application.path,
          reply,
        })),
        rows.declines.map(({ at, operator, package: pkg, path }) => ({
          at,
          operator,
          package: pkg,
          path,
        })),
        programs,
      );

    return {
      answer,
      answerAfter,
      answerEdited,
      answerStage,
      endPart,
      evaluate,
      openCat,
      present,
      startCat,
    } as const;
  });

/**
 * The suite's graded calls over its login, each CAT step calling the engines given
 * ({@link gradedCallsOver}), with the `Section`s the suite's package's files make and the PNPs
 * given.
 *
 * @param read - The suite's package, as the import read it, with its files' bytes by path
 *   (`readPackageInMemory` of `@qti-pie/pantry/test/admission.ts`).
 * @param engines - The engines a CAT step calls, by roster name.
 * @param pnps - The PNP of each child that has one, by the child.
 * @returns `answer`, `answerAfter`, `answerEdited`, `answerStage`, `endPart`, `evaluate`,
 *   `openCat`, `present` and `startCat`.
 */
export const gradedCallsWith = (
  read: QtiPackage & { readonly bytesOf: (path: string) => Option.Option<Uint8Array> },
  engines: ReadonlyMap<string, CatEngine>,
  pnps: ReadonlyMap<string, AccessForAllPnp>,
) => gradedCallsOver(read.bytesOf, engines, pnps);

/**
 * The suite's graded calls over its login, for a package with no adaptive section: no CAT step
 * calls an engine or sends a section ({@link gradedCallsOver}, no engines, no files and no PNPs):
 * `answer`, `answerAfter`, `answerEdited`, `answerStage`, `endPart`, `evaluate`, `openCat`,
 * `present` and `startCat`.
 */
export const gradedCalls = gradedCallsOver(() => Option.none(), new Map(), new Map());
