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
 * `cat-pnp-demographics-prior`), each primitive the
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
 * `PCIContext` (IM §7.1.10).
 */
export interface PciContext {
  readonly customTypeIdentifier?: string;
  readonly interactionKind?: string;
}

/**
 * `QTIMetadata` (IM §7.1.11): QTI 3.0 Metadata's `QTIMetadataDType` (reading
 * `cat-metadata-file`). `toolName`, `toolVersion` and `toolVendor` are `String256`s, at most 256
 * code points (IM §7.2.4).
 */
export interface QtiMetadata {
  readonly itemTemplate?: boolean;
  readonly timeDependent?: boolean;
  readonly composite?: boolean;
  readonly interactionType?: ReadonlyArray<InteractionTypeTerm>;
  readonly portableCustomInteractionContext?: PciContext;
  readonly feedbackType?: FeedbackTypeTerm;
  readonly solutionAvailable?: boolean;
  readonly scoringMode?: ReadonlyArray<ScoringModeTerm>;
  readonly toolName?: string;
  readonly toolVersion?: string;
  readonly toolVendor?: string;
}

/**
 * `Section` (IM §7.1.14): what `createSection` sends and `getSection` returns, aligned to the QTI
 * adaptive section: `sectionConfiguration` the Base64 of its settings file, `qtiUsagedata` of its
 * usage data file, `qtiMetadata` its metadata file's record (readings `cat-config-files`,
 * `cat-usagedata`, `cat-metadata-file`).
 */
