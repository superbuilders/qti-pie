/**
 * The engine seam (docs/cat/engine-seam.md): the six operations between qti-pie, CAT 1.0's
 * consumer, and an engine, its provider (IM §5), in the IM's terms. An engine is a pure,
 * synchronous function of its parameters, called in process inside the write that records its
 * answer (reading `cat-roles`): it keeps no registration of its own, so every call that names a
 * section is handed the registration's `Section` beside its identifier, and a call's claim, the
 * call and its answer commit together or not at all. A remote engine is reached through an adapter
 * that implements the same seam (reading `cat-binding-out-of-scope`).
 *
 * Every class is its IM attributes at its IM multiplicities (IM §7.1), but for `Session`'s
 * `demographics` and `KeyValuePair`'s `glossaryURI`, which qti-pie never sends (reading
 * `cat-pnp-demographics-prior`), and no attribute is optional (Bjorn, 2026-12-09: no optional in
 * what a host sees or implements): a [0..1] attribute is a closed union decided where its value
 * is made, `Stated` or a union naming what its absence means; a [0..*] attribute is a list, empty
 * where it is absent; an attribute the IM ties to another (a variable's `baseType` and its values'
 * `fieldIdentifier` and `baseType`, by its cardinality; a `submitResults` answer's `sessionState`,
 * by whether it ends the session; an answer's out parameters, by its code major) is a union over
 * its class, so no combination the IM forbids is written. `#ledger/cat/json.ts` reads and writes
 * these classes as CAT 1.0's JSON, an absent attribute omitted. Each primitive the
 * TypeScript value its XML Schema type reads as (reading `cat-primitive-types`): a `Boolean` a
 * boolean, a `NonNegativeInteger` and a `Double` a number, every text type a string (a `DateTime`
 * in `xs:dateTime`'s form), a vocabulary its terms. A `LUID` (IM §7.2.2) is a string: an engine's
 * own opaque identifier, compared exactly, or a QTI object's identifier (reading `cat-luid`);
 * Base64 text (`sectionConfiguration`, `qtiUsagedata`, a PNP) is RFC 4648's alphabet
 * with padding and no line breaks (reading `cat-config-files`); a `sessionState` (IM §7.2.3) is
 * the engine's opaque state, returned verbatim (reading `cat-session-state`). What qti-pie
 * sends is typed so; what an engine answers is checked as data, whatever its type claims
 * (`#ledger/cat/validate.ts`).
 *
 * @module
 */
import { Context } from "effect";

/**
 * The six operations between qti-pie and an engine (IM §5.2, §5.3), in the IM's order: the
 * `CatOperation` roster's terms (`#ledger/cat/rosters.ts`).
 */
export const catOperationTerms = [
  "createSection",
  "getSection",
  "endSection",
  "createSession",
  "submitResults",
  "endSession",
] as const;

/**
 * A `CatOperation` term.
 */
export type CatOperationTerm = (typeof catOperationTerms)[number];

/**
 * The operations that name a section and no session (IM §5.2), the operations of a registration's
 * incidents.
 */
export const catSectionOperationTerms = [
  "createSection",
  "getSection",
  "endSection",
] as const satisfies ReadonlyArray<CatOperationTerm>;

/**
 * A section operation's term.
 */
export type CatSectionOperationTerm = (typeof catSectionOperationTerms)[number];

/**
 * The operations of a candidate session (IM §5.3), the operations of a session's incidents.
 */
export const catSessionOperationTerms = [
  "createSession",
  "submitResults",
  "endSession",
] as const satisfies ReadonlyArray<CatOperationTerm>;

/**
 * A session operation's term.
 */
export type CatSessionOperationTerm = (typeof catSessionOperationTerms)[number];

/**
 * The rules an engine's answer may break, in the order qti-pie checks them, the first broken being
 * the one an incident records (docs/cat/engine-seam.md, "Validation"): the `CatInvalidRule`
 * roster's terms, each checked by `#ledger/cat/validate.ts`.
 */
export const catInvalidRuleTerms = [
  "statusTerm",
  "statusPair",
  "outMissing",
  "luidForm",
  "luidReused",
  "itemSetForm",
  "sectionForm",
  "stageMissing",
  "stageItemForm",
  "stageOutsidePool",
  "stageLength",
  "stageNothingNew",
  "stateForm",
  "stateAtEnd",
  "resultForm",
  "resultItemOutsidePool",
  "resultItemNotStaged",
  "resultDatestampTie",
  "resultNameTwice",
  "valueForm",
] as const;

