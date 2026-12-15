import * as g from "@bjornpagen/grizzle/schema";
import type { RefusalCode } from "@qti-pie/processing";
import { type Declaration, layerName, levelOver } from "@qti-pie/qti/level.schema.ts";
import { QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts";
import {
  BaseType,
  Cardinality,
  DeclarationKind,
  DocumentRoot,
} from "@qti-pie/qti/qti/rosters.schema.ts";
import { catRegistrationsOf } from "#ledger/cat/registrations.schema.ts";
import { catSessionsOf } from "#ledger/cat-sessions.schema.ts";
import { CreditKind } from "#ledger/credit.schema.ts";
import { DeclineReason, Feedback, GraderReply, ReplyKind } from "#ledger/evaluations.schema.ts";
import { DecisionSeed, SittingKey } from "#ledger/keys.schema.ts";
import { named } from "#ledger/laws.schema.ts";
import { memberControlsOf } from "#ledger/member-controls.schema.ts";
import type { RegistryLevel } from "#ledger/registry/levels.schema.ts";
import { QtiFloat, QtiValue } from "#ledger/scalars.schema.ts";
import { BrowserReading, Instant, sittingTablesOf } from "#ledger/sittings.schema.ts";

export { Instant } from "#ledger/sittings.schema.ts";

/**
 * The UTF-8 bytes a learner's text may hold: the room the ledger's widest learner key,
 * `SnapshotRecord`'s (child, stage, package, path, at, variable, field), leaves it within
 * PostgreSQL's 2704-byte B-tree entry, as grizzle's engine sizes it from the key's other fields at
 * their stored widths (KeySize's `besideRoom`: 2704 less 1901). A type's byte bound is a count tsc
 * must know (`g.TextWithin`), and grizzle's own measure of the room (`g.keyTextBytes`) is one the
 * engine computes, so the count is stated here, once; the engine is its judge, refusing a learner
 * one byte wider at `SnapshotRecord` (GZ0301), which `#ledger/learner-type.test.ts` holds. Every
 * other learner key of the ledger, its sessions and its delivery is narrower.
 */
export const learnerKeyBytes = 803;

/**
 * A learner's type: the application's own, which QTI names nowhere (a candidate is the delivery
 * system's own) and qti-pie never declares, a named refinement over a text whose stated bound is at
 * most {@link learnerKeyBytes} bytes (`g.refinement(name, g.str.matchingWithin(pattern, bytes))`;
 * metis's `TimebackUser`, a OneRoster `sourcedId` of 1 to 255 printable ASCII characters, within
 * 255), so its bytes fit every ledger key that holds it. An application passes it to
 * {@link ledgerOf}, and every learner position of the ledger, each `child` attribute, the Learner
 * lock group's key and each read's `child` parameter, is typed by it, so a learner is nominal: the
 * grader's scope finds the learner's columns by the refinement's name, whatever they are called
 * (`#ledger/grader-access.schema.ts`). A refinement of a text of no stated bound, or of one wider
 * than {@link learnerKeyBytes}, is a tsc error at {@link ledgerOf}.
 */
export type LearnerType = g.Refinement<string, g.Text, string> &
  g.TextWithin<typeof learnerKeyBytes>;

/**
 * The application's learner, given once at its root and read by everything that scopes, pins or
 * types a learner: its type, the layer that declares its session's claims and the mapping from a
 * claim to a learner, the claims record (metis's `Session`), the claim's key in it (`"sub"`), the
 * mapping relation (metis's `ClerkAccount`), and that relation's two columns, the claim's, of the
 * claim's type, and the learner's, of the learner type `L` (another type is a tsc error).
 * {@link ledgerOf} stands the ledger over `layer`, so every program can join the mapping and read
 * the claim; the grader's scope (`#ledger/grader-access.schema.ts`, grizzle's `g.scopeThrough`) and
 * every learner-keyed program's pin read these same values, so the learner a program acts as is the
 * one its session's claim maps to, named nowhere else. A layer above the ledger cannot be given: a
 * layer is built over layers that already exist, and the ledger's is built inside {@link ledgerOf},
 * after this binding.
 */
export interface LearnerBinding<
  L extends LearnerType,
  C extends g.Heading,
  K extends keyof C & string,
  H extends g.Heading,
> {
  /**
   * The learner's type, a named refinement the application declares.
   */
  readonly type: L;
  /**
   * The layer declaring `claims` and `mapping`, which the ledger stands over: a layer holding its
   * relations. Bound by a record of none, so a binding of any layer meets it while
   * {@link AnyLearnerBinding} adds no relation of unknown name to the levels above; a binding's own
   * layer brings its relations, by name, to every level over it.
   */
  readonly layer: g.Layer<string> & g.HoldsRelations<{}>;
  /**
   * The claims the session's token carries.
   */
  readonly claims: g.Claims<C, string>;
  /**
   * The claim the mapping is read at.
   */
  readonly claimKey: K;
  /**
   * The relation mapping a claim to the learner it acts as: a stored one, which grizzle's scope
   * reads by its key.
   */
  readonly mapping: g.Relation<string, H, "insertOnly" | "mutable">;
  /**
   * The mapping's claim column and learner column, read off its row. A method, so a binding at its
   * own heading meets {@link AnyLearnerBinding}.
   *
   * @param row - The mapping's row.
   * @returns Its claim column and its learner column.
   */
  columns(row: g.Row<H>): readonly [g.Field<C[K]["ty"], string>, g.Field<L["ty"], string>];
}

/**
 * Any learner binding: the bound every level factory's learner meets.
 */
export type AnyLearnerBinding = LearnerBinding<LearnerType, g.Heading, string, g.Heading>;

/**
 * The session's learner, pinned, for every learner-keyed program: a rule takes `mapping` as a
 * source (`r.vars({ sessionLearner: pin.mapping }).sessionLearner`), `pin.of(row)` gives the
 * learner and the mapping's bindings, and the atom `r.atom(pin.mapping, bindings)` holds the claim
 * column to the session's claim, so the learner is the one the session's claim maps to and no
 * caller names it (grizzle refuses a scoped program any parameter reaching the learner type). The
 * ledger stands over the binding's layer, so its layer and every one above it reach the mapping;
 * the mapping is handed to rules as a relation of no name their layer's names must hold (`never`),
 * since a level's names are typed by its own record and the binding's mapping is the application's,
 * which no qti-pie level names. grizzle's describe and compile check the reach at run time. The
 * binding's `columns` holds the learner column to the learner type, which a rule's variable row of
 * the widened mapping does not show: the learner is read at that type.
 *
 * @param binding - The application's learner, a level's `learner`.
 * @returns The mapping as a rule's source, and the pin of a variable row of it.
 * @throws Error The mapping's row has no learner column: what the binding's types refuse.
 */
export const learnerPinOf = <B extends AnyLearnerBinding>(binding: B) => {
  const [claimColumn, learnerColumn] = binding.columns(binding.mapping.row);
  const claim = binding.claims.claim[binding.claimKey];
  if (claim === undefined) {
    throw new Error(
      `the learner's claims ${binding.claims.name} have no claim ${binding.claimKey}: give the binding one`,
    );
  }
  /**
   * The mapping as a source of no name a level's names must hold: a rule's atom over a relation of
   * a heading a type parameter holds is not read as itself at the vendored grizzle (210968a6), and
   * callers reach the binding at AnyLearnerBinding, whose mapping's name is no literal of a layer's
   * names. grizzle's N-SURFACE finding (the mapping atom over a generic heading) reads it as itself
   * from next 0fcb3d40, which retires this cast.
   */
  const mapping = binding.mapping as g.Relation<never, g.Heading, g.Mode>;
  const of = (row: {
    readonly [attribute: string]: g.Expr<g.Heading[string]["ty"], string> | undefined;
  }) => {
    const learner = row[learnerColumn.attribute];
    if (learner === undefined) {
      throw new Error(
        `the learner's mapping ${binding.mapping.name} has no column ${learnerColumn.attribute}: give the binding the ` +
          "mapping's own learner column",
      );
    }
    /**
     * The learner is the mapping atom's own variable, which grizzle's lowering holds bound; through
     * the widened row its id is not a literal, so it is typed as reading none, as the mapping is
     * typed as naming none. A binding stating its learner variable at its type (`learnerOf(vars)`)
     * does not retire it at 210968a6: a variable read at a learner of id `string` meets no head or
     * atom its rules project; grizzle next 0fcb3d40's invariant Var binds the learner at its type
     * directly.
     */
    const child = learner as g.Expr<B["type"]["ty"], never>;
    const bindings: { readonly [attribute: string]: g.Expr<g.Heading[string]["ty"], never> } = {
      [claimColumn.attribute]: claim,
      [learnerColumn.attribute]: child,
    };

    return { bindings, child };
  };

  return { mapping, of };
};

/**
 * The read a nested relation's child is (`.nest({ name: (child, outer) => ... })`): rules over its
 * parent's layer `N`, with its parent's parameters `P`. grizzle names it `Read`, unexported, so a
 * module that states a child once for several parents types it from `g.QueryBody`.
 */
export type ChildRead<N extends string, P extends g.ParamSpecs> = Parameters<
  Parameters<ReturnType<g.QueryBody<N, P>["rule"]>["nest"]>[0][string]
>[0];

/**
 * QTI's built-in `completionStatus` outcome, which no item declares (QTI 3.0 information model,
 * 4.4.2), by its four values.
 */
/**
 * A mark of a response's value against the correct response in force (D5): right, wrong, or a
 * correct value the response missed.
 */
export const MarkKind = g.enumeration("MarkKind", ["missed", "right", "wrong"]);

export const CompletionStatus = g.enumeration("CompletionStatus", [
  "completed",
  "incomplete",
  "not_attempted",
  "unknown",
]);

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
] as const satisfies readonly RefusalCode[];

