/**
 * The seam's classes (`#ledger/cat/seam.ts`) as CAT 1.0's JSON: each class an object whose members
 * are its IM attributes by their IM names, as the REST/JSON binding's payloads spell them (binding
 * §6), what an adapter to a remote engine sends and reads (reading `cat-binding-out-of-scope`).
 *
 * Each encoder is total and writes the one canonical form: an attribute the seam holds absent
 * (`unstated`, `unreferenced`, `undeclared`, `unreported`, `stateless`, a `whole` stage) and an
 * empty [0..*] list are omitted, never written null or empty; a scalar variable writes its
 * `baseType`, a record variable none, and a record's field values each their `fieldIdentifier` and
 * `baseType`; a `submitResults` end writes no `nextItems` and no `sessionState`; a status is the
 * binding's `imsx_` form.
 *
 * Each decoder reads every spelling CAT allows: an attribute absent or null, and an empty [0..*]
 * list, is absent; a `stageLength` absent, null or 0 is the whole stage; `submitResults`' session
 * end is any of the IG's end forms (IG §4.2, reading `cat-session-end`); a member CAT does not
 * define is ignored (IG §6.2, reading `cat-extensions`). It checks JSON's types and the IM's
 * vocabularies only: lexical forms, LUIDs, pools and stages are `#ledger/cat/validate.ts`'s to
 * judge. A form the seam cannot hold, because CAT forbids it, is refused naming the rule that
 * forbids it ({@link CatJsonReason}).
 *
 * The readers are plain functions over `Result` (Effect's `Result.gen`): no Effect `Schema`, whose
 * transformations would have to spell each IG alternative and each forbidden form as a schema of
 * its own, for no runtime it gives.
 *
 * @module
 */
import { Array as Arr, Predicate, Result } from "effect";
import {
  baseTypeTerms,
  cardinalityTerms,
  feedbackTypeTerms,
  interactionTypeTerms,
  scoringModeTerms,
  sessionStatusTerms,
  viewTerms,
} from "#ledger/cat/seam.ts";
import {
  codeMajorTerms,
  codeMinorTerms,
  severityTerms,
} from "#ledger/cat/seam.schema.ts";
import type {
  AssessmentResult,
  CatInvalidRuleTerm,
  CodeMinorField,
  CorrectResponse,
  CreateSectionOut,
  CreateSessionOut,
  DeclaredCorrectResponse,
  FieldValue,
  GetSectionOut,
  ItemResult,
  ItemSet,
  KeyValuePair,
  NextItemSet,
  OutcomeVariable,
  PciContext,
  QtiMetadata,
  Reported,
  ResponseVariable,
  ResultContext,
  Results,
  ScalarValue,
  Section,
  SectionMetadata,
  SectionUsagedata,
  Session,
  SessionIdentifier,
  SessionPnp,
  SessionState,
  StageLength,
  Stated,
  StatusInfo,
  SubmitResultsOut,
  TemplateVariable,
  TestResult,
} from "#ledger/cat/seam.ts";

/**
 * A JSON value (RFC 8259).
 */
export type CatJson =
  | null
  | boolean
  | number
  | string
  | ReadonlyArray<CatJson>
  | { readonly [member: string]: CatJson };

/**
 * A JSON object.
 */
export type CatJsonObject = { readonly [member: string]: CatJson };

/**
 * Why a decoder refused a JSON value: `shape`, a member absent where CAT requires it or of the
 * wrong JSON type or vocabulary, with what was expected; or `forbidden`, a form CAT forbids, which
 * the seam cannot hold, with the rule of `catInvalidRuleTerms` that forbids it.
 */
export type CatJsonReason =
  | { readonly kind: "shape"; readonly expected: string }
  | { readonly kind: "forbidden"; readonly rule: CatInvalidRuleTerm };

/**
 * A decoder's refusal: where in the value (a path from `$`, the value itself), and why.
 */
export interface CatJsonRefusal {
  readonly path: string;
  readonly reason: CatJsonReason;
}

/**
 * What a decoder made of a JSON value: `decoded`, the seam's class, or `refused`, with where and
 * why.
 */
export type Decoded<T> =
  | { readonly kind: "decoded"; readonly value: T }
  | { readonly kind: "refused"; readonly refusal: CatJsonRefusal };

/**
 * A member an object may write: its name and value, or none.
 */
type Member = readonly [] | readonly [readonly [string, CatJson]];

/**
 * A member always written.
 *
 * @param name - The member's name.
 * @param value - Its value.
 * @returns The member.
 */
const member = (name: string, value: CatJson): Member => [[name, value]];

/**
 * A [0..1] attribute's member: written where stated.
 *
 * @param name - The attribute's name.
 * @param stated - The attribute.
 * @param encode - Its value's encoder.
 * @returns The member, none where unstated.
 */
const statedMember = <T>(name: string, stated: Stated<T>, encode: (value: T) => CatJson): Member =>
  stated.kind === "stated" ? member(name, encode(stated.value)) : [];

/**
 * A [0..*] attribute's member: written where the list holds an entry.
 *
 * @param name - The attribute's name.
 * @param list - The list.
 * @param encode - An entry's encoder.
 * @returns The member, none where the list is empty.
 */
const listMember = <T>(
  name: string,
  list: ReadonlyArray<T>,
  encode: (value: T) => CatJson,
): Member => (list.length === 0 ? [] : member(name, list.map(encode)));

/**
 * An object of members.
 *
 * @param members - Its members, in order.
 * @returns The object.
 */
const objectOf = (members: ReadonlyArray<Member>): CatJsonObject =>
  Object.fromEntries(members.flat());

/**
 * A text, number, boolean or term, as itself.
 *
 * @param value - The value.
 * @returns The JSON value.
 */
const same = (value: CatJson): CatJson => value;

/**
 * `PCIContext` (IM §7.1.10) as JSON.
 *
 * @param context - The context.
 * @returns Its JSON.
 */
const pciContextJson = (context: PciContext): CatJsonObject =>
  objectOf([
    statedMember("customTypeIdentifier", context.customTypeIdentifier, same),
    statedMember("interactionKind", context.interactionKind, same),
  ]);