/**
 * A `CatInvalidRule` term.
 */
export type CatInvalidRuleTerm = (typeof catInvalidRuleTerms)[number];

/**
 * `BaseTypeEnum` (IM §7.3.1): QTI's base types.
 */
export const baseTypeTerms = [
  "boolean",
  "directedPair",
  "duration",
  "file",
  "float",
  "identifier",
  "integer",
  "pair",
  "point",
  "string",
  "uri",
] as const;

/**
 * A `BaseTypeEnum` term.
 */
export type BaseTypeTerm = (typeof baseTypeTerms)[number];

/**
 * `CardinalityEnum` (IM §7.3.2).
 */
export const cardinalityTerms = ["multiple", "ordered", "record", "single"] as const;

/**
 * A `CardinalityEnum` term.
 */
export type CardinalityTerm = (typeof cardinalityTerms)[number];

/**
 * `FeedbackTypeEnum` (IM §7.3.3).
 */
export const feedbackTypeTerms = ["adaptive", "nonadaptive", "none"] as const;

/**
 * A `FeedbackTypeEnum` term.
 */
export type FeedbackTypeTerm = (typeof feedbackTypeTerms)[number];

/**
 * `InteractionTypeEnum` (IM §7.3.4), its 22 terms.
 */
export const interactionTypeTerms = [
  "associateInteraction",
  "choiceInteraction",
  "customInteraction",
  "drawingInteraction",
  "endAttemptInteraction",
  "extendedTextInteraction",
  "gapMatchInteraction",
  "graphicAssociateInteraction",
  "graphicGapMatchInteraction",
  "graphicOrderInteraction",
  "hotspotInteraction",
  "hottextInteraction",
  "inlineChoiceInteraction",
  "matchInteraction",
  "mediaInteraction",
  "orderInteraction",
  "portableCustomInteraction",
  "positionObjectInteraction",
  "selectPointInteraction",
  "sliderInteraction",
  "textEntryInteraction",
  "uploadInteraction",
] as const;

/**
 * An `InteractionTypeEnum` term.
 */
export type InteractionTypeTerm = (typeof interactionTypeTerms)[number];

/**
 * `ScoringModeEnum` (IM §7.3.5).
 */
export const scoringModeTerms = ["externalmachine", "human", "responseprocessing"] as const;

/**
 * A `ScoringModeEnum` term.
 */
export type ScoringModeTerm = (typeof scoringModeTerms)[number];

/**
 * `SessionStatus` (IM §7.3.6).
 */
export const sessionStatusTerms = [
  "final",
  "initial",
  "pendingResponseProcessing",
  "pendingSubmission",
] as const;

/**
 * A `SessionStatus` term.
 */
export type SessionStatusTerm = (typeof sessionStatusTerms)[number];

/**
 * `ViewEnum` (IM §7.3.7).
 */
export const viewTerms = [
  "author",
  "candidate",
  "proctor",
  "scorer",
  "testConstructor",
  "tutor",
] as const;

/**
 * A `ViewEnum` term.
 */
export type ViewTerm = (typeof viewTerms)[number];

/**
 * `imsx_CodeMajorEnum` (IM §7.3.8), the `CodeMajor` roster's terms (`#ledger/cat/rosters.ts`).
 */
export const codeMajorTerms = ["success", "processing", "failure", "unsupported"] as const;

/**
 * An `imsx_CodeMajorEnum` term.
 */
export type CodeMajorTerm = (typeof codeMajorTerms)[number];

/**
 * `imsx_SeverityEnum` (IM §7.3.10), the `Severity` roster's terms.
 */
export const severityTerms = ["status", "warning", "error"] as const;

/**
 * An `imsx_SeverityEnum` term.
 */
export type SeverityTerm = (typeof severityTerms)[number];

/**
 * `imsx_CodeMinorValueEnum` (IM §7.3.9), the `CodeMinor` roster's terms.
 */
export const codeMinorTerms = [
  "fullsuccess",
  "forbidden",
  "internal_server_error",
  "invaliddata",
  "server_busy",
  "unauthorisedrequest",
  "unknownobject",
] as const;