export interface Section {
  readonly sectionConfiguration: string;
  readonly qtiUsagedata?: string;
  readonly qtiMetadata?: QtiMetadata;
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
 * `Session` (IM §7.1.15): the candidate data `createSession` carries, every attribute optional:
 * `personalNeedsAndPreferences` the Base64 of the child's PNP as afa-pnp writes it, where the
 * application gives one, and the prior data it gives; no `demographics`, which qti-pie never sends
 * (reading `cat-pnp-demographics-prior`, Bjorn's decision D1).
 */
export interface Session {
  readonly personalNeedsAndPreferences?: string;
  readonly priorData?: ReadonlyArray<KeyValuePair>;
}

/**
 * `Value` (IM §7.1.19): one value in its base type's lexical form (reading `cat-value-forms`),
 * a record field's with its field identifier and base type.
 */
export interface Value {
  readonly fieldIdentifier?: string;
  readonly baseType?: BaseTypeTerm;
  readonly value: string;
}

/**
 * `CandidateResponse` (IM §7.1.2).
 */
export interface CandidateResponse {
  readonly value?: ReadonlyArray<Value>;
}

/**
 * `CorrectResponse` (IM §7.1.4).
 */
export interface CorrectResponse {
  readonly interpretation?: string;
  readonly value?: ReadonlyArray<Value>;
}

/**
 * `ResponseVariable` (IM §7.1.12). `choiceSequence` is `IdentifierList`s, each identifiers
 * separated by a space (IM §7.2.1, reading `cat-clerical`).
 */
export interface ResponseVariable {
  readonly identifier: string;
  readonly cardinality: CardinalityTerm;
  readonly baseType?: BaseTypeTerm;
  readonly choiceSequence?: ReadonlyArray<string>;
  readonly correctResponse?: CorrectResponse;
  readonly candidateResponse: CandidateResponse;
}

/**
 * `TemplateVariable` (IM §7.1.17).
 */
export interface TemplateVariable {
  readonly identifier: string;
  readonly cardinality: CardinalityTerm;
  readonly baseType?: BaseTypeTerm;
  readonly value?: ReadonlyArray<Value>;
}

/**
 * `OutcomeVariable` (IM §7.1.9).
 */
export interface OutcomeVariable {
  readonly identifier: string;
  readonly cardinality: CardinalityTerm;
  readonly baseType?: BaseTypeTerm;
  readonly view?: ReadonlyArray<ViewTerm>;
  readonly interpretation?: string;
  readonly longInterpretation?: string;
  readonly normalMaximum?: number;
  readonly normalMinimum?: number;
  readonly masteryValue?: number;
  readonly value?: ReadonlyArray<Value>;
}

/**
 * `ItemResult` (IM §7.1.5). `datestamp` is an `xs:dateTime`.
 */
export interface ItemResult {
  readonly identifier: string;
  readonly sequenceIndex?: number;
  readonly datestamp: string;
  readonly sessionStatus: SessionStatusTerm;
  readonly responseVariables?: ReadonlyArray<ResponseVariable>;
  readonly templateVariables?: ReadonlyArray<TemplateVariable>;
  readonly outcomeVariables?: ReadonlyArray<OutcomeVariable>;
  readonly candidateComment?: string;
}

/**
 * `TestResult` (IM §7.1.18).
 */
export interface TestResult {
  readonly identifier: string;
  readonly datestamp: string;
  readonly responseVariables?: ReadonlyArray<ResponseVariable>;
  readonly templateVariables?: ReadonlyArray<TemplateVariable>;
  readonly outcomeVariables?: ReadonlyArray<OutcomeVariable>;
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
  readonly sourcedId?: string;
  readonly sessionIdentifiers?: ReadonlyArray<SessionIdentifier>;
}

/**
 * `AssessmentResult` (IM §7.1.1): QTI Results Reporting's, as `submitResults` sends it and an
 * engine returns it (reading `cat-results-reference`).
 */
export interface AssessmentResult {
  readonly context?: ResultContext;
  readonly testResult?: TestResult;
  readonly itemResult?: ReadonlyArray<ItemResult>;
}

/**
 * `Results` (IM §7.1.13): `submitResults`' `resultSet`.
 */
export interface Results {
  readonly assessmentResult: AssessmentResult;
  readonly sessionState?: string;
}

/**
 * `ItemSet` (IM §7.1.6): the pool as the engine holds it.
 */
export interface ItemSet {
  readonly itemIdentifiers: ReadonlyArray<string>;
}

/**
 * `NextItemSet` (IM §7.1.8): a stage. One with no identifiers and a `stageLength` absent or 0 is
 * the session's end (reading `cat-session-end`); a valid answer's stage is
 * `#ledger/cat/validate.ts`'s `ValidStage`.
 */
export interface NextItemSet {
  readonly itemIdentifiers: ReadonlyArray<string>;
  readonly stageLength?: number;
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
 * `imsx_StatusInfo` (IM §7.1.22): a code minor holds at least one field (IM §7.1.20,
 * [1..unbounded]).
 */
export interface StatusInfo {
  readonly codeMajor: CodeMajorTerm;
  readonly severity: SeverityTerm;
  readonly description?: string;
  readonly codeMinor?: { readonly fields: readonly [CodeMinorField, ...CodeMinorField[]] };
}

/**
 * An engine's answer: its status and, where the status is a success, the operation's out
 * parameters. qti-pie checks it whole before reading any of it (`#ledger/cat/validate.ts`).
 */
export interface RawAnswer<Out> {
  readonly status: StatusInfo;
  readonly out?: Out;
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
 * `createSession`'s out parameters on success (IM §5.3.1; reading `cat-all-parameters`).
 */
export interface CreateSessionOut {
  readonly sessionIdentifier: string;
  readonly nextItems: NextItemSet;
  readonly sessionState?: string;
}

/**
 * `submitResults`' out parameters on success (IM §5.3.3; reading `cat-all-parameters`): an
 * absent `nextItems` ends the session. A valid answer's are `#ledger/cat/validate.ts`'s
 * `ValidSubmitResultsOut`, a stage or the session's end.
 */
export interface SubmitResultsOut {
  readonly nextItems?: NextItemSet;
  readonly assessmentResult?: AssessmentResult;
  readonly sessionState?: string;
}

/**
 * The out parameters of an operation that has none (`endSection`, `endSession`).
 */
export type NoOut = { readonly [key: string]: never };

/**
 * Every operation's out parameters, by its `CatOperation` term.
 */
export interface OutOf extends Readonly<Record<CatOperationTerm, unknown>> {
  readonly createSection: CreateSectionOut;
  readonly getSection: GetSectionOut;
  readonly endSection: NoOut;
  readonly createSession: CreateSessionOut;
  readonly submitResults: SubmitResultsOut;
  readonly endSession: NoOut;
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
  readonly createSection: (input: { readonly section: Section }) => RawAnswer<CreateSectionOut>;
  readonly getSection: (input: SectionCall) => RawAnswer<GetSectionOut>;
  readonly endSection: (input: SectionCall) => RawAnswer<NoOut>;
  readonly createSession: (
    input: SectionCall & { readonly session: Session },
  ) => RawAnswer<CreateSessionOut>;
  readonly submitResults: (
    input: SessionCall & { readonly resultSet: Results },
  ) => RawAnswer<SubmitResultsOut>;
  readonly endSession: (input: SessionCall) => RawAnswer<NoOut>;
}

/**
 * The engines a deployment calls, by their roster names (the registry's `CatEngine`): the runtime
 * binds the code that answers for each name, metis's policy in process or an adapter.
 */
export class CatEngines extends Context.Service<CatEngines, ReadonlyMap<string, CatEngine>>()(
  "@qti-pie/ledger/cat/CatEngines",
) {}