/**
 * `QTIMetadata` (IM §7.1.11) as JSON: the record whose canonical JSON the ledger digests
 * (`#ledger/cat/registrations.ts`; reading `cat-metadata-file`).
 *
 * @param metadata - The record.
 * @returns Its JSON.
 */
export const qtiMetadataJson = (metadata: QtiMetadata): CatJsonObject =>
  objectOf([
    statedMember("itemTemplate", metadata.itemTemplate, same),
    statedMember("timeDependent", metadata.timeDependent, same),
    statedMember("composite", metadata.composite, same),
    listMember("interactionType", metadata.interactionType, same),
    statedMember(
      "portableCustomInteractionContext",
      metadata.portableCustomInteractionContext,
      pciContextJson,
    ),
    statedMember("feedbackType", metadata.feedbackType, same),
    statedMember("solutionAvailable", metadata.solutionAvailable, same),
    listMember("scoringMode", metadata.scoringMode, same),
    statedMember("toolName", metadata.toolName, same),
    statedMember("toolVersion", metadata.toolVersion, same),
    statedMember("toolVendor", metadata.toolVendor, same),
  ]);

/**
 * `Section` (IM §7.1.14) as JSON: `createSection`'s request payload (binding §6.1).
 *
 * @param section - The section.
 * @returns Its JSON.
 */
export const sectionJson = (section: Section): CatJsonObject =>
  objectOf([
    section.qtiMetadata.kind === "referenced"
      ? member("qtiMetadata", qtiMetadataJson(section.qtiMetadata.metadata))
      : [],
    section.qtiUsagedata.kind === "referenced"
      ? member("qtiUsagedata", section.qtiUsagedata.usagedata)
      : [],
    member("sectionConfiguration", section.sectionConfiguration),
  ]);

/**
 * `KeyValuePair` (IM §7.1.7) as JSON.
 *
 * @param pair - The pair.
 * @returns Its JSON.
 */
const keyValuePairJson = (pair: KeyValuePair): CatJsonObject =>
  objectOf([member("key", pair.key), member("value", pair.value)]);

/**
 * `Session` (IM §7.1.15) as JSON: `createSession`'s request payload (binding §6.3).
 *
 * @param session - The session.
 * @returns Its JSON.
 */
export const sessionJson = (session: Session): CatJsonObject =>
  objectOf([
    session.personalNeedsAndPreferences.kind === "stated"
      ? member("personalNeedsAndPreferences", session.personalNeedsAndPreferences.pnp)
      : [],
    listMember("priorData", session.priorData, keyValuePairJson),
  ]);

/**
 * A scalar variable's `Value` (IM §7.1.19) as JSON.
 *
 * @param value - The value.
 * @returns Its JSON.
 */
const scalarValueJson = (value: ScalarValue): CatJsonObject =>
  objectOf([member("value", value.value)]);

/**
 * A record field's `Value` (IM §7.1.19) as JSON.
 *
 * @param value - The value.
 * @returns Its JSON.
 */
const fieldValueJson = (value: FieldValue): CatJsonObject =>
  objectOf([
    member("fieldIdentifier", value.fieldIdentifier),
    member("baseType", value.baseType),
    member("value", value.value),
  ]);

/**
 * `CorrectResponse` (IM §7.1.4) as JSON.
 *
 * @param response - The response.
 * @param encode - A value's encoder.
 * @returns Its JSON.
 */
const correctResponseJson = <V>(
  response: CorrectResponse<V>,
  encode: (value: V) => CatJson,
): CatJsonObject =>
  objectOf([
    statedMember("interpretation", response.interpretation, same),
    listMember("value", response.value, encode),
  ]);

/**
 * A `ResponseVariable`'s members past its type, as JSON.
 *
 * @param variable - The variable.
 * @param variable.choiceSequence - Its choice sequences.
 * @param variable.correctResponse - Its correct response.
 * @param variable.candidateResponse - Its candidate response.
 * @param encode - A value's encoder.
 * @returns Its members.
 */
const responseMembers = <V>(
  variable: {
    readonly choiceSequence: ReadonlyArray<string>;
    readonly correctResponse: DeclaredCorrectResponse<V>;
    readonly candidateResponse: { readonly value: ReadonlyArray<V> };
  },
  encode: (value: V) => CatJson,
): ReadonlyArray<Member> => [
  listMember("choiceSequence", variable.choiceSequence, same),
  variable.correctResponse.kind === "declared"
    ? member("correctResponse", correctResponseJson(variable.correctResponse.response, encode))
    : [],
  member(
    "candidateResponse",
    objectOf([listMember("value", variable.candidateResponse.value, encode)]),
  ),
];

/**
 * `ResponseVariable` (IM §7.1.12) as JSON.
 *
 * @param variable - The variable.
 * @returns Its JSON.
 */
const responseVariableJson = (variable: ResponseVariable): CatJsonObject =>
  variable.cardinality === "record"
    ? objectOf([
        member("identifier", variable.identifier),
        member("cardinality", variable.cardinality),
        ...responseMembers(variable, fieldValueJson),
      ])
    : objectOf([
        member("identifier", variable.identifier),
        member("cardinality", variable.cardinality),
        member("baseType", variable.baseType),
        ...responseMembers(variable, scalarValueJson),
      ]);

/**
 * `TemplateVariable` (IM §7.1.17) as JSON.
 *
 * @param variable - The variable.
 * @returns Its JSON.
 */
const templateVariableJson = (variable: TemplateVariable): CatJsonObject =>
  variable.cardinality === "record"
    ? objectOf([
        member("identifier", variable.identifier),
        member("cardinality", variable.cardinality),
        listMember("value", variable.value, fieldValueJson),
      ])
    : objectOf([
        member("identifier", variable.identifier),
        member("cardinality", variable.cardinality),
        member("baseType", variable.baseType),
        listMember("value", variable.value, scalarValueJson),
      ]);