/**
 * What compiling a published document gave: `compiled`, its program, or the refusal the compiler
 * gave first ({@link refusalCodes}), a construct the package holds that the evaluator does not
 * take, so the document is stored as written and never served for credit.
 */
export const CompileOutcome = g.enumeration("CompileOutcome", ["compiled", ...refusalCodes]);

/**
 * What a response snapshot is: an attempt, whose response processing ran and ended with the values
 * it holds, or a save, the response values a session holds pending or suspended (QTI's
 * pendingSubmission and suspended states), with no response processing run.
 */
export const SnapshotKind = g.enumeration("SnapshotKind", ["attempt", "save"]);

/**
 * Where an attempt's response processing stands, the arms of {@link AttemptProcessing}: pending, or
 * processed.
 */
export const ProcessingKind = g.unorderedEnumeration("ProcessingKind", ["pending", "processed"]);

/**
 * Where an attempt's response processing stands, made in a read's head by two rules apart by a
 * negation, never stored: `pending` where no `ProcessedAttempt` holds its key (QTI Results
 * Reporting, Table 2.7.7, `pendingResponseProcessing`: a custom operator awaits its evaluation, or
 * a rubric group a person's value), `processed` with the completion status its processing left
 * (QTI 3.0.1 §2.2.2.3) where one does.
 */
export const AttemptProcessing = g.sum(
  "AttemptProcessing",
  ProcessingKind,
  {
    pending: {},
    processed: { completionStatus: CompletionStatus.one },
  },
  { pending: g.noCheck, processed: g.noCheck },
);

/**
 * What an attempt submitted, the arms of {@link Submission}: a save, every response at its
 * default, or the values posted with it.
 */
export const SubmissionKind = g.unorderedEnumeration("SubmissionKind", [
  "default",
  "posted",
  "save",
]);

/**
 * What an attempt submitted, made in a read's head by three rules, never stored: `save`, the
 * instant of the save it submitted (`SubmittedSave`), whose values are its responses; `default`, a
 * default submission (`DefaultSubmission`, QTI 3.0.1 Table 7.19.6); `posted`, neither, its own
 * snapshot holding the responses posted with it.
 */
export const Submission = g.sum(
  "Submission",
  SubmissionKind,
  {
    default: {},
    posted: {},
    save: { at: Instant },
  },
  { default: g.noCheck, posted: g.noCheck, save: g.noCheck },
);

/**
 * The processed attempt an attempt's grade followed, the arms of {@link PriorGrade}: none, its
 * first, or a processed predecessor.
 */
export const PriorKind = g.unorderedEnumeration("PriorKind", ["after", "first"]);

/**
 * The processed attempt an attempt's grade followed, made in a read's head by two rules, never
 * stored: `first` where `GradedFirst` holds its key, `after` with the predecessor's instant
 * (`GradedOn`'s `prior`) and the completion status its processing left where `GradedOn` does
 * ("One prior an attempt" holds exactly one of the two at a graded attempt).
 */
export const PriorGrade = g.sum(
  "PriorGrade",
  PriorKind,
  {
    after: { at: Instant, completionStatus: CompletionStatus.one },
    first: {},
  },
  { after: g.noCheck, first: g.noCheck },
);

/**
 * QTI 3.0.1's built-in session variables: the responses `numAttempts` and `duration` (information
 * model §2.2.2.2) and the outcome `completionStatus` (§2.2.2.3), each of cardinality single.
 */
type BuiltIn = "completionStatus" | "duration" | "numAttempts";

/**
 * The roots of the documents `@qti-pie/processing` compiles, as pantry's `DocumentRoot` names them:
 * an item's (information model §4.1, AssessmentItem) and a test's (§3.1, AssessmentTest).
 */
export const compiledRoots = [DocumentRoot.value.item, DocumentRoot.value.test] as const;

/**
 * The ledger, `ledger` in PostgreSQL: QTI 3.0.1's session facts, what each learner was served and
 * did, over the QTI content it extends. Every key is the learner (`child`, of the application's own
 * type, `learner`), the sitting the application served them in (`stage`, an opaque key it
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
 *   what each session takes and shows from it (`#ledger/session-control.schema.ts`); a test sitting
 *   holds none, its members' controls being its test's.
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
 *   reference to a version its item applies (`RubricApplied`).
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
 *
 * @param root - The installation's root, which names its layer (`${root}_ledger`).
 * @param qti - The registry's level it stands over.
 * @param learner - The application's learner ({@link LearnerBinding}): its type, which every
 *   learner position of the ledger is typed by, and its session's claim and mapping, whose layer
 *   the ledger stands over and which the level carries up as `learner`.
 * @returns The ledger's level.
 */