/**
 * An `imsx_CodeMinorValueEnum` term.
 */
export type CodeMinorTerm = (typeof codeMinorTerms)[number];

/**
 * An IM attribute of multiplicity [0..1] that only annotates its class, as a host states it:
 * `stated`, with its value, or `unstated`, the attribute absent (the IG's "omitted, null or empty",
 * reading `cat-binding-out-of-scope`). An attribute whose absence means something of its own has a
 * union of its own ({@link StageLength}, {@link SessionState}, {@link SectionUsagedata},
 * {@link SectionMetadata}, {@link SessionPnp}, {@link DeclaredCorrectResponse},
 * {@link Reported}); a [0..*] attribute is a list, empty where it is absent.
 */
export type Stated<T> =
  | { readonly kind: "stated"; readonly value: T }
  | { readonly kind: "unstated" };

/**
 * An attribute stated with its value.
 *
 * @param value - The value.
 * @returns The attribute.
 */
export const stated = <T>(value: T): Stated<T> => ({ kind: "stated", value });

/**
 * An attribute left unstated.
 */
export const unstated: Stated<never> = { kind: "unstated" };

/**
 * `PCIContext` (IM §7.1.10).
 */
export interface PciContext {
  readonly customTypeIdentifier: Stated<string>;
  readonly interactionKind: Stated<string>;
}

/**
 * `QTIMetadata` (IM §7.1.11): QTI 3.0 Metadata's `QTIMetadataDType` (reading
 * `cat-metadata-file`). `toolName`, `toolVersion` and `toolVendor` are `String256`s, at most 256
 * code points (IM §7.2.4). A boolean stated `false` is not one left unstated.
 */
export interface QtiMetadata {
  readonly itemTemplate: Stated<boolean>;
  readonly timeDependent: Stated<boolean>;
  readonly composite: Stated<boolean>;
  readonly interactionType: ReadonlyArray<InteractionTypeTerm>;
  readonly portableCustomInteractionContext: Stated<PciContext>;
  readonly feedbackType: Stated<FeedbackTypeTerm>;
  readonly solutionAvailable: Stated<boolean>;
  readonly scoringMode: ReadonlyArray<ScoringModeTerm>;
  readonly toolName: Stated<string>;
  readonly toolVersion: Stated<string>;
  readonly toolVendor: Stated<string>;
}

/**
 * A `Section`'s `qtiUsagedata` (IM §7.1.14.2; reading `cat-usagedata`): `referenced`, the Base64
 * of the usage data file the adaptive section references, or `unreferenced`, where it references
 * none.
 */
export type SectionUsagedata =
  | { readonly kind: "referenced"; readonly usagedata: string }
  | { readonly kind: "unreferenced" };

/**
 * A `Section`'s `qtiMetadata` (IM §7.1.14.3; reading `cat-metadata-file`): `referenced`, the
 * record of the metadata file the adaptive section references, or `unreferenced`, where it
 * references none.
 */
export type SectionMetadata =
  | { readonly kind: "referenced"; readonly metadata: QtiMetadata }
  | { readonly kind: "unreferenced" };

/**
 * `Section` (IM §7.1.14): what `createSection` sends and `getSection` returns, aligned to the QTI
 * adaptive section: `sectionConfiguration` the Base64 of its settings file, `qtiUsagedata` of its
 * usage data file, `qtiMetadata` its metadata file's record (readings `cat-config-files`,
 * `cat-usagedata`, `cat-metadata-file`).
 */
export interface Section {
  readonly sectionConfiguration: string;
  readonly qtiUsagedata: SectionUsagedata;
  readonly qtiMetadata: SectionMetadata;
}

/**
 * `KeyValuePair` (IM §7.1.7): a prior data pair, sent with no `glossaryURI`, since the application
 * provides none (reading `cat-pnp-demographics-prior`).
 */
export interface KeyValuePair {
  readonly key: string;
  readonly value: string;
}

/**
 * A `Session`'s `personalNeedsAndPreferences` (IM §7.1.15.1; reading
 * `cat-pnp-demographics-prior`): `stated`, the Base64 of the child's PNP as afa-pnp writes it, or
 * `unstated`, where the application holds none for the child (`#ledger/cat-step.ts` ChildPnp).
 */
export type SessionPnp =
  | { readonly kind: "stated"; readonly pnp: string }
  | { readonly kind: "unstated" };

