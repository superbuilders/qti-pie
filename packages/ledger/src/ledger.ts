import * as g from "@bjornpagen/grizzle";
import type { BuiltIn } from "@qti-pie/pantry/grammar/install.ts";
import type { RefusalCode } from "@qti-pie/processing";
import { QtiIdentifier } from "@qti-pie/pantry/qti/limits.ts";
import { catRegistrationsOf } from "#ledger/cat/registrations.ts";
import { catRosters } from "#ledger/cat/rosters.ts";
import { CatView, catSessionsOf } from "#ledger/cat-sessions.ts";
import { CreditKind } from "#ledger/credit.ts";
import {
  DeclineReason,
  Feedback,
  GraderCheck,
  GraderReply,
  ReplyKind,
} from "#ledger/evaluations.ts";
import { DecisionSeed, LearnerId, SittingKey } from "#ledger/keys.ts";
import { named } from "#ledger/laws.ts";
import { keyedDigest, orderingRank } from "#ledger/ordering.ts";
import { memberControlsOf } from "#ledger/member-controls.ts";
import type { RegistryLevel } from "#ledger/registry/levels.ts";
import { QtiFloat, QtiValue } from "#ledger/scalars.ts";
import {
  BrowserReading,
  PartEndBy,
  PartEndedBy,
  SittingStanding,
  sittingTablesOf,
} from "#ledger/sittings.ts";

/**
 * QTI's built-in `completionStatus` outcome, which no item declares (QTI 3.0 information model,
 * 4.4.2), by its four values.
 */
/**
 * A mark of a response's value against the correct response in force (D5): right, wrong, or a
 * correct value the response missed.
 */
export const MarkKind = g.closed.ordered("MarkKind", ["missed", "right", "wrong"]);

export const CompletionStatus = g.closed.ordered("CompletionStatus", [
  "completed",
  "incomplete",
  "not_attempted",
  "unknown",
]);

/**
 * Where an attempt's response processing stands, the arms of {@link AttemptProcessing}: pending, or
 * processed.
 */
export const ProcessingKind = g.closed.unordered("ProcessingKind", ["pending", "processed"]);

/**
 * Where an attempt's response processing stands, made in a read's head by two rules apart by a
 * negation, never stored: `pending` where no `ProcessedAttempt` holds its key (QTI Results
 * Reporting, Table 2.7.7, `pendingResponseProcessing`: a custom operator awaits its evaluation, or
 * a rubric group a person's value), `processed` with the completion status its processing left
 * (QTI 3.0.1 §2.2.2.3) where one does.
 */
export const AttemptProcessing = g.variant("AttemptProcessing", ProcessingKind, {
  pending: {},
  processed: { completionStatus: g.closedId(CompletionStatus) },
});

/**
 * An {@link AttemptProcessing} as a read gives it: `{ tag: "pending" }` or `{ tag: "processed",
 * completionStatus }`.
 */
export type AttemptProcessingValue = g.VariantValueOf<typeof AttemptProcessing.arms>;

/**
 * What an attempt submitted, the arms of {@link Submission}: a save, every response at its
 * default, or the values posted with it.
 */
export const SubmissionKind = g.closed.unordered("SubmissionKind", ["default", "posted", "save"]);

/**
 * What an attempt submitted, made in a read's head by three rules, never stored: `save`, the
 * instant of the save it submitted (`SubmittedSave`), whose values are its responses; `default`, a
 * default submission (`DefaultSubmission`, QTI 3.0.1 Table 7.19.6); `posted`, neither, its own
 * snapshot holding the responses posted with it.
 */
export const Submission = g.variant("Submission", SubmissionKind, {
  default: {},
  posted: {},
  save: { at: g.instant.stored },
});

/**
 * A {@link Submission} as a read gives it.
 */
export type SubmissionValue = g.VariantValueOf<typeof Submission.arms>;

/**
 * The processed attempt an attempt's grade followed, the arms of {@link PriorGrade}: none, its
 * first, or a processed predecessor.
 */
export const PriorKind = g.closed.unordered("PriorKind", ["after", "first"]);

/**
 * The processed attempt an attempt's grade followed, made in a read's head by two rules, never
 * stored: `first` where `GradedFirst` holds its key, `after` with the predecessor's instant
 * (`GradedOn`'s `prior`) and the completion status its processing left where `GradedOn` does
 * ("One prior an attempt" holds exactly one of the two at a graded attempt).
 */
export const PriorGrade = g.variant("PriorGrade", PriorKind, {
  after: { at: g.instant.stored, completionStatus: g.closedId(CompletionStatus) },
  first: {},
});

/**
 * A {@link PriorGrade} as a read gives it.
 */
export type PriorGradeValue = g.VariantValueOf<typeof PriorGrade.arms>;

/**
 * The roots of the documents `@qti-pie/processing` compiles: an item's (information model §4.1,
 * AssessmentItem) and a test's (§3.1, AssessmentTest).
 */
export const compiledRoots = ["qti-assessment-item", "qti-assessment-test"] as const;

/**
 * The compile's refusals, every `RefusalCode` of `@qti-pie/processing` once: `compiledOutcomeOf`
 * returns a refusal's code as one of these, so a code processing adds and this omits is a type
 * error there.
 */
export const refusalCodes = [
  "arity",
  "attribute",
  "element",
  "operand-type",
  "unknown-identifier",
  "unknown-operator",
  "template-location",
  "unknown-template",
  "duplicate-identifier",
  "response-binding",
  "set-type",
  "value-cardinality",
  "no-response-processing",
  "undeclared-scoring",
  "unenterable-key",
  "unmodelled-interaction",
  "key-short",
] as const satisfies readonly RefusalCode[];

/**
 * What compiling a published document gave: `compiled`, its program, or the refusal the compiler
 * gave first ({@link refusalCodes}), a construct the package holds that the evaluator does not
 * take, so the document is stored as written and never served for credit.
 */
export const CompileOutcome = g.closed.ordered("CompileOutcome", ["compiled", ...refusalCodes]);

/**
 * The outcome a compile gave, as {@link CompileOutcome} names it: its refusal's code, or
 * `compiled`.
 *
 * @param checked - The compile's result.
 * @returns Its outcome.
 */
export const compiledOutcomeOf = (
  checked:
    | { readonly ok: true }
    | { readonly ok: false; readonly refusal: { readonly code: RefusalCode } },
): (typeof CompileOutcome.handles)[number] => (checked.ok ? "compiled" : checked.refusal.code);

/**
 * What a response snapshot is: an attempt, whose response processing ran and ended with the values
 * it holds, or a save, the response values a session holds pending or suspended (QTI's
 * pendingSubmission and suspended states), with no response processing run.
 */
export const SnapshotKind = g.closed.ordered("SnapshotKind", ["attempt", "save"]);