export const ledgerOf = <const Root extends string, const Learner extends AnyLearnerBinding>(
  root: Root,
  qti: RegistryLevel<Root>,
  learner: Learner,
) => {
  const {
    DeclarationName,
    Document,
    Grader,
    NormalMaximum,
    OutcomeHiddenFromCandidate,
    Package,
    RecordedApplication,
    RubricApplied,
    RubricVersion,
    TypedDeclarationName,
  } = qti.relations;
  const { ItemMode, LateSubmission, MaxTime, TestMember, TestPart, TestRoot } = qti.relations;

  /**
   * The learner's type as the ledger's own relations hold it: the application's `learner`, the
   * value itself, typed as any learner type ({@link LearnerType}). grizzle's rule builder decides
   * which variables an atom binds by a conditional type over the variable's type (`MustBind`,
   * `@bjornpagen/grizzle/schema` rule.ts), which a type parameter defers, so no rule over a column
   * typed by `Learner` could project; the ledger's bodies hold the learner at the one concrete type
   * every learner type is, and the level carries the application's own up as `learner`.
   */
  const learnerField: LearnerType = learner.type;

  /**
   * A rule over the registry's level, as a query's rule body receives it.
   */
  type LedgerRule = Parameters<
    g.RuleBody<Extract<keyof typeof qti.relations, string>, g.NoParams, object>
  >[0];

  /**
   * QTI's typed item variables (§2.2.2): every variable an item declares with a base type, by its
   * package, the item's `identifier` and the declared identifier, with its cardinality, its base
   * type and the kind of declaration: pantry's name views `DeclarationName` and
   * `TypedDeclarationName`, matched as they stand, never their joins restated (`@qti-pie/qti`'s
   * level `QtiViews`, the one home of the shared views, its name views the one definition of what a
   * name names). A query over pantry's own rows, so nothing copies them: an item's identifier is
   * its root's, and a declared name is one per item (pantry's Item key and Declaration key).
   */
  const declaredRule = (r: LedgerRule) => {
    const {
      package: pkg,
      path,
      identifier,
      cardinality,
      declarationKind,
    } = r.vars({ declaration: DeclarationName }).declaration;
    const { baseType } = r.vars({ typed: TypedDeclarationName }).typed;

    return r
      .atom(DeclarationName, { cardinality, declarationKind, identifier, package: pkg, path })
      .atom(TypedDeclarationName, { baseType, identifier, package: pkg, path })
      .project({ baseType, cardinality, declarationKind, identifier, package: pkg, path });
  };
  const declaredVariables = g.query("declaredVariables", qti.layer).rule(declaredRule);

  const ItemVariable = g.derivedRelation("ItemVariable", (r) => {
    const source = declaredVariables.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        baseType: row.baseType,
        cardinality: row.cardinality,
        declarationKind: row.declarationKind,
        identifier: row.identifier,
        package: row.package,
        path: row.path,
      })
      .project({
        baseType: row.baseType,
        cardinality: row.cardinality,
        declarationKind: row.declarationKind,
        identifier: row.identifier,
        package: row.package,
        path: row.path,
      });
  });

  /**
   * Each member of a test as a sitting's laws read it, by its item ref's place: its item's package
   * and document, its part, and its test's identifier, a stored relation of the sealed Package
   * unit, written at the package's founding by grizzle's upkeep. "Response in time", "Presented in
   * time", "Linear never back" and "Closed answer never rewritten" read a sitting's member here,
   * never pantry's `TestMember`, which the founding write states itself: grizzle's borrow proof
   * refuses a law that joins a founded base fact to a learner's rows at that write (`law`,
   * docs/grizzle-findings.md, "A law over a sealed unit's base fact is refused at its founding
   * write", a defect grizzle is fixing), and accepts the same join over a stored derived relation
   * of the unit. It goes once a pin holds grizzle's fix, the four laws then matching `TestMember`.
   */
  const SittingMember = g.derivedRelation("SittingMember", (r) => {
    const {
      document,
      itemPackage,
      package: pkg,
      part,
      path,
      start,
    } = r.vars({ member: TestMember }).member;
    const { test } = r.vars({ memberTest: TestRoot }).memberTest;

    return r
      .atom(TestMember, { document, itemPackage, package: pkg, part, path, start })
      .atom(TestRoot, { package: pkg, path, test })
      .project({ document, itemPackage, package: pkg, part, path, start, test });
  });

  /**
   * Each part of a test as "Linear never back" reads it, by its place, with its navigation mode
   * and its test's identifier: stored at founding, as {@link SittingMember} is and for its reason.
   */
  const SittingPart = g.derivedRelation("SittingPart", (r) => {
    const { navigation, package: pkg, path, start } = r.vars({ part: TestPart }).part;
    const { test } = r.vars({ partTest: TestRoot }).partTest;

    return r
      .atom(TestPart, { navigation, package: pkg, path, start })
      .atom(TestRoot, { package: pkg, path, test })
      .project({ navigation, package: pkg, path, start, test });
  });

  /**
   * An item's built-in session variable, by its name among QTI's ({@link BuiltIn}), as a
   * declaration of its kind stands (spec reading `processing-identifier-kind`, "a processing
   * element's `identifier` names a variable of the kind the element reads or sets"), under every
   * item document: its declaration kind, its cardinality, single for each of the three, and its
   * base type, each QTI's (information model §2.2.2.2 and §2.2.2.3), stated by the rule.
   */
  const builtInVariable =
    (
      variable: BuiltIn,
      declarationKind: keyof typeof DeclarationKind.value,
      baseType: keyof typeof BaseType.value,
    ) =>
    (r: LedgerRule) => {
      const { package: pkg, path } = r.vars({ item: Document }).item;

      return r.atom(Document, { package: pkg, path, root: DocumentRoot.value.item }).project({
        baseType: BaseType.one.of(baseType),
        cardinality: Cardinality.value.single,
        declarationKind: DeclarationKind.one.of(declarationKind),
        identifier: QtiIdentifier.of(variable),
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
  const sessionVariables = g
    .query("sessionVariables", qti.layer)
    .rule(declaredRule)
    .rule(builtInVariable("numAttempts", "response", "integer"))
    .rule(builtInVariable("duration", "response", "float"))
    .rule(builtInVariable("completionStatus", "outcome", "identifier"));
  const ItemSessionVariable = g.derivedRelation("ItemSessionVariable", (r) => {
    const source = sessionVariables.bind({});
    const { row } = r.vars({ row: source });

    return r
      .atom(source, {
        baseType: row.baseType,
        cardinality: row.cardinality,
        declarationKind: row.declarationKind,
        identifier: row.identifier,
        package: row.package,
        path: row.path,
      })
      .project({
        baseType: row.baseType,
        cardinality: row.cardinality,
        declarationKind: row.declarationKind,
        identifier: row.identifier,
        package: row.package,
        path: row.path,
      });
  });

  /**
   * QTI's record variables: every variable an item declares of cardinality `record`, which has no
   * base type ("Variables with record cardinality have no base-type", QTI 3.0.1 information model,
   * tables 4.5.3, 5.34.3, 5.115.3 and 5.151.3), by its package, the item's `identifier` and the
   * declared identifier, with the kind of declaration: pantry's `DeclarationName` of cardinality
   * `record`.
   */
  const recordVariables = g.query("recordVariables", qti.layer).rule((r) => {
    const {
      package: pkg,
      path,
      identifier,
      declarationKind,
    } = r.vars({ declaration: DeclarationName }).declaration;

    return r
      .atom(DeclarationName, {
        cardinality: "record",
        declarationKind,
        identifier,
        package: pkg,
        path,
      })
      .project({ declarationKind, identifier, package: pkg, path });
  });
  const ItemRecordVariable = g.derivedRelation("ItemRecordVariable", (r) => {
    const source = recordVariables.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        declarationKind: row.declarationKind,
        identifier: row.identifier,
        package: row.package,
        path: row.path,
      })
      .project({
        declarationKind: row.declarationKind,
        identifier: row.identifier,
        package: row.package,
        path: row.path,
      });
  });

  /**
   * The rules of SessionVariableName, one per arm of its union.
   */
  const SessionVariableNameRules = g
    .query("SessionVariableNameRules", qti.layer)
    .rule((r) => {
      const {
        declarationKind,
        identifier,
        package: pkg,
        path,
      } = r.vars({ typed: sessionVariables.bind({}) }).typed;

      return r
        .atom(sessionVariables.bind({}), { declarationKind, identifier, package: pkg, path })
        .project({ declarationKind, identifier, package: pkg, path });
    })
    .rule((r) => {
      const {
        declarationKind,
        identifier,
        package: pkg,
        path,
      } = r.vars({ record: recordVariables.bind({}) }).record;

      return r
        .atom(recordVariables.bind({}), { declarationKind, identifier, package: pkg, path })
        .project({ declarationKind, identifier, package: pkg, path });
    });

  /**
   * Every variable an item's session holds, by its package, the item's `identifier` and the
   * variable's name, with the kind of its declaration: a typed one or a built-in
   * ({@link ItemSessionVariable}'s rows) and a record ({@link ItemRecordVariable}'s). What a
   * session's start record is made of (`StartVariable`), a record's among them.
   */
  const SessionVariableName = g.derivedRelation("SessionVariableName", (r) => {
    const source = SessionVariableNameRules.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        declarationKind: row.declarationKind,
        identifier: row.identifier,
        package: row.package,
        path: row.path,
      })
      .project({
        declarationKind: row.declarationKind,
        identifier: row.identifier,
        package: row.package,
        path: row.path,
      });
  });

  /**
   * The timed parts whose time limits allow late submission, by their test and their place: the
   * `qti-time-limits` whose `max-time` times the part, its own or, in a test of one part, its
   * test's, states `allow-late-submission="true"` (Table 7.40.3: "Default = "false"."). The
   * attribute is the time limits element's, so a test of several parts allows it part by part: one
   * part's late submission is no other part's.
   */
  const lateParts = g
    .query("lateParts", qti.layer)
    .rule((r) => {
      const { package: pkg, path, start: part } = r.vars({ lateOwnPart: TestPart }).lateOwnPart;

      return r
        .atom(TestPart, { package: pkg, path, start: part })
        .atom(MaxTime, { package: pkg, path, scope: part })
        .atom(LateSubmission, { package: pkg, path, scope: part })
        .project({ package: pkg, part, path });
    })
    .rule((r) => {
      const { package: pkg, path, start: part } = r.vars({ lateRootPart: TestPart }).lateRootPart;
      const { start: testRoot } = r.vars({ lateRoot: TestRoot }).lateRoot;

      return r
        .atom(TestPart, { package: pkg, path, start: part })
        .atom(TestRoot, { package: pkg, path, start: testRoot })
        .atom(MaxTime, { package: pkg, path, scope: testRoot })
        .atom(LateSubmission, { package: pkg, path, scope: testRoot })
        .project({ package: pkg, part, path });
    });

  /**
   * {@link lateParts} stored: a test's content, known once its package is published, which the
   * learner part's judge reads at every timed response's and presentation's COMMIT ("Response in
   * time", "Presented in time"), so it reads the table, never the time limits again.
   */
  const LatePart = g.derivedRelation("LatePart", (r) => {
    const source = lateParts.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { package: row.package, part: row.part, path: row.path })
      .project({ package: row.package, part: row.part, path: row.path });
  });

  /**
   * The item-session control of each member of a test (`#ledger/member-controls.schema.ts`), a
   * test's content, each stored at publication by the sealed Package, so a sitting's every read and
   * law probes them by the member's key, its test and its item ref's place, where each derived
   * every scope, setting and nearest one of the package's members anew:
   *
   * - **MemberControl**: each member's `max-attempts`, `show-feedback`, `show-solution` and
   *   `allow-review` in force, beside its item's package and document, what an item session is
   *   delivered under, read by its test and that item (`#ledger/session-control.schema.ts`
   *   ItemSessionControl).
   * - **ValidatedMember**: each individual ref whose `validate-responses` in force is true, whose
   *   answer the grade admits under it (`@qti-pie/processing` gradeAnswer's `validate`, read by
   *   `#ledger/grading/reads.schema.ts`).
   * - **UnlimitedMember**: each individual ref whose `max-attempts` in force is 0, whose item session
   *   takes another attempt after each one (`#ledger/sitting-programs.schema.ts` responseTarget).
   */
  const controls = memberControlsOf(qti);
  const MemberControl = g.derivedRelation("MemberControl", (r) => {
    const source = controls.memberControls.bind({});
    const { row } = r.vars({ row: source });

    return r
      .atom(source, {
        allowReview: row.allowReview,
        document: row.document,
        itemPackage: row.itemPackage,
        maxAttempts: row.maxAttempts,
        package: row.package,
        path: row.path,
        showFeedback: row.showFeedback,
        showSolution: row.showSolution,
        start: row.start,
      })
      .project({
        allowReview: row.allowReview,
        document: row.document,
        itemPackage: row.itemPackage,
        maxAttempts: row.maxAttempts,
        package: row.package,
        path: row.path,
        showFeedback: row.showFeedback,
        showSolution: row.showSolution,
        start: row.start,
      });
  });
  const ValidatedMember = g.derivedRelation("ValidatedMember", (r) => {
    const source = controls.validatedMembers.bind({});
    const { row } = r.vars({ row: source });

    return r
      .atom(source, { item: row.item, package: row.package, path: row.path, start: row.start })
      .project({ item: row.item, package: row.package, path: row.path, start: row.start });
  });
  const UnlimitedMember = g.derivedRelation("UnlimitedMember", (r) => {
    const source = controls.unlimitedMembers.bind({});
    const { row } = r.vars({ row: source });

    return r
      .atom(source, { item: row.item, package: row.package, path: row.path, start: row.start })
      .project({ item: row.item, package: row.package, path: row.path, start: row.start });
  });

  /**
   * QTI's outcome declarations a candidate sees, by the document's place `(package, path)` and the
   * declaration's `start`, with its identifier and cardinality: every outcome declaration that
   * writes no `view`, and every one whose `view` lists `candidate`. "The intended audience for an
   * outcome variable can be set with the view attribute. If no view is specified the outcome is
   * treated as relevant to all views." (QTI 3.0.1 information model, Table 4.5.4); its value space
   * is "A list from an enumerated value set of: { author | candidate | proctor | scorer |
   * testConstructor | tutor }", the XSD's `xs:list` of `ViewEnumDType`. pantry's
   * `OutcomeHiddenFromCandidate` holds a row exactly for one whose `view` is written and lists no
   * `candidate`, so a candidate sees every other.
   */
  const candidateOutcomes = g.query("candidateOutcomes", qti.layer).rule((r) => {
    const {
      package: pkg,
      path,
      start,
      identifier,
      cardinality,
    } = r.vars({ declaration: DeclarationName }).declaration;

    return r
      .atom(DeclarationName, {
        cardinality,
        declarationKind: "outcome",
        identifier,
        package: pkg,
        path,
        start,
      })
      .select(r.antijoin(OutcomeHiddenFromCandidate, { package: pkg, path, start }))
      .project({ cardinality, identifier, package: pkg, path, start });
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
  const scoreDeclared = g.query("scoreDeclared", qti.layer).rule((r) => {
    const { package: pkg, path, start } = r.vars({ score: candidateOutcomes.bind({}) }).score;

    return r
      .atom(candidateOutcomes.bind({}), {
        cardinality: Cardinality.value.single,
        identifier: QtiIdentifier.of("SCORE"),
        package: pkg,
        path,
        start,
      })
      .project({ package: pkg, path, start });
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
  const MaximumOutcome = g.derivedRelation("MaximumOutcome", (r) => {
    const { package: pkg, path, start } = r.vars({ score: scoreDeclared.bind({}) }).score;
    const { start: maximumStart } = r.vars({ maximum: candidateOutcomes.bind({}) }).maximum;

    return r
      .atom(scoreDeclared.bind({}), { package: pkg, path, start })
      .atom(candidateOutcomes.bind({}), {
        cardinality: Cardinality.value.single,
        identifier: QtiIdentifier.of("MAXSCORE"),
        package: pkg,
        path,
        start: maximumStart,
      })
      .project({ package: pkg, path });
  });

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
  const MaximumNormal = g.derivedRelation("MaximumNormal", (r) => {
    const { package: pkg, path, start } = r.vars({ score: scoreDeclared.bind({}) }).score;
    const { value: maximum } = r.vars({ normal: NormalMaximum }).normal;

    return r
      .atom(scoreDeclared.bind({}), { package: pkg, path, start })
      .atom(NormalMaximum, { package: pkg, path, start, value: maximum })
      .select(
        r.antijoin(DeclarationName, {
          declarationKind: "outcome",
          identifier: "MAXSCORE",
          package: pkg,
          path,
        }),
      )
      .project({ maximum, package: pkg, path });
  });

  /**
   * A package as the ledger names it: the name it is published under, pantry's.
   */
  const LedgerPackageName = Package.heading.package;

  /**
   * An item as the ledger names it in its package: its document's path, pantry's `Document` key
   * with its package, within pantry's EntryPath bound (REPRKEY's scan of every real package: p99.9
   * 88 bytes). QTI makes an item's `identifier` unique nowhere (information model §4.1.1,
   * info:6346: its type `Identifier`, not `UniqueIdentifier`), so two items of one package may
   * share one, and the document is what names one item (SPEC-AUDIT SV-KEY-01).
   */
  const ItemPath = Document.heading.path;

  /**
   * A variable as its item declares it: its declaration's `identifier`, pantry's one QTI identifier
   * type (`QtiIdentifier`), whose byte bound every key over it fits (REPRKEY's scan of every real
   * item: a ledger variable's p99.9 11 bytes).
   */
  const VariableName = QtiIdentifier;

  /**
   * A term of {@link QtiValue}, the sum a cell's `value` holds.
   */
  type QtiValueTerm = g.Expr<typeof QtiValue extends g.FieldType<infer T> ? T : never, never>;

  /**
   * A cell's base type, generated by PostgreSQL from its value's tag (`g.sumTag`), never
   * written: an ordinary field a law's containment names, so a value's declared type is held by one
   * foreign key carrying the tag.
   */
  const tagged = (row: { readonly value: QtiValueTerm }) => ({
    baseType: g.computed(BaseType.one, g.sumTag(row.value)),
  });

  /**
   * A multiple's member's cell: its base type (`tagged`) and `image`, the SHA-256 of its value's
   * identity, generated by PostgreSQL and never written, which keys the member, so a multiple holds
   * its distinct values as the cell's one equality tells them apart (`-0` and `0` two values, every
   * NaN one) and a string of any length by 32 bytes. The identity is grizzle's `sumDigest` of the
   * sum cell, v1's `QtiValue.digest` byte for byte (a boolean, a text, a float8 by its bits with
   * one NaN, an integral numeric), so a stored v1 image keys the same member in Next and the
   * crossing recomputes none.
   */
  const imaged = (row: { readonly value: QtiValueTerm }) => ({
    ...tagged(row),
    image: g.computed(g.sha256, g.sumDigest(row.value)),
  });

  /**
   * The learner is the lock group, not the sitting: every relation keyed leading with the child is
   * declared under it (`g.relationUnder`, `g.mutable`), and an attempt's key carries no stage,
   * every learner key leads with the child, and a child sits one live test session at a time, so
   * holding the child queues nothing but the child's own calls (the read-committed cutover,
   * 2026-11-23). A sitting's presence windows and part clocks sit in it too, keyed `(child, stage,
   * …)`, so a sign of presence and an end of one sitting take turns; grizzle admits no unit of the
   * sitting beside it, since two units whose headings nest are refused
   * (`docs/grizzle-findings.md`). A rule within the unit is judged by reading the units a write
   * wrote whole ("Unit-local rules are judged whole"), so every law that quantifies over a
   * sitting's windows or stretches is a containment or a row check of stored fields
   * (`#ledger/sittings.schema.ts`), each probed from the rows a write writes: a sign's law checks
   * are its few rows' probes whatever the sitting's history.
   */
  const learnerUnit = g.lockGroup(
    "Learner",
    { child: learnerField },
    g.anyFirstInsert,
    g.keyed,
    g.kept,
  );

  /**
   * An item session's key's fields: the child, its sitting and the item.
   */
  const sessionFields = {
    child: learnerField,
    package: LedgerPackageName,
    path: ItemPath,
    stage: SittingKey,
  } as const;

  /**
   * A response snapshot's key's fields: its item session's, and the instant it was taken, a
   * reference to its clock, `ResponseSnapshot.at`, which only the snapshot stamps.
   */
  const snapshotFields = { ...sessionFields, at: Instant } as const;

  /**
   * The key's fields of a fact written only in its snapshot's call (a save's admission, a default
   * or saved submission, the browser's reading): its snapshot's, its instant a stamp of the child's
   * clock, which grizzle gives every row of one call at the child's key once, so exactly its
   * snapshot's (carried by its inclusion into `ResponseSnapshot`); no caller states it.
   */
  const stampedFields = { ...sessionFields, at: g.stamp(Instant) } as const;

  /**
   * A snapshot's value's key's fields: its snapshot's, and the variable.
   */
  const snapshotValue = { ...snapshotFields, variable: VariableName } as const;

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
        child: learnerField,
        package: LedgerPackageName,
        path: ItemPath,
        seed: DecisionSeed,
        stage: SittingKey,
      },
      (r) => [r.child, r.stage, r.package, r.path],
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
        child: learnerField,
        maxAttempts: g.natural,
        showFeedback: g.bool,
        showSolution: g.bool,
        stage: SittingKey,
        validateResponses: g.bool,
      },
      (r) => [r.child, r.stage],
    ),
  );

  /**
   * The documents a publication compiles, by their key: every item's and every test's, what
   * `@qti-pie/processing`'s `compileItem` and `compileTest` read (`#ledger/publication.ts`).
   */
  const CompiledDocument = g.derivedRelation("CompiledDocument", (r) => {
    const { package: pkg, path, root: documentRoot } = r.vars({ compiled: Document }).compiled;

    return r
      .atom(Document, { package: pkg, path, root: documentRoot })
      .select(g.isIn(documentRoot, compiledRoots))
      .project({ package: pkg, path });
  });

  /**
   * The compile's verdict on each published item and test, by its document: `compiled`, or the
   * refusal `@qti-pie/processing` gave first ({@link CompileOutcome}). The publishing host compiles
   * every such document of its package and writes this beside the package's rows, in the one
   * transaction that founds it (`#ledger/publication.ts`), so it is keyed by the package and sealed
   * with it ("Package sealed"): a fact of the content, known once it is published and never
   * computed again. What the delivery serves for credit reads it (`#ledger/servable.schema.ts`).
   */
  const CompileVerdict = named(
    "One verdict a document",
    g.relation(
      "CompileVerdict",
      { package: LedgerPackageName, path: ItemPath, verdict: CompileOutcome.one },
      (r) => [r.package, r.path],
    ),
  );
  /**
   * Each item ref whose item holds an application of a recorded class (the registry's
   * `RecordedApplication`), by the item ref's element, `(package, path, start)`, in the item ref's
   * own package, whichever package holds its item (pantry's `TestMember`, spec reading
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
    g.relation(
      "RecordedItemRef",
      { package: LedgerPackageName, path: ItemPath, start: g.natural },
      (r) => [r.package, r.path, r.start],
    ),
  );

  /**
   * The items that hold an application of a recorded class, by the item's document.
   */
  const recordedItems = g.query("recordedItems", qti.layer).rule((r) => {
    const { package: pkg, path } = r.vars({ recordedItem: RecordedApplication }).recordedItem;

    return r.atom(RecordedApplication, { package: pkg, path }).project({ package: pkg, path });
  });

  /**
   * Each item ref whose item holds an application of a recorded class, by the item ref: what
   * "Every recorded item stated" holds to a {@link RecordedItemRef}. It reads the item's package,
   * another than the item ref's for a `qti-package:` ref, so it is live.
   */
  const RefRecordedItem = g.derivedRelation("RefRecordedItem", (r) => {
    const {
      document,
      itemPackage,
      package: pkg,
      path,
      start,
    } = r.vars({ refItem: TestMember }).refItem;

    return r
      .atom(TestMember, { document, itemPackage, package: pkg, path, start })
      .atom(recordedItems.bind({}), { package: itemPackage, path: document })
      .project({ package: pkg, path, start });
  });

  /**
   * {@link recordedItems} as a relation of the ledger level: `RecordedItem (package, path)`, which
   * "Recorded at its item" holds a {@link RecordedItemRef}'s item to.
   */
  const RecordedItem = g.derivedRelation("RecordedItem", (r) => {
    const source = recordedItems.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { package: row.package, path: row.path })
      .project({ package: row.package, path: row.path });
  });

  /**
   * A response snapshot: the response and outcome values an item session held at an instant, its
   * `at` a stamp of the child's clock (`g.stamp(Instant)`, {@link Instant}), so "Snapshot instant"
   * holds by construction: each instant is greater than every instant the child's clock gave before
   * it, so than every instant of its session. Every fact of a snapshot holds its instant by an
   * inclusion into it on (child, stage, package, path, at).
   */
  const ResponseSnapshot = named(
    "Snapshot instant",
    g.relationUnder(
      learnerUnit,
      "ResponseSnapshot",
      { ...stampedFields, kind: SnapshotKind.one },
      (r) => [r.child, r.stage, r.package, r.path, r.at],
    ),
  );
  /**
   * A snapshot's key over the snapshots of one kind: an attempt's (`attempt`), which every fact of
   * an attempt is contained in, or a save's.
   */
  const snapshotOf = (kind: keyof typeof SnapshotKind.value) =>
    g.on(
      g.select(ResponseSnapshot, (s) => g.eq(s.kind, SnapshotKind.one.of(kind))),
      (x) => [x.child, x.stage, x.package, x.path, x.at],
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
    g.relationUnder(
      learnerUnit,
      "ProcessedAttempt",
      { ...snapshotFields, completionStatus: CompletionStatus.one },
      (r) => [r.child, r.stage, r.package, r.path, r.at],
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
    g.relationUnder(learnerUnit, "DefaultSubmission", stampedFields, (r) => [
      r.child,
      r.stage,
      r.package,
      r.path,
      r.at,
    ]),
  );
  /**
   * A processed attempt's credit, the owner's rule (proposal 2026-11-18-grading-in-sql, Decision 3)
   * as the TypeScript grade computed it from its SCORE and its maximum (D5): its earned and maximum
   * scores and its category, written once, by the grade that processed the attempt. An attempt
   * whose scores say none has no row.
   */
  const AttemptCredit = named(
    "One credit an attempt",
    g.relationUnder(
      learnerUnit,
      "AttemptCredit",
      { ...snapshotFields, earned: QtiFloat, kind: CreditKind.one, maximum: QtiFloat },
      (r) => [r.child, r.stage, r.package, r.path, r.at],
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
    g.relationUnder(learnerUnit, "AttemptUnscored", snapshotFields, (r) => [
      r.child,
      r.stage,
      r.package,
      r.path,
      r.at,
    ]),
  );
  /**
   * A processed attempt's marks (D5), as its grade computed them against the correct response in
   * force: each value of each response at its place (an ordered's from 0, else 0), its mark, and
   * how many copies of it the mark covers, by the value's identity, so a multiple's distinct values
   * are one row each.
   */
  const AttemptMark = named(
    "One mark a value",
    g.relationUnder(
      learnerUnit,
      "AttemptMark",
      g.withComputed(
        {
          ...snapshotValue,
          copies: g.natural,
          mark: MarkKind.one,
          place: g.natural,
          value: QtiValue,
        },
        imaged,
      ),
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.variable, r.place, r.mark, r.image],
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
    g.relationUnder(learnerUnit, "SubmittedSave", { ...stampedFields, saved: Instant }, (r) => [
      r.child,
      r.stage,
      r.package,
      r.path,
      r.at,
    ]),
  );
  /**
   * The processed attempt an attempt's grade followed (its `prior`, L4): the instant of the latest
   * processed attempt of its item session when the grade read it, so a grade made on a predecessor
   * another grade has since followed is refused ("Graded on its predecessor"). An attempt graded
   * on no processed attempt is {@link GradedFirst}'s.
   */
  const GradedOn = named(
    "One prior an attempt",
    g.relationUnder(learnerUnit, "GradedOn", { ...snapshotFields, prior: Instant }, (r) => [
      r.child,
      r.stage,
      r.package,
      r.path,
      r.at,
    ]),
  );
  /**
   * An attempt whose grade followed no processed attempt of its item session: its first processed
   * one, which no earlier processed attempt may precede ("Graded on its predecessor").
   */
  const GradedFirst = named(
    "One prior an attempt",
    g.relationUnder(learnerUnit, "GradedFirst", snapshotFields, (r) => [
      r.child,
      r.stage,
      r.package,
      r.path,
      r.at,
    ]),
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
    g.relationUnder(learnerUnit, "SavedOn", { ...stampedFields, prior: Instant }, (r) => [
      r.child,
      r.stage,
      r.package,
      r.path,
      r.at,
    ]),
  );
  /**
   * A save admitted with no attempt of its item session: under the values in force before the first
   * attempt, which no attempt may precede ("Saved on its session's latest attempt").
   */
  const SavedFirst = named(
    "One admission a save",
    g.relationUnder(learnerUnit, "SavedFirst", stampedFields, (r) => [
      r.child,
      r.stage,
      r.package,
      r.path,
      r.at,
    ]),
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
    g.relationUnder(
      learnerUnit,
      "GradedRead",
      { ...snapshotFields, duration: g.natural, inputDigest: g.sha256, readAt: g.natural },
      (r) => [r.child, r.stage, r.package, r.path, r.at],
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
    g.relationUnder(
      learnerUnit,
      "EndRead",
      {
        child: learnerField,
        inputDigest: g.sha256,
        part: g.natural,
        readAt: g.natural,
        stage: SittingKey,
      },
      (r) => [r.child, r.stage, r.part],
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
    g.relationUnder(learnerUnit, "EndPending", { ...snapshotFields, part: g.natural }, (r) => [
      r.child,
      r.stage,
      r.package,
      r.path,
      r.at,
      r.part,
    ]),
  );
  /**
   * Each item session's presented time an ended sitting's grade read, in microseconds, its member's
   * `duration` as the test's outcome processing read it: what a completion of the sitting's pending
   * grade reads in place of the time since ("Read of an end").
   */
  const EndDuration = named(
    "One end duration a session",
    g.relationUnder(learnerUnit, "EndDuration", { ...sessionFields, micros: g.natural }, (r) => [
      r.child,
      r.stage,
      r.package,
      r.path,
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
    g.relationUnder(
      learnerUnit,
      "SnapshotGiven",
      { ...stampedFields, given: BrowserReading },
      (r) => [r.child, r.stage, r.package, r.path, r.at],
    ),
  );

  /**
   * A snapshot's single variable's value, by the variable (a cell, `QtiValue`): one row a variable,
   * NULL no row.
   */
  const SnapshotSingle = named(
    "Single value",
    g.relationUnder(
      learnerUnit,
      "SnapshotSingle",
      g.withComputed({ ...snapshotValue, value: QtiValue }, tagged),
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.variable],
    ),
  );
  /**
   * A snapshot's multiple variable's distinct values, each with how many times it occurs, keyed by
   * its value's image.
   */
  const SnapshotMultiple = named(
    "Distinct values",
    g.relationUnder(
      learnerUnit,
      "SnapshotMultiple",
      g.withComputed({ ...snapshotValue, count: g.natural, value: QtiValue }, imaged),
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.variable, r.image],
    ),
  );
  /**
   * A snapshot's ordered variable's values at their places from 0, gapless.
   */
  const SnapshotOrdered = named(
    "One value a place",
    g.relationUnder(
      learnerUnit,
      "SnapshotOrdered",
      g.withComputed({ ...snapshotValue, place: g.natural, value: QtiValue }, tagged),
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.variable, r.place],
    ),
  );

  /**
   * A record field's key's fields: its snapshot's value's, and the field's name, a QTI identifier.
   */
  const fielded = { ...snapshotValue, field: QtiIdentifier } as const;

  /**
   * A record response's field in a snapshot, with its value, each field of its own base type, which
   * no declaration states, so the cell's tag is the field's base type.
   */
  const SnapshotRecord = named(
    "One value a field",
    g.relationUnder(
      learnerUnit,
      "SnapshotRecord",
      g.withComputed({ ...fielded, value: QtiValue }, tagged),
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.variable, r.field],
    ),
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
  const runFields = { at: g.stamp(Instant), child: learnerField, stage: SittingKey } as const;
  const runValue = { ...runFields, variable: VariableName } as const;
  const runFielded = { ...runValue, field: QtiIdentifier } as const;

  const TestOutcomeRun = named(
    "Run instant",
    g.relationUnder(learnerUnit, "TestOutcomeRun", runFields, (r) => [r.child, r.stage, r.at]),
  );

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
  const contextFields = {
    child: learnerField,
    identifier: VariableName,
    stage: SittingKey,
  } as const;
  const SessionContext = named(
    "One context value",
    g.relationUnder(
      learnerUnit,
      "SessionContext",
      g.withComputed({ ...contextFields, value: QtiValue }, tagged),
      (r) => [r.child, r.stage, r.identifier],
    ),
  );
  const TestOutcomeSingle = named(
    "Single value",
    g.relationUnder(
      learnerUnit,
      "TestOutcomeSingle",
      g.withComputed({ ...runValue, value: QtiValue }, tagged),
      (r) => [r.child, r.stage, r.at, r.variable],
    ),
  );
  const TestOutcomeMultiple = named(
    "Distinct values",
    g.relationUnder(
      learnerUnit,
      "TestOutcomeMultiple",
      g.withComputed({ ...runValue, count: g.natural, value: QtiValue }, imaged),
      (r) => [r.child, r.stage, r.at, r.variable, r.image],
    ),
  );
  const TestOutcomeOrdered = named(
    "One value a place",
    g.relationUnder(
      learnerUnit,
      "TestOutcomeOrdered",
      g.withComputed({ ...runValue, place: g.natural, value: QtiValue }, tagged),
      (r) => [r.child, r.stage, r.at, r.variable, r.place],
    ),
  );
  const TestOutcomeRecord = named(
    "One value a field",
    g.relationUnder(
      learnerUnit,
      "TestOutcomeRecord",
      g.withComputed({ ...runFielded, value: QtiValue }, tagged),
      (r) => [r.child, r.stage, r.at, r.variable, r.field],
    ),
  );

  /**
   * The registry's operator classes and grader versions, as its constants' headings type them.
   */
  const OperatorClass = Grader.heading.class;
  const GraderVersion = Grader.heading.version;

  const ApplicationDemand = named(
    "One demand an application",
    g.relationUnder(
      learnerUnit,
      "ApplicationDemand",
      { ...snapshotFields, operator: g.natural },
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.operator],
    ),
  );
  const OperatorEvaluation = named(
    "Evaluation instant",
    g.relationUnder(
      learnerUnit,
      "OperatorEvaluation",
      g.withComputed(
        {
          ...snapshotFields,
          class: OperatorClass,
          evaluated: g.transactionTime(g.timestamp),
          grader: GraderVersion,
          operator: g.natural,
          reply: GraderReply,
          request: g.sha256,
        },
        (e) => ({ kind: g.computed(ReplyKind.one, g.sumTag(e.reply)) }),
      ),
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.operator, r.evaluated],
    ),
  );
  /**
   * Each criterion's level a levels reply judged (`rubric-score`'s), by its evaluation and the
   * criterion: one a criterion of the application's rubric version, within its top (the Delivery
   * level's "Level within its top" and "Every criterion judged").
   */
  const OperatorLevel = named(
    "One level a criterion",
    g.relationUnder(
      learnerUnit,
      "OperatorLevel",
      {
        ...snapshotFields,
        criterion: QtiIdentifier,
        evaluated: g.timestamp,
        level: g.natural,
        operator: g.natural,
      },
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.operator, r.evaluated, r.criterion],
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
    g.relationUnder(
      learnerUnit,
      "OperatorDecline",
      {
        ...snapshotFields,
        class: OperatorClass,
        evaluated: g.transactionTime(g.timestamp),
        grader: GraderVersion,
        operator: g.natural,
        reason: DeclineReason.one,
        request: g.sha256,
      },
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.operator, r.evaluated],
    ),
  );
  const OperatorFeedback = named(
    "Evaluation instant",
    g.relationUnder(
      learnerUnit,
      "OperatorFeedback",
      { ...snapshotFields, evaluated: g.timestamp, feedback: Feedback, operator: g.natural },
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.operator, r.evaluated],
    ),
  );

  /**
   * The rubric version an application the attempt's run demanded grades against (`rubric-score`'s
   * family and version, as the compile resolved them): a fact of the run, which only the grade
   * write stores, beside its demand, a reference to a version its item applies (`RubricApplied`),
   * never a copy, so the request's criteria and model and the bound on each level
   * are that version's. An application of an operator that grades against none has no row.
   */
  const ApplicationRubric = named(
    "One rubric a demand",
    g.relationUnder(
      learnerUnit,
      "ApplicationRubric",
      { ...snapshotFields, family: QtiIdentifier, operator: g.natural, version: g.natural },
      (r) => [r.child, r.stage, r.package, r.path, r.at, r.operator],
    ),
  );

  /**
   * A child's test sessions (`#sittings.ts`): each a stage's, over its item sessions.
   */
  const sittings = sittingTablesOf(qti, learnerUnit, learnerField);

  /**
   * CAT 1.0's registrations of the adaptive sections of the delivered tests, in no unit, a
   * section's writes taking turns at its clock's head and chained by keys
   * (`#ledger/cat/registrations.ts`).
   */
  const catRegistrations = catRegistrationsOf(qti);

  /**
   * The sittings' CAT 1.0 candidate sessions (`#ledger/cat-sessions.schema.ts`): each sitting's
   * passage through one adaptive section of its test.
   */
  const catSessions = catSessionsOf(
    qti,
    catRegistrations,
    sittings.tables,
    learnerUnit,
    learnerField,
  );

  /**
   * The variables a snapshot records: its responses and its outcomes.
   */
  const recorded = [DeclarationKind.value.response, DeclarationKind.value.outcome] as const;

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
        g.and(
          g.eq(i.cardinality, Cardinality.one.of(cardinality)),
          g.isIn(i.declarationKind, recorded),
        ),
      ),
      (x) => [x.package, x.path, x.identifier, x.baseType],
    );

  const level = levelOver(
    layerName(root, "ledger"),
    [qti, { layer: learner.layer, relations: {} }],
    [
      ItemStage,
      SittingMember,
      SittingPart,
      LatePart,
      MemberControl,
      ValidatedMember,
      UnlimitedMember,
      StageControl,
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
      ApplicationDemand,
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
      ItemVariable,
      ItemSessionVariable,
      ItemRecordVariable,
      SessionVariableName,
      MaximumOutcome,
      MaximumNormal,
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
        "Compiled at publication",
        g.inclusion(
          "CompiledDocument_package_path_in_CompileVerdict_package_path",
          g.hidden,
          g.on(CompiledDocument, (x) => [x.package, x.path]),
          g.on(CompileVerdict, (x) => [x.package, x.path]),
        ),
      ),
      named(
        "Recorded at its item",
        g.inclusion(
          "RecordedItemRef_package_path_start_in_TestMember",
          g.hidden,
          g.on(RecordedItemRef, (x) => [x.package, x.path, x.start]),
          g.on(TestMember, (x) => [x.package, x.path, x.start]),
        ),
      ),
      named(
        "Every recorded item stated",
        g.inclusion(
          "RefRecordedItem_package_path_start_in_RecordedItemRef",
          g.hidden,
          g.on(RefRecordedItem, (x) => [x.package, x.path, x.start]),
          g.on(RecordedItemRef, (x) => [x.package, x.path, x.start]),
        ),
      ),
      named(
        "Compiled at publication",
        g.inclusion(
          "CompileVerdict_package_path_in_CompiledDocument_package_path",
          g.hidden,
          g.on(CompileVerdict, (x) => [x.package, x.path]),
          g.on(CompiledDocument, (x) => [x.package, x.path]),
        ),
      ),
      named(
        "Some attempt",
        g.tupleConstraint("Some_attempt", g.hidden, StageControl, (c) => g.ge(c.maxAttempts, 1n)),
      ),
      named(
        "Item of the content",
        g.inclusion(
          "ItemStage_package_path_in_Document_package_path",
          g.hidden,
          g.on(ItemStage, (x) => [x.package, x.path]),
          g.on(Document, (x) => [x.package, x.path]),
        ),
      ),
      named(
        "Attempt of an item's mode",
        g.inclusion(
          "ProcessedAttempt_package_path_in_ItemMode_package_path",
          g.hidden,
          g.on(ProcessedAttempt, (x) => [x.package, x.path]),
          g.on(ItemMode, (x) => [x.package, x.path]),
        ),
      ),
      named(
        "Given snapshot",
        g.inclusion(
          "SnapshotGiven_child_stage_package_path_at_in_ResponseSnapshot",
          g.hidden,
          g.on(SnapshotGiven, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          g.on(ResponseSnapshot, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Processed attempt",
        g.inclusion(
          "ProcessedAttempt_child_stage_package_path_at_in_attempt",
          g.hidden,
          g.on(ProcessedAttempt, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Default submission",
        g.inclusion(
          "DefaultSubmission_child_stage_package_path_at_in_attempt",
          g.hidden,
          g.on(DefaultSubmission, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Credit of a processed attempt",
        g.inclusion(
          "AttemptCredit_child_stage_package_path_at_in_ProcessedAttempt",
          g.hidden,
          g.on(AttemptCredit, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          g.on(ProcessedAttempt, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Unscored a processed attempt",
        g.inclusion(
          "AttemptUnscored_child_stage_package_path_at_in_ProcessedAttempt",
          g.hidden,
          g.on(AttemptUnscored, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          g.on(ProcessedAttempt, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Marks of a processed attempt",
        g.inclusion(
          "AttemptMark_child_stage_package_path_at_in_ProcessedAttempt",
          g.hidden,
          g.on(AttemptMark, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          g.on(ProcessedAttempt, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Submitted by an attempt",
        g.inclusion(
          "SubmittedSave_child_stage_package_path_at_in_attempt",
          g.hidden,
          g.on(SubmittedSave, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Submitted save",
        g.inclusion(
          "SubmittedSave_child_stage_package_path_saved_in_save",
          g.hidden,
          g.on(SubmittedSave, (x) => [x.child, x.stage, x.package, x.path, x.saved]),
          snapshotOf("save"),
        ),
      ),
      named(
        "Graded after its prior",
        g.inclusion(
          "GradedOn_child_stage_package_path_at_in_attempt",
          g.hidden,
          g.on(GradedOn, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Graded after its prior",
        g.inclusion(
          "GradedOn_child_stage_package_path_prior_in_ProcessedAttempt",
          g.hidden,
          g.on(GradedOn, (x) => [x.child, x.stage, x.package, x.path, x.prior]),
          g.on(ProcessedAttempt, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Graded after its prior",
        g.inclusion(
          "GradedFirst_child_stage_package_path_at_in_attempt",
          g.hidden,
          g.on(GradedFirst, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Admission of a save",
        g.inclusion(
          "SavedOn_child_stage_package_path_at_in_save",
          g.hidden,
          g.on(SavedOn, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          snapshotOf("save"),
        ),
      ),
      named(
        "Admission of a save",
        g.inclusion(
          "SavedOn_child_stage_package_path_prior_in_attempt",
          g.hidden,
          g.on(SavedOn, (x) => [x.child, x.stage, x.package, x.path, x.prior]),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Admission of a save",
        g.inclusion(
          "SavedFirst_child_stage_package_path_at_in_save",
          g.hidden,
          g.on(SavedFirst, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          snapshotOf("save"),
        ),
      ),
      named(
        "Read of its attempt",
        g.inclusion(
          "GradedRead_child_stage_package_path_at_in_attempt",
          g.hidden,
          g.on(GradedRead, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Graded on a read",
        g.inclusion(
          "attempt_in_GradedRead_child_stage_package_path_at",
          g.hidden,
          snapshotOf("attempt"),
          g.on(GradedRead, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Read of an end",
        g.inclusion(
          "EndRead_child_stage_part_in_sittings",
          g.hidden,
          g.on(EndRead, (x) => [x.child, x.stage, x.part]),
          g.on(sittings.tables.PartEnd, (x) => [x.child, x.stage, x.part]),
        ),
      ),
      named(
        "Pending at its end",
        g.inclusion(
          "EndPending_child_stage_package_path_at_in_ApplicationDemand",
          g.hidden,
          g.on(EndPending, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          g.on(ApplicationDemand, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Pending at its end",
        g.inclusion(
          "EndPending_child_stage_part_in_sittings",
          g.hidden,
          g.on(EndPending, (x) => [x.child, x.stage, x.part]),
          g.on(sittings.tables.PartEnd, (x) => [x.child, x.stage, x.part]),
        ),
      ),
      named(
        "Ended on a read",
        g.inclusion(
          "sittings_tables_PartEnd_child_stage_part_in_EndRead",
          g.hidden,
          g.on(sittings.tables.PartEnd, (x) => [x.child, x.stage, x.part]),
          g.on(EndRead, (x) => [x.child, x.stage, x.part]),
        ),
      ),
      named(
        "Read of an end",
        g.inclusion(
          "EndDuration_child_stage_in_sittings_tables_PartEnd_child_stage",
          g.hidden,
          g.on(EndDuration, (x) => [x.child, x.stage]),
          g.on(sittings.tables.PartEnd, (x) => [x.child, x.stage]),
        ),
      ),
      named(
        "Value in its header",
        g.inclusion(
          "SnapshotSingle_child_stage_package_path_at_in_ResponseSnapshot",
          g.hidden,
          g.on(SnapshotSingle, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          g.on(ResponseSnapshot, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Declared type",
        g.inclusion(
          "SnapshotSingle_package_path_variable_baseType_in_single",
          g.hidden,
          g.on(SnapshotSingle, (x) => [x.package, x.path, x.variable, x.baseType]),
          recordedOf("single"),
        ),
      ),
      named(
        "Value in its header",
        g.inclusion(
          "SnapshotMultiple_in_ResponseSnapshot",
          g.hidden,
          g.on(SnapshotMultiple, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          g.on(ResponseSnapshot, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Declared type",
        g.inclusion(
          "SnapshotMultiple_package_path_variable_baseType_in_multiple",
          g.hidden,
          g.on(SnapshotMultiple, (x) => [x.package, x.path, x.variable, x.baseType]),
          recordedOf("multiple"),
        ),
      ),
      named(
        "Some occurrence",
        g.tupleConstraint("SomeOccurrence", g.hidden, SnapshotMultiple, (m) => g.ge(m.count, 1n)),
      ),
      named(
        "Value in its header",
        g.inclusion(
          "SnapshotOrdered_child_stage_package_path_at_in_ResponseSnapshot",
          g.hidden,
          g.on(SnapshotOrdered, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          g.on(ResponseSnapshot, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Declared type",
        g.inclusion(
          "SnapshotOrdered_package_path_variable_baseType_in_ordered",
          g.hidden,
          g.on(SnapshotOrdered, (x) => [x.package, x.path, x.variable, x.baseType]),
          recordedOf("ordered"),
        ),
      ),
      named(
        "Ordered gapless",
        g.inclusion(
          "SnapshotOrdered_in_SnapshotOrdered",
          g.hidden,
          g.on(SnapshotOrdered, (x) => [
            x.child,
            x.stage,
            x.package,
            x.path,
            x.at,
            x.variable,
            g.pred(x.place),
          ]),
          g.on(SnapshotOrdered, (x) => [
            x.child,
            x.stage,
            x.package,
            x.path,
            x.at,
            x.variable,
            x.place,
          ]),
        ),
      ),
      named(
        "Value in its header",
        g.inclusion(
          "SnapshotRecord_child_stage_package_path_at_in_ResponseSnapshot",
          g.hidden,
          g.on(SnapshotRecord, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          g.on(ResponseSnapshot, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        ),
      ),
      named(
        "Record declared",
        g.inclusion(
          "SnapshotRecord_in_ItemRecordVariable_where",
          g.hidden,
          g.on(SnapshotRecord, (x) => [x.package, x.path, x.variable]),
          g.on(
            g.select(ItemRecordVariable, (i) => g.isIn(i.declarationKind, recorded)),
            (x) => [x.package, x.path, x.identifier],
          ),
        ),
      ),
      named(
        "Demand of its attempt",
        g.inclusion(
          "ApplicationDemand_child_stage_package_path_at_in_attempt",
          g.hidden,
          g.on(ApplicationDemand, (x) => [x.child, x.stage, x.package, x.path, x.at]),
          snapshotOf("attempt"),
        ),
      ),
      named(
        "Demand of an application",
        g.inclusion(
          "ApplicationDemand_package_path_operator_in_RecordedApplication",
          g.hidden,
          g.on(ApplicationDemand, (x) => [x.package, x.path, x.operator]),
          g.on(RecordedApplication, (x) => [x.package, x.path, x.start]),
        ),
      ),
      named(
        "Evaluation of a demand",
        g.inclusion(
          "OperatorEvaluation_in_ApplicationDemand",
          g.hidden,
          g.on(OperatorEvaluation, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator]),
          g.on(ApplicationDemand, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator]),
        ),
      ),
      named(
        "Evaluation key",
        g.key(
          "OperatorEvaluation_key",
          g.hidden,
          g.on(OperatorEvaluation, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator]),
        ),
      ),
      named(
        "Evaluation application",
        g.inclusion(
          "OperatorEvaluation_in_RecordedApplication",
          g.hidden,
          g.on(OperatorEvaluation, (x) => [x.package, x.path, x.operator, x.class]),
          g.on(RecordedApplication, (x) => [x.package, x.path, x.start, x.class]),
        ),
      ),
      named(
        "One decline a request",
        g.key(
          "OperatorDecline_key",
          g.hidden,
          g.on(OperatorDecline, (x) => [
            x.child,
            x.stage,
            x.package,
            x.path,
            x.at,
            x.operator,
            x.request,
          ]),
        ),
      ),
      named(
        "Decline of a demand",
        g.inclusion(
          "OperatorDecline_in_ApplicationDemand",
          g.hidden,
          g.on(OperatorDecline, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator]),
          g.on(ApplicationDemand, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator]),
        ),
      ),
      named(
        "Decline grader",
        g.inclusion(
          "OperatorDecline_in_Grader",
          g.hidden,
          g.on(OperatorDecline, (x) => [x.grader, x.class]),
          g.on(Grader, (x) => [x.version, x.class]),
        ),
      ),
      named(
        "Evaluation grader",
        g.inclusion(
          "OperatorEvaluation_in_Grader",
          g.hidden,
          g.on(OperatorEvaluation, (x) => [x.grader, x.class]),
          g.on(Grader, (x) => [x.version, x.class]),
        ),
      ),
      named(
        "Reply feedback",
        g.inclusion(
          "OperatorFeedback_in_OperatorEvaluation",
          g.hidden,
          g.on(OperatorFeedback, (x) => [
            x.child,
            x.stage,
            x.package,
            x.path,
            x.at,
            x.operator,
            x.evaluated,
          ]),
          g.on(OperatorEvaluation, (x) => [
            x.child,
            x.stage,
            x.package,
            x.path,
            x.at,
            x.operator,
            x.evaluated,
          ]),
        ),
      ),
      named(
        "Rubric of a demand",
        g.inclusion(
          "ApplicationRubric_in_ApplicationDemand",
          g.hidden,
          g.on(ApplicationRubric, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator]),
          g.on(ApplicationDemand, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator]),
        ),
      ),
      named(
        "Rubric published",
        g.inclusion(
          "ApplicationRubric_family_version_in_RubricVersion",
          g.hidden,
          g.on(ApplicationRubric, (x) => [x.family, x.version]),
          g.on(RubricVersion, (x) => [x.family, x.version]),
        ),
      ),
      named(
        "Rubric of its item",
        g.inclusion(
          "ApplicationRubric_package_path_family_version_in_RubricApplied",
          g.hidden,
          g.on(ApplicationRubric, (x) => [x.package, x.path, x.family, x.version]),
          g.on(RubricApplied, (x) => [x.package, x.path, x.family, x.version]),
        ),
      ),
      named(
        "Levels of a levels reply",
        g.inclusion(
          "OperatorLevel_in_OperatorEvaluation_where",
          g.hidden,
          g.on(OperatorLevel, (x) => [
            x.child,
            x.stage,
            x.package,
            x.path,
            x.at,
            x.operator,
            x.evaluated,
          ]),
          g.on(
            g.select(OperatorEvaluation, (e) => g.eq(e.kind, ReplyKind.value.levels)),
            (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator, x.evaluated],
          ),
        ),
      ),
      named(
        "Run of its test session",
        g.inclusion(
          "TestOutcomeRun_child_stage_in_sittings",
          g.hidden,
          g.on(TestOutcomeRun, (x) => [x.child, x.stage]),
          g.on(sittings.tables.TestSession, (x) => [x.child, x.stage]),
        ),
      ),
      named(
        "Final has its run",
        g.inclusion(
          "sittings_tables_SittingFinal_child_stage_in_TestOutcomeRun",
          g.hidden,
          g.on(sittings.tables.SittingFinal, (x) => [x.child, x.stage]),
          g.on(TestOutcomeRun, (x) => [x.child, x.stage]),
        ),
      ),
      named(
        "Session context of its test session",
        g.inclusion(
          "SessionContext_child_stage_in_sittings",
          g.hidden,
          g.on(SessionContext, (x) => [x.child, x.stage]),
          g.on(sittings.tables.TestSession, (x) => [x.child, x.stage]),
        ),
      ),
      named(
        "Value in its header",
        g.inclusion(
          "TestOutcomeSingle_child_stage_at_in_TestOutcomeRun",
          g.hidden,
          g.on(TestOutcomeSingle, (x) => [x.child, x.stage, x.at]),
          g.on(TestOutcomeRun, (x) => [x.child, x.stage, x.at]),
        ),
      ),
      named(
        "Value in its header",
        g.inclusion(
          "TestOutcomeMultiple_child_stage_at_in_TestOutcomeRun",
          g.hidden,
          g.on(TestOutcomeMultiple, (x) => [x.child, x.stage, x.at]),
          g.on(TestOutcomeRun, (x) => [x.child, x.stage, x.at]),
        ),
      ),
      named(
        "Some occurrence",
        g.tupleConstraint("SomeOccurrence_2", g.hidden, TestOutcomeMultiple, (m) =>
          g.ge(m.count, 1n),
        ),
      ),
      named(
        "Value in its header",
        g.inclusion(
          "TestOutcomeOrdered_child_stage_at_in_TestOutcomeRun",
          g.hidden,
          g.on(TestOutcomeOrdered, (x) => [x.child, x.stage, x.at]),
          g.on(TestOutcomeRun, (x) => [x.child, x.stage, x.at]),
        ),
      ),
      named(
        "Ordered gapless",
        g.inclusion(
          "TestOutcomeOrdered_in_TestOutcomeOrdered",
          g.hidden,
          g.on(TestOutcomeOrdered, (x) => [x.child, x.stage, x.at, x.variable, g.pred(x.place)]),
          g.on(TestOutcomeOrdered, (x) => [x.child, x.stage, x.at, x.variable, x.place]),
        ),
      ),
      named(
        "Value in its header",
        g.inclusion(
          "TestOutcomeRecord_child_stage_at_in_TestOutcomeRun",
          g.hidden,
          g.on(TestOutcomeRecord, (x) => [x.child, x.stage, x.at]),
          g.on(TestOutcomeRun, (x) => [x.child, x.stage, x.at]),
        ),
      ),
      ...sittings.laws,
      ...catRegistrations.laws,
      ...catSessions.laws,
    ],
  );

  /**
   * The declarations the level builds, its base's first: the application's learner layer it stands
   * over, its own layer, and every query its relations and laws read, the member controls' among
   * them.
   */
  const declarations: ReadonlyArray<Declaration> = [
    ...qti.declarations,
    learner.layer,
    level.layer,
    ...controls.declarations,
    declaredVariables,
    sessionVariables,
    recordVariables,
    SessionVariableNameRules,
    lateParts,
    candidateOutcomes,
    scoreDeclared,
    recordedItems,
  ];

  return {
    ...level,
    declarations,
    /**
     * The registry's roster enumerations, carried up so a level built on this one reads them.
     */
    enumerations: qti.enumerations,
    /**
     * The application's type of a learner, carried up so a level built on this one types its
     * learners by it.
     */
    learner,
  };
};

/**
 * The ledger's level, which the sessions level is built over.
 */
export type LedgerLevel<Root extends string, Learner extends AnyLearnerBinding> = ReturnType<
  typeof ledgerOf<Root, Learner>
>;