/**
 * `Session` (IM §7.1.15): the candidate data `createSession` carries: the child's PNP and the
 * prior data the application gives, none an empty list; no `demographics`, which qti-pie never
 * sends (reading `cat-pnp-demographics-prior`, Bjorn's decision D1).
 */
export interface Session {
  readonly personalNeedsAndPreferences: SessionPnp;
  readonly priorData: ReadonlyArray<KeyValuePair>;
}

/**
 * A `Value` (IM §7.1.19) of a variable whose cardinality is not `record`: its text in its
 * variable's base type's lexical form (reading `cat-value-forms`), with no field identifier and no
 * base type of its own, which the IM gives a record's field alone.
 */
export interface ScalarValue {
  readonly value: string;
}

/**
 * A `Value` (IM §7.1.19) of a `record` variable: one field's, its field identifier, its base type
 * and its text in that type's lexical form (reading `cat-value-forms`).
 */
export interface FieldValue {
  readonly fieldIdentifier: string;
  readonly baseType: BaseTypeTerm;
  readonly value: string;
}

/**
 * A cardinality a variable with a base type of its own has: every one but `record`.
 */
export type ScalarCardinalityTerm = Exclude<CardinalityTerm, "record">;

/**
 * `CandidateResponse` (IM §7.1.2): its values, none for a NULL response (IM §7.1.2.1).
 */
export interface CandidateResponse<V> {
  readonly value: ReadonlyArray<V>;
}

/**
 * `CorrectResponse` (IM §7.1.4).
 */
export interface CorrectResponse<V> {
  readonly interpretation: Stated<string>;
  readonly value: ReadonlyArray<V>;
}

/**
 * A `ResponseVariable`'s `correctResponse` (IM §7.1.12.5): `declared`, the correct response its
 * item declares, or `undeclared`.
 */
export type DeclaredCorrectResponse<V> =
  | { readonly kind: "declared"; readonly response: CorrectResponse<V> }
  | { readonly kind: "undeclared" };

/**
 * What a `ResponseVariable` holds beside its type (IM §7.1.12). `choiceSequence` is
 * `IdentifierList`s, each identifiers separated by a space (IM §7.2.1, reading `cat-clerical`).
 */
interface ResponseVariableOf<V> {
  readonly identifier: string;
  readonly choiceSequence: ReadonlyArray<string>;
  readonly correctResponse: DeclaredCorrectResponse<V>;
  readonly candidateResponse: CandidateResponse<V>;
}

/**
 * `ResponseVariable` (IM §7.1.12), by its cardinality: a base type of its own and plain values
 * where the cardinality is not `record`, field values where it is (reading `cat-value-forms`).
 */
export type ResponseVariable =
  | (ResponseVariableOf<ScalarValue> & {
      readonly cardinality: ScalarCardinalityTerm;
      readonly baseType: BaseTypeTerm;
    })
  | (ResponseVariableOf<FieldValue> & { readonly cardinality: "record" });

/**
 * `TemplateVariable` (IM §7.1.17), by its cardinality, as a {@link ResponseVariable}.
 */
export type TemplateVariable =
  | {
      readonly identifier: string;
      readonly cardinality: ScalarCardinalityTerm;
      readonly baseType: BaseTypeTerm;
      readonly value: ReadonlyArray<ScalarValue>;
    }
  | {
      readonly identifier: string;
      readonly cardinality: "record";
      readonly value: ReadonlyArray<FieldValue>;
    };

/**
 * What an `OutcomeVariable` holds beside its type (IM §7.1.9).
 */
interface OutcomeVariableOf<V> {
  readonly identifier: string;
  readonly view: ReadonlyArray<ViewTerm>;
  readonly interpretation: Stated<string>;
  readonly longInterpretation: Stated<string>;
  readonly normalMaximum: Stated<number>;
  readonly normalMinimum: Stated<number>;
  readonly masteryValue: Stated<number>;
  readonly value: ReadonlyArray<V>;
}

/**
 * `OutcomeVariable` (IM §7.1.9), by its cardinality, as a {@link ResponseVariable}.
 */
export type OutcomeVariable =
  | (OutcomeVariableOf<ScalarValue> & {
      readonly cardinality: ScalarCardinalityTerm;
      readonly baseType: BaseTypeTerm;
    })
  | (OutcomeVariableOf<FieldValue> & { readonly cardinality: "record" });