/**
 * An `OutcomeVariable`'s members past its type, as JSON.
 *
 * @param variable - The variable.
 * @param variable.view - Its views.
 * @param variable.interpretation - Its interpretation.
 * @param variable.longInterpretation - Its long interpretation.
 * @param variable.normalMaximum - Its normal maximum.
 * @param variable.normalMinimum - Its normal minimum.
 * @param variable.masteryValue - Its mastery value.
 * @param variable.value - Its values.
 * @param encode - A value's encoder.
 * @returns Its members.
 */
const outcomeMembers = <V>(
  variable: {
    readonly view: OutcomeVariable["view"];
    readonly interpretation: Stated<string>;
    readonly longInterpretation: Stated<string>;
    readonly normalMaximum: Stated<number>;
    readonly normalMinimum: Stated<number>;
    readonly masteryValue: Stated<number>;
    readonly value: ReadonlyArray<V>;
  },
  encode: (value: V) => CatJson,
): ReadonlyArray<Member> => [
  listMember("view", variable.view, same),
  statedMember("interpretation", variable.interpretation, same),
  statedMember("longInterpretation", variable.longInterpretation, same),
  statedMember("normalMaximum", variable.normalMaximum, same),
  statedMember("normalMinimum", variable.normalMinimum, same),
  statedMember("masteryValue", variable.masteryValue, same),
  listMember("value", variable.value, encode),
];

/**
 * `OutcomeVariable` (IM §7.1.9) as JSON.
 *
 * @param variable - The variable.
 * @returns Its JSON.
 */
const outcomeVariableJson = (variable: OutcomeVariable): CatJsonObject =>
  variable.cardinality === "record"
    ? objectOf([
        member("identifier", variable.identifier),
        member("cardinality", variable.cardinality),
        ...outcomeMembers(variable, fieldValueJson),
      ])
    : objectOf([
        member("identifier", variable.identifier),
        member("cardinality", variable.cardinality),
        member("baseType", variable.baseType),
        ...outcomeMembers(variable, scalarValueJson),
      ]);

/**
 * A result's variables as JSON members.
 *
 * @param result - The result.
 * @returns Its members.
 */
const variableMembers = (result: TestResult | ItemResult): ReadonlyArray<Member> => [
  listMember("responseVariables", result.responseVariables, responseVariableJson),
  listMember("templateVariables", result.templateVariables, templateVariableJson),
  listMember("outcomeVariables", result.outcomeVariables, outcomeVariableJson),
];

/**
 * `TestResult` (IM §7.1.18) as JSON.
 *
 * @param result - The result.
 * @returns Its JSON.
 */
const testResultJson = (result: TestResult): CatJsonObject =>
  objectOf([
    member("identifier", result.identifier),
    member("datestamp", result.datestamp),
    ...variableMembers(result),
  ]);

/**
 * `ItemResult` (IM §7.1.5) as JSON.
 *
 * @param result - The result.
 * @returns Its JSON.
 */
const itemResultJson = (result: ItemResult): CatJsonObject =>
  objectOf([
    member("identifier", result.identifier),
    statedMember("sequenceIndex", result.sequenceIndex, same),
    member("datestamp", result.datestamp),
    member("sessionStatus", result.sessionStatus),
    ...variableMembers(result),
    statedMember("candidateComment", result.candidateComment, same),
  ]);

/**
 * `SessionIdentifier` (IM §7.1.16) as JSON.
 *
 * @param identifier - The identifier.
 * @returns Its JSON.
 */
const sessionIdentifierJson = (identifier: SessionIdentifier): CatJsonObject =>
  objectOf([member("sourceID", identifier.sourceID), member("identifier", identifier.identifier)]);

/**
 * `Context` (IM §7.1.3) as JSON.
 *
 * @param context - The context.
 * @returns Its JSON.
 */
const contextJson = (context: ResultContext): CatJsonObject =>
  objectOf([
    statedMember("sourcedId", context.sourcedId, same),
    listMember("sessionIdentifiers", context.sessionIdentifiers, sessionIdentifierJson),
  ]);

/**
 * `AssessmentResult` (IM §7.1.1) as JSON.
 *
 * @param result - The result.
 * @returns Its JSON.
 */
export const assessmentResultJson = (result: AssessmentResult): CatJsonObject =>
  objectOf([
    statedMember("context", result.context, contextJson),
    result.testResult.kind === "reported"
      ? member("testResult", testResultJson(result.testResult.result))
      : [],
    listMember("itemResult", result.itemResult, itemResultJson),
  ]);

/**
 * A `sessionState` as a member: written where carried.
 *
 * @param state - The state.
 * @returns The member.
 */
const stateMember = (state: SessionState): Member =>
  state.kind === "carried" ? member("sessionState", state.state) : [];

/**
 * A reported `AssessmentResult` as a member.
 *
 * @param reported - The result, or none.
 * @returns The member.
 */
const reportedMember = (reported: Reported<AssessmentResult>): Member =>
  reported.kind === "reported"
    ? member("assessmentResult", assessmentResultJson(reported.result))
    : [];

/**
 * `Results` (IM §7.1.13) as JSON: `submitResults`' request payload (binding §6.11).
 *
 * @param results - The results.
 * @returns Its JSON.
 */
export const resultsJson = (results: Results): CatJsonObject =>
  objectOf([
    member("assessmentResult", assessmentResultJson(results.assessmentResult)),
    stateMember(results.sessionState),
  ]);

/**
 * `NextItemSet` (IM §7.1.8) as JSON: a whole stage writes no `stageLength`.
 *
 * @param stage - The stage.
 * @returns Its JSON.
 */
const nextItemSetJson = (stage: NextItemSet): CatJsonObject =>
  objectOf([
    member("itemIdentifiers", [...stage.itemIdentifiers]),
    stage.stageLength.kind === "count" ? member("stageLength", stage.stageLength.count) : [],
  ]);

/**
 * `createSection`'s out parameters as JSON (binding §6.2.1).
 *
 * @param out - The out parameters.
 * @returns Their JSON.
 */
export const createSectionOutJson = (out: CreateSectionOut): CatJsonObject =>
  objectOf([member("sectionIdentifier", out.sectionIdentifier)]);

