import {
  alternatives,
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
  place,
  pred,
  query,
  relation,
  schema,
  select,
  sha256,
  str,
  Type,
  unit,
  v,
} from "@bjornpagen/grizzle";
import type { Rule } from "@bjornpagen/grizzle";
import type { BuiltIn } from "@qti-pie/pantry/grammar/install.ts";
import {
  AttributeName,
  Cardinality,
  DeclarationKind,
  grammar,
  NodeKind,
} from "@qti-pie/pantry/grammar/install.ts";
import { QtiIdentifier, TemplateUri } from "@qti-pie/pantry/qti/limits.ts";
import { publishedTemplates, urisOf } from "@qti-pie/pantry/qti/templates.ts";
import { Option } from "effect";
import { CreditKind } from "#ledger/credit.ts";
import { DeclineReason, EvaluationResult, Feedback } from "#ledger/evaluations.ts";
import {
  AdmissionCode,
  admittedAttributes,
  BodyAttribute,
  BodyNode,
  DeclarationNode,
  declarationParts,
  DocBase,
  DocumentAttribute,
  DocVar,
  gradedAttributes,
  gradingFunctions,
  ProgramNode,
  processingKinds,
  TableBinding,
} from "#ledger/grading.ts";
import { anyText, LearnerId, ScorerId } from "#ledger/keys.ts";
import { named } from "#ledger/laws.ts";
import { memberControlsOf } from "#ledger/member-controls.ts";
import type { RegistryLevel } from "#ledger/registry/levels.ts";
import { customOperators } from "#ledger/registry/operators.ts";
import { QtiFloat, QtiValue } from "#ledger/scalars.ts";
import { BrowserReading, SittingStanding, sittingTablesOf } from "#ledger/sittings.ts";
import { templatePackage } from "#ledger/template-package.ts";

/**
 * QTI's built-in `completionStatus` outcome, which no item declares (QTI 3.0 information model,
 * 4.4.2), by its four values.
 */
export const CompletionStatus = closed.ordered("CompletionStatus", [
  "completed",
  "incomplete",
  "not_attempted",
  "unknown",
]);

/**
 * What a response snapshot is: an attempt, whose response processing ran and ended with the values
 * it holds, or a save, the response values a session holds pending or suspended (QTI's
 * pendingSubmission and suspended states), with no response processing run.
 */
export const SnapshotKind = closed.ordered("SnapshotKind", ["attempt", "save"]);

/**
 * What an item session's template processing set of one variable, each by the rule that sets it
 * (`qti-set-template-value`, `qti-set-correct-response`, `qti-set-default-value`): a template
 * variable's value, a response's correct response, or a response's or an outcome's default.
 */
export const SessionValueKind = closed.ordered("SessionValueKind", [
  "template",
  "correct",
  "default",
]);

/**
 * QTI's two kinds of external scoring, `ExternalScoredEnum` (QTI 3.0.1 information model, Table
 * 8.21): `externalMachine`, "an external scoring system will be used to score the Item", and
 * `human`, "a human must score the Item". The tokens of an outcome declaration's `external-scored`
 * (Table 4.5.10, "Enumerated value set of: { externalMachine | human }", multiplicity [0..1]) and
 * the kind of an outcome's assertion alike, so the kind a declaration admits and the kind an
 * assertion is are one roster, and one law holds them equal. The XSD restricts the attribute to
 * these two enumerations of `xs:string`, whose white space is preserved, so a stored value is one
 * of them as written. QTI states no order between them.
 */
export const ExternalScoring = closed.unordered("ExternalScoring", ["externalMachine", "human"]);

/**
 * The most UTF-8 bytes a registry table's name and a registry word each hold as the machine's text
 * of it (`RegistryTableName.name`, `RegistryWordText.text`): what one B-tree entry leaves each
 * beside the other in the key the grader's run inputs over the registry's tables hold them in,
 * `(identifier, key)` of `table_entry` and `table_value`, stored where their reads are closed and
 * parameter-free; `(class, identifier, role)` of `table_binding` leaves a name more.
 *
 * @limitKind derived
 * @owner PostgreSQL 19's B-tree entry limit (BTMaxItemSize, 2,704 B at 8 kB blocks)
 * @unit UTF-8 bytes
 * @scope one seed table's name or one seed word, in any key or index grizzle builds over a run input
 *   of the registry's tables
 * @constraint the names and words are the roster's own, the registry's seed and a deployment's
 *   (`registryOf`), each a closed constant, so a longer one is refused where the schema compiles,
 *   never at a write: the longest are 28 bytes (a table's name) and 19 bytes (a word), of 14 tables
 *   and 998 words in the registry's seed (`#ledger/registry/seed.ts`, 2026-11-25), 2% of the bound
 * @derivation grizzle's `keyFits` over `(identifier, key)`, two such texts in one entry: the most
 *   each can hold, which `(class, identifier, role)` holds too
 */
const registryTextBytes = 1341;

/**
 * A registry table's name or a registry word as the machine's text of it, of at most
 * {@link registryTextBytes} UTF-8 bytes.
 */