/**
 * `ItemResult` (IM §7.1.5). `datestamp` is an `xs:dateTime`.
 */
export interface ItemResult {
  readonly identifier: string;
  readonly sequenceIndex: Stated<number>;
  readonly datestamp: string;
  readonly sessionStatus: SessionStatusTerm;
  readonly responseVariables: ReadonlyArray<ResponseVariable>;
  readonly templateVariables: ReadonlyArray<TemplateVariable>;
  readonly outcomeVariables: ReadonlyArray<OutcomeVariable>;
  readonly candidateComment: Stated<string>;
}

/**
 * `TestResult` (IM §7.1.18).
 */
export interface TestResult {
  readonly identifier: string;
  readonly datestamp: string;
  readonly responseVariables: ReadonlyArray<ResponseVariable>;
  readonly templateVariables: ReadonlyArray<TemplateVariable>;
  readonly outcomeVariables: ReadonlyArray<OutcomeVariable>;
}

/**
 * `SessionIdentifier` (IM §7.1.16): `sourceID` an `AnyURI`, naming the system that assigned the
 * identifier.
 */
export interface SessionIdentifier {
  readonly sourceID: string;
  readonly identifier: string;
}

/**
 * `Context` (IM §7.1.3).
 */
export interface ResultContext {
  readonly sourcedId: Stated<string>;
  readonly sessionIdentifiers: ReadonlyArray<SessionIdentifier>;
}

/**
 * A result a report may carry or leave out: `reported`, with it, or `unreported`.
 */
export type Reported<R> =
  | { readonly kind: "reported"; readonly result: R }
  | { readonly kind: "unreported" };

/**
 * `AssessmentResult` (IM §7.1.1): QTI Results Reporting's, as `submitResults` sends it and an
 * engine returns it (reading `cat-results-reference`).
 */
export interface AssessmentResult {
  readonly context: Stated<ResultContext>;
  readonly testResult: Reported<TestResult>;
  readonly itemResult: ReadonlyArray<ItemResult>;
}

/**
 * A `sessionState` (IM §7.2.3; reading `cat-session-state`): `carried`, the engine's opaque state,
 * kept verbatim and returned in the next `submitResults`, or `stateless`, where the engine gave
 * none.
 */
export type SessionState =
  | { readonly kind: "carried"; readonly state: string }
  | { readonly kind: "stateless" };

/**
 * `Results` (IM §7.1.13): `submitResults`' `resultSet`.
 */
export interface Results {
  readonly assessmentResult: AssessmentResult;
  readonly sessionState: SessionState;
}

/**
 * `ItemSet` (IM §6.2, §7.1.6): the pool as the engine holds it, at least one identifier.
 */
export interface ItemSet {
  readonly itemIdentifiers: readonly [string, ...string[]];
}

/**
 * A stage's `stageLength` (IM §7.1.8.2; reading `cat-stage-length`): `whole`, qti-pie presents
 * the whole effective stage (the IG's absent, null or 0), or `count`, the first `count` of it, at
 * least 1 and at most the items the stage lists.
 */
export type StageLength =
  | { readonly kind: "whole" }
  | { readonly kind: "count"; readonly count: number };

/**
 * `NextItemSet` (IM §7.1.8): a stage, at least one item (IM §7.1.8.1, [1..unbounded]). The
 * session's end is no stage ({@link SubmitResultsOut}, reading `cat-session-end`); a valid
 * answer's stage is `#ledger/cat/validate.ts`'s `ValidStage`.
 */
export interface NextItemSet {
  readonly itemIdentifiers: readonly [string, ...string[]];
  readonly stageLength: StageLength;
}

/**
 * `imsx_CodeMinorField` (IM §7.1.21): `name` the system that produced it, as text (reading
 * `cat-status`).
 */
export interface CodeMinorField {
  readonly name: string;
  readonly value: CodeMinorTerm;
}

/**
 * `imsx_StatusInfo` (IM §7.1.22): `codeMinor` its `imsx_CodeMinor`'s fields (IM §7.1.20,
 * [1..unbounded]), none where the status carries no code minor.
 */
export interface StatusInfo {
  readonly codeMajor: CodeMajorTerm;
  readonly severity: SeverityTerm;
  readonly description: Stated<string>;
  readonly codeMinor: ReadonlyArray<CodeMinorField>;
}