/**
 * `getSection`'s out parameters as JSON (binding §6.10.1).
 *
 * @param out - The out parameters.
 * @returns Their JSON.
 */
export const getSectionOutJson = (out: GetSectionOut): CatJsonObject =>
  objectOf([
    member("items", objectOf([member("itemIdentifiers", [...out.items.itemIdentifiers])])),
    member("section", sectionJson(out.section)),
  ]);

/**
 * `createSession`'s out parameters as JSON (binding §6.4.1).
 *
 * @param out - The out parameters.
 * @returns Their JSON.
 */
export const createSessionOutJson = (out: CreateSessionOut): CatJsonObject =>
  objectOf([
    member("sessionIdentifier", out.sessionIdentifier),
    member("nextItems", nextItemSetJson(out.nextItems)),
    stateMember(out.sessionState),
  ]);

/**
 * `submitResults`' out parameters as JSON (binding §6.12.1): a session's end omits `nextItems`
 * and `sessionState` (IG §4.2).
 *
 * @param out - The out parameters.
 * @returns Their JSON.
 */
export const submitResultsOutJson = (out: SubmitResultsOut): CatJsonObject =>
  out.kind === "end"
    ? objectOf([reportedMember(out.assessmentResult)])
    : objectOf([
        member("nextItems", nextItemSetJson(out.nextItems)),
        reportedMember(out.assessmentResult),
        stateMember(out.sessionState),
      ]);

/**
 * `imsx_CodeMinorField` (IM §7.1.21) as JSON.
 *
 * @param field - The field.
 * @returns Its JSON.
 */
const codeMinorFieldJson = (field: CodeMinorField): CatJsonObject =>
  objectOf([
    member("imsx_codeMinorFieldName", field.name),
    member("imsx_codeMinorFieldValue", field.value),
  ]);

/**
 * `imsx_StatusInfo` (IM §7.1.22) in the binding's `imsx_` form (binding §6.2.2): no
 * `imsx_codeMinor` where the status carries no code minor field.
 *
 * @param status - The status.
 * @returns Its JSON.
 */
export const statusJson = (status: StatusInfo): CatJsonObject =>
  objectOf([
    member("imsx_codeMajor", status.codeMajor),
    member("imsx_severity", status.severity),
    statedMember("imsx_description", status.description, same),
    status.codeMinor.length === 0
      ? []
      : member(
          "imsx_codeMinor",
          objectOf([member("imsx_codeMinorField", status.codeMinor.map(codeMinorFieldJson))]),
        ),
  ]);

/**
 * A reading: the value read, or the refusal.
 */
type Read<T> = Result.Result<T, CatJsonRefusal>;

/**
 * A reader of a value at a path.
 */
type Reader<T> = (value: unknown, path: string) => Read<T>;

/**
 * An object of a JSON value, as a reader reads it.
 */
type Fields = { readonly [member: string]: unknown };

/**
 * A refusal of a value's shape.
 *
 * @param path - Where.
 * @param expected - What was expected there.
 * @returns The refusal.
 */
const refuse = (path: string, expected: string): Read<never> =>
  Result.fail({ path, reason: { expected, kind: "shape" } });

/**
 * A refusal of a form CAT forbids.
 *
 * @param path - Where.
 * @param rule - The rule that forbids it.
 * @returns The refusal.
 */
const forbid = (path: string, rule: CatInvalidRuleTerm): Read<never> =>
  Result.fail({ path, reason: { kind: "forbidden", rule } });

/**
 * Whether a member is absent: undefined or null (IG: "omitted, null").
 *
 * @param value - The member's value.
 * @returns Whether it is absent.
 */
const isAbsent = (value: unknown): value is null | undefined =>
  value === undefined || value === null;

/**
 * An object.
 *
 * @param value - The value.
 * @param path - Where.
 * @returns Its members.
 */
const readObject: Reader<Fields> = (value, path) =>
  Predicate.isReadonlyObject(value) && !Arr.isArray(value)
    ? Result.succeed(value)
    : refuse(path, "an object");

/**
 * A string.
 *
 * @param value - The value.
 * @param path - Where.
 * @returns The string.
 */
const readString: Reader<string> = (value, path) =>
  Predicate.isString(value) ? Result.succeed(value) : refuse(path, "a string");

/**
 * A number.
 *
 * @param value - The value.
 * @param path - Where.
 * @returns The number.
 */
const readNumber: Reader<number> = (value, path) =>
  Predicate.isNumber(value) ? Result.succeed(value) : refuse(path, "a number");

/**
 * A boolean.
 *
 * @param value - The value.
 * @param path - Where.
 * @returns The boolean.
 */
const readBoolean: Reader<boolean> = (value, path) =>
  Predicate.isBoolean(value) ? Result.succeed(value) : refuse(path, "a boolean");

/**
 * A term of a vocabulary.
 *
 * @param terms - The vocabulary.
 * @param name - The vocabulary's name.
 * @returns The term's reader.
 */
const readTerm =
  <T extends string>(terms: ReadonlyArray<T>, name: string): Reader<T> =>
  (value, path) => {
    const term = terms.find((each) => each === value);

    return term === undefined ? refuse(path, `a ${name} term`) : Result.succeed(term);
  };

/**
 * A member's path.
 *
 * @param path - The object's path.
 * @param name - The member's name.
 * @returns The member's path.
 */
const at = (path: string, name: string): string => `${path}.${name}`;

/**
 * A [1] attribute.
 *
 * @param fields - The object.
 * @param name - The attribute's name.
 * @param path - The object's path.
 * @param read - Its reader.
 * @returns Its value.
 */
const one = <T>(fields: Fields, name: string, path: string, read: Reader<T>): Read<T> =>
  isAbsent(fields[name]) ? refuse(at(path, name), "a value") : read(fields[name], at(path, name));

/**
 * A [0..1] attribute, absent where undefined or null.
 *
 * @param fields - The object.
 * @param name - The attribute's name.
 * @param path - The object's path.
 * @param read - Its reader.
 * @returns The attribute, stated or unstated.
 */