/**
 * The ledger, `ledger` in PostgreSQL: QTI 3.0.1's session facts, what each learner was served and
 * did, over the QTI content it extends. Every key is the learner (`LearnerId`, an opaque id the
 * application assigns), the sitting the application served them in (`stage`, an opaque key it
 * assigns, a plain bigint here), an `instant` the database stamps, a place, and QTI's own identity:
 * a package by the name it is published under, an item by its document's path, a variable by the
 * identifier its item declares. Nothing is a minted id. Each instant is a clock or a reference
 * (grizzle's README, Instants): a snapshot's, a test session's moment and an assertion's are
 * clocks, stamped by the insert that adds them, greater than every instant of their child, so they
 * are ordered as they were committed whatever the server's clock reads; every other instant is a
 * stored one a containment carries. What assigns a learner a sitting, which policy decided it and
 * with what settings, is an application's level above this one, never QTI's.
 *
 * - **ItemSession**: an item a sitting serves, QTI's item session, by its sitting (`stage`), its
 *   package and its item document, one per sitting and item, derived, never written: a test's
 *   sitting's (`TestSession`) one per member of its test (§2.2.1: "In effect, item sessions are
 *   created in the initial state for all items at the start of the test"), and an item stage's
 *   (`ItemStage`) its one item. Only what happens in a session (a snapshot, an attempt, its grade)
 *   is stored, each keyed by it. A test names each item document by one item ref: a ref's
 *   identifier "MUST be the same" as its item's (§4.1.1) and is "unique within the test" (§4.2.1),
 *   pantry's "Item ref identifier" and "Structure identifier", so §5.6.5's "A test may refer to the
 *   same item multiple times within a test" has no instance pantry admits.
 * - A session's template processing and the record it begins with are no facts: the grader and the
 *   render take its item (`@qti-pie/processing` takeItem) under the seed the session's decision
 *   seed and its item give (`processingSeed`), the same at every read, so nothing of a take is
 *   stored.
 * - **StageControl**: the item-session control an item stage, a sitting that delivers its items as no
 *   test's members, is delivered under (QTI 3.0.1 §7.19, ItemSessionControl): `maxAttempts`, at
 *   least one ("Some attempt"), whether feedback shows once the session closes (`showFeedback`),
 *   whether the solution does (`showSolution`), whether the candidate may review the item and their
 *   responses after the last attempt (`allowReview`), and whether responses are validated
 *   (`validateResponses`). An item stage has no test whose scopes state them, so the application's
 *   decision states them, writing this beside the stage's item sessions, and the ledger derives
 *   what each session takes and shows from it (`#ledger/session-control.ts`); a test sitting holds
 *   none, its members' controls being its test's.
 * - **ResponseSnapshot**: the response and outcome values an item session held at an instant, the one
 *   header of its values, of a kind (`SnapshotKind`): an attempt, or a save, the response values
 *   pending or suspended, no response processing run; an attempt is a snapshot of kind `attempt`, a
 *   save one of kind `save`, no relation of their own, since neither holds a field. An attempt
 *   whose response processing ran is a **ProcessedAttempt**, with QTI's built-in completion status
 *   after it; its outcomes are its TypeScript grade's, written beside its responses. An attempt
 *   that submitted every response at its default, posting none (a skip, or a presented member its
 *   test's end submits unsaved), is a **DefaultSubmission**: the grader starts its responses at
 *   their defaults. An attempt the end submits from a save names it (**SubmittedSave**) and copies
 *   none of its values.
 * - **GradedOn**, **GradedFirst**, **GradedRead**: what an attempt's grade was computed from: the
 *   processed attempt it followed or none (L4), and its read (its instant, the session's presented
 *   time and the whole input's digest), so a completion rebuilds it as of that read. An end's own:
 *   **EndRead**, **EndDuration** (each member's presented time) and **EndPending** (the attempts it
 *   read as pending).
 * - **AttemptCredit** and **AttemptMark**: a processed attempt's credit against its maximum and its
 *   responses' marks, as its grade computed them (D5). A snapshot's instant is its clock, stamped
 *   by the insert that adds it, greater than every instant of its session, so a session's snapshots
 *   are ordered as they were committed; its values hold that instant.
 * - **Snapshot**`<Single|Multiple|Ordered>`: the values the snapshot's response and outcome variables
 *   held, by the item's declared identifier, in the relation of the variable's declared
 *   cardinality, each a cell: a single value; a multiple's distinct values, each with how many
 *   times it occurs, keyed by its value's image; an ordered's values at their places from 0,
 *   gapless. NULL is no row.
 * - **SnapshotRecord**: a record response's fields in the snapshot, each a cell of its own base type,
 *   which no declaration states. A record with no field is NULL.
 * - **ApplicationDemand**: a recorded custom operator the attempt's response processing reached and
 *   could not evaluate, its value not yet recorded (the registry's `RecordedApplication`), by the
 *   attempt's key and the operator's place in the item's document (`start`): a fact of the grader's
 *   run, which only the grade write stores, so an application is requested exactly when the
 *   processing reaches it with a response its operator cannot settle alone (`rubric-score` settles
 *   a blank essay and the given sentence typed back with no request), and never where a branch the
 *   processing takes passes it by. An operator that only an earlier operator's value lets the
 *   processing reach is demanded by the run after that value is recorded.
 * - **OperatorEvaluation**: the value a recorded custom operator took in an attempt (the registry's
 *   `RecordedApplication`, `#registry/levels.ts`), a fact the registered evaluator records once per
 *   application and attempt, which every grade of the attempt reads, so every invocation of
 *   response processing reads the same value (QTI 3.0.1 ASI §2.11.3: "Operators never effect the
 *   values of itemVariables directly"; ASI §2.5, a delivery engine "must only report the first set
 *   of outcomes produced"): by the attempt's key, the operator's place in the item's document
 *   (`start`) and the instant it was recorded, a clock whose child is the application, so one row
 *   per application and attempt; the operator's class, the grader version that produced it (the
 *   registry's `Grader`, of that class), `request`, the SHA-256 of the exact request body it sent,
 *   32 raw bytes (grizzle's `sha256`), which pins the model, its parameters, the prompt with its
 *   rubric version's criteria, passage and question, and the response, and the grader's reply
 *   (`GraderReply`, `#ledger/evaluations.ts`): a levels reply, its levels `OperatorLevel`'s rows,
 *   or a zero-check it found failed, with which. It answers a demand: a demanded application with
 *   no reply is pending (QTI 3.0.1 RR Table 2.7.7, `pendingResponseProcessing`), derived and never
 *   stored, and a completion's grade reads the reply as the operator's value, scored by the rubric
 *   version's arithmetic in `@qti-pie/processing`.
 * - **OperatorLevel**: each criterion's level a levels reply judged, one a criterion of the
 *   application's rubric version, within its top.
 * - **OperatorDecline**: a declined evaluation, with its reason, one a request: never a grade's
 *   input, so its application stays pending and the evaluator asks again (2026-11-26: an
 *   all-declined essay stays Pending).
 * - **OperatorFeedback**: a replied evaluation's `feedback`, where the reply's is no empty string,
 *   which is QTI's NULL: a row of its own, since a value that may be missing is never an arm's
 *   field.
 * - **ApplicationRubric**: the rubric version each application the grade demanded grades against, as
 *   the compile resolved its literals: a fact of the grade, which only its write stores, a
 *   reference to a version its package's publication carried (`RubricUse`).
 *
 * Every value is one cell, `value: QtiValue` (`#ledger/scalars.ts`), grizzle's typed sum over
 * pantry's `BaseType` roster: its tag is its base type, and its arm its columns as PostgreSQL
 * compares them. A value's cardinality is its declaration's, so the relation a value is in names
 * it; its base type is its cell's tag, which PostgreSQL generates beside it as `baseType`, and one
 * law per relation holds that pair to the declaration through a foreign key carrying the tag. No
 * relation, heading or law is one base type's.
 *
 * Numbers of attempts, whether an item session is open, the order items were served in and every
 * timestamp are derived from these facts and the content, never stored.
 */
/**
 * The relations of a learner's item sessions, by name and by the mode a role writes each by: an
 * item stage (`ItemStage`) and the control its decision states beside it (`StageControl`), each
 * closed, so a role's insert list names it. An item session and its seed are derived, never
 * written; a snapshot and an attempt are a graded write's alone (`#ledger/grading/writes.ts`
 * gradeWrites), so no attempt is stored ungraded.
 */
export const sessionWrites = {
  ItemStage: "insert",
  StageControl: "insert",
} as const;

/**
 * The relations of an item session's context values, by name and by the mode a role writes each
 * by: what an application states of the session its processing reads (`SessionContext`), each
 * closed, so a role's insert list names it.
 */
export const sessionContextWrites = {
  SessionContext: "insert",
} as const;