const RegistryText = str.bytes(registryTextBytes, anyText);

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
 * - **ItemSession**: an item a sitting serves, QTI's item session, by its package and item document
 *   and its place `n` among the learner's sessions of that item, which the database stamps one past
 *   the greatest (grizzle's `place`), so the places run gapless from 0 in the order the sessions
 *   were taken; its sitting (`stage`) beside it, at most one per sitting and item, which orders the
 *   sessions a migration numbers. A test names each item document by one item ref: a ref's
 *   identifier "MUST be the same" as its item's (§4.1.1) and is "unique within the test" (§4.2.1),
 *   pantry's "Item ref identifier" and "Structure identifier", so §5.6.5's "A test may refer to the
 *   same item multiple times within a test" has no instance pantry admits.
 * - **ItemSessionValue**: a variable the item session's template processing set at the take, and what
 *   it set (`SessionValueKind`), with its value in the relation of its declared cardinality,
 *   **ItemSessionValue**`<Single|Multiple|Ordered>`: no value row is the NULL template processing
 *   set. A template variable's value is a session fact, drawn once when the session is taken, never
 *   again. Its session is named by its stage, the session's other key, since the call that takes
 *   the session writes its values in the same insert that stamps the session's place, and a place
 *   is stamped only in its own relation, never carried to a row beside it as a stage's instant is.
 * - **StartVariable**: the record an item session begins with (COMPILE-AT-PUBLISH S), each variable
 *   that is no context as the machine's run of the session with no program leaves it, which the
 *   take stores once, beside the session's values, so a read of the session's start is a read by
 *   its key: each outcome at its default in force (a numeric single with none at 0),
 *   `completionStatus` at `unknown`, each template variable at its set or declared value, and each
 *   response NULL. Its value in the relation of its declared cardinality,
 *   **Start**`<Single|Multiple|Ordered>`, and a record's fields in **StartRecord**, each a cell of
 *   its own base type; no value row is NULL. Its session is named by its stage, as a session
 *   value's is, and every item session holds one (ItemSession ⊆ StartVariable): its
 *   `completionStatus` at least.
 * - **SessionSeed**: the seed an item session's template and response processing draw under, by the
 *   session's sitting (`stage`) and item, which its take computes in the database from the take's
 *   seed (the SQL grader's `processingSeed`); every item session holds one (ItemSession ⊆
 *   SessionSeed).
 * - **StageControl**: the item-session control an item stage, a sitting that delivers its items as no
 *   test's members, is delivered under (QTI 3.0.1 §7.19, ItemSessionControl): `maxAttempts`, at
 *   least one ("Some attempt"), whether feedback shows once the session closes (`showFeedback`),
 *   whether the solution does (`showSolution`), and whether responses are validated
 *   (`validateResponses`). An item stage has no test whose scopes state them, so the application's
 *   decision states them, writing this beside the stage's item sessions, and the ledger derives
 *   what each session takes and shows from it (`#ledger/session-control.ts`); a test sitting holds
 *   none, its members' controls being its test's.
 * - **ResponseSnapshot**: the response and outcome values an item session held at an instant, the one
 *   header of its values, of a kind (`SnapshotKind`): an **Attempt**, its arm, or a **Save**, the
 *   response values pending or suspended, no response processing run. An attempt whose response
 *   processing ran is a **ProcessedAttempt**, with QTI's built-in completion status after it; its
 *   outcomes are the SQL grader's, written beside its responses. An attempt that submitted every
 *   response at its default, posting none (a skip, or a presented member its test's end submits
 *   unsaved), is a **DefaultSubmission**: the grader starts its responses at their defaults and
 *   writes them. A snapshot's instant is its clock, stamped by the insert that adds it, greater
 *   than every instant of its session, so a session's snapshots are ordered as they were committed;
 *   its arm and its values hold that instant.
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
 *   application and attempt, which the SQL grader reads, so every invocation of response processing
 *   reads the same value (QTI 3.0.1 ASI §2.11.3: "Operators never effect the values of
 *   itemVariables directly"; ASI §2.5, a delivery engine "must only report the first set of
 *   outcomes produced"): by the attempt's key, the operator's place in the item's document
 *   (`start`) and the instant it was recorded, a clock whose child is the application, so one row
 *   per application and attempt; the operator's class, the grader version that produced it (the
 *   registry's `Grader`, of that class), `request`, the SHA-256 of the exact request body it sent,
 *   32 raw bytes (grizzle's `sha256`), which pins the model, its parameters, the prompt with its
 *   rubric, passage and question, the response and the maximum, and whether the model replied or
 *   declined. It answers a demand: a demanded application with no evaluation is pending (QTI 3.0.1
 *   RR Table 2.7.7, `pendingResponseProcessing`), derived and never stored.
 * - **OperatorReply**, **OperatorFeedback** and **OperatorDecline**: a replied evaluation's record,
 *   `rubric-score`'s fields, its `score` a finite float of zero or more and its `feedback` where
 *   the reply's is no empty string, which is QTI's NULL; a declined one's reason. A declined
 *   evaluation's value is NULL.
 * - **HumanDemand**: a rubric group of an attempt (the registry's `RubricGrader`, every
 *   `rubric-score` application of an item that names one scorer rubric block) whose every
 *   application the attempt's response processing reached declined, with no person's value: a fact
 *   of the grader's run, which only the grade write stores, as it stores ApplicationDemand, so a
 *   person is asked for a group exactly when the processing can go no further without one, and
 *   never while an application it reached is still in flight. A run that demands a person writes no
 *   outcome; the person's value answers it, and the run after it grades the attempt.
 * - **ApplicationMaximum** and **HumanDemandMaximum**: the maximum of each application the run
 *   demanded, its `maximum` operand as the grader evaluated it, the default in force; and the least
 *   of them over a group the run asked a person for. Facts of the run, which only the grade write
 *   stores, so the default in force has one implementation, the grader's, and the laws that bound a
 *   reply and a person's value read no content. No row is NULL.
 * - **HumanOperatorValue** and **HumanOperatorFeedback**: the value a person recorded for a rubric
 *   group the attempt's run asked a person for (HumanDemand), which the grader reads in place of
 *   each of the group's draws: by the attempt's key, the rubric block's `id` and the instant it was
 *   recorded, a clock whose child is the attempt and the group, append-only, the latest the one in
 *   force; the person who scored (`scorer`, a {@link ScorerId}) and the score, a finite float of
 *   zero or more; and the feedback where it is no empty string.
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
 * The relations of a learner's item sessions, by name and by the mode a role writes each by: a
 * take's item sessions and their seeds, the control an item stage's decision states beside them
 * (`StageControl`), and the snapshots and attempts a candidate's responses write, each closed, so
 * a role's insert list names it.
 */
export const sessionWrites = {
  insert: ["ItemSession", "SessionSeed", "StageControl", "ResponseSnapshot", "Attempt"],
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

/**
 * The relations a person's assertion of an outcome writes, by name, for a role's insert list: its
 * header, the person who asserted it, and its value.
 */
export const humanAssertionTables = [
  "OutcomeAssertion",
  "HumanAssertion",
  "AssertedSingle",
] as const;

/**
 * The relations a machine's assertion of an outcome writes, by name, for a role's insert list: its
 * header, the grader version that asserted it, and its value.
 */
export const machineAssertionTables = [
  "OutcomeAssertion",
  "MachineAssertion",
  "AssertedSingle",
] as const;

export const ledgerOf = (qti: RegistryLevel) => {
  const {
    Attribute,
    BaseType,
    BuiltInVariable,
    DeclarationName,
    Document,
    Grader,
    GraderVersion,
    Literal,
    NamedDeclaration,
    NormalMaximum,
    ObjectIdentifier,
    OperatorClass,
    Package,
    RecordedApplication,
    RegistryTable,
    RegistryWord,
    RubricGrader,
    TableRole,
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
   * declaration of its kind stands (spec reading `processing-identifier-kind`, "a processing
   * element's `identifier` names a variable of the kind the element reads or sets"): its
   * declaration kind and cardinality pantry's installed `BuiltInVariable` gives under the item
   * root, read where the rule runs, so a name pantry holds no row of there names nothing; and its
   * base type, which pantry holds on the host alone (`builtInBaseTypes`), never in a relation a
   * query reads, so the rule states it.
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
    baseType: generated(closedId(BaseType), QtiValue.tag(row.value)),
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
   * An item session's key's fields: the child, the item, and its place among the child's sessions
   * of the item.
   */
  const sessionFields = {
    child: LearnerId,
    n: natural,
    package: PackageName,
    path: ItemPath,
  } as const;
  const sessionKey = ["child", "package", "path", "n"] as const;

  /**
   * A response snapshot's key's fields: its item session's, and the instant it was taken, its
   * clock's.
   */
  const snapshotFields = { ...sessionFields, at: instant } as const;
  const snapshotKey = ["child", "package", "path", "n", "at"] as const;

  /**
   * A snapshot's value's key's fields: its snapshot's, and the variable.
   */
  const snapshotValue = { ...snapshotFields, variable: VariableName } as const;
  const snapshotValueKey = [...snapshotKey, "variable"] as const;

  /**
   * An item session's value's key's fields: its item session's by its stage, what template
   * processing set and the variable.
   */
  const sessionValue = {
    child: LearnerId,
    kind: closedId(SessionValueKind),
    package: PackageName,
    path: ItemPath,
    stage: pg.bigint,
    variable: VariableName,
  } as const;
  const sessionValueKey = ["child", "stage", "package", "path", "kind", "variable"] as const;

  const ItemSession = named(
    "Item session place",
    relation(
      "ItemSession",
      { ...sessionFields, n: place.by("stage"), stage: pg.bigint },
      sessionKey,
    ),
  );
  /**
   * The seed an item session's template and response processing draw under, a session fact its take
   * computes in the database from its decision's seed (the machine's `processing_seed`, an
   * HMAC-SHA-256 tag, 32 raw bytes, held in grizzle's `sha256`, the width of every SHA-256 output),
   * by the session's sitting: every take writes one, held by ItemSession ⊆ SessionSeed. A run keys
   * its draw stream by the seed's hex (the machine's `seed_stream_key`), plate's protocol.
   */
  const SessionSeed = named(
    "One seed a session",
    relation(
      "SessionSeed",
      { child: LearnerId, package: PackageName, path: ItemPath, seed: sha256, stage: pg.bigint },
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
        stage: pg.bigint,
        validateResponses: pg.boolean,
      },
      ["child", "stage"],
    ),
  );
  const ResponseSnapshot = named(
    "Snapshot instant",
    relation("ResponseSnapshot", { ...snapshotFields, kind: closedId(SnapshotKind) }, snapshotKey),
  );
  const Attempt = named("Snapshot instant", relation("Attempt", snapshotFields, snapshotKey));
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
   * A response given and not submitted, every one kept: the latest is what a session's responses
   * are now (what the end submits and a reopened item restores), and the ones before it are
   * evidence of how the child worked, which dropping cannot undo. A relation of the current save
   * alone was rejected (2026-11-22): its case was row counts, and load is grizzle's and disk never
   * a concern.
   */
  const Save = named("Snapshot instant", relation("Save", snapshotFields, snapshotKey));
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
  const runFields = { at: instant, child: LearnerId, stage: pg.bigint } as const;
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
  const contextFields = { child: LearnerId, identifier: VariableName, stage: pg.bigint } as const;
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
   * A variable an item session's template processing set at the take, and what it set, whose value
   * rows its cell relations hold, inserted with it.
   */
  const ItemSessionValue = named(
    "Session value once",
    relation("ItemSessionValue", sessionValue, sessionValueKey),
  );

  const ItemSessionValueSingle = named(
    "Single value",
    relation.generated(
      "ItemSessionValueSingle",
      { ...sessionValue, value: QtiValue },
      sessionValueKey,
      tagged,
    ),
  );
  const ItemSessionValueMultiple = named(
    "Distinct values",
    relation.generated(
      "ItemSessionValueMultiple",
      { ...sessionValue, count: natural, value: QtiValue },
      [...sessionValueKey, "image"],
      imaged,
    ),
  );
  const ItemSessionValueOrdered = named(
    "One value a place",
    relation.generated(
      "ItemSessionValueOrdered",
      { ...sessionValue, place: natural, value: QtiValue },
      [...sessionValueKey, "place"],
      tagged,
    ),
  );

  /**
   * A start value's key's fields: its item session's by its stage, as a session value's, since the
   * take that stores the session's values stores its start beside them, and the variable.
   */
  const startValue = {
    child: LearnerId,
    package: PackageName,
    path: ItemPath,
    stage: pg.bigint,
    variable: VariableName,
  } as const;
  const startValueKey = ["child", "stage", "package", "path", "variable"] as const;

  /**
   * A start record field's key's fields: its variable's, and the field.
   */
  const startFielded = { ...startValue, field: QtiIdentifier } as const;
  const startFieldedKey = [...startValueKey, "field"] as const;

  /**
   * A variable of the record an item session begins with (COMPILE-AT-PUBLISH S): every variable
   * that is no context of the machine's run of the session with no program, which its take runs
   * once, beside the session's values, in their stratum (`#ledger/grade.ts` takeValuesOf), whose
   * value rows its cell relations hold, inserted with it; a NULL one has its header and no value
   * row.
   */
  const StartVariable = named(
    "Start variable once",
    relation("StartVariable", startValue, startValueKey),
  );

  const StartSingle = named(
    "Single value",
    relation.generated("StartSingle", { ...startValue, value: QtiValue }, startValueKey, tagged),
  );
  const StartMultiple = named(
    "Distinct values",
    relation.generated(
      "StartMultiple",
      { ...startValue, count: natural, value: QtiValue },
      [...startValueKey, "image"],
      imaged,
    ),
  );
  const StartOrdered = named(
    "One value a place",
    relation.generated(
      "StartOrdered",
      { ...startValue, place: natural, value: QtiValue },
      [...startValueKey, "place"],
      tagged,
    ),
  );
  const StartRecord = named(
    "One value a field",
    relation.generated(
      "StartRecord",
      { ...startFielded, value: QtiValue },
      startFieldedKey,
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
        result: closedId(EvaluationResult),
      },
      evaluationKey,
    ),
  );
  const OperatorReply = named(
    "Evaluation instant",
    relation(
      "OperatorReply",
      { ...snapshotFields, evaluated: instant, operator: natural, score: pg["double precision"] },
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
  const OperatorDecline = named(
    "Evaluation instant",
    relation(
      "OperatorDecline",
      { ...snapshotFields, evaluated: instant, operator: natural, reason: closedId(DeclineReason) },
      evaluationKey,
    ),
  );

  /**
   * A rubric group as the ledger names it: the `id` of the scorer rubric block its applications
   * name, as written.
   */
  const RubricName = Literal.fields.text;

  /**
   * A human demand's key's fields: its attempt's, and the rubric group.
   */
  const humanDemandKey = [...snapshotKey, "rubric"] as const;

  const HumanDemand = named(
    "One human demand a group",
    relation("HumanDemand", { ...snapshotFields, rubric: RubricName }, humanDemandKey),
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
   * The maximum a person's value of a rubric group the attempt's run asked a person for may take:
   * the least of the maxima of the group's applications the run reached; no row is NULL.
   */
  const HumanDemandMaximum = named(
    "One maximum a human demand",
    relation(
      "HumanDemandMaximum",
      { ...snapshotFields, maximum: QtiFloat, rubric: RubricName },
      humanDemandKey,
    ),
  );

  /**
   * A human value's key's fields: its attempt's, the rubric group, and the instant it was recorded.
   */
  const humanKey = [...snapshotKey, "rubric", "asserted"] as const;

  const HumanOperatorValue = named(
    "Human value instant",
    relation(
      "HumanOperatorValue",
      {
        ...snapshotFields,
        asserted: instant,
        rubric: RubricName,
        score: pg["double precision"],
        scorer: ScorerId,
      },
      humanKey,
    ),
  );
  const HumanOperatorFeedback = named(
    "Human value instant",
    relation(
      "HumanOperatorFeedback",
      { ...snapshotFields, asserted: instant, feedback: Feedback, rubric: RubricName },
      humanKey,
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
        i.and(i.eq(i.cardinality, cardinality), i.in(i.declarationKind, recorded)),
      ),
      "package",
      "path",
      "identifier",
      "baseType",
    );

  /**
   * An item session's variables of a cardinality, by its package, the item's `identifier`, the
   * variable's and its base type: what an item session's value of that cardinality names, of the
   * kind its header's law holds, the value's generated `baseType` carried in the key.
   */
  const declaredOf = (cardinality: CardinalityName) =>
    on(
      select(ItemSessionVariable, (i) => i.eq(i.cardinality, cardinality)),
      "package",
      "path",
      "identifier",
      "baseType",
    );

  /**
   * What template processing sets of a variable names an item session variable of the kind its rule
   * sets, as the QTI 3.0.1 information model's TemplateRuleGroup names each rule's target: a
   * template value a template variable (`qti-set-template-value`), a correct response "The response
   * variable to have its correct value set" (table 6.51.5, `qti-set-correct-response`), declared or
   * built in, and a default "The response variable or outcome variable to have its default value
   * set" (table 6.51.4, `qti-set-default-value`), declared or built in.
   */
  const settable = (
    kind: (typeof SessionValueKind.handles)[number],
    declarations: readonly ("qti-template-declaration" | (typeof recorded)[number])[],
  ) =>
    named(
      "Settable kind",
      contained(
        on(
          select(ItemSessionValue, (s) => s.eq(s.kind, kind)),
          "package",
          "path",
          "variable",
        ),
        on(
          select(ItemSessionVariable, (i) => i.in(i.declarationKind, declarations)),
          "package",
          "path",
          "identifier",
        ),
      ),
    );

  /**
   * An outcome's assertion: the value a scorer gave one external-scored outcome of one attempt,
   * after the attempt's response processing ran, at the instant the database stamped it, of one of
   * QTI's two kinds of scorer ({@link ExternalScoring}). QTI 3.0.1 information model, Table 4.5.10,
   * `external-scored`: "This identifies whether or not the value for this outcome is produced by
   * human or by machine scoring"; Results Reporting, Table 2.7.7, `pendingExternalScoring`: "the
   * response processing rules are processed, but the score is NOT final because the
   * 'external-scored' property for the outcome variable was set". Its key is the attempt's value's,
   * `(child, package, item, n, at, variable)`, and `asserted`, a clock whose child is that outcome
   * of that attempt: the assertions of one outcome of one attempt are ordered as they committed,
   * whatever the server's clock reads, and the latest is the one in force (the owner's ruling,
   * 2026-11-19: "append-only, at the database's instant, the latest wins"). No role updates or
   * deletes one: a regrade is a later assertion, and a report's "multiple results for the same
   * instance of an item ... each item result must have a different datestamp" (Results Reporting,
   * Table 2.4.5) reads each as one dated fact.
   *
   * - **OutcomeAssertion**: the header, with its kind, `by`, the declaration's own token, so a law
   *   holds it to the declaration's (the Delivery level's `ExternallyScored`, one containment).
   * - **HumanAssertion**: a `human` assertion's arm, its `scorer`, the person who scored
   *   ({@link ScorerId}: "a human must score the Item", Table 8.21).
   * - **MachineAssertion**: an `externalMachine` assertion's arm, its `grader`, a machine grader at a
   *   version, a handle of the Registry's one roster of machine graders (`GraderVersion`, whose
   *   facts its `Grader` holds), the roster an operator's evaluation names its grader by too ("an
   *   external scoring system will be used to score the Item", Table 8.21). A handle is one grader
   *   at one version, so a new model, prompt or setting is a new handle, and its answers are later
   *   assertions.
   * - **AssertedSingle**: the asserted value, a cell whose tag is the outcome's base type, typed as
   *   an attempt's single is (one cell, `QtiValue`, for both), named by the attempt's value's law
   *   ({@link recordedOf}). No value row asserts NULL ("An item variable may have no value at all,
   *   in which case it is said to have the special value NULL", §2.2.2). An outcome of another
   *   cardinality is not asserted here: its item is admitted and left unserved for credit (the
   *   Delivery level's `ExternallyScored` carries the cardinality), never refused (QTI 3.0
   *   Conformance §3, the lead's J1).
   */
  const assertedFields = { ...snapshotValue, asserted: instant } as const;
  /**
   * An assertion's key: its attempt's value's, `(child, package, path, n, at, variable)`, and its
   * own instant.
   */
  const assertedKey = ["child", "package", "path", "n", "at", "variable", "asserted"] as const;

  const OutcomeAssertion = named(
    "Assertion instant",
    relation("OutcomeAssertion", { ...assertedFields, by: closedId(ExternalScoring) }, assertedKey),
  );
  const HumanAssertion = named(
    "Assertion instant",
    relation("HumanAssertion", { ...assertedFields, scorer: ScorerId }, assertedKey),
  );
  const MachineAssertion = named(
    "Assertion instant",
    relation(
      "MachineAssertion",
      { ...assertedFields, grader: closedId(GraderVersion) },
      assertedKey,
    ),
  );

  const AssertedSingle = named(
    "Single value",
    relation.generated(
      "AssertedSingle",
      { ...assertedFields, value: QtiValue },
      assertedKey,
      tagged,
    ),
  );

  /**
   * The relations of outcomes' assertions, in the order the level lists them.
   */
  const assertions = [
    ExternalScoring,
    OutcomeAssertion,
    HumanAssertion,
    MachineAssertion,
    AssertedSingle,
  ] as const;

  /**
   * The laws of outcomes' assertions that read the ledger alone; the one that holds an assertion to
   * its item's declaration reads pantry's views, so the Delivery level states it.
   *
   * - An assertion scores a recorded attempt: "the response processing rules are processed" (Results
   *   Reporting, Table 2.7.7) before an external score is given.
   * - Each assertion has its kind's arm, and only its kind's: a `human` one its Clerk user (Table
   *   8.21, "a human must score the Item"); an `externalMachine` one its grader at a version, the
   *   Registry's (`MachineAssertion`).
   * - Each value belongs to its assertion, and is of its outcome's declared cardinality and base
   *   type, the law an attempt's single is held to ({@link recordedOf}).
   */
  const assertionLaws = [
    named(
      "Assertion of its attempt",
      contained(
        on(OutcomeAssertion, "child", "package", "path", "n", "at"),
        on(Attempt, "child", "package", "path", "n", "at"),
      ),
    ),
    named(
      "Assertion kind",
      alternatives(OutcomeAssertion, "by", ExternalScoring, {
        externalMachine: MachineAssertion,
        human: HumanAssertion,
      }),
    ),
    named(
      "Value in its header",
      contained(
        on(AssertedSingle, "child", "package", "path", "n", "at", "variable", "asserted"),
        on(OutcomeAssertion, "child", "package", "path", "n", "at", "variable", "asserted"),
      ),
    ),
    named(
      "Declared type",
      contained(
        on(AssertedSingle, "package", "path", "variable", "baseType"),
        recordedOf("single"),
      ),
    ),
  ] as const;

  /**
   * The machine's tokens for the facts of pantry a statement passes the SQL grader
   * (`#ledger/grading.ts`'s flat entry): each a closed relation from a roster of pantry's to the
   * token its heading's field holds, its rows the machine's own lists, so a node, an attribute or a
   * declaration's type crosses as the text the machine reads, and one the machine reads none of
   * crosses as no row. grizzle has no term for a closed id's name (W1, punted from tonight's pin).
   */
  const ProgramNodeKind = closed.relation(
    "ProgramNodeKind",
    { kind: closedId(NodeKind), token: ProgramNode.fields.kind },
    ["kind"],
    processingKinds.map((kind) => ({ kind, token: kind })),
  );
  const DeclarationNodeKind = closed.relation(
    "DeclarationNodeKind",
    { kind: closedId(NodeKind), token: DeclarationNode.fields.kind },
    ["kind"],
    declarationParts.map((kind) => ({ kind, token: kind })),
  );
  const GradedAttributeName = closed.relation(
    "GradedAttributeName",
    { name: closedId(AttributeName), token: DocumentAttribute.fields.name },
    ["name"],
    gradedAttributes.map((name) => ({ name, token: name })),
  );
  /**
   * An item body's element nodes as response admission reads them (`admission_of`'s `body`): every
   * element kind, by its name, the text pantry's roster spells it with; a node that is no element
   * (character data, a comment) crosses as no row.
   */
  const BodyNodeKind = closed.relation(
    "BodyNodeKind",
    { kind: closedId(NodeKind), token: BodyNode.fields.kind },
    ["kind"],
    NodeKind.handles
      .filter((kind) => Option.isSome(grammar.kinds.isElement.lookup({ kind })))
      .map((kind) => ({ kind, token: kind })),
  );
  /**
   * The attributes of the body's elements response admission reads (`admission_of`'s
   * `body_attributes`), the machine's own list.
   */
  const AdmittedAttributeName = closed.relation(
    "AdmittedAttributeName",
    { name: closedId(AttributeName), token: BodyAttribute.fields.name },
    ["name"],
    admittedAttributes.map((name) => ({ name, token: name })),
  );
  /**
   * The attribute each element that holds a value of its declaration's base type writes it in, by
   * the element's kind: a map entry's `map-key` (information model §5.89.1), a match or
   * interpolation table entry's `target-value` (§5.84.2, §5.68.2) and a lookup table's
   * `default-value` (§4.5.13.1). Keyed by the kind, so an element's place names its one value.
   */
  const ValueHolder = closed.relation(
    "ValueHolder",
    { kind: closedId(NodeKind), name: closedId(AttributeName) },
    ["kind"],
    [
      { kind: "qti-interpolation-table", name: "default-value" },
      { kind: "qti-interpolation-table-entry", name: "target-value" },
      { kind: "qti-map-entry", name: "map-key" },
      { kind: "qti-match-table", name: "default-value" },
      { kind: "qti-match-table-entry", name: "target-value" },
    ],
  );
  const CardinalityToken = closed.relation(
    "CardinalityToken",
    { cardinality: closedId(Cardinality), token: DocVar.fields.card },
    ["cardinality"],
    Cardinality.handles.map((cardinality) => ({ cardinality, token: cardinality })),
  );
  /**
   * QTI's completion status as the machine holds it, its built-in outcome's identifier value
   * (`completionStatus`, §2.2.2.3), the text of the cell's identifier arm: what the grade write
   * reads the run's end by, one query for all four.
   */
  const CompletionStatusToken = closed.relation(
    "CompletionStatusToken",
    { status: closedId(CompletionStatus), token: QtiValue.arms.identifier.value },
    ["status"],
    CompletionStatus.handles.map((status) => ({ status, token: status })),
  );
  const BaseTypeToken = closed.relation(
    "BaseTypeToken",
    { baseType: closedId(BaseType), token: DocBase.fields.base },
    ["baseType"],
    BaseType.handles.map((baseType) => ({ baseType, token: baseType })),
  );
  const VariableKindToken = closed.relation(
    "VariableKindToken",
    { declarationKind: closedId(DeclarationKind), token: DocVar.fields.kind },
    ["declarationKind"],
    [
      { declarationKind: "qti-response-declaration", token: "response" },
      { declarationKind: "qti-outcome-declaration", token: "outcome" },
      { declarationKind: "qti-template-declaration", token: "template" },
      { declarationKind: "qti-context-declaration", token: "context" },
    ],
  );
  /**
   * Each registered class the machine implements, by the machine's text of it (`table_binding`'s
   * `class`): the registry's bindings reach the grading statement through it.
   */
  const OperatorClassToken = closed.relation(
    "OperatorClassToken",
    { class: closedId(OperatorClass), token: TableBinding.fields.class },
    ["class"],
    customOperators.flatMap((operator) =>
      OperatorClass.handles.includes(operator.class)
        ? [{ class: operator.class, token: operator.class }]
        : [],
    ),
  );
  /**
   * Each role a primitive reads a seed table in, by the machine's text of it (`table_binding`'s
   * `role`).
   */
  const TableRoleToken = closed.relation(
    "TableRoleToken",
    { role: closedId(TableRole), token: TableBinding.fields.role },
    ["role"],
    TableRole.handles.map((role) => ({ role, token: role })),
  );
  /**
   * Each seed table, by the machine's text of its name (the `identifier` of `table_binding`,
   * `table_entry` and `table_value`).
   */
  const RegistryTableName = closed.relation(
    "RegistryTableName",
    { name: RegistryText, table: closedId(RegistryTable) },
    ["table"],
    RegistryTable.handles.map((table) => ({ name: table, table })),
  );
  /**
   * Each key a seed table holds, by the machine's text of it (the `key` of `table_entry` and
   * `table_value`).
   */
  const RegistryWordText = closed.relation(
    "RegistryWordText",
    { key: closedId(RegistryWord), text: RegistryText },
    ["key"],
    RegistryWord.handles.map((word) => ({ key: word, text: word })),
  );

  /**
   * What an item session's template processing set of a variable, by the machine's token of what
   * the run's value of it holds: a template variable's value its `value`, a correct response its
   * `correct`, a default its `default`.
   */
  const SessionValueHolds = closed.relation(
    "SessionValueHolds",
    { holds: DocVar.fields.holds, kind: closedId(SessionValueKind) },
    ["kind"],
    [
      { holds: "value", kind: "template" },
      { holds: "correct", kind: "correct" },
      { holds: "default", kind: "default" },
    ],
  );

  /**
   * The published response processing templates (spec reading `built-in-templates`, pantry's
   * `publishedTemplates`), whose rules the SQL grader runs where an item's processing names one and
   * holds no rule of its own (§4.6.1, §4.6.2), and each one's document as the reference package
   * stores it (**PublishedTemplateDocument**: `#ledger/template-package.ts`'s package,
   * `<name>.xml`, whose root is the template's `qti-response-processing`), published as any package
   * is: information model §4.6.1, "If a template identifier is given it may be used to locate an
   * externally defined responseProcessing template", and a processor that knows a template "from
   * the template identifier alone" ignores its `template-location` (§4.6.2).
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
      SessionValueKind,
      CreditKind,
      AdmissionCode,
      ItemSession,
      SessionSeed,
      TimingScope,
      LateTest,
      MemberControl,
      IndividualRef,
      ValidatedMember,
      UnlimitedMember,
      StageControl,
      ProgramNodeKind,
      DeclarationNodeKind,
      GradedAttributeName,
      BodyNodeKind,
      AdmittedAttributeName,
      ValueHolder,
      CardinalityToken,
      CompletionStatusToken,
      BaseTypeToken,
      VariableKindToken,
      OperatorClassToken,
      TableRoleToken,
      RegistryTableName,
      RegistryWordText,
      SessionValueHolds,
      PublishedTemplate,
      PublishedTemplateDocument,
      TemplateUriForm,
      PublishedTemplateUri,
      ItemSessionValue,
      ItemSessionValueSingle,
      ItemSessionValueMultiple,
      ItemSessionValueOrdered,
      StartVariable,
      StartSingle,
      StartMultiple,
      StartOrdered,
      StartRecord,
      ResponseSnapshot,
      Attempt,
      ProcessedAttempt,
      DefaultSubmission,
      Save,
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
      EvaluationResult,
      DeclineReason,
      ApplicationDemand,
      OperatorEvaluation,
      OperatorReply,
      OperatorFeedback,
      OperatorDecline,
      HumanDemand,
      ApplicationMaximum,
      HumanDemandMaximum,
      HumanOperatorValue,
      HumanOperatorFeedback,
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
      ItemVariable,
      ItemSessionVariable,
      ItemRecordVariable,
      SessionVariableName,
      MaximumOutcome,
      MaximumNormal,
      ...assertions,
      ...gradingFunctions,
    ],
    [
      /**
       * The learner is the unit, not the sitting: an attempt's key carries no stage, every learner
       * key leads with the child, and a child sits one live test session at a time, so holding the
       * child queues nothing but the child's own calls (the read-committed cutover, 2026-11-23).
       */
      unit("Learner", { child: LearnerId }),
      named("Item session key", key(on(ItemSession, "child", "stage", "package", "path"))),
      named(
        "Some attempt",
        check("Some_attempt", StageControl, (c) => c.ge(c.maxAttempts, 1n)),
      ),
      named(
        "Session seed",
        contained(
          on(ItemSession, "child", "stage", "package", "path"),
          on(SessionSeed, "child", "stage", "package", "path"),
        ),
      ),
      named(
        "Item of the content",
        contained(on(ItemSession, "package", "path"), on(ObjectIdentifier, "package", "path")),
      ),
      named(
        "Value of its session",
        contained(
          on(ItemSessionValue, "child", "stage", "package", "path"),
          on(ItemSession, "child", "stage", "package", "path"),
        ),
      ),
      settable("template", ["qti-template-declaration"]),
      settable("correct", ["qti-response-declaration"]),
      settable("default", recorded),
      named(
        "Value in its header",
        contained(
          on(ItemSessionValueSingle, "child", "stage", "package", "path", "kind", "variable"),
          on(ItemSessionValue, "child", "stage", "package", "path", "kind", "variable"),
        ),
      ),
      named(
        "Declared type",
        contained(
          on(ItemSessionValueSingle, "package", "path", "variable", "baseType"),
          declaredOf("single"),
        ),
      ),
      named(
        "Value in its header",
        contained(
          on(ItemSessionValueMultiple, "child", "stage", "package", "path", "kind", "variable"),
          on(ItemSessionValue, "child", "stage", "package", "path", "kind", "variable"),
        ),
      ),
      named(
        "Declared type",
        contained(
          on(ItemSessionValueMultiple, "package", "path", "variable", "baseType"),
          declaredOf("multiple"),
        ),
      ),
      named(
        "Some occurrence",
        check("SomeOccurrence", ItemSessionValueMultiple, (m) => m.ge(m.count, 1n)),
      ),
      named(
        "Value in its header",
        contained(
          on(ItemSessionValueOrdered, "child", "stage", "package", "path", "kind", "variable"),
          on(ItemSessionValue, "child", "stage", "package", "path", "kind", "variable"),
        ),
      ),
      named(
        "Declared type",
        contained(
          on(ItemSessionValueOrdered, "package", "path", "variable", "baseType"),
          declaredOf("ordered"),
        ),
      ),
      named(
        "Ordered gapless",
        contained(
          on(
            ItemSessionValueOrdered,
            "child",
            "stage",
            "package",
            "path",
            "kind",
            "variable",
            pred("place"),
          ),
          on(
            ItemSessionValueOrdered,
            "child",
            "stage",
            "package",
            "path",
            "kind",
            "variable",
            "place",
          ),
        ),
      ),
      named(
        "Snapshot of its session",
        contained(
          on(ResponseSnapshot, "child", "package", "path", "n"),
          on(ItemSession, "child", "package", "path", "n"),
        ),
      ),
      named(
        "Snapshot kind",
        alternatives(ResponseSnapshot, "kind", SnapshotKind, { attempt: Attempt, save: Save }),
      ),
      named(
        "Given snapshot",
        contained(
          on(SnapshotGiven, "child", "package", "path", "n", "at"),
          on(ResponseSnapshot, "child", "package", "path", "n", "at"),
        ),
      ),
      named(
        "Processed attempt",
        contained(
          on(ProcessedAttempt, "child", "package", "path", "n", "at"),
          on(Attempt, "child", "package", "path", "n", "at"),
        ),
      ),
      named(
        "Default submission",
        contained(
          on(DefaultSubmission, "child", "package", "path", "n", "at"),
          on(Attempt, "child", "package", "path", "n", "at"),
        ),
      ),
      named(
        "Value in its header",
        contained(
          on(SnapshotSingle, "child", "package", "path", "n", "at"),
          on(ResponseSnapshot, "child", "package", "path", "n", "at"),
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
          on(SnapshotMultiple, "child", "package", "path", "n", "at"),
          on(ResponseSnapshot, "child", "package", "path", "n", "at"),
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
          on(SnapshotOrdered, "child", "package", "path", "n", "at"),
          on(ResponseSnapshot, "child", "package", "path", "n", "at"),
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
          on(SnapshotOrdered, "child", "package", "path", "n", "at", "variable", pred("place")),
          on(SnapshotOrdered, "child", "package", "path", "n", "at", "variable", "place"),
        ),
      ),
      named(
        "Value in its header",
        contained(
          on(SnapshotRecord, "child", "package", "path", "n", "at"),
          on(ResponseSnapshot, "child", "package", "path", "n", "at"),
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
        "Start of its session",
        contained(
          on(StartVariable, "child", "stage", "package", "path"),
          on(ItemSession, "child", "stage", "package", "path"),
        ),
      ),
      named(
        "Start of every session",
        contained(
          on(ItemSession, "child", "stage", "package", "path"),
          on(StartVariable, "child", "stage", "package", "path"),
        ),
      ),
      named(
        "Start variable declared",
        contained(
          on(StartVariable, "package", "path", "variable"),
          on(SessionVariableName, "package", "path", "identifier"),
        ),
      ),
      named(
        "Value in its header",
        contained(
          on(StartSingle, "child", "stage", "package", "path", "variable"),
          on(StartVariable, "child", "stage", "package", "path", "variable"),
        ),
      ),
      named(
        "Declared type",
        contained(on(StartSingle, "package", "path", "variable", "baseType"), declaredOf("single")),
      ),
      named(
        "Value in its header",
        contained(
          on(StartMultiple, "child", "stage", "package", "path", "variable"),
          on(StartVariable, "child", "stage", "package", "path", "variable"),
        ),
      ),
      named(
        "Declared type",
        contained(
          on(StartMultiple, "package", "path", "variable", "baseType"),
          declaredOf("multiple"),
        ),
      ),
      named(
        "Some occurrence",
        check("SomeOccurrence", StartMultiple, (m) => m.ge(m.count, 1n)),
      ),
      named(
        "Value in its header",
        contained(
          on(StartOrdered, "child", "stage", "package", "path", "variable"),
          on(StartVariable, "child", "stage", "package", "path", "variable"),
        ),
      ),
      named(
        "Declared type",
        contained(
          on(StartOrdered, "package", "path", "variable", "baseType"),
          declaredOf("ordered"),
        ),
      ),
      named(
        "Ordered gapless",
        contained(
          on(StartOrdered, "child", "stage", "package", "path", "variable", pred("place")),
          on(StartOrdered, "child", "stage", "package", "path", "variable", "place"),
        ),
      ),
      named(
        "Value in its header",
        contained(
          on(StartRecord, "child", "stage", "package", "path", "variable"),
          on(StartVariable, "child", "stage", "package", "path", "variable"),
        ),
      ),
      named(
        "Record declared",
        contained(
          on(StartRecord, "package", "path", "variable"),
          on(ItemRecordVariable, "package", "path", "identifier"),
        ),
      ),
      named(
        "Demand of its attempt",
        contained(
          on(ApplicationDemand, "child", "package", "path", "n", "at"),
          on(Attempt, "child", "package", "path", "n", "at"),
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
          on(OperatorEvaluation, "child", "package", "path", "n", "at", "operator"),
          on(ApplicationDemand, "child", "package", "path", "n", "at", "operator"),
        ),
      ),
      named(
        "Evaluation key",
        key(on(OperatorEvaluation, "child", "package", "path", "n", "at", "operator")),
      ),
      named(
        "Evaluation application",
        contained(
          on(OperatorEvaluation, "package", "path", "operator", "class"),
          on(RecordedApplication, "package", "path", "start", "class"),
        ),
      ),
      named(
        "Evaluation grader",
        check("Evaluation_grader", OperatorEvaluation, (e) =>
          e.eq(Grader.at("class", e.grader), e.class),
        ),
      ),
      named(
        "Evaluation result",
        alternatives(OperatorEvaluation, "result", EvaluationResult, {
          declined: OperatorDecline,
          replied: OperatorReply,
        }),
      ),
      named(
        "Reply score",
        check("Reply_score", OperatorReply, (r) =>
          r.and(r.ge(r.score, 0), r.lt(r.score, Number.POSITIVE_INFINITY)),
        ),
      ),
      named(
        "Reply feedback",
        contained(
          on(OperatorFeedback, "child", "package", "path", "n", "at", "operator", "evaluated"),
          on(OperatorReply, "child", "package", "path", "n", "at", "operator", "evaluated"),
        ),
      ),
      named(
        "Human demand of its attempt",
        contained(
          on(HumanDemand, "child", "package", "path", "n", "at"),
          on(Attempt, "child", "package", "path", "n", "at"),
        ),
      ),
      named(
        "Human demand rubric",
        contained(
          on(HumanDemand, "package", "path", "rubric"),
          on(RubricGrader, "package", "path", "rubric"),
        ),
      ),
      named(
        "Maximum of a demand",
        contained(
          on(ApplicationMaximum, "child", "package", "path", "n", "at", "operator"),
          on(ApplicationDemand, "child", "package", "path", "n", "at", "operator"),
        ),
      ),
      named(
        "Maximum of a human demand",
        contained(
          on(HumanDemandMaximum, "child", "package", "path", "n", "at", "rubric"),
          on(HumanDemand, "child", "package", "path", "n", "at", "rubric"),
        ),
      ),
      named(
        "Value of a human demand",
        contained(
          on(HumanOperatorValue, "child", "package", "path", "n", "at", "rubric"),
          on(HumanDemand, "child", "package", "path", "n", "at", "rubric"),
        ),
      ),
      named(
        "Human score",
        check("Human_score", HumanOperatorValue, (h) =>
          h.and(h.ge(h.score, 0), h.lt(h.score, Number.POSITIVE_INFINITY)),
        ),
      ),
      named(
        "Human feedback",
        contained(
          on(HumanOperatorFeedback, "child", "package", "path", "n", "at", "rubric", "asserted"),
          on(HumanOperatorValue, "child", "package", "path", "n", "at", "rubric", "asserted"),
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
      named(
        "Presented item session",
        contained(
          on(sittings.tables.TestPresented, "child", "stage", "package", "path"),
          on(ItemSession, "child", "stage", "package", "path"),
        ),
      ),
      ...assertionLaws,
    ],
  );
};