const stated = <T>(fields: Fields, name: string, path: string, read: Reader<T>): Read<Stated<T>> =>
  isAbsent(fields[name])
    ? Result.succeed({ kind: "unstated" })
    : Result.map(read(fields[name], at(path, name)), (value) => ({ kind: "stated", value }));

/**
 * A list of values, each read.
 *
 * @param read - An entry's reader.
 * @returns The list's reader.
 */
const readArrayOf =
  <T>(read: Reader<T>): Reader<ReadonlyArray<T>> =>
  (value, path) =>
    Arr.isArray(value)
      ? Result.all(value.map((entry, index) => read(entry, `${path}[${String(index)}]`)))
      : refuse(path, "an array");

/**
 * A [0..*] attribute: an absent or null one is the empty list.
 *
 * @param fields - The object.
 * @param name - The attribute's name.
 * @param path - The object's path.
 * @param read - An entry's reader.
 * @returns The list.
 */
const many = <T>(
  fields: Fields,
  name: string,
  path: string,
  read: Reader<T>,
): Read<ReadonlyArray<T>> =>
  isAbsent(fields[name]) ? Result.succeed([]) : readArrayOf(read)(fields[name], at(path, name));

/**
 * A reader of an object's members.
 *
 * @param read - The reader of its members, given them and its path.
 * @returns The object's reader.
 */
const object =
  <T>(read: (fields: Fields, path: string) => Read<T>): Reader<T> =>
  (value, path) =>
    Result.flatMap(readObject(value, path), (fields) => read(fields, path));

/**
 * A reading as a decoder's answer.
 *
 * @param read - The reader.
 * @returns The decoder.
 */
const decoder =
  <T>(read: Reader<T>) =>
  (json: unknown): Decoded<T> =>
    Result.match(read(json, "$"), {
      onFailure: (refusal): Decoded<T> => ({ kind: "refused", refusal }),
      onSuccess: (value): Decoded<T> => ({ kind: "decoded", value }),
    });

/**
 * `PCIContext` (IM §7.1.10).
 */
const readPciContext = object((fields, path) =>
  Result.gen(function* pciContext() {
    return {
      customTypeIdentifier: yield* stated(fields, "customTypeIdentifier", path, readString),
      interactionKind: yield* stated(fields, "interactionKind", path, readString),
    } satisfies PciContext;
  }),
);

/**
 * `QTIMetadata` (IM §7.1.11).
 */
const readQtiMetadata = object((fields, path) =>
  Result.gen(function* qtiMetadata() {
    return {
      composite: yield* stated(fields, "composite", path, readBoolean),
      feedbackType: yield* stated(
        fields,
        "feedbackType",
        path,
        readTerm(feedbackTypeTerms, "FeedbackTypeEnum"),
      ),
      interactionType: yield* many(
        fields,
        "interactionType",
        path,
        readTerm(interactionTypeTerms, "InteractionTypeEnum"),
      ),
      itemTemplate: yield* stated(fields, "itemTemplate", path, readBoolean),
      portableCustomInteractionContext: yield* stated(
        fields,
        "portableCustomInteractionContext",
        path,
        readPciContext,
      ),
      scoringMode: yield* many(
        fields,
        "scoringMode",
        path,
        readTerm(scoringModeTerms, "ScoringModeEnum"),
      ),
      solutionAvailable: yield* stated(fields, "solutionAvailable", path, readBoolean),
      timeDependent: yield* stated(fields, "timeDependent", path, readBoolean),
      toolName: yield* stated(fields, "toolName", path, readString),
      toolVendor: yield* stated(fields, "toolVendor", path, readString),
      toolVersion: yield* stated(fields, "toolVersion", path, readString),
    } satisfies QtiMetadata;
  }),
);

/**
 * `Section` (IM §7.1.14).
 */
const readSection = object((fields, path) =>
  Result.gen(function* section() {
    const usagedata = yield* stated(fields, "qtiUsagedata", path, readString);
    const metadata = yield* stated(fields, "qtiMetadata", path, readQtiMetadata);

    return {
      qtiMetadata:
        metadata.kind === "stated"
          ? ({ kind: "referenced", metadata: metadata.value } satisfies SectionMetadata)
          : ({ kind: "unreferenced" } satisfies SectionMetadata),
      qtiUsagedata:
        usagedata.kind === "stated"
          ? ({ kind: "referenced", usagedata: usagedata.value } satisfies SectionUsagedata)
          : ({ kind: "unreferenced" } satisfies SectionUsagedata),
      sectionConfiguration: yield* one(fields, "sectionConfiguration", path, readString),
    } satisfies Section;
  }),
);

/**
 * `KeyValuePair` (IM §7.1.7): its `glossaryURI` ignored, which qti-pie never sends (reading
 * `cat-pnp-demographics-prior`).
 */
const readKeyValuePair = object((fields, path) =>
  Result.gen(function* keyValuePair() {
    return {
      key: yield* one(fields, "key", path, readString),
      value: yield* one(fields, "value", path, readString),
    } satisfies KeyValuePair;
  }),
);

/**
 * `Session` (IM §7.1.15): its `demographics` ignored, which qti-pie never sends.
 */
const readSession = object((fields, path) =>
  Result.gen(function* session() {
    const pnp = yield* stated(fields, "personalNeedsAndPreferences", path, readString);

    return {
      personalNeedsAndPreferences:
        pnp.kind === "stated"
          ? ({ kind: "stated", pnp: pnp.value } satisfies SessionPnp)
          : ({ kind: "unstated" } satisfies SessionPnp),
      priorData: yield* many(fields, "priorData", path, readKeyValuePair),
    } satisfies Session;
  }),
);

const readBaseType = readTerm(baseTypeTerms, "BaseTypeEnum");

/**
 * A scalar variable's `Value` (IM §7.1.19): one with a field identifier or a base type of its own,
 * which the IM gives a record's field alone, is `valueForm`.
 */