export const ledgerOf = (qti: RegistryLevel) => {
  const {
    Attribute,
    BaseType,
    BuiltInVariable,
    DeclarationName,
    Document,
    Grader,
    GraderVersion,
    ItemRefTarget,
    NamedDeclaration,
    NormalMaximum,
    ObjectIdentifier,
    OperatorClass,
    Package,
    RecordedApplication,
    RubricUse,
    RubricVersion,
    TypedDeclarationName,
  } = qti.relations;
  const { ItemMode, LateSubmission, MaxTime, TestPart, TestRoot } = qti.relations;

  /**
   * QTI's typed item variables (§2.2.2): every variable an item declares with a base type, by its
   * package, the item's `identifier` and the declared identifier, with its cardinality, its base
   * type and the kind of declaration: pantry's name views `DeclarationName` and
   * `TypedDeclarationName`, matched as they stand, never their joins restated (`@qti-pie/pantry`'s
   * level `QtiViews`, the one home of the shared views, its name views the one definition of what a
   * name names). A query over pantry's own rows, so nothing copies them: an item's identifier is
   * its root's, and a declared name is one per item (pantry's Item key and Declaration key).
   */
  const declaredVariables = g.query(qti).rule((r) => {
    const { package: pkg, path } = g.v(ObjectIdentifier, "item");
    const { identifier, cardinality, declarationKind } = g.v(DeclarationName, "declaration");
    const { baseType } = g.v(TypedDeclarationName, "typed");

    return r
      .match(ObjectIdentifier, { package: pkg, path })
      .match(DeclarationName, { cardinality, declarationKind, identifier, package: pkg, path })
      .match(TypedDeclarationName, { baseType, identifier, package: pkg, path })
      .find({ baseType, cardinality, declarationKind, identifier, package: pkg, path });
  });

  const ItemVariable = g.derived("ItemVariable", declaredVariables);

  /**
   * An item's built-in session variable, by its name among QTI's (pantry's `BuiltIn` roster), as a
   * declaration of its kind stands (spec reading `processing-identifier-kind`, "a processing
   * element's `identifier` names a variable of the kind the element reads or sets"): its
   * declaration kind and cardinality pantry's installed `BuiltInVariable` gives under the item
   * root, read where the rule runs, so a name pantry holds no row of there names nothing; and its
   * base type, which pantry holds on the host alone (`builtInBaseTypes`), never in a relation a
   * query reads, so the rule states it.
   */
  const builtInVariable =
    (variable: (typeof BuiltIn.handles)[number], baseType: (typeof BaseType.handles)[number]) =>
    (r: g.Rule<typeof qti>) => {
      const { package: pkg, path } = g.v(ObjectIdentifier, "item");
      const { cardinality, declaration } = g.v(BuiltInVariable, "builtIn");

      return r
        .match(ObjectIdentifier, { package: pkg, path })
        .match(Document, { package: pkg, path, rootKind: "qti-assessment-item" })
        .match(BuiltInVariable, { cardinality, declaration, root: "qti-assessment-item", variable })
        .find({
          baseType: BaseType.handle(baseType),
          cardinality,
          declarationKind: declaration,
          identifier: g.Type.literal(QtiIdentifier, variable),
          package: pkg,
          path,
        });
    };

  /**
   * QTI's item session variables: every typed variable an item declares ({@link ItemVariable}'s
   * rows), and its built-in session variables ({@link builtInVariable}): `numAttempts` and
   * `duration`, its built-in responses ("There are two built-in response variables: 'numAttempts'
   * and 'duration'. These are declared implicitly and must not appear in a 'response declaration'",
   * QTI 3.0.1 information model §2.2.2.2; `duration` "a single float that records the accumulated
   * time (in seconds)"), and `completionStatus`, its built-in outcome ("There is one built-in
   * outcome variable, 'completionStatus', that is declared implicitly and must not appear in an
   * outcome declaration", §2.2.2.3, "a single identifier"); each by the item's package and
   * `identifier`, the variable's name, its cardinality, its base type and its declaration kind.
   * What template processing may set, of the kind its rule names. A declared name is never a
   * built-in's: QTI reserves them ("The identifiers of the built-in session variables are
   * reserved", 3.0.1 tables 4.5.1, 5.115.1 and 5.151.1), which pantry's `Declaration not reserved`
   * holds, so a variable is one row.
   */
  const sessionVariables = declaredVariables
    .rule(builtInVariable("numAttempts", "integer"))
    .rule(builtInVariable("duration", "float"))
    .rule(builtInVariable("completionStatus", "identifier"));
  const ItemSessionVariable = g.derived("ItemSessionVariable", sessionVariables);

  /**
   * QTI's record variables: every variable an item declares of cardinality `record`, which has no
   * base type ("Variables with record cardinality have no base-type", QTI 3.0.1 information model,
   * tables 4.5.3, 5.34.3, 5.115.3 and 5.151.3), by its package, the item's `identifier` and the
   * declared identifier, with the kind of declaration: pantry's `DeclarationName` of cardinality
   * `record`.
   */
  const recordVariables = g.query(qti).rule((r) => {
    const { package: pkg, path } = g.v(ObjectIdentifier, "item");
    const { identifier, declarationKind } = g.v(DeclarationName, "declaration");

    return r
      .match(ObjectIdentifier, { package: pkg, path })
      .match(DeclarationName, {
        cardinality: "record",
        declarationKind,
        identifier,
        package: pkg,
        path,
      })
      .find({ declarationKind, identifier, package: pkg, path });
  });
  const ItemRecordVariable = g.derived("ItemRecordVariable", recordVariables);

  /**
   * Every variable an item's session holds, by its package, the item's `identifier` and the
   * variable's name, with the kind of its declaration: a typed one or a built-in
   * ({@link ItemSessionVariable}'s rows) and a record ({@link ItemRecordVariable}'s). What a
   * session's start record is made of (`StartVariable`), a record's among them.
   */
  const SessionVariableName = g.derived(
    "SessionVariableName",
    g
      .query(qti)
      .rule((r) => {
        const { declarationKind, identifier, package: pkg, path } = g.v(sessionVariables, "typed");

        return r
          .match(sessionVariables, { declarationKind, identifier, package: pkg, path })
          .find({ declarationKind, identifier, package: pkg, path });
      })
      .rule((r) => {
        const { declarationKind, identifier, package: pkg, path } = g.v(recordVariables, "record");

        return r
          .match(recordVariables, { declarationKind, identifier, package: pkg, path })
          .find({ declarationKind, identifier, package: pkg, path });
      }),
  );

  /**
   * The elements a delivered test's time limits may stand on, by their place: its root, and its one
   * part (Table 7.40, "Parents: AssessmentItemRef, AssessmentSection, AssessmentTest, TestPart"). A
   * delivered test times at most one of the two, and for a test of one part the two scopes time the
   * same span: "the time limits relate to the durations of all the item sessions plus any other
   * time spent navigating that part of the test" (§2.8.5).
   */
  const timingScopes = g
    .query(qti)
    .rule((r) => {
      const { package: pkg, path, start } = g.v(TestRoot, "timingRoot");

      return r
        .match(TestRoot, { package: pkg, path, start })
        .find({ package: pkg, path, scope: start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = g.v(TestPart, "timingPart");

      return r
        .match(TestPart, { package: pkg, path, start })
        .find({ package: pkg, path, scope: start });
    });

  const TimingScope = g.derived("TimingScope", timingScopes);

  /**
   * The timed parts whose time limits allow late submission, by their test and their place: the
   * `qti-time-limits` whose `max-time` times the part, its own or, in a test of one part, its
   * test's, states `allow-late-submission="true"` (Table 7.40.3: "Default = "false"."). The
   * attribute is the time limits element's, so a test of several parts allows it part by part: one
   * part's late submission is no other part's.
   */
  const lateParts = g
    .query(qti)
    .rule((r) => {
      const { package: pkg, path, start: part } = g.v(TestPart, "lateOwnPart");

      return r
        .match(TestPart, { package: pkg, path, start: part })
        .match(MaxTime, { package: pkg, path, scope: part })
        .match(LateSubmission, { package: pkg, path, scope: part })
        .find({ package: pkg, part, path });
    })
    .rule((r) => {
      const { package: pkg, path, start: part } = g.v(TestPart, "lateRootPart");
      const { start: root } = g.v(TestRoot, "lateRoot");

      return r
        .match(TestPart, { package: pkg, path, start: part })
        .match(TestRoot, { package: pkg, path, start: root })
        .match(MaxTime, { package: pkg, path, scope: root })
        .match(LateSubmission, { package: pkg, path, scope: root })
        .find({ package: pkg, part, path });
    });

  /**
   * {@link lateParts} stored: a test's content, known once its package is published, which the
   * learner part's judge reads at every timed response's and presentation's COMMIT ("Response in
   * time", "Presented in time"), so it reads the table, never the time limits again.
   */
  const LatePart = g.derived("LatePart", lateParts);

  /**
   * The item-session control of each member of a test (`#ledger/member-controls.ts`), a test's
   * content, each stored at publication by the sealed Package, so a sitting's every read and law
   * probes them by the member's key, its test and its item ref's place, where each derived every
   * scope, setting and nearest one of the package's members anew:
   *
   * - **MemberControl**: each member's `max-attempts`, `show-feedback`, `show-solution` and
   *   `allow-review` in force, beside its item's package and document, what an item session is
   *   delivered under, read by its test and that item (`#ledger/session-control.ts`
   *   ItemSessionControl).
   * - **IndividualRef**: each item ref of a part whose submission mode is individual, the only refs
   *   whose own control a delivered test admits (`#ledger/delivery.ts` undeliveredTests).
   * - **ValidatedMember**: each individual ref whose `validate-responses` in force is true, whose
   *   answer the grade admits under it (`@qti-pie/processing` gradeAnswer's `validate`, read by
   *   `#ledger/grading/reads.ts`).
   * - **UnlimitedMember**: each individual ref whose `max-attempts` in force is 0, whose item session
   *   takes another attempt after each one (`#ledger/sitting-programs.ts` responseTarget).
   */
  const controls = memberControlsOf(qti);
  const MemberControl = g.derived("MemberControl", controls.memberControls);
  const IndividualRef = g.derived("IndividualRef", controls.individualRefs);
  const ValidatedMember = g.derived("ValidatedMember", controls.validatedMembers);
  const UnlimitedMember = g.derived("UnlimitedMember", controls.unlimitedMembers);

  /**
   * QTI's outcome declarations a candidate sees, by the document's place `(package, path)` and the
   * declaration's `start`, with its identifier and cardinality: every outcome declaration that
   * writes no `view`, and every one whose `view` lists `candidate`. "The intended audience for an
   * outcome variable can be set with the view attribute. If no view is specified the outcome is
   * treated as relevant to all views." (QTI 3.0.1 information model, Table 4.5.4); its value space
   * is "A list from an enumerated value set of: { author | candidate | proctor | scorer |
   * testConstructor | tutor }", the XSD's `xs:list` of `ViewEnumDType`, so its tokens are its
   * audiences (`r.tokens`). The two rules are disjoint by whether the declaration writes a `view`.
   */
  const candidateOutcomes = g
    .query(qti)
    .rule((r) => {
      const {
        package: pkg,
        path,
        start,
        identifier,
        cardinality,
      } = g.v(DeclarationName, "declaration");

      return r
        .match(DeclarationName, {
          cardinality,
          declarationKind: "qti-outcome-declaration",
          identifier,
          package: pkg,
          path,
          start,
        })
        .where(r.not(Attribute, { name: "view", package: pkg, path, start }))
        .find({ cardinality, identifier, package: pkg, path, start });
    })
    .rule((r) => {
      const {
        package: pkg,
        path,
        start,
        identifier,
        cardinality,
      } = g.v(DeclarationName, "declaration");
      const { value: view } = g.v(Attribute, "view");

      return r
        .match(DeclarationName, {
          cardinality,
          declarationKind: "qti-outcome-declaration",
          identifier,
          package: pkg,
          path,
          start,
        })
        .match(Attribute, { name: "view", package: pkg, path, start, value: view })
        .match(r.tokens(view), { token: "candidate" })
        .find({ cardinality, identifier, package: pkg, path, start });
    });

  /**
   * The documents whose score a credit reads, by `(package, path)`, with the place of the score's
   * declaration: SCORE declared `single` where a candidate sees it ({@link candidateOutcomes}).
   * "Items that declare a numeric outcome variable representing the candidate's overall performance
   * on the item should use the outcome name 'SCORE' for the variable." (QTI 3.0.1 information
   * model, §2.2.2.3, NOT NORMATIVE). No normative rule types SCORE: §4.5's "SCORE needs to be a
   * float" uses no RFC 2119 keyword (§1.3), so pantry admits a SCORE of any base type, and a credit
   * reads a float SCORE, or an integer one whose double is exact, as its number
   * (`outcomeInForceNumber`). An `external-scored` SCORE is one of them: its value in force is its
   * latest assertion (Table 4.5.10; owner, 2026-11-19), the outcome in force's rule, never this
   * one's.
   */
  const scoreDeclared = g.query(qti).rule((r) => {
    const { package: pkg, path, start } = g.v(candidateOutcomes, "score");

    return r
      .match(candidateOutcomes, {
        cardinality: "single",
        identifier: "SCORE",
        package: pkg,
        path,
        start,
      })
      .find({ package: pkg, path, start });
  });

  /**
   * The documents whose credit's maximum is their MAXSCORE, by `(package, path)`: a score a credit
   * reads ({@link scoreDeclared}) and MAXSCORE declared `single` where a candidate sees it. "Items
   * that declare a maximum score (in multiple response choice interactions, for example) should do
   * so by declaring the 'MAXSCORE' variable." (QTI 3.0.1 information model, §2.2.2.3, NOT
   * NORMATIVE; §4.5's "MAXSCORE needs to be a float" uses no RFC 2119 keyword, so pantry admits a
   * MAXSCORE of any base type, read as SCORE is). The owner's rule's first source (proposal
   * 2026-11-18-grading-in-sql, Decision 3). Disjoint from {@link MaximumNormal}, which a MAXSCORE
   * declaration of any kind excludes; a MAXSCORE of another cardinality or one hidden from the
   * candidate is the document's statement too, so such a document has no credit at all, never
   * `normal-maximum`'s.
   */
  const MaximumOutcome = g.derived(
    "MaximumOutcome",
    g.query(qti).rule((r) => {
      const { package: pkg, path, start } = g.v(scoreDeclared, "score");
      const { start: maximumStart } = g.v(candidateOutcomes, "maximum");

      return r
        .match(scoreDeclared, { package: pkg, path, start })
        .match(candidateOutcomes, {
          cardinality: "single",
          identifier: "MAXSCORE",
          package: pkg,
          path,
          start: maximumStart,
        })
        .find({ package: pkg, path });
    }),
  );

  /**
   * The documents whose credit's maximum is their SCORE's `normal-maximum`, by `(package, path)`,
   * with that maximum: a score a credit reads ({@link scoreDeclared}), no MAXSCORE outcome
   * declaration at all, and a `normal-maximum` on SCORE's declaration, the double pantry's view
   * `NormalMaximum` reads from it (`Text.parseDouble`, XML Schema 1.1's doubleLexicalMap). "The
   * normalMaximum characteristic optionally defines the maximum magnitude of numeric outcome
   * variables, it must be a positive value." (QTI 3.0.1 information model, Table 4.5.7), its data
   * type `NonNegativeDouble`. The owner's rule's second source (proposal 2026-11-18-grading-in-sql,
   * Decision 3). A text that names no double is one pantry's value domain refuses, so the rule
   * holds no row of it; an infinite maximum is one the credit reads as none (`credit`).
   */
  const MaximumNormal = g.derived(
    "MaximumNormal",
    g.query(qti).rule((r) => {
      const { package: pkg, path, start } = g.v(scoreDeclared, "score");
      const { value: maximum } = g.v(NormalMaximum, "normal");

      return r
        .match(scoreDeclared, { package: pkg, path, start })
        .match(NormalMaximum, { package: pkg, path, start, value: maximum })
        .where(
          r.not(NamedDeclaration, {
            declarationKind: "qti-outcome-declaration",
            identifier: "MAXSCORE",
            package: pkg,
            path,
          }),
        )
        .find({ maximum, package: pkg, path });
    }),
  );

  /**
   * A package as the ledger names it: the name it is published under, pantry's.
   */
  const PackageName = Package.fields.package;

  /**
   * An item as the ledger names it in its package: its document's path, pantry's `Document` key
   * with its package, within pantry's EntryPath bound (REPRKEY's scan of every real package: p99.9
   * 88 bytes). QTI makes an item's `identifier` unique nowhere (information model §4.1.1,
   * info:6346: its type `Identifier`, not `UniqueIdentifier`), so two items of one package may
   * share one, and the document is what names one item (SPEC-AUDIT SV-KEY-01).
   */
  const ItemPath = Document.fields.path;

  /**
   * A variable as its item declares it: its declaration's `identifier`, pantry's one QTI identifier
   * type (`QtiIdentifier`), whose byte bound every key over it fits (REPRKEY's scan of every real
   * item: a ledger variable's p99.9 11 bytes).
   */
  const VariableName = QtiIdentifier;

  /**
   * A cell's base type, generated by PostgreSQL from its value's tag (`QtiValue.tag`), never
   * written: an ordinary field a law's containment names, so a value's declared type is held by one
   * foreign key carrying the tag.
   */
  const tagged = (row: { readonly value: Parameters<typeof QtiValue.tag>[0] }) => ({
    baseType: g.generated(g.closedId(BaseType, { except: ["file"] }), QtiValue.tag(row.value)),
  });

  /**
   * A multiple's member's cell: its base type (`tagged`) and `image`, the SHA-256 of its value's
   * identity (`QtiValue.digest`), generated by PostgreSQL and never written, which keys the member,
   * so a multiple holds its distinct values as the cell's one equality tells them apart (`-0` and
   * `0` two values, every NaN one) and a string of any length by 32 bytes.
   */
  const imaged = (row: { readonly value: Parameters<typeof QtiValue.digest>[0] }) => ({
    ...tagged(row),
    image: g.generated(g.sha256, QtiValue.digest(row.value)),
  });

  /**
   * An item session's key's fields: the child, its sitting and the item.
   */
  const sessionFields = {
    child: LearnerId,
    package: PackageName,
    path: ItemPath,
    stage: SittingKey,
  } as const;

  /**
   * A response snapshot's key's fields: its item session's, and the instant it was taken, its
   * clock's.
   */
  const snapshotFields = { ...sessionFields, at: g.instant } as const;
  const snapshotKey = ["child", "stage", "package", "path", "at"] as const;

  /**
   * A snapshot's value's key's fields: its snapshot's, and the variable.
   */
  const snapshotValue = { ...snapshotFields, variable: VariableName } as const;
  const snapshotValueKey = [...snapshotKey, "variable"] as const;

  /**
   * An application's item stage: a sitting that delivers its items as no test's members, each item
   * by the stage's key and the item, with its decision's seed, which the item's template and
   * response processing draw under (`@qti-pie/processing` processingSeed of it). Each item's
   * session is derived
   * (`ItemSession`).
   */
  const ItemStage = named(
    "One seed an item of a stage",
    g.relation(
      "ItemStage",
      {
        child: LearnerId,
        package: PackageName,
        path: ItemPath,
        seed: DecisionSeed,
        stage: SittingKey,
      },
      ["child", "stage", "package", "path"],
    ),
  );
  /**
   * The item-session control an application's decision states for an item stage, by the stage: its
   * `max-attempts`, at least one, and its `show-feedback`, `allow-review`, `show-solution` and
   * `validate-responses` (QTI 3.0.1 Tables 7.19.1 to 7.19.4, 7.19.7), every one stated, none
   * defaulted.
   */
  const StageControl = named(
    "One control a stage",
    g.relation(
      "StageControl",
      {
        allowReview: g.bool,
        child: LearnerId,
        maxAttempts: g.natural,
        showFeedback: g.bool,
        showSolution: g.bool,
        stage: SittingKey,
        validateResponses: g.bool,
      },
      ["child", "stage"],
    ),
  );

  /**
   * The documents a publication compiles, by their key: every item's and every test's, what
   * `@qti-pie/processing`'s `compileItem` and `compileTest` read (`#ledger/publication.ts`).
   */
  const CompiledDocument = g.derived(
    "CompiledDocument",
    g.query(qti).rule((r) => {
      const { package: pkg, path, rootKind } = g.v(Document, "compiled");

      return r
        .match(Document, { package: pkg, path, rootKind })
        .where(r.in(rootKind, compiledRoots))
        .find({ package: pkg, path });
    }),
  );

  /**
   * The compile's verdict on each published item and test, by its document: `compiled`, or the
   * refusal `@qti-pie/processing` gave first ({@link CompileOutcome}). The publishing host compiles
   * every such document of its package and writes this beside the package's rows, in the one
   * transaction that founds it (`#ledger/publication.ts`), so it is keyed by the package and sealed
   * with it ("Package sealed"): a fact of the content, known once it is published and never
   * computed again. What the delivery serves for credit reads it (`#ledger/servable.ts`).
   */
  const CompileVerdict = named(
    "One verdict a document",
    g.relation(
      "CompileVerdict",
      { package: PackageName, path: ItemPath, verdict: g.closedId(CompileOutcome) },
      ["package", "path"],
    ),
  );
  /**
   * Each item ref whose item holds an application of a recorded class (the registry's
   * `RecordedApplication`), by the item ref's element, `(package, path, start)`, in the item ref's
   * own package, whichever package holds its item (pantry's `ItemRefTarget`, spec reading
   * `package-item-ref`). The publish writes it in the transaction that founds the item ref's
   * package (`#ledger/publication.ts`): of an item of the package itself, by a query over the rows
   * its first stratum wrote; of one of another package, as the publish's caller read it before the
   * write (`recordedItemsOf`), since a write that founds a package reads no other's rows. So a
   * delivery's reading of a test's pool items, "a pool item awaits a recorded value"
   * (`#ledger/delivery.ts`), reads the test's own package alone. "Recorded at its item" holds every
   * row to an item ref that names an item here and to its item's application (`RecordedRefItem`,
   * `#ledger/delivery.ts`, a level above, since a derived relation reads only the levels below its
   * own), and "Every recorded item stated" every such item ref to a row.
   */
  const RecordedItemRef = named(
    "Recorded at its item",
    g.relation("RecordedItemRef", { package: PackageName, path: ItemPath, start: g.natural }, [
      "package",
      "path",
      "start",
    ]),
  );

  /**
   * The items that hold an application of a recorded class, by the item's document.
   */
  const recordedItems = g.query(qti).rule((r) => {
    const { package: pkg, path } = g.v(RecordedApplication, "recordedItem");

    return r.match(RecordedApplication, { package: pkg, path }).find({ package: pkg, path });
  });

  /**
   * Each item ref whose item holds an application of a recorded class, by the item ref: what
   * "Every recorded item stated" holds to a {@link RecordedItemRef}. It reads the item's package,
   * another than the item ref's for a `qti-package:` ref, so it is live.
   */
  const RefRecordedItem = g.derived(
    "RefRecordedItem",
    g.query(qti).rule((r) => {
      const { itemPackage, itemPath, package: pkg, path, start } = g.v(ItemRefTarget, "refItem");

      return r
        .match(ItemRefTarget, { itemPackage, itemPath, package: pkg, path, start })
        .match(recordedItems, { package: itemPackage, path: itemPath })
        .find({ package: pkg, path, start });
    }),
  );

  /**
   * {@link recordedItems} as a relation of the ledger level: `RecordedItem (package, path)`, which
   * "Recorded at its item" holds a {@link RecordedItemRef}'s item to.
   */
  const RecordedItem = g.derived("RecordedItem", recordedItems);

  const ResponseSnapshot = named(
    "Snapshot instant",
    g.relation(
      "ResponseSnapshot",
      { ...snapshotFields, kind: g.closedId(SnapshotKind) },
      snapshotKey,
    ),
  );
  /**
   * A snapshot's key over the snapshots of one kind: an attempt's (`attempt`), which every fact of
   * an attempt is contained in, or a save's.
   */
  const snapshotOf = (kind: (typeof SnapshotKind.handles)[number]) =>
    g.on(
      g.select(ResponseSnapshot, (s) => s.eq(s.kind, kind)),
      "child",
      "stage",
      "package",
      "path",
      "at",
    );
  /**
   * An attempt whose response processing ran, with QTI's built-in completion status after it
   * (§2.2.2.3): the one home of `completionStatus`, which no value relation holds. An attempt with
   * none is pending response processing (QTI Results Reporting, Table 2.7.7,
   * `pendingResponseProcessing`): a custom operator awaits its evaluation, or a rubric group a
   * person's value.
   */
  const ProcessedAttempt = named(
    "Snapshot instant",
    g.relation(
      "ProcessedAttempt",
      { ...snapshotFields, completionStatus: g.closedId(CompletionStatus) },
      snapshotKey,
    ),
  );
  /**
   * An attempt that submitted every response at its default in force, posting none (QTI 3.0.1 Table
   * 7.19.6: "all response variables are submitted with their default value or are NULL"): a skip,
   * or a presented member its test's end submits unsaved. Its response processing starts each
   * response at its default (`@qti-pie/processing` startOf: its template-set default, else its
   * declared one, once the attempt is the session's first or later, numAttempts > 0, Table 5.115),
   * and the grader writes the responses it ran with beside its outcomes. An item never presented
   * has no attempt: "the response variable remains NULL and the default value is never used" (Table
   * 5.115).
   */
  const DefaultSubmission = named(
    "Snapshot instant",
    g.relation("DefaultSubmission", snapshotFields, snapshotKey),
  );
  /**
   * A processed attempt's credit, the owner's rule (proposal 2026-11-18-grading-in-sql, Decision 3)
   * as the TypeScript grade computed it from its SCORE and its maximum (D5): its earned and maximum
   * scores and its category, written once, by the grade that processed the attempt. An attempt
   * whose scores say none has no row.
   */
  const AttemptCredit = named(
    "One credit an attempt",
    g.relation(
      "AttemptCredit",
      { ...snapshotFields, earned: QtiFloat, kind: g.closedId(CreditKind), maximum: QtiFloat },
      snapshotKey,
    ),
  );
  /**
   * A processed attempt its grade found unscored (`@qti-pie/processing`'s `unscored` result): every
   * recorded operator place it reached declined, every draw of it, so no reply is left to wait for.
   * No points, never a default 0: its outcomes are NULL but its completion status, and it holds no
   * credit. Written once, by the grade that processed the attempt, from processing's verdict alone;
   * the declines it follows are the attempt's `OperatorDecline` rows. A delivery shows it as
   * unscored.
   */
  const AttemptUnscored = named(
    "One verdict an unscored attempt",
    g.relation("AttemptUnscored", snapshotFields, snapshotKey),
  );
  /**
   * A processed attempt's marks (D5), as its grade computed them against the correct response in
   * force: each value of each response at its place (an ordered's from 0, else 0), its mark, and
   * how many copies of it the mark covers, by the value's identity, so a multiple's distinct values
   * are one row each.
   */
  const AttemptMark = named(
    "One mark a value",
    g.relation.generated(
      "AttemptMark",
      {
        ...snapshotValue,
        copies: g.natural,
        mark: g.closedId(MarkKind),
        place: g.natural,
        value: QtiValue,
      },
      [...snapshotValueKey, "place", "mark", "image"],
      imaged,
    ),
  );
  /**
   * The save an attempt submitted: the instant of a save of the attempt's own item session, whose
   * values are the attempt's responses, so an attempt names its responses and copies none of them.
   * An attempt with none submitted what its own snapshot holds: an answer's values, posted with it,
   * or a default submission's, none ("Submitted save", "Graded its latest save").
   */
  const SubmittedSave = named(
    "One save an attempt",
    g.relation("SubmittedSave", { ...snapshotFields, saved: g.instant }, snapshotKey),
  );
  /**
   * The processed attempt an attempt's grade followed (its `prior`, L4): the instant of the latest
   * processed attempt of its item session when the grade read it, so a grade made on a predecessor
   * another grade has since followed is refused ("Graded on its predecessor"). An attempt graded
   * on no processed attempt is {@link GradedFirst}'s.
   */
  const GradedOn = named(
    "One prior an attempt",
    g.relation("GradedOn", { ...snapshotFields, prior: g.instant }, snapshotKey),
  );
  /**
   * An attempt whose grade followed no processed attempt of its item session: its first processed
   * one, which no earlier processed attempt may precede ("Graded on its predecessor").
   */
  const GradedFirst = named(
    "One prior an attempt",
    g.relation("GradedFirst", snapshotFields, snapshotKey),
  );
  /**
   * The attempt a save's admission read its session at (its `prior`): the instant of its item
   * session's latest attempt when `#ledger/grading/save.ts` admitted the saved values under the
   * values in force that attempt left, so a save whose session took an attempt between its read
   * and its write is refused ("Saved on its session's latest attempt"), answered as stale. A save
   * admitted before any attempt is {@link SavedFirst}'s.
   */
  const SavedOn = named(
    "One admission a save",
    g.relation("SavedOn", { ...snapshotFields, prior: g.instant }, snapshotKey),
  );
  /**
   * A save admitted with no attempt of its item session: under the values in force before the first
   * attempt, which no attempt may precede ("Saved on its session's latest attempt").
   */
  const SavedFirst = named(
    "One admission a save",
    g.relation("SavedFirst", snapshotFields, snapshotKey),
  );
  /**
   * The read a graded attempt's grade was computed from (G5 §3, its proof's `readAt`): the read's
   * instant, the database's, in microseconds, the presented time of the attempt's item session it
   * graded `duration` with, in microseconds, and the digest of the grade's whole input (its proof's
   * `inputDigest`), which a completion's rebuilt input must equal. Every attempt has one ("Graded
   * on a read"), written with it, so a completion of a pending grade grades on the read the pending
   * one did, never on a later one (D4).
   */
  const GradedRead = named(
    "One read an attempt",
    g.relation(
      "GradedRead",
      { ...snapshotFields, duration: g.natural, inputDigest: g.sha256, readAt: g.natural },
      snapshotKey,
    ),
  );
  /**
   * The read a test part's end's grade was computed from, by the part's place (`PartEnd.part`): its
   * instant, in microseconds, and the digest of the grade's whole input, raw: a part's grade
   * (`@qti-pie/processing` gradePart), or, for the test's last part, the sitting's
   * (`gradeSitting`). Every part's end has one ("Ended on a read"), written with it, so a
   * completion of its pending grade rebuilds its input as of that read and its digest must equal
   * this one.
   */
  const EndRead = named(
    "One read an end",
    g.relation(
      "EndRead",
      {
        child: LearnerId,
        inputDigest: g.sha256,
        part: g.natural,
        readAt: g.natural,
        stage: SittingKey,
      },
      ["child", "stage", "part"],
    ),
  );
  /**
   * Each attempt a part's end's grade read as a pending member (an individual part's answer
   * waiting on a demand when the part ended, or, at the sitting's end, any member's attempt still
   * waiting), by the part whose end read it (`part`, its place): what a completion of that grade
   * rebuilds as pending, however many of them complete before it ("Pending at its end").
   */
  const EndPending = named(
    "One pending member an attempt",
    g.relation("EndPending", { ...snapshotFields, part: g.natural }, [...snapshotKey, "part"]),
  );
  /**
   * Each item session's presented time an ended sitting's grade read, in microseconds, its member's
   * `duration` as the test's outcome processing read it: what a completion of the sitting's pending
   * grade reads in place of the time since ("Read of an end").
   */
  const EndDuration = named(
    "One end duration a session",
    g.relation("EndDuration", { ...sessionFields, micros: g.natural }, [
      "child",
      "stage",
      "package",
      "path",
    ]),
  );
  /**
   * A sitting's response snapshot with `given`, the browser's reading of the database's clock when
   * the candidate gave it ({@link BrowserReading}): a response the candidate gave carries it, and
   * the end's attempts none (`#sitting-programs.ts`). The database records it beside its own
   * instant as evidence, and never orders by it, admits a response by it nor holds it to any
   * instant: the database's stamp is the clock (`#delivery.ts` inFlightGraceMicros), and the
   * browser's reads a clock of its own, which shares no order with it.
   */
  const SnapshotGiven = named(
    "Snapshot instant",
    g.relation("SnapshotGiven", { ...snapshotFields, given: BrowserReading }, snapshotKey),
  );

  /**
   * A snapshot's single variable's value, by the variable (a cell, `QtiValue`): one row a variable,
   * NULL no row.
   */
  const SnapshotSingle = named(
    "Single value",
    g.relation.generated(
      "SnapshotSingle",
      { ...snapshotValue, value: QtiValue },
      snapshotValueKey,
      tagged,
    ),
  );
  /**
   * A snapshot's multiple variable's distinct values, each with how many times it occurs, keyed by
   * its value's image.
   */
  const SnapshotMultiple = named(
    "Distinct values",
    g.relation.generated(
      "SnapshotMultiple",
      { ...snapshotValue, count: g.natural, value: QtiValue },
      [...snapshotValueKey, "image"],
      imaged,
    ),
  );
  /**
   * A snapshot's ordered variable's values at their places from 0, gapless.
   */
  const SnapshotOrdered = named(
    "One value a place",
    g.relation.generated(
      "SnapshotOrdered",
      { ...snapshotValue, place: g.natural, value: QtiValue },
      [...snapshotValueKey, "place"],
      tagged,
    ),
  );

  /**
   * A record field's key's fields: its snapshot's value's, and the field's name, a QTI identifier.
   */
  const fielded = { ...snapshotValue, field: QtiIdentifier } as const;
  const fieldedKey = [...snapshotValueKey, "field"] as const;

  /**
   * A record response's field in a snapshot, with its value, each field of its own base type, which
   * no declaration states, so the cell's tag is the field's base type.
   */
  const SnapshotRecord = named(
    "One value a field",
    g.relation.generated("SnapshotRecord", { ...fielded, value: QtiValue }, fieldedKey, tagged),
  );

  /**
   * A test's outcomes after a run of its outcome processing (QTI 3.0.1 information model, Table
   * 5.102, OutcomeProcessing), stored by the transition whose transaction runs it (Bjorn,
   * 2026-11-20: "grading MUST be done in the same database transaction"): the end of the test's
   * last part (`endPartGraded`), and any later write that changes an item outcome it reads, each a
   * new run, never a rewrite, since every run is a function of the item sessions' outcomes in force
   * when it ran ("The values of the test's outcome variables are always reset to their defaults
   * prior to carrying out the instructions described by the outcomeRules", info:37242). The run in
   * force is the latest.
   *
   * - **TestOutcomeRun**: one run, by its sitting and its instant, a clock whose child is the
   *   sitting, stamped by the insert that adds it, so a sitting's runs are ordered as they were
   *   committed.
   * - **TestOutcome**`<Single|Multiple|Ordered|Record>`: the values the run left the test's outcome
   *   variables, by the test's declared identifier, in the relation of the variable's declared
   *   cardinality, each a cell (`QtiValue`) as a snapshot's is. NULL is no row.
   */
  const runFields = { at: g.instant, child: LearnerId, stage: SittingKey } as const;
  const runKey = ["child", "stage", "at"] as const;
  const runValue = { ...runFields, variable: VariableName } as const;
  const runValueKey = ["child", "stage", "at", "variable"] as const satisfies readonly [
    ...typeof runKey,
    "variable",
  ];
  const runFielded = { ...runValue, field: QtiIdentifier } as const;
  const runFieldedKey = [...runValueKey, "field"] as const;

  const TestOutcomeRun = named("Run instant", g.relation("TestOutcomeRun", runFields, runKey));

  /**
   * The value the delivery engine bound for one of a sitting's test context declarations (QTI 3.0.1
   * information model, Table 5.34, ContextDeclaration: "Context variables are typically used to
   * inject the 'context' under which an item or test session is operating"), a fact of the sitting,
   * written once by the application that binds it (the value only it knows: a timed sitting's
   * applied limit, an assignment's grade facts) and read by every run of the sitting's outcome
   * processing, so each run binds the same values: a single value each, its cell's tag the base
   * type its declaration states; no row is a context the engine does not bind, whose declared
   * default stands.
   */
  const contextFields = { child: LearnerId, identifier: VariableName, stage: SittingKey } as const;
  const contextKey = ["child", "stage", "identifier"] as const;
  const SessionContext = named(
    "One context value",
    g.relation.generated(
      "SessionContext",
      { ...contextFields, value: QtiValue },
      contextKey,
      tagged,
    ),
  );
  const TestOutcomeSingle = named(
    "Single value",
    g.relation.generated(
      "TestOutcomeSingle",
      { ...runValue, value: QtiValue },
      runValueKey,
      tagged,
    ),
  );
  const TestOutcomeMultiple = named(
    "Distinct values",
    g.relation.generated(
      "TestOutcomeMultiple",
      { ...runValue, count: g.natural, value: QtiValue },
      [...runValueKey, "image"],
      imaged,
    ),
  );
  const TestOutcomeOrdered = named(
    "One value a place",
    g.relation.generated(
      "TestOutcomeOrdered",
      { ...runValue, place: g.natural, value: QtiValue },
      [...runValueKey, "place"],
      tagged,
    ),
  );
  const TestOutcomeRecord = named(
    "One value a field",
    g.relation.generated(
      "TestOutcomeRecord",
      { ...runFielded, value: QtiValue },
      runFieldedKey,
      tagged,
    ),
  );

  /**
   * An evaluation's key's fields: its attempt's, the operator's place in the item's document, and
   * its clock.
   */
  const evaluationKey = [...snapshotKey, "operator", "evaluated"] as const;

  /**
   * A demand's key's fields: its attempt's, and the operator's place in the item's document.
   */
  const demandKey = [...snapshotKey, "operator"] as const;

  const ApplicationDemand = named(
    "One demand an application",
    g.relation("ApplicationDemand", { ...snapshotFields, operator: g.natural }, demandKey),
  );
  const OperatorEvaluation = named(
    "Evaluation instant",
    g.relation.generated(
      "OperatorEvaluation",
      {
        ...snapshotFields,
        class: g.closedId(OperatorClass),
        evaluated: g.instant,
        grader: g.closedId(GraderVersion),
        operator: g.natural,
        reply: GraderReply,
        request: g.sha256,
      },
      evaluationKey,
      (e) => ({ kind: g.generated(g.closedId(ReplyKind), GraderReply.tag(e.reply)) }),
    ),
  );
  /**
   * Each criterion's level a levels reply judged (`rubric-score`'s), by its evaluation and the
   * criterion: one a criterion of the application's rubric version, within its top (the Delivery
   * level's "Level within its top" and "Every criterion judged").
   */
  const OperatorLevel = named(
    "One level a criterion",
    g.relation(
      "OperatorLevel",
      {
        ...snapshotFields,
        criterion: QtiIdentifier,
        evaluated: g.instant,
        level: g.natural,
        operator: g.natural,
      },
      [...evaluationKey, "criterion"],
    ),
  );
  /**
   * A declined evaluation of a demanded application: the evaluator's call completed and the model
   * declined, with why (`DeclineReason`). An operational fact (a redraw's cue, a cost's tally),
   * never a grade's input: the application stays pending, and the evaluator asks again, each
   * request's decline its own row.
   */
  const OperatorDecline = named(
    "Evaluation instant",
    g.relation(
      "OperatorDecline",
      {
        ...snapshotFields,
        class: g.closedId(OperatorClass),
        evaluated: g.instant,
        grader: g.closedId(GraderVersion),
        operator: g.natural,
        reason: g.closedId(DeclineReason),
        request: g.sha256,
      },
      evaluationKey,
    ),
  );
  const OperatorFeedback = named(
    "Evaluation instant",
    g.relation(
      "OperatorFeedback",
      { ...snapshotFields, evaluated: g.instant, feedback: Feedback, operator: g.natural },
      evaluationKey,
    ),
  );

  /**
   * The rubric version an application the attempt's run demanded grades against (`rubric-score`'s
   * family and version, as the compile resolved them): a fact of the run, which only the grade
   * write stores, beside its demand, a reference to a version its package's publication carried
   * (`RubricUse`), never a copy, so the request's criteria and model and the bound on each level
   * are that version's. An application of an operator that grades against none has no row.
   */
  const ApplicationRubric = named(
    "One rubric a demand",
    g.relation(
      "ApplicationRubric",
      { ...snapshotFields, family: QtiIdentifier, operator: g.natural, version: g.natural },
      demandKey,
    ),
  );

  /**
   * A child's test sessions (`#sittings.ts`): each a stage's, over its item sessions.
   */
  const sittings = sittingTablesOf(qti);

  /**
   * CAT 1.0's registrations of the adaptive sections of the delivered tests, in no unit, a
   * section's writes taking turns at its clock's head and chained by keys
   * (`#ledger/cat/registrations.ts`).
   */
  const catRegistrations = catRegistrationsOf(qti);

  /**
   * The sittings' CAT 1.0 candidate sessions (`#ledger/cat-sessions.ts`): each sitting's passage
   * through one adaptive section of its test.
   */
  const catSessions = catSessionsOf(qti, catRegistrations, sittings.tables);

  /**
   * The variables a snapshot records: its responses and its outcomes.
   */
  const recorded = ["qti-response-declaration", "qti-outcome-declaration"] as const;

  type CardinalityName = "single" | "multiple" | "ordered";

  /**
   * The response or outcome variables an item declares of a cardinality, by its package, the item's
   * `identifier`, the declared identifier and its base type: what a snapshot's value of that
   * cardinality names, the value's generated `baseType` carried in the key, so one containment
   * holds a value to its declaration's cardinality and base type alike.
   */
  const recordedOf = (cardinality: CardinalityName) =>
    g.on(
      g.select(ItemVariable, (i) =>
        i.and([i.eq(i.cardinality, cardinality), i.in(i.declarationKind, recorded)]),
      ),
      "package",
      "path",
      "identifier",
      "baseType",
    );

  /**
   * The learner is the unit, not the sitting: an attempt's key carries no stage, every learner key
   * leads with the child, and a child sits one live test session at a time, so holding the child
   * queues nothing but the child's own calls (the read-committed cutover, 2026-11-23). A sitting's
   * presence windows and part clocks sit in it too, keyed `(child, stage, …)`, so a sign of
   * presence and an end of one sitting take turns; grizzle admits no unit of the sitting beside it,
   * since two units whose headings nest are refused (`docs/grizzle-findings.md`). A rule within
   * the unit is judged by reading the units a write wrote whole ("Unit-local rules are judged
   * whole"), so every law that quantifies over a sitting's windows or stretches is a containment
   * or a row check of stored fields (`#ledger/sittings.ts`), each probed from the rows a write
   * writes: a sign's law checks are its few rows' probes whatever the sitting's history.
   */
  const learnerUnit = g.unit("Learner", { child: LearnerId });

  return g.schema.extend(
    [qti],
    "Ledger",
    [
      QtiValue,
      CompletionStatus,
      ProcessingKind,
      AttemptProcessing,
      SubmissionKind,
      Submission,
      PriorKind,
      PriorGrade,
      SnapshotKind,
      CreditKind,
      MarkKind,
      ItemStage,
      TimingScope,
      LatePart,
      MemberControl,
      IndividualRef,
      ValidatedMember,
      UnlimitedMember,
      StageControl,
      CompileOutcome,
      CompiledDocument,
      CompileVerdict,
      RecordedItemRef,
      RecordedItem,
      RefRecordedItem,
      ResponseSnapshot,
      ProcessedAttempt,
      DefaultSubmission,
      AttemptCredit,
      AttemptUnscored,
      AttemptMark,
      SubmittedSave,
      GradedOn,
      GradedFirst,
      SavedOn,
      SavedFirst,
      GradedRead,
      EndRead,
      EndPending,
      EndDuration,
      SnapshotGiven,
      SnapshotSingle,
      SnapshotMultiple,
      SnapshotOrdered,
      SnapshotRecord,
      SessionContext,
      TestOutcomeRun,
      TestOutcomeSingle,
      TestOutcomeMultiple,
      TestOutcomeOrdered,
      TestOutcomeRecord,
      DeclineReason,
      ApplicationDemand,
      GraderCheck,
      ReplyKind,
      GraderReply,
      OperatorEvaluation,
      OperatorLevel,
      OperatorFeedback,
      OperatorDecline,
      ApplicationRubric,
      sittings.tables.TestSession,
      sittings.tables.TestMoment,
      sittings.tables.TestVisit,
      sittings.tables.TestSuspension,
      sittings.tables.PartBudget,
      sittings.tables.PartUnlimited,
      sittings.tables.TestPresented,
      sittings.tables.SittingFinal,
      sittings.tables.PartEnd,
      sittings.tables.PartClock,
      sittings.tables.PartStretch,
      sittings.tables.Presence,
      sittings.tables.PresenceLatest,
      sittings.tables.PresenceSessionLast,
      sittings.tables.ShuffleRank,
      sittings.tables.MemberPlace,
      SittingStanding,
      PartEndBy,
      PartEndedBy,
      ItemVariable,
      ItemSessionVariable,
      ItemRecordVariable,
      SessionVariableName,
      MaximumOutcome,
      MaximumNormal,
      keyedDigest,
      orderingRank,
      ...catRosters,
      catRegistrations.tables.CatSectionMoment,
      catRegistrations.tables.CatSectionRequest,
      catRegistrations.tables.CatSectionRequestUsagedata,
      catRegistrations.tables.CatSectionRequestMetadata,
      catRegistrations.tables.CatSection,
      catRegistrations.tables.CatSectionRead,
      catRegistrations.tables.CatSectionReadItem,
      catRegistrations.tables.CatSectionReadSection,
      catRegistrations.tables.CatSectionReadUsagedata,
      catRegistrations.tables.CatSectionReadMetadata,
      catRegistrations.tables.CatSectionEnd,
      catRegistrations.tables.CatSectionIncident,
      catRegistrations.tables.CatSectionIncidentStatus,
      catRegistrations.tables.CatSectionIncidentMinor,
      catRegistrations.tables.CatSectionIncidentDescription,
      catRegistrations.tables.CatSectionIncidentInvalid,
      CatView,
      catSessions.tables.CatSessionRequest,
      catSessions.tables.CatSessionPnp,
      catSessions.tables.CatPriorData,
      catSessions.tables.CatSession,
      catSessions.tables.CatStage,
      catSessions.tables.CatStageItem,
      catSessions.tables.CatStageLength,
      catSessions.tables.CatSessionState,
      catSessions.tables.CatSubmission,
      catSessions.tables.CatSubmissionClosing,
      catSessions.tables.CatSubmissionAnswer,
      catSessions.tables.CatSubmissionAttempt,
      catSessions.tables.CatOutcome,
      catSessions.tables.CatOutcomeItem,
      catSessions.tables.CatOutcomeBaseType,
      catSessions.tables.CatOutcomeView,
      catSessions.tables.CatOutcomeInterpretation,
      catSessions.tables.CatOutcomeLongInterpretation,
      catSessions.tables.CatOutcomeNormalMaximum,
      catSessions.tables.CatOutcomeNormalMinimum,
      catSessions.tables.CatOutcomeMasteryValue,
      catSessions.tables.CatOutcomeValue,
      catSessions.tables.CatOutcomeValueField,
      catSessions.tables.CatEngineContext,
      catSessions.tables.CatOutcomeFeeds,
      catSessions.tables.CatOutcomeIgnored,
      catSessions.tables.CatTestOutcomeLatest,
      catSessions.tables.CatItemOutcomeLatest,
      catSessions.tables.CatSessionEnd,
      catSessions.tables.CatSessionAbort,
      catSessions.tables.CatSessionCall,
      catSessions.tables.CatSessionIncident,
      catSessions.tables.CatSessionIncidentStatus,
      catSessions.tables.CatSessionIncidentMinor,
      catSessions.tables.CatSessionIncidentDescription,
      catSessions.tables.CatSessionIncidentInvalid,
    ],
    [
      learnerUnit,
      named(
        "Snapshot of a stored package",
        g.contained(g.on(ResponseSnapshot, "package"), g.on(Package, "package")),
      ),
      named(
        "Compiled at publication",
        g.contained(
          g.on(CompiledDocument, "package", "path"),
          g.on(CompileVerdict, "package", "path"),
        ),
      ),
      named(
        "Recorded at its item",
        g.contained(
          g.on(RecordedItemRef, "package", "path", "start"),
          g.on(ItemRefTarget, "package", "path", "start"),
        ),
      ),
      named(
        "Every recorded item stated",
        g.contained(
          g.on(RefRecordedItem, "package", "path", "start"),
          g.on(RecordedItemRef, "package", "path", "start"),
        ),
      ),
      named(
        "Compiled at publication",
        g.contained(
          g.on(CompileVerdict, "package", "path"),
          g.on(CompiledDocument, "package", "path"),
        ),
      ),
      named(
        "Some attempt",
        g.check("Some_attempt", StageControl, (c) => c.ge(c.maxAttempts, 1n)),
      ),
      named(
        "Item of the content",
        g.contained(g.on(ItemStage, "package", "path"), g.on(ObjectIdentifier, "package", "path")),
      ),
      named(
        "Attempt of an item's mode",
        g.contained(g.on(ProcessedAttempt, "package", "path"), g.on(ItemMode, "package", "path")),
      ),
      named(
        "Given snapshot",
        g.contained(
          g.on(SnapshotGiven, "child", "stage", "package", "path", "at"),
          g.on(ResponseSnapshot, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Processed attempt",
        g.contained(
          g.on(ProcessedAttempt, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Default submission",
        g.contained(
          g.on(DefaultSubmission, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Credit of a processed attempt",
        g.contained(
          g.on(AttemptCredit, "child", "stage", "package", "path", "at"),
          g.on(ProcessedAttempt, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Unscored a processed attempt",
        g.contained(
          g.on(AttemptUnscored, "child", "stage", "package", "path", "at"),
          g.on(ProcessedAttempt, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Marks of a processed attempt",
        g.contained(
          g.on(AttemptMark, "child", "stage", "package", "path", "at"),
          g.on(ProcessedAttempt, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Submitted by an attempt",
        g.contained(
          g.on(SubmittedSave, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Submitted save",
        g.contained(
          g.on(SubmittedSave, "child", "stage", "package", "path", "saved"),
          snapshotOf("save"),
        ),
      ),
      named(
        "Graded after its prior",
        g.contained(
          g.on(GradedOn, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Graded after its prior",
        g.contained(
          g.on(GradedOn, "child", "stage", "package", "path", "prior"),
          g.on(ProcessedAttempt, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Graded after its prior",
        g.contained(
          g.on(GradedFirst, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Admission of a save",
        g.contained(g.on(SavedOn, "child", "stage", "package", "path", "at"), snapshotOf("save")),
      ),
      named(
        "Admission of a save",
        g.contained(
          g.on(SavedOn, "child", "stage", "package", "path", "prior"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Admission of a save",
        g.contained(
          g.on(SavedFirst, "child", "stage", "package", "path", "at"),
          snapshotOf("save"),
        ),
      ),
      named(
        "Read of its attempt",
        g.contained(
          g.on(GradedRead, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Graded on a read",
        g.contained(
          snapshotOf("attempt"),
          g.on(GradedRead, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Read of an end",
        g.contained(
          g.on(EndRead, "child", "stage", "part"),
          g.on(sittings.tables.PartEnd, "child", "stage", "part"),
        ),
      ),
      named(
        "Pending at its end",
        g.contained(
          g.on(EndPending, "child", "stage", "package", "path", "at"),
          g.on(ApplicationDemand, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Pending at its end",
        g.contained(
          g.on(EndPending, "child", "stage", "part"),
          g.on(sittings.tables.PartEnd, "child", "stage", "part"),
        ),
      ),
      named(
        "Ended on a read",
        g.contained(
          g.on(sittings.tables.PartEnd, "child", "stage", "part"),
          g.on(EndRead, "child", "stage", "part"),
        ),
      ),
      named(
        "Read of an end",
        g.contained(
          g.on(EndDuration, "child", "stage"),
          g.on(sittings.tables.PartEnd, "child", "stage"),
        ),
      ),
      named(
        "Value in its header",
        g.contained(
          g.on(SnapshotSingle, "child", "stage", "package", "path", "at"),
          g.on(ResponseSnapshot, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Declared type",
        g.contained(
          g.on(SnapshotSingle, "package", "path", "variable", "baseType"),
          recordedOf("single"),
        ),
      ),
      named(
        "Value in its header",
        g.contained(
          g.on(SnapshotMultiple, "child", "stage", "package", "path", "at"),
          g.on(ResponseSnapshot, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Declared type",
        g.contained(
          g.on(SnapshotMultiple, "package", "path", "variable", "baseType"),
          recordedOf("multiple"),
        ),
      ),
      named(
        "Some occurrence",
        g.check("SomeOccurrence", SnapshotMultiple, (m) => m.ge(m.count, 1n)),
      ),
      named(
        "Value in its header",
        g.contained(
          g.on(SnapshotOrdered, "child", "stage", "package", "path", "at"),
          g.on(ResponseSnapshot, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Declared type",
        g.contained(
          g.on(SnapshotOrdered, "package", "path", "variable", "baseType"),
          recordedOf("ordered"),
        ),
      ),
      named(
        "Ordered gapless",
        g.contained(
          g.on(
            SnapshotOrdered,
            "child",
            "stage",
            "package",
            "path",
            "at",
            "variable",
            g.pred("place"),
          ),
          g.on(SnapshotOrdered, "child", "stage", "package", "path", "at", "variable", "place"),
        ),
      ),
      named(
        "Value in its header",
        g.contained(
          g.on(SnapshotRecord, "child", "stage", "package", "path", "at"),
          g.on(ResponseSnapshot, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Record declared",
        g.contained(
          g.on(SnapshotRecord, "package", "path", "variable"),
          g.on(
            g.select(ItemRecordVariable, (i) => i.in(i.declarationKind, recorded)),
            "package",
            "path",
            "identifier",
          ),
        ),
      ),
      named(
        "Demand of its attempt",
        g.contained(
          g.on(ApplicationDemand, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Demand of an application",
        g.contained(
          g.on(ApplicationDemand, "package", "path", "operator"),
          g.on(RecordedApplication, "package", "path", "start"),
        ),
      ),
      named(
        "Evaluation of a demand",
        g.contained(
          g.on(OperatorEvaluation, "child", "stage", "package", "path", "at", "operator"),
          g.on(ApplicationDemand, "child", "stage", "package", "path", "at", "operator"),
        ),
      ),
      named(
        "Evaluation key",
        g.key(g.on(OperatorEvaluation, "child", "stage", "package", "path", "at", "operator")),
      ),
      named(
        "Evaluation application",
        g.contained(
          g.on(OperatorEvaluation, "package", "path", "operator", "class"),
          g.on(RecordedApplication, "package", "path", "start", "class"),
        ),
      ),
      named(
        "One decline a request",
        g.key(
          g.on(OperatorDecline, "child", "stage", "package", "path", "at", "operator", "request"),
        ),
      ),
      named(
        "Decline of a demand",
        g.contained(
          g.on(OperatorDecline, "child", "stage", "package", "path", "at", "operator"),
          g.on(ApplicationDemand, "child", "stage", "package", "path", "at", "operator"),
        ),
      ),
      named(
        "Decline grader",
        g.check("Decline_grader", OperatorDecline, (d) =>
          d.eq(Grader.at("class", d.grader), d.class),
        ),
      ),
      named(
        "Evaluation grader",
        g.check("Evaluation_grader", OperatorEvaluation, (e) =>
          e.eq(Grader.at("class", e.grader), e.class),
        ),
      ),
      named(
        "Reply feedback",
        g.contained(
          g.on(
            OperatorFeedback,
            "child",
            "stage",
            "package",
            "path",
            "at",
            "operator",
            "evaluated",
          ),
          g.on(
            OperatorEvaluation,
            "child",
            "stage",
            "package",
            "path",
            "at",
            "operator",
            "evaluated",
          ),
        ),
      ),
      named(
        "Rubric of a demand",
        g.contained(
          g.on(ApplicationRubric, "child", "stage", "package", "path", "at", "operator"),
          g.on(ApplicationDemand, "child", "stage", "package", "path", "at", "operator"),
        ),
      ),
      named(
        "Rubric published",
        g.contained(
          g.on(ApplicationRubric, "family", "version"),
          g.on(RubricVersion, "family", "version"),
        ),
      ),
      named(
        "Rubric of its package",
        g.contained(
          g.on(ApplicationRubric, "package", "family", "version"),
          g.on(RubricUse, "package", "family", "version"),
        ),
      ),
      named(
        "Levels of a levels reply",
        g.contained(
          g.on(OperatorLevel, "child", "stage", "package", "path", "at", "operator", "evaluated"),
          g.on(
            g.select(OperatorEvaluation, (e) => e.eq(e.kind, "levels")),
            "child",
            "stage",
            "package",
            "path",
            "at",
            "operator",
            "evaluated",
          ),
        ),
      ),
      named(
        "Run of its test session",
        g.contained(
          g.on(TestOutcomeRun, "child", "stage"),
          g.on(sittings.tables.TestSession, "child", "stage"),
        ),
      ),
      named(
        "Final has its run",
        g.contained(
          g.on(sittings.tables.SittingFinal, "child", "stage"),
          g.on(TestOutcomeRun, "child", "stage"),
        ),
      ),
      named(
        "Session context of its test session",
        g.contained(
          g.on(SessionContext, "child", "stage"),
          g.on(sittings.tables.TestSession, "child", "stage"),
        ),
      ),
      named(
        "Value in its header",
        g.contained(
          g.on(TestOutcomeSingle, "child", "stage", "at"),
          g.on(TestOutcomeRun, "child", "stage", "at"),
        ),
      ),
      named(
        "Value in its header",
        g.contained(
          g.on(TestOutcomeMultiple, "child", "stage", "at"),
          g.on(TestOutcomeRun, "child", "stage", "at"),
        ),
      ),
      named(
        "Some occurrence",
        g.check("SomeOccurrence", TestOutcomeMultiple, (m) => m.ge(m.count, 1n)),
      ),
      named(
        "Value in its header",
        g.contained(
          g.on(TestOutcomeOrdered, "child", "stage", "at"),
          g.on(TestOutcomeRun, "child", "stage", "at"),
        ),
      ),
      named(
        "Ordered gapless",
        g.contained(
          g.on(TestOutcomeOrdered, "child", "stage", "at", "variable", g.pred("place")),
          g.on(TestOutcomeOrdered, "child", "stage", "at", "variable", "place"),
        ),
      ),
      named(
        "Value in its header",
        g.contained(
          g.on(TestOutcomeRecord, "child", "stage", "at"),
          g.on(TestOutcomeRun, "child", "stage", "at"),
        ),
      ),
      ...sittings.laws,
      ...catRegistrations.laws,
      ...catSessions.laws,
      named(
        "Reported attempt processed",
        g.contained(
          g.on(catSessions.tables.CatSubmissionAttempt, "child", "stage", "package", "path", "at"),
          g.on(ProcessedAttempt, "child", "stage", "package", "path", "at"),
        ),
      ),
    ],
  );
};
