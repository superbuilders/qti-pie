import {
  check,
  closed,
  closedId,
  contained,
  derived,
  generated,
  instant,
  key,
  natural,
  on,
  pg,
  pred,
  query,
  relation,
  schema,
  select,
  sha256,
  Type,
  unit,
  v,
} from "@bjornpagen/grizzle";
import type { Rule } from "@bjornpagen/grizzle";
import type { BuiltIn } from "@qti-pie/pantry/grammar/install.ts";
import type { RefusalCode } from "@qti-pie/processing";
import { QtiIdentifier, TemplateUri } from "@qti-pie/pantry/qti/limits.ts";
import { publishedTemplates, urisOf } from "@qti-pie/pantry/qti/templates.ts";
import { CreditKind } from "#ledger/credit.ts";
import { DeclineReason, Feedback, ReplyScore } from "#ledger/evaluations.ts";
import { DecisionSeed, LearnerId, SittingKey } from "#ledger/keys.ts";
import { named } from "#ledger/laws.ts";
import { keyedDigest, orderingRank } from "#ledger/ordering.ts";
import { memberControlsOf } from "#ledger/member-controls.ts";
import type { RegistryLevel } from "#ledger/registry/levels.ts";
import { QtiFloat, QtiValue } from "#ledger/scalars.ts";
import { BrowserReading, EndedBy, SittingStanding, sittingTablesOf } from "#ledger/sittings.ts";
import { templatePackage } from "#ledger/template-package.ts";

/**
 * QTI's built-in `completionStatus` outcome, which no item declares (QTI 3.0 information model,
 * 4.4.2), by its four values.
 */
/**
 * A mark of a response's value against the correct response in force (D5): right, wrong, or a
 * correct value the response missed.
 */
export const MarkKind = closed.ordered("MarkKind", ["missed", "right", "wrong"]);

export const CompletionStatus = closed.ordered("CompletionStatus", [
  "completed",
  "incomplete",
  "not_attempted",
  "unknown",
]);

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
] as const satisfies readonly RefusalCode[];

/**
 * What compiling a published document gave: `compiled`, its program, or the refusal the compiler
 * gave first ({@link refusalCodes}), a construct the package holds that the evaluator does not
 * take, so the document is stored as written and never served for credit.
 */