const readScalarValue = object((fields, path) =>
  isAbsent(fields["fieldIdentifier"]) && isAbsent(fields["baseType"])
    ? Result.map(one(fields, "value", path, readString), (value): ScalarValue => ({ value }))
    : forbid(path, "valueForm"),
);

/**
 * A record field's `Value` (IM §7.1.19): one with no field identifier or no base type is
 * `valueForm`.
 */
const readFieldValue = object((fields, path) =>
  isAbsent(fields["fieldIdentifier"]) || isAbsent(fields["baseType"])
    ? forbid(path, "valueForm")
    : Result.gen(function* fieldValue() {
        return {
          baseType: yield* one(fields, "baseType", path, readBaseType),
          fieldIdentifier: yield* one(fields, "fieldIdentifier", path, readString),
          value: yield* one(fields, "value", path, readString),
        } satisfies FieldValue;
      }),
);

/**
 * A variable's type: a record, with no base type of its own, or any other cardinality, with one;
 * a record with a base type, or another with none, is `valueForm` (reading `cat-value-forms`).
 *
 * @param fields - The variable.
 * @param path - Its path.
 * @returns Its type.
 */
const readType = (
  fields: Fields,
  path: string,
): Read<
  | { readonly cardinality: "record" }
  | {
      readonly cardinality: Exclude<(typeof cardinalityTerms)[number], "record">;
      readonly baseType: (typeof baseTypeTerms)[number];
    }
> =>
  Result.gen(function* variableType() {
    const cardinality = yield* one(
      fields,
      "cardinality",
      path,
      readTerm(cardinalityTerms, "CardinalityEnum"),
    );
    const baseType = isAbsent(fields["baseType"]);
    if (cardinality === "record") {
      return baseType ? { cardinality } : yield* forbid(at(path, "baseType"), "valueForm");
    }

    return baseType
      ? yield* forbid(at(path, "baseType"), "valueForm")
      : { baseType: yield* one(fields, "baseType", path, readBaseType), cardinality };
  });

/**
 * `CorrectResponse` (IM §7.1.4).
 *
 * @param read - A value's reader.
 * @returns The reader.
 */
const readCorrectResponse = <V>(read: Reader<V>) =>
  object((fields, path) =>
    Result.gen(function* correctResponse() {
      return {
        interpretation: yield* stated(fields, "interpretation", path, readString),
        value: yield* many(fields, "value", path, read),
      } satisfies CorrectResponse<V>;
    }),
  );

/**
 * A `ResponseVariable`'s members past its type.
 *
 * @param fields - The variable.
 * @param path - Its path.
 * @param read - A value's reader.
 * @returns Its members.
 */
const responseOf = <V>(fields: Fields, path: string, read: Reader<V>) =>
  Result.gen(function* response() {
    const correct = yield* stated(fields, "correctResponse", path, readCorrectResponse(read));

    return {
      candidateResponse: yield* one(
        fields,
        "candidateResponse",
        path,
        object((candidate, candidatePath) =>
          Result.map(many(candidate, "value", candidatePath, read), (value) => ({ value })),
        ),
      ),
      choiceSequence: yield* many(fields, "choiceSequence", path, readString),
      correctResponse:
        correct.kind === "stated"
          ? ({ kind: "declared", response: correct.value } satisfies DeclaredCorrectResponse<V>)
          : ({ kind: "undeclared" } satisfies DeclaredCorrectResponse<V>),
      identifier: yield* one(fields, "identifier", path, readString),
    };
  });

/**
 * `ResponseVariable` (IM §7.1.12).
 */
const readResponseVariable = object((fields, path) =>
  Result.gen(function* responseVariable() {
    const type = yield* readType(fields, path);

    return type.cardinality === "record"
      ? ({
          ...(yield* responseOf(fields, path, readFieldValue)),
          cardinality: type.cardinality,
        } satisfies ResponseVariable)
      : ({
          ...(yield* responseOf(fields, path, readScalarValue)),
          baseType: type.baseType,
          cardinality: type.cardinality,
        } satisfies ResponseVariable);
  }),
);

/**
 * `TemplateVariable` (IM §7.1.17).
 */
const readTemplateVariable = object((fields, path) =>
  Result.gen(function* templateVariable() {
    const type = yield* readType(fields, path);
    const identifier = yield* one(fields, "identifier", path, readString);

    return type.cardinality === "record"
      ? ({
          cardinality: type.cardinality,
          identifier,
          value: yield* many(fields, "value", path, readFieldValue),
        } satisfies TemplateVariable)
      : ({
          baseType: type.baseType,
          cardinality: type.cardinality,
          identifier,
          value: yield* many(fields, "value", path, readScalarValue),
        } satisfies TemplateVariable);
  }),
);

/**
 * An `OutcomeVariable`'s members past its type.
 *
 * @param fields - The variable.
 * @param path - Its path.
 * @param read - A value's reader.
 * @returns Its members.
 */
const outcomeOf = <V>(fields: Fields, path: string, read: Reader<V>) =>
  Result.gen(function* outcome() {
    return {
      identifier: yield* one(fields, "identifier", path, readString),
      interpretation: yield* stated(fields, "interpretation", path, readString),
      longInterpretation: yield* stated(fields, "longInterpretation", path, readString),
      masteryValue: yield* stated(fields, "masteryValue", path, readNumber),
      normalMaximum: yield* stated(fields, "normalMaximum", path, readNumber),
      normalMinimum: yield* stated(fields, "normalMinimum", path, readNumber),
      value: yield* many(fields, "value", path, read),
      view: yield* many(fields, "view", path, readTerm(viewTerms, "ViewEnum")),
    };
  });

/**
 * `OutcomeVariable` (IM §7.1.9).
 */
const readOutcomeVariable = object((fields, path) =>
  Result.gen(function* outcomeVariable() {
    const type = yield* readType(fields, path);

    return type.cardinality === "record"
      ? ({
          ...(yield* outcomeOf(fields, path, readFieldValue)),
          cardinality: type.cardinality,
        } satisfies OutcomeVariable)
      : ({
          ...(yield* outcomeOf(fields, path, readScalarValue)),
          baseType: type.baseType,
          cardinality: type.cardinality,
        } satisfies OutcomeVariable);
  }),
);