/**
 * A status beside the code major an answer is discriminated by.
 */
export type StatusDetail = Omit<StatusInfo, "codeMajor">;

/**
 * An engine's answer to an operation with out parameters, by its code major: a `success` with the
 * operation's out parameters, or a `failure`, `processing` or `unsupported` with none (reading
 * `cat-all-parameters`). qti-pie checks it whole before reading any of it
 * (`#ledger/cat/validate.ts`).
 */
export type EngineAnswer<Out> =
  | { readonly kind: "success"; readonly status: StatusDetail; readonly out: Out }
  | { readonly kind: Exclude<CodeMajorTerm, "success">; readonly status: StatusDetail };

/**
 * An engine's answer to an operation with no out parameter (`endSection`, `endSession`), by its
 * code major.
 */
export interface AckAnswer {
  readonly kind: CodeMajorTerm;
  readonly status: StatusDetail;
}

/**
 * `createSection`'s out parameters on success (IM §5.2.1).
 */
export interface CreateSectionOut {
  readonly sectionIdentifier: string;
}

/**
 * `getSection`'s out parameters on success (IM §5.2.2).
 */
export interface GetSectionOut {
  readonly items: ItemSet;
  readonly section: Section;
}

/**
 * `createSession`'s out parameters on success (IM §5.3.1; reading `cat-all-parameters`): a first
 * stage, which no end can stand for (reading `cat-session-end`).
 */
export interface CreateSessionOut {
  readonly sessionIdentifier: string;
  readonly nextItems: NextItemSet;
  readonly sessionState: SessionState;
}

/**
 * `submitResults`' out parameters on success (IM §5.3.3; readings `cat-all-parameters`,
 * `cat-session-end`): a next `stage`, with the engine's state, or the session's `end`, which
 * carries none; either with the engine's `AssessmentResult` where it reports one. A valid answer's
 * are `#ledger/cat/validate.ts`'s `ValidSubmitResultsOut`.
 */
export type SubmitResultsOut =
  | {
      readonly kind: "stage";
      readonly nextItems: NextItemSet;
      readonly assessmentResult: Reported<AssessmentResult>;
      readonly sessionState: SessionState;
    }
  | { readonly kind: "end"; readonly assessmentResult: Reported<AssessmentResult> };

/**
 * Every operation's answer, by its `CatOperation` term.
 */
export interface AnswerOf extends Readonly<Record<CatOperationTerm, unknown>> {
  readonly createSection: EngineAnswer<CreateSectionOut>;
  readonly getSection: EngineAnswer<GetSectionOut>;
  readonly endSection: AckAnswer;
  readonly createSession: EngineAnswer<CreateSessionOut>;
  readonly submitResults: EngineAnswer<SubmitResultsOut>;
  readonly endSession: AckAnswer;
}

/**
 * The parameters of a call that names a registered section: its identifier, and the `Section` it
 * was registered with, which a pure engine reads in place of a registration of its own.
 */
export interface SectionCall {
  readonly sectionIdentifier: string;
  readonly section: Section;
}

/**
 * The parameters of a call that names a candidate session.
 */
export interface SessionCall extends SectionCall {
  readonly sessionIdentifier: string;
}

/**
 * An engine: the six operations of IM §5, each a pure synchronous function of its in parameters
 * (IM §5.2, §5.3), its answer an engine's answer in IM terms.
 */
export interface CatEngine {
  readonly createSection: (input: { readonly section: Section }) => AnswerOf["createSection"];
  readonly getSection: (input: SectionCall) => AnswerOf["getSection"];
  readonly endSection: (input: SectionCall) => AnswerOf["endSection"];
  readonly createSession: (
    input: SectionCall & { readonly session: Session },
  ) => AnswerOf["createSession"];
  readonly submitResults: (
    input: SessionCall & { readonly resultSet: Results },
  ) => AnswerOf["submitResults"];
  readonly endSession: (input: SessionCall) => AnswerOf["endSession"];
}

/**
 * The engines a deployment calls, by their roster names (the registry's `CatEngine`): the runtime
 * binds the code that answers for each name, metis's policy in process or an adapter.
 */
export class CatEngines extends Context.Service<CatEngines, ReadonlyMap<string, CatEngine>>()(
  "@qti-pie/ledger/cat/CatEngines",
) {}