export const CompileOutcome = closed.ordered("CompileOutcome", ["compiled", ...refusalCodes]);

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
export const SnapshotKind = closed.ordered("SnapshotKind", ["attempt", "save"]);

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
 *   whether the solution does (`showSolution`), and whether responses are validated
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
 *   processing reaches it with a response (`rubric-score`'s contract: "NULL iff the response is
 *   NULL (no request is made)"), and never where a branch the processing takes passes it by, such
 *   as an essay its own rule finds empty. An operator that only an earlier operator's value lets
 *   the processing reach is demanded by the run after that value is recorded.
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
 *   rubric, passage and question, the response and the maximum, and the model's reply, its `score`,
 *   `rubric-score`'s, a finite float of zero or more (`#ledger/evaluations.ts` ReplyScore). It
 *   answers a demand: a demanded application with no reply is pending (QTI 3.0.1 RR Table 2.7.7,
 *   `pendingResponseProcessing`), derived and never stored, and a completion's grade reads the
 *   reply as the operator's value.
 * - **OperatorDecline**: a declined evaluation, with its reason, one a request: never a grade's
 *   input, so its application stays pending and the evaluator asks again (2026-11-26: an
 *   all-declined essay stays Pending).
 * - **OperatorFeedback**: a replied evaluation's `feedback`, where the reply's is no empty string,
 *   which is QTI's NULL: a row of its own, since a value that may be missing is never an arm's
 *   field.
 * - **ApplicationMaximum**: the maximum of each application the grade demanded, its `maximum` operand
 *   as the grader evaluated it, the default in force: a fact of the grade, which only its write
 *   stores, so the default in force has one implementation, the grader's, and the law that bounds a
 *   reply reads no content. No row is NULL.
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
 * item stage (`ItemStage`), the control its decision states beside it (`StageControl`), and the
 * snapshots and attempts a candidate's responses write, each closed, so a role's insert list names
 * it. An item session and its seed are derived, never written.
 */
export const sessionWrites = {
  insert: ["ItemStage", "StageControl", "ResponseSnapshot"],
  write: [],
} as const;

/**
 * The relations of an item session's context values, by name and by the mode a role writes each
 * by: what an application states of the session its processing reads (`SessionContext`), each
 * closed, so a role's insert list names it.
 */
export const sessionContextWrites = {
  insert: ["SessionContext"],
  write: [],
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
    NamedDeclaration,
    NormalMaximum,
    ObjectIdentifier,
    OperatorClass,
    Package,
    RecordedApplication,
    TypedDeclarationName,
  } = qti.relations;
  const { LateSubmission, TestPart, TestRoot } = qti.relations;

  /**
   * QTI's typed item variables (§2.2.2): every variable an item declares with a base type, by its
   * package, the item's `identifier` and the declared identifier, with its cardinality, its base
   * type and the kind of declaration: pantry's name views `DeclarationName` and
   * `TypedDeclarationName`, matched as they stand, never their joins restated (`@qti-pie/pantry`'s
   * level `QtiViews`, the one home of the shared views, its name views the one definition of what a
   * name names). A query over pantry's own rows, so nothing copies them: an item's identifier is
   * its root's, and a declared name is one per item (pantry's Item key and Declaration key).
   */
  const declaredVariables = query(qti).rule((r) => {
    const { package: pkg, path } = v(ObjectIdentifier, "item");
    const { identifier, cardinality, declarationKind } = v(DeclarationName, "declaration");
    const { baseType } = v(TypedDeclarationName, "typed");

    return r
      .match(ObjectIdentifier, { package: pkg, path })
      .match(DeclarationName, { cardinality, declarationKind, identifier, package: pkg, path })
      .match(TypedDeclarationName, { baseType, identifier, package: pkg, path })
      .find({ baseType, cardinality, declarationKind, identifier, package: pkg, path });
  });

  const ItemVariable = derived("ItemVariable", declaredVariables);

  /**
   * An item's built-in session variable, by its name among QTI's (pantry's `BuiltIn` roster), as a
   * declaration of its kind stands (spec reading 111, "a processing element's `identifier` names a
   * variable of the kind the element reads or sets"): its declaration kind and cardinality pantry's
   * installed `BuiltInVariable` gives under the item root, read where the rule runs, so a name
   * pantry holds no row of there names nothing; and its base type, which pantry holds on the host
   * alone (`builtInBaseTypes`), never in a relation a query reads, so the rule states it.
   */
  const builtInVariable =
    (variable: (typeof BuiltIn.handles)[number], baseType: (typeof BaseType.handles)[number]) =>
    (r: Rule<typeof qti>) => {
      const { package: pkg, path } = v(ObjectIdentifier, "item");
      const { cardinality, declaration } = v(BuiltInVariable, "builtIn");

      return r
        .match(ObjectIdentifier, { package: pkg, path })
        .match(Document, { package: pkg, path, rootKind: "qti-assessment-item" })
        .match(BuiltInVariable, { cardinality, declaration, root: "qti-assessment-item", variable })
        .find({
          baseType: BaseType.handle(baseType),
          cardinality,
          declarationKind: declaration,
          identifier: Type.literal(QtiIdentifier, variable),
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
  const ItemSessionVariable = derived("ItemSessionVariable", sessionVariables);

  /**
   * QTI's record variables: every variable an item declares of cardinality `record`, which has no
   * base type ("Variables with record cardinality have no base-type", QTI 3.0.1 information model,
   * tables 4.5.3, 5.34.3, 5.115.3 and 5.151.3), by its package, the item's `identifier` and the
   * declared identifier, with the kind of declaration: pantry's `DeclarationName` of cardinality
   * `record`.
   */
  const recordVariables = query(qti).rule((r) => {
    const { package: pkg, path } = v(ObjectIdentifier, "item");
    const { identifier, declarationKind } = v(DeclarationName, "declaration");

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
  const ItemRecordVariable = derived("ItemRecordVariable", recordVariables);

  /**
   * Every variable an item's session holds, by its package, the item's `identifier` and the
   * variable's name, with the kind of its declaration: a typed one or a built-in
   * ({@link ItemSessionVariable}'s rows) and a record ({@link ItemRecordVariable}'s). What a
   * session's start record is made of (`StartVariable`), a record's among them.
   */
  const SessionVariableName = derived(
    "SessionVariableName",
    query(qti)
      .rule((r) => {
        const { declarationKind, identifier, package: pkg, path } = v(sessionVariables, "typed");

        return r
          .match(sessionVariables, { declarationKind, identifier, package: pkg, path })
          .find({ declarationKind, identifier, package: pkg, path });
      })
      .rule((r) => {
        const { declarationKind, identifier, package: pkg, path } = v(recordVariables, "record");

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
  const timingScopes = query(qti)
    .rule((r) => {
      const { package: pkg, path, start } = v(TestRoot, "timingRoot");

      return r
        .match(TestRoot, { package: pkg, path, start })
        .find({ package: pkg, path, scope: start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = v(TestPart, "timingPart");

      return r
        .match(TestPart, { package: pkg, path, start })
        .find({ package: pkg, path, scope: start });
    });

  const TimingScope = derived("TimingScope", timingScopes);

  /**
   * The tests whose time limits allow late submission, at their root or their part (Table 7.40.3,
   * default false).
   */
  const lateTests = query(qti).rule((r) => {
    const { package: pkg, path, scope } = v(timingScopes, "lateScope");

    return r
      .match(timingScopes, { package: pkg, path, scope })
      .match(LateSubmission, { package: pkg, path, scope })
      .find({ package: pkg, path });
  });

  /**
   * {@link lateTests} stored: a test's content, known once its package is published, which the
   * learner part's judge reads at every timed response's COMMIT ("Response in time", "Suspended in
   * time"), so it reads the table, never the timing scopes again.
   */
  const LateTest = derived("LateTest", lateTests);

  /**
   * The item-session control of each member of a test (`#ledger/member-controls.ts`), a test's
   * content, each stored at publication by the sealed Package, so a sitting's every read and law
   * probes them by the member's key, its test and its item ref's place, where each derived every
   * scope, setting and nearest one of the package's members anew:
   *
   * - **MemberControl**: each member's `max-attempts`, `show-feedback` and `show-solution` in force,
   *   beside its item's document, what an item session is delivered under, read by its test and
   *   that document (`#ledger/session-control.ts` ItemSessionControl).
   * - **IndividualRef**: each item ref of a part whose submission mode is individual, the only refs
   *   whose own control a delivered test admits (`#ledger/delivery.ts` undeliveredTests).
   * - **ValidatedMember**: each individual ref whose `validate-responses` in force is true, whose
   *   answer is admitted under it (`#ledger/grade.ts` memberAnswerAdmissionOf).
   * - **UnlimitedMember**: each individual ref whose `max-attempts` in force is 0, whose item session
   *   takes another attempt after each one (`#ledger/sitting-programs.ts` responseTarget).
   */
  const controls = memberControlsOf(qti);
  const MemberControl = derived("MemberControl", controls.memberControls);
  const IndividualRef = derived("IndividualRef", controls.individualRefs);
  const ValidatedMember = derived("ValidatedMember", controls.validatedMembers);
  const UnlimitedMember = derived("UnlimitedMember", controls.unlimitedMembers);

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
  const candidateOutcomes = query(qti)
    .rule((r) => {
      const {
        package: pkg,
        path,
        start,
        identifier,
        cardinality,
      } = v(DeclarationName, "declaration");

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
      } = v(DeclarationName, "declaration");
      const { value: view } = v(Attribute, "view");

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
  const scoreDeclared = query(qti).rule((r) => {
    const { package: pkg, path, start } = v(candidateOutcomes, "score");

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
  const MaximumOutcome = derived(
    "MaximumOutcome",
    query(qti).rule((r) => {
      const { package: pkg, path, start } = v(scoreDeclared, "score");
      const { start: maximumStart } = v(candidateOutcomes, "maximum");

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
  const MaximumNormal = derived(
    "MaximumNormal",
    query(qti).rule((r) => {
      const { package: pkg, path, start } = v(scoreDeclared, "score");
      const { value: maximum } = v(NormalMaximum, "normal");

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
    baseType: generated(closedId(BaseType, { except: ["file"] }), QtiValue.tag(row.value)),
  });

  /**
   * A multiple's member's cell: its base type (`tagged`) and `image`, the SHA-256 of its value's
   * identity (`QtiValue.digest`), generated by PostgreSQL and never written, which keys the member,
   * so a multiple holds its distinct values as the cell's one equality tells them apart (`-0` and
   * `0` two values, every NaN one) and a string of any length by 32 bytes.
   */
  const imaged = (row: { readonly value: Parameters<typeof QtiValue.digest>[0] }) => ({
    ...tagged(row),
    image: named("Value digest", generated(sha256, QtiValue.digest(row.value))),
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
  const snapshotFields = { ...sessionFields, at: instant } as const;
  const snapshotKey = ["child", "stage", "package", "path", "at"] as const;

  /**
   * A snapshot's value's key's fields: its snapshot's, and the variable.
   */
  const snapshotValue = { ...snapshotFields, variable: VariableName } as const;
  const snapshotValueKey = [...snapshotKey, "variable"] as const;

  /**
   * An application's item stage: a sitting that delivers its items as no test's members, each item
   * by the stage's key and the item, with its decision's seed, which the item's template and
   * response processing draw under (`SessionSeed`). Each item's session is derived
   * (`ItemSession`).
   */
  const ItemStage = named(
    "One seed an item of a stage",
    relation(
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
   * `max-attempts`, at least one, and its `show-feedback`, `show-solution` and `validate-responses`
   * (QTI 3.0.1 Tables 7.19.1, 7.19.2, 7.19.3, 7.19.7), every one stated, none defaulted.
   */
  const StageControl = named(
    "One control a stage",
    relation(
      "StageControl",
      {
        child: LearnerId,
        maxAttempts: natural,
        showFeedback: pg.boolean,
        showSolution: pg.boolean,
        stage: SittingKey,
        validateResponses: pg.boolean,
      },
      ["child", "stage"],
    ),
  );

  /**
   * The documents a publication compiles, by their key: every item's and every test's, what
   * `@qti-pie/processing`'s `compileItem` and `compileTest` read (`#ledger/publication.ts`).
   */
  const CompiledDocument = derived(
    "CompiledDocument",
    query(qti).rule((r) => {
      const { package: pkg, path, rootKind } = v(Document, "compiled");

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
    relation(
      "CompileVerdict",
      { package: PackageName, path: ItemPath, verdict: closedId(CompileOutcome) },
      ["package", "path"],
    ),
  );
  const ResponseSnapshot = named(
    "Snapshot instant",
    relation("ResponseSnapshot", { ...snapshotFields, kind: closedId(SnapshotKind) }, snapshotKey),
  );
  /**
   * A snapshot's key over the snapshots of one kind: an attempt's (`attempt`), which every fact of
   * an attempt is contained in, or a save's.
   */
  const snapshotOf = (kind: (typeof SnapshotKind.handles)[number]) =>
    on(
      select(ResponseSnapshot, (s) => s.eq(s.kind, kind)),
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
    relation(
      "ProcessedAttempt",
      { ...snapshotFields, completionStatus: closedId(CompletionStatus) },
      snapshotKey,
    ),
  );
  /**
   * An attempt that submitted every response at its default in force, posting none (QTI 3.0.1 Table
   * 7.19.6: "all response variables are submitted with their default value or are NULL"): a skip,
   * or a presented member its test's end submits unsaved. Its response processing starts each
   * response at its default (the machine's start_of: its template-set default, else its declared
   * one, once the attempt is the session's first or later, numAttempts > 0, Table 5.115), and the
   * grader writes the responses it ran with beside its outcomes. An item never presented has no
   * attempt: "the response variable remains NULL and the default value is never used" (Table
   * 5.115).
   */
  const DefaultSubmission = named(
    "Snapshot instant",
    relation("DefaultSubmission", snapshotFields, snapshotKey),
  );
  /**
   * A processed attempt's credit, the owner's rule (proposal 2026-11-18-grading-in-sql, Decision 3)
   * as the TypeScript grade computed it from its SCORE and its maximum (D5): its earned and maximum
   * scores and its category, written once, by the grade that processed the attempt. An attempt
   * whose scores say none has no row.
   */
  const AttemptCredit = named(
    "One credit an attempt",
    relation(
      "AttemptCredit",
      { ...snapshotFields, earned: QtiFloat, kind: closedId(CreditKind), maximum: QtiFloat },
      snapshotKey,
    ),
  );
  /**
   * A processed attempt's marks (D5), as its grade computed them against the correct response in
   * force: each value of each response at its place (an ordered's from 0, else 0), its mark, and
   * how many copies of it the mark covers, by the value's identity, so a multiple's distinct values
   * are one row each.
   */
  const AttemptMark = named(
    "One mark a value",
    relation.generated(
      "AttemptMark",
      {
        ...snapshotValue,
        copies: natural,
        mark: closedId(MarkKind),
        place: natural,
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
    relation("SubmittedSave", { ...snapshotFields, saved: instant }, snapshotKey),
  );
  /**
   * The processed attempt an attempt's grade followed (its `prior`, L4): the instant of the latest
   * processed attempt of its item session when the grade read it, so a grade made on a predecessor
   * another grade has since followed is refused ("Graded on its predecessor"). An attempt graded
   * on no processed attempt is {@link GradedFirst}'s.
   */
  const GradedOn = named(
    "One prior an attempt",
    relation("GradedOn", { ...snapshotFields, prior: instant }, snapshotKey),
  );
  /**
   * An attempt whose grade followed no processed attempt of its item session: its first processed
   * one, which no earlier processed attempt may precede ("Graded on its predecessor").
   */
  const GradedFirst = named(
    "One prior an attempt",
    relation("GradedFirst", snapshotFields, snapshotKey),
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
    relation(
      "GradedRead",
      { ...snapshotFields, duration: natural, inputDigest: sha256, readAt: natural },
      snapshotKey,
    ),
  );
  /**
   * The read an ended sitting's grade was computed from: its instant, in microseconds, and the
   * digest of the grade's whole input, raw. Every end has one ("Ended on a read"), written with it,
   * so a completion of the sitting's pending grade rebuilds its input as of that read and its
   * digest must equal this one.
   */
  const EndRead = named(
    "One read an end",
    relation(
      "EndRead",
      { child: LearnerId, inputDigest: sha256, readAt: natural, stage: SittingKey },
      ["child", "stage"],
    ),
  );
  /**
   * Each attempt an ended sitting's grade read as a pending member (an individual part's answer
   * waiting on a demand when the sitting ended): what a completion of the sitting rebuilds as
   * pending, however many of them complete before it ("Pending at its end").
   */
  const EndPending = named(
    "One pending member an attempt",
    relation("EndPending", snapshotFields, snapshotKey),
  );
  /**
   * Each item session's presented time an ended sitting's grade read, in microseconds, its member's
   * `duration` as the test's outcome processing read it: what a completion of the sitting's pending
   * grade reads in place of the time since ("Read of an end").
   */
  const EndDuration = named(
    "One end duration a session",
    relation("EndDuration", { ...sessionFields, micros: natural }, [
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
    relation("SnapshotGiven", { ...snapshotFields, given: BrowserReading }, snapshotKey),
  );

  /**
   * A snapshot's single variable's value, by the variable (a cell, `QtiValue`): one row a variable,
   * NULL no row.
   */
  const SnapshotSingle = named(
    "Single value",
    relation.generated(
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
    relation.generated(
      "SnapshotMultiple",
      { ...snapshotValue, count: natural, value: QtiValue },
      [...snapshotValueKey, "image"],
      imaged,
    ),
  );
  /**
   * A snapshot's ordered variable's values at their places from 0, gapless.
   */
  const SnapshotOrdered = named(
    "One value a place",
    relation.generated(
      "SnapshotOrdered",
      { ...snapshotValue, place: natural, value: QtiValue },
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
    relation.generated("SnapshotRecord", { ...fielded, value: QtiValue }, fieldedKey, tagged),
  );

  /**
   * A test's outcomes after a run of its outcome processing (QTI 3.0.1 information model, Table
   * 5.102, OutcomeProcessing), stored by the transition whose transaction runs it (Bjorn,
   * 2026-11-20: "grading MUST be done in the same database transaction"): the end of the test's
   * part (`finishTest`), and any later write that changes an item outcome it reads, each a new run,
   * never a rewrite, since every run is a function of the item sessions' outcomes in force when it
   * ran ("The values of the test's outcome variables are always reset to their defaults prior to
   * carrying out the instructions described by the outcomeRules", info:37242). The run in force is
   * the latest.
   *
   * - **TestOutcomeRun**: one run, by its sitting and its instant, a clock whose child is the
   *   sitting, stamped by the insert that adds it, so a sitting's runs are ordered as they were
   *   committed.
   * - **TestOutcome**`<Single|Multiple|Ordered|Record>`: the values the run left the test's outcome
   *   variables, by the test's declared identifier, in the relation of the variable's declared
   *   cardinality, each a cell (`QtiValue`) as a snapshot's is. NULL is no row.
   */
  const runFields = { at: instant, child: LearnerId, stage: SittingKey } as const;
  const runKey = ["child", "stage", "at"] as const;
  const runValue = { ...runFields, variable: VariableName } as const;
  const runValueKey = [...runKey, "variable"] as const;
  const runFielded = { ...runValue, field: QtiIdentifier } as const;
  const runFieldedKey = [...runValueKey, "field"] as const;

  const TestOutcomeRun = named("Run instant", relation("TestOutcomeRun", runFields, runKey));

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
    relation.generated("SessionContext", { ...contextFields, value: QtiValue }, contextKey, tagged),
  );
  const TestOutcomeSingle = named(
    "Single value",
    relation.generated("TestOutcomeSingle", { ...runValue, value: QtiValue }, runValueKey, tagged),
  );
  const TestOutcomeMultiple = named(
    "Distinct values",
    relation.generated(
      "TestOutcomeMultiple",
      { ...runValue, count: natural, value: QtiValue },
      [...runValueKey, "image"],
      imaged,
    ),
  );
  const TestOutcomeOrdered = named(
    "One value a place",
    relation.generated(
      "TestOutcomeOrdered",
      { ...runValue, place: natural, value: QtiValue },
      [...runValueKey, "place"],
      tagged,
    ),
  );
  const TestOutcomeRecord = named(
    "One value a field",
    relation.generated(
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
    relation("ApplicationDemand", { ...snapshotFields, operator: natural }, demandKey),
  );
  const OperatorEvaluation = named(
    "Evaluation instant",
    relation(
      "OperatorEvaluation",
      {
        ...snapshotFields,
        class: closedId(OperatorClass),
        evaluated: instant,
        grader: closedId(GraderVersion),
        operator: natural,
        request: sha256,
        score: ReplyScore,
      },
      evaluationKey,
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
    relation(
      "OperatorDecline",
      {
        ...snapshotFields,
        class: closedId(OperatorClass),
        evaluated: instant,
        grader: closedId(GraderVersion),
        operator: natural,
        reason: closedId(DeclineReason),
        request: sha256,
      },
      evaluationKey,
    ),
  );
  const OperatorFeedback = named(
    "Evaluation instant",
    relation(
      "OperatorFeedback",
      { ...snapshotFields, evaluated: instant, feedback: Feedback, operator: natural },
      evaluationKey,
    ),
  );

  /**
   * The maximum of an application the attempt's run demanded: its `maximum` operand, a
   * `qti-default`, as the grader evaluated it when it reached the application, the default in force
   * (the session's template-set default, else the declared one); no row is NULL. What the
   * evaluator's request carries and a reply is bounded by.
   */
  const ApplicationMaximum = named(
    "One maximum a demand",
    relation(
      "ApplicationMaximum",
      { ...snapshotFields, maximum: QtiFloat, operator: natural },
      demandKey,
    ),
  );

  /**
   * A child's test sessions (`#sittings.ts`): each a stage's, over its item sessions.
   */
  const sittings = sittingTablesOf(qti);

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
    on(
      select(ItemVariable, (i) =>
        i.and([i.eq(i.cardinality, cardinality), i.in(i.declarationKind, recorded)]),
      ),
      "package",
      "path",
      "identifier",
      "baseType",
    );

  /**
   * The published response processing templates (spec reading 51, pantry's `publishedTemplates`),
   * whose rules the SQL grader runs where an item's processing names one and holds no rule of its
   * own (§4.6.1, §4.6.2), and each one's document as the reference package stores it
   * (**PublishedTemplateDocument**: `#ledger/template-package.ts`'s package, `<name>.xml`, whose
   * root is the template's `qti-response-processing`), published as any package is: information
   * model §4.6.1, "If a template identifier is given it may be used to locate an externally defined
   * responseProcessing template", and a processor that knows a template "from the template
   * identifier alone" ignores its `template-location` (§4.6.2).
   */
  const PublishedTemplate = closed.ordered("PublishedTemplate", publishedTemplates);
  const PublishedTemplateDocument = closed.relation(
    "PublishedTemplateDocument",
    {
      package: Package.fields.package,
      path: Document.fields.path,
      template: closedId(PublishedTemplate),
    },
    ["template"],
    publishedTemplates.map((template) => ({
      package: templatePackage,
      path: `${template}.xml`,
      template,
    })),
  );
  /**
   * Each `template` URI that names a published template, by its form: pantry's `urisOf`, each
   * template's four, under either prefix with or without `.xml`, in the order it gives them.
   */
  const TemplateUriForm = closed.ordered("TemplateUriForm", [
    "purl",
    "purlXml",
    "imsglobal",
    "imsglobalXml",
  ]);
  const PublishedTemplateUri = closed.relation(
    "PublishedTemplateUri",
    {
      form: closedId(TemplateUriForm),
      template: closedId(PublishedTemplate),
      uri: TemplateUri,
    },
    ["template", "form"],
    publishedTemplates.flatMap((template) =>
      urisOf([template]).flatMap((uri, at) => {
        const form = TemplateUriForm.handles[at];

        return form === undefined ? [] : [{ form, template, uri }];
      }),
    ),
  );

  return schema.extend(
    [qti],
    "Ledger",
    [
      CompletionStatus,
      SnapshotKind,
      CreditKind,
      MarkKind,
      ItemStage,
      TimingScope,
      LateTest,
      MemberControl,
      IndividualRef,
      ValidatedMember,
      UnlimitedMember,
      StageControl,
      CompileOutcome,
      CompiledDocument,
      CompileVerdict,
      PublishedTemplate,
      PublishedTemplateDocument,
      TemplateUriForm,
      PublishedTemplateUri,
      ResponseSnapshot,
      ProcessedAttempt,
      DefaultSubmission,
      AttemptCredit,
      AttemptMark,
      SubmittedSave,
      GradedOn,
      GradedFirst,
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
      OperatorEvaluation,
      OperatorFeedback,
      OperatorDecline,
      ApplicationMaximum,
      sittings.tables.TestSession,
      sittings.tables.TestMoment,
      sittings.tables.TestVisit,
      sittings.tables.TestSuspension,
      sittings.tables.TestBudget,
      sittings.tables.TestPresented,
      sittings.tables.SittingFinal,
      sittings.tables.TestEnd,
      sittings.tables.Presence,
      sittings.tables.ShuffleRank,
      sittings.tables.MemberPlace,
      SittingStanding,
      EndedBy,
      ItemVariable,
      ItemSessionVariable,
      ItemRecordVariable,
      SessionVariableName,
      MaximumOutcome,
      MaximumNormal,
      keyedDigest,
      orderingRank,
    ],
    [
      /**
       * The learner is the unit, not the sitting: an attempt's key carries no stage, every learner
       * key leads with the child, and a child sits one live test session at a time, so holding the
       * child queues nothing but the child's own calls (the read-committed cutover, 2026-11-23).
       */
      unit("Learner", { child: LearnerId }),
      named(
        "Compiled at publication",
        contained(on(CompiledDocument, "package", "path"), on(CompileVerdict, "package", "path")),
      ),
      named(
        "Compiled at publication",
        contained(on(CompileVerdict, "package", "path"), on(CompiledDocument, "package", "path")),
      ),
      named(
        "Some attempt",
        check("Some_attempt", StageControl, (c) => c.ge(c.maxAttempts, 1n)),
      ),
      named(
        "Item of the content",
        contained(on(ItemStage, "package", "path"), on(ObjectIdentifier, "package", "path")),
      ),
      named(
        "Given snapshot",
        contained(
          on(SnapshotGiven, "child", "stage", "package", "path", "at"),
          on(ResponseSnapshot, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Processed attempt",
        contained(
          on(ProcessedAttempt, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Default submission",
        contained(
          on(DefaultSubmission, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Credit of a processed attempt",
        contained(
          on(AttemptCredit, "child", "stage", "package", "path", "at"),
          on(ProcessedAttempt, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Marks of a processed attempt",
        contained(
          on(AttemptMark, "child", "stage", "package", "path", "at"),
          on(ProcessedAttempt, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Submitted by an attempt",
        contained(
          on(SubmittedSave, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Submitted save",
        contained(
          on(SubmittedSave, "child", "stage", "package", "path", "saved"),
          snapshotOf("save"),
        ),
      ),
      named(
        "Graded after its prior",
        contained(on(GradedOn, "child", "stage", "package", "path", "at"), snapshotOf("attempt")),
      ),
      named(
        "Graded after its prior",
        contained(
          on(GradedOn, "child", "stage", "package", "path", "prior"),
          on(ProcessedAttempt, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Graded after its prior",
        contained(
          on(GradedFirst, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Read of its attempt",
        contained(on(GradedRead, "child", "stage", "package", "path", "at"), snapshotOf("attempt")),
      ),
      named(
        "Graded on a read",
        contained(snapshotOf("attempt"), on(GradedRead, "child", "stage", "package", "path", "at")),
      ),
      named(
        "Read of an end",
        contained(on(EndRead, "child", "stage"), on(sittings.tables.TestEnd, "child", "stage")),
      ),
      named(
        "Pending at its end",
        contained(
          on(EndPending, "child", "stage", "package", "path", "at"),
          on(ApplicationDemand, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Pending at its end",
        contained(on(EndPending, "child", "stage"), on(sittings.tables.TestEnd, "child", "stage")),
      ),
      named(
        "Ended on a read",
        contained(on(sittings.tables.TestEnd, "child", "stage"), on(EndRead, "child", "stage")),
      ),
      named(
        "Read of an end",
        contained(on(EndDuration, "child", "stage"), on(sittings.tables.TestEnd, "child", "stage")),
      ),
      named(
        "Value in its header",
        contained(
          on(SnapshotSingle, "child", "stage", "package", "path", "at"),
          on(ResponseSnapshot, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Declared type",
        contained(
          on(SnapshotSingle, "package", "path", "variable", "baseType"),
          recordedOf("single"),
        ),
      ),
      named(
        "Value in its header",
        contained(
          on(SnapshotMultiple, "child", "stage", "package", "path", "at"),
          on(ResponseSnapshot, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Declared type",
        contained(
          on(SnapshotMultiple, "package", "path", "variable", "baseType"),
          recordedOf("multiple"),
        ),
      ),
      named(
        "Some occurrence",
        check("SomeOccurrence", SnapshotMultiple, (m) => m.ge(m.count, 1n)),
      ),
      named(
        "Value in its header",
        contained(
          on(SnapshotOrdered, "child", "stage", "package", "path", "at"),
          on(ResponseSnapshot, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Declared type",
        contained(
          on(SnapshotOrdered, "package", "path", "variable", "baseType"),
          recordedOf("ordered"),
        ),
      ),
      named(
        "Ordered gapless",
        contained(
          on(SnapshotOrdered, "child", "stage", "package", "path", "at", "variable", pred("place")),
          on(SnapshotOrdered, "child", "stage", "package", "path", "at", "variable", "place"),
        ),
      ),
      named(
        "Value in its header",
        contained(
          on(SnapshotRecord, "child", "stage", "package", "path", "at"),
          on(ResponseSnapshot, "child", "stage", "package", "path", "at"),
        ),
      ),
      named(
        "Record declared",
        contained(
          on(SnapshotRecord, "package", "path", "variable"),
          on(
            select(ItemRecordVariable, (i) => i.in(i.declarationKind, recorded)),
            "package",
            "path",
            "identifier",
          ),
        ),
      ),
      named(
        "Demand of its attempt",
        contained(
          on(ApplicationDemand, "child", "stage", "package", "path", "at"),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Demand of an application",
        contained(
          on(ApplicationDemand, "package", "path", "operator"),
          on(RecordedApplication, "package", "path", "start"),
        ),
      ),
      named(
        "Evaluation of a demand",
        contained(
          on(OperatorEvaluation, "child", "stage", "package", "path", "at", "operator"),
          on(ApplicationDemand, "child", "stage", "package", "path", "at", "operator"),
        ),
      ),
      named(
        "Evaluation key",
        key(on(OperatorEvaluation, "child", "stage", "package", "path", "at", "operator")),
      ),
      named(
        "Evaluation application",
        contained(
          on(OperatorEvaluation, "package", "path", "operator", "class"),
          on(RecordedApplication, "package", "path", "start", "class"),
        ),
      ),
      named(
        "One decline a request",
        key(on(OperatorDecline, "child", "stage", "package", "path", "at", "operator", "request")),
      ),
      named(
        "Decline of a demand",
        contained(
          on(OperatorDecline, "child", "stage", "package", "path", "at", "operator"),
          on(ApplicationDemand, "child", "stage", "package", "path", "at", "operator"),
        ),
      ),
      named(
        "Decline grader",
        check("Decline_grader", OperatorDecline, (d) =>
          d.eq(Grader.at("class", d.grader), d.class),
        ),
      ),
      named(
        "Evaluation grader",
        check("Evaluation_grader", OperatorEvaluation, (e) =>
          e.eq(Grader.at("class", e.grader), e.class),
        ),
      ),
      named(
        "Reply feedback",
        contained(
          on(OperatorFeedback, "child", "stage", "package", "path", "at", "operator", "evaluated"),
          on(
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
        "Maximum of a demand",
        contained(
          on(ApplicationMaximum, "child", "stage", "package", "path", "at", "operator"),
          on(ApplicationDemand, "child", "stage", "package", "path", "at", "operator"),
        ),
      ),
      named(
        "Run of its test session",
        contained(
          on(TestOutcomeRun, "child", "stage"),
          on(sittings.tables.TestSession, "child", "stage"),
        ),
      ),
      named(
        "Session context of its test session",
        contained(
          on(SessionContext, "child", "stage"),
          on(sittings.tables.TestSession, "child", "stage"),
        ),
      ),
      named(
        "Value in its header",
        contained(
          on(TestOutcomeSingle, "child", "stage", "at"),
          on(TestOutcomeRun, "child", "stage", "at"),
        ),
      ),
      named(
        "Value in its header",
        contained(
          on(TestOutcomeMultiple, "child", "stage", "at"),
          on(TestOutcomeRun, "child", "stage", "at"),
        ),
      ),
      named(
        "Some occurrence",
        check("SomeOccurrence", TestOutcomeMultiple, (m) => m.ge(m.count, 1n)),
      ),
      named(
        "Value in its header",
        contained(
          on(TestOutcomeOrdered, "child", "stage", "at"),
          on(TestOutcomeRun, "child", "stage", "at"),
        ),
      ),
      named(
        "Ordered gapless",
        contained(
          on(TestOutcomeOrdered, "child", "stage", "at", "variable", pred("place")),
          on(TestOutcomeOrdered, "child", "stage", "at", "variable", "place"),
        ),
      ),
      named(
        "Value in its header",
        contained(
          on(TestOutcomeRecord, "child", "stage", "at"),
          on(TestOutcomeRun, "child", "stage", "at"),
        ),
      ),
      ...sittings.laws,
    ],
  );
};