/**
 * A result's variables.
 *
 * @param fields - The result.
 * @param path - Its path.
 * @returns Its variables.
 */
const variablesOf = (fields: Fields, path: string) =>
  Result.gen(function* variables() {
    return {
      outcomeVariables: yield* many(fields, "outcomeVariables", path, readOutcomeVariable),
      responseVariables: yield* many(fields, "responseVariables", path, readResponseVariable),
      templateVariables: yield* many(fields, "templateVariables", path, readTemplateVariable),
    };
  });

/**
 * `TestResult` (IM §7.1.18).
 */
const readTestResult = object((fields, path) =>
  Result.gen(function* testResult() {
    return {
      datestamp: yield* one(fields, "datestamp", path, readString),
      identifier: yield* one(fields, "identifier", path, readString),
      ...(yield* variablesOf(fields, path)),
    } satisfies TestResult;
  }),
);

/**
 * `ItemResult` (IM §7.1.5).
 */
const readItemResult = object((fields, path) =>
  Result.gen(function* itemResult() {
    return {
      candidateComment: yield* stated(fields, "candidateComment", path, readString),
      datestamp: yield* one(fields, "datestamp", path, readString),
      identifier: yield* one(fields, "identifier", path, readString),
      sequenceIndex: yield* stated(fields, "sequenceIndex", path, readNumber),
      sessionStatus: yield* one(
        fields,
        "sessionStatus",
        path,
        readTerm(sessionStatusTerms, "SessionStatus"),
      ),
      ...(yield* variablesOf(fields, path)),
    } satisfies ItemResult;
  }),
);

/**
 * `SessionIdentifier` (IM §7.1.16).
 */
const readSessionIdentifier = object((fields, path) =>
  Result.gen(function* sessionIdentifier() {
    return {
      identifier: yield* one(fields, "identifier", path, readString),
      sourceID: yield* one(fields, "sourceID", path, readString),
    } satisfies SessionIdentifier;
  }),
);

/**
 * `Context` (IM §7.1.3).
 */
const readContext = object((fields, path) =>
  Result.gen(function* context() {
    return {
      sessionIdentifiers: yield* many(fields, "sessionIdentifiers", path, readSessionIdentifier),
      sourcedId: yield* stated(fields, "sourcedId", path, readString),
    } satisfies ResultContext;
  }),
);

/**
 * `AssessmentResult` (IM §7.1.1).
 */
const readAssessmentResult = object((fields, path) =>
  Result.gen(function* assessmentResult() {
    const testResult = yield* stated(fields, "testResult", path, readTestResult);

    return {
      context: yield* stated(fields, "context", path, readContext),
      itemResult: yield* many(fields, "itemResult", path, readItemResult),
      testResult:
        testResult.kind === "stated"
          ? ({ kind: "reported", result: testResult.value } satisfies Reported<TestResult>)
          : ({ kind: "unreported" } satisfies Reported<TestResult>),
    } satisfies AssessmentResult;
  }),
);

/**
 * A `sessionState`: absent or null, the engine gave none.
 *
 * @param fields - The object that carries it.
 * @param path - Its path.
 * @returns The state.
 */
const stateOf = (fields: Fields, path: string): Read<SessionState> =>
  Result.map(stated(fields, "sessionState", path, readString), (state) =>
    state.kind === "stated" ? { kind: "carried", state: state.value } : { kind: "stateless" },
  );

/**
 * `Results` (IM §7.1.13).
 */
const readResults = object((fields, path) =>
  Result.gen(function* results() {
    return {
      assessmentResult: yield* one(fields, "assessmentResult", path, readAssessmentResult),
      sessionState: yield* stateOf(fields, path),
    } satisfies Results;
  }),
);

/**
 * A stage as JSON lists it (IM §7.1.8; readings `cat-stage-length`, `cat-session-end`): its
 * identifiers, none where absent, null or empty, and its `stageLength`, the whole stage where
 * absent, null or 0.
 */
type Listing =
  | { readonly kind: "listed"; readonly stage: NextItemSet }
  | { readonly kind: "empty"; readonly stageLength: StageLength };

/**
 * A stage's listing.
 */
const readListing = object((fields, path) =>
  Result.gen(function* listing() {
    const identifiers = yield* many(fields, "itemIdentifiers", path, readString);
    const length = yield* stated(fields, "stageLength", path, readNumber);
    const stageLength: StageLength =
      length.kind === "stated" && length.value !== 0
        ? { count: length.value, kind: "count" }
        : { kind: "whole" };

    return Arr.isReadonlyArrayNonEmpty(identifiers)
      ? ({ kind: "listed", stage: { itemIdentifiers: identifiers, stageLength } } satisfies Listing)
      : ({ kind: "empty", stageLength } satisfies Listing);
  }),
);

/**
 * `ItemSet` (IM §6.2, §7.1.6): an empty one is `itemSetForm`.
 */
const readItemSet = object((fields, path) =>
  Result.gen(function* itemSet() {
    const identifiers = yield* many(fields, "itemIdentifiers", path, readString);

    return Arr.isReadonlyArrayNonEmpty(identifiers)
      ? ({ itemIdentifiers: identifiers } satisfies ItemSet)
      : yield* forbid(at(path, "itemIdentifiers"), "itemSetForm");
  }),
);

/**
 * `createSection`'s out parameters.
 */
const readCreateSectionOut = object((fields, path) =>
  Result.map(
    one(fields, "sectionIdentifier", path, readString),
    (sectionIdentifier): CreateSectionOut => ({ sectionIdentifier }),
  ),
);

/**
 * `getSection`'s out parameters.
 */
const readGetSectionOut = object((fields, path) =>
  Result.gen(function* getSectionOut() {
    return {
      items: yield* one(fields, "items", path, readItemSet),
      section: yield* one(fields, "section", path, readSection),
    } satisfies GetSectionOut;
  }),
);

/**
 * `createSession`'s out parameters: a first stage, absent `outMissing`, listing no item
 * `stageMissing` (reading `cat-session-end`: `createSession` cannot end a session).
 */
const readCreateSessionOut = object((fields, path) =>
  Result.gen(function* createSessionOut() {
    const sessionIdentifier = yield* one(fields, "sessionIdentifier", path, readString);
    const listing = isAbsent(fields["nextItems"])
      ? yield* forbid(at(path, "nextItems"), "outMissing")
      : yield* readListing(fields["nextItems"], at(path, "nextItems"));

    return listing.kind === "listed"
      ? ({
          nextItems: listing.stage,
          sessionIdentifier,
          sessionState: yield* stateOf(fields, path),
        } satisfies CreateSessionOut)
      : yield* forbid(at(path, "nextItems"), "stageMissing");
  }),
);

/**
 * `submitResults`' out parameters: a next stage, or the session's end, a `nextItems` absent or
 * null or one listing no item with a whole `stageLength` (IG §4.2); an empty listing with a
 * positive `stageLength` is `stageLength`, and an end with a `sessionState` neither null nor empty
 * is `stateAtEnd` (reading `cat-session-end`).
 */
const readSubmitResultsOut = object((fields, path) =>
  Result.gen(function* submitResultsOut() {
    const reported = yield* stated(fields, "assessmentResult", path, readAssessmentResult);
    const assessmentResult: Reported<AssessmentResult> =
      reported.kind === "stated"
        ? { kind: "reported", result: reported.value }
        : { kind: "unreported" };
    const listing: Listing = isAbsent(fields["nextItems"])
      ? { kind: "empty", stageLength: { kind: "whole" } }
      : yield* readListing(fields["nextItems"], at(path, "nextItems"));
    if (listing.kind === "listed") {
      return {
        assessmentResult,
        kind: "stage",
        nextItems: listing.stage,
        sessionState: yield* stateOf(fields, path),
      } satisfies SubmitResultsOut;
    }

    if (listing.stageLength.kind === "count") {
      return yield* forbid(at(at(path, "nextItems"), "stageLength"), "stageLength");
    }

    const state = yield* stateOf(fields, path);

    return state.kind === "carried" && state.state !== ""
      ? yield* forbid(at(path, "sessionState"), "stateAtEnd")
      : ({ assessmentResult, kind: "end" } satisfies SubmitResultsOut);
  }),
);

/**
 * `imsx_CodeMinorField` (IM §7.1.21).
 */
const readCodeMinorField = object((fields, path) =>
  Result.gen(function* codeMinorField() {
    return {
      name: yield* one(fields, "imsx_codeMinorFieldName", path, readString),
      value: yield* one(
        fields,
        "imsx_codeMinorFieldValue",
        path,
        readTerm(codeMinorTerms, "imsx_CodeMinorValueEnum"),
      ),
    } satisfies CodeMinorField;
  }),
);

/**
 * `imsx_StatusInfo` (IM §7.1.22) in the binding's `imsx_` form: an `imsx_codeMinor` with no field
 * (IM §7.1.20, [1..unbounded]) is `statusTerm`.
 */
const readStatus = object((fields, path) =>
  Result.gen(function* status() {
    const codeMinor = isAbsent(fields["imsx_codeMinor"])
      ? []
      : yield* Result.flatMap(
          readObject(fields["imsx_codeMinor"], at(path, "imsx_codeMinor")),
          (minor) =>
            many(minor, "imsx_codeMinorField", at(path, "imsx_codeMinor"), readCodeMinorField),
        );
    if (!isAbsent(fields["imsx_codeMinor"]) && codeMinor.length === 0) {
      return yield* forbid(at(path, "imsx_codeMinor"), "statusTerm");
    }

    return {
      codeMajor: yield* one(
        fields,
        "imsx_codeMajor",
        path,
        readTerm(codeMajorTerms, "imsx_CodeMajorEnum"),
      ),
      codeMinor,
      description: yield* stated(fields, "imsx_description", path, readString),
      severity: yield* one(
        fields,
        "imsx_severity",
        path,
        readTerm(severityTerms, "imsx_SeverityEnum"),
      ),
    } satisfies StatusInfo;
  }),
);

/**
 * Decode a `QTIMetadata` record (IM §7.1.11).
 */
export const decodeQtiMetadata: (json: unknown) => Decoded<QtiMetadata> = decoder(readQtiMetadata);

/**
 * Decode a `Section` (IM §7.1.14), `createSection`'s request payload.
 */
export const decodeSection: (json: unknown) => Decoded<Section> = decoder(readSection);

/**
 * Decode a `Session` (IM §7.1.15), `createSession`'s request payload.
 */
export const decodeSession: (json: unknown) => Decoded<Session> = decoder(readSession);

/**
 * Decode an `AssessmentResult` (IM §7.1.1).
 */
export const decodeAssessmentResult: (json: unknown) => Decoded<AssessmentResult> =
  decoder(readAssessmentResult);

/**
 * Decode `Results` (IM §7.1.13), `submitResults`' request payload.
 */
export const decodeResults: (json: unknown) => Decoded<Results> = decoder(readResults);

/**
 * Decode `createSection`'s out parameters.
 */
export const decodeCreateSectionOut: (json: unknown) => Decoded<CreateSectionOut> =
  decoder(readCreateSectionOut);

/**
 * Decode `getSection`'s out parameters.
 */
export const decodeGetSectionOut: (json: unknown) => Decoded<GetSectionOut> =
  decoder(readGetSectionOut);

/**
 * Decode `createSession`'s out parameters.
 */
export const decodeCreateSessionOut: (json: unknown) => Decoded<CreateSessionOut> =
  decoder(readCreateSessionOut);

/**
 * Decode `submitResults`' out parameters, a next stage or the session's end.
 */
export const decodeSubmitResultsOut: (json: unknown) => Decoded<SubmitResultsOut> =
  decoder(readSubmitResultsOut);

/**
 * Decode an `imsx_StatusInfo` in the binding's `imsx_` form.
 */
export const decodeStatus: (json: unknown) => Decoded<StatusInfo> = decoder(readStatus);
