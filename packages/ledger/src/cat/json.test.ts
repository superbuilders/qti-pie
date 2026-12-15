/**
 * The seam's classes as CAT 1.0's JSON (`#ledger/cat/json.ts`), against the binding's own payload
 * examples (REST/JSON binding §6, Code 6.1.1, 6.3.1, 6.4.1, 6.10.1, 6.11.1, 6.12.1 and the
 * `imsx_` status of Code 6.2.2), their placeholders given concrete values, each written here as
 * JSON text and as the seam value it means, apart from the code:
 *
 * - Each example decodes to its seam value and encodes back to itself (members CAT does not define,
 *   `demographics` and `glossaryURI`, which qti-pie never sends, dropped);
 * - The IG's other spellings of an absent attribute (null, an empty list, a `stageLength` of 0, and
 *   every session-end form of IG §4.2) decode to the same value and encode to the canonical form;
 * - Every form CAT forbids, which the seam cannot hold, is refused naming its rule, and a member of
 *   the wrong JSON type is refused at its path;
 * - Over a space of seam values holding every arm of every attribute, decoding an encoding gives the
 *   value back, and no encoding writes null, an empty list or an undefined member.
 *
 * @module
 */
import type { Source } from "@bjornpagen/testing/source";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { exhaust } from "@bjornpagen/testing/explore";
import type { Oracle } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { CaseList } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Duration, Effect } from "effect";
import {
  assessmentResultJson,
  createSectionOutJson,
  createSessionOutJson,
  decodeAssessmentResult,
  decodeCreateSectionOut,
  decodeCreateSessionOut,
  decodeGetSectionOut,
  decodeQtiMetadata,
  decodeResults,
  decodeSection,
  decodeSession,
  decodeStatus,
  decodeSubmitResultsOut,
  getSectionOutJson,
  qtiMetadataJson,
  resultsJson,
  sectionJson,
  sessionJson,
  statusJson,
  submitResultsOutJson,
} from "#ledger/cat/json.ts";
import type { CatJsonObject, CatJsonReason, Decoded } from "#ledger/cat/json.ts";
import { codeMajorTerms, severityTerms } from "#ledger/cat/seam.schema.ts";
import type {
  AssessmentResult,
  CatInvalidRuleTerm,
  CodeMinorField,
  CreateSessionOut,
  GetSectionOut,
  ItemResult,
  NextItemSet,
  OutcomeVariable,
  QtiMetadata,
  Reported,
  ResponseVariable,
  Results,
  Section,
  Session,
  SessionState,
  Stated,
  StatusInfo,
  SubmitResultsOut,
  TemplateVariable,
  TestResult,
} from "#ledger/cat/seam.ts";

/**
 * A stated attribute.
 *
 * @param value - Its value.
 * @returns The attribute.
 */
const st = <T>(value: T): Stated<T> => ({ kind: "stated", value });

/**
 * An unstated attribute.
 */
const un = { kind: "unstated" } as const;

/**
 * A decoded value, or a failed assertion naming the refusal.
 *
 * @param decoded - The decoder's answer.
 * @returns The value.
 */
const valueOf = <T>(decoded: Decoded<T>): T => {
  if (decoded.kind === "refused") {
    assert.fail(`refused at ${decoded.refusal.path}: ${JSON.stringify(decoded.refusal.reason)}`);
  }

  return decoded.value;
};

/**
 * The refusal's reason and path of a decoder's answer, or a failed assertion where it decoded.
 *
 * @param decoded - The decoder's answer.
 * @returns The refusal.
 */
const refusalOf = <T>(decoded: Decoded<T>): { path: string; reason: CatJsonReason } => {
  if (decoded.kind === "decoded") {
    assert.fail(`decoded ${JSON.stringify(decoded.value)}`);
  }

  return decoded.refusal;
};

/**
 * The refusal a form CAT forbids gets.
 *
 * @param rule - The rule.
 * @returns The reason.
 */
const forbidden = (rule: CatInvalidRuleTerm): CatJsonReason => ({ kind: "forbidden", rule });

/**
 * Whether an encoding writes no null, no empty list and no undefined member, at any depth.
 *
 * @param json - The encoding.
 * @returns Whether it is clean.
 */
const isClean = (json: unknown): boolean => {
  if (json === null || json === undefined) {
    return false;
  }

  if (Array.isArray(json)) {
    return json.length > 0 && json.every(isClean);
  }

  return typeof json === "object" ? Object.values(json).every(isClean) : true;
};

/**
 * Code 6.1.1: `createSection`'s request, every attribute present.
 */
const sectionText = `{
  "qtiMetadata": {
    "itemTemplate": false,
    "timeDependent": true,
    "composite": false,
    "interactionType": ["choiceInteraction", "textEntryInteraction"],
    "portableCustomInteractionContext": {
      "customTypeIdentifier": "urn:example:graph",
      "interactionKind": "graphing"
    },
    "feedbackType": "nonadaptive",
    "solutionAvailable": true,
    "scoringMode": ["responseprocessing", "human"],
    "toolName": "Example Author",
    "toolVersion": "3.1",
    "toolVendor": "Example Vendor"
  },
  "qtiUsagedata": "PHVzYWdlRGF0YS8+",
  "sectionConfiguration": "eyJtb2RlbCI6InJhc2NoIn0="
}`;

const metadata: QtiMetadata = {
  composite: st(false),
  feedbackType: st("nonadaptive"),
  interactionType: ["choiceInteraction", "textEntryInteraction"],
  itemTemplate: st(false),
  portableCustomInteractionContext: st({
    customTypeIdentifier: st("urn:example:graph"),
    interactionKind: st("graphing"),
  }),
  scoringMode: ["responseprocessing", "human"],
  solutionAvailable: st(true),
  timeDependent: st(true),
  toolName: st("Example Author"),
  toolVendor: st("Example Vendor"),
  toolVersion: st("3.1"),
};

const section: Section = {
  qtiMetadata: { kind: "referenced", metadata },
  qtiUsagedata: { kind: "referenced", usagedata: "PHVzYWdlRGF0YS8+" },
  sectionConfiguration: "eyJtb2RlbCI6InJhc2NoIn0=",
};

/**
 * Code 6.3.1: `createSession`'s request.
 */
const sessionText = `{
  "personalNeedsAndPreferences": "PGFjY2Vzcy1mb3ItYWxsLXBucC8+",
  "demographics": "e30=",
  "priorData": [
    { "glossaryURI": "https://example.org/glossary/grade", "key": "grade", "value": "3" },
    { "glossaryURI": "https://example.org/glossary/theta", "key": "theta", "value": "0.25" }
  ]
}`;

const session: Session = {
  personalNeedsAndPreferences: { kind: "stated", pnp: "PGFjY2Vzcy1mb3ItYWxsLXBucC8+" },
  priorData: [
    { key: "grade", value: "3" },
    { key: "theta", value: "0.25" },
  ],
};

/**
 * Code 6.3.1 as qti-pie writes it: no `demographics`, no `glossaryURI`.
 */
const sessionWritten: CatJsonObject = {
  personalNeedsAndPreferences: "PGFjY2Vzcy1mb3ItYWxsLXBucC8+",
  priorData: [
    { key: "grade", value: "3" },
    { key: "theta", value: "0.25" },
  ],
};

/**
 * Code 6.4.1: `createSession`'s answer.
 */
const createSessionText = `{
  "sessionIdentifier": "session-0001",
  "nextItems": { "itemIdentifiers": ["ITEM-1", "ITEM-2", "ITEM-3"], "stageLength": 2 },
  "sessionState": "c3RhdGUtMQ=="
}`;

const createSessionOut: CreateSessionOut = {
  nextItems: {
    itemIdentifiers: ["ITEM-1", "ITEM-2", "ITEM-3"],
    stageLength: { count: 2, kind: "count" },
  },
  sessionIdentifier: "session-0001",
  sessionState: { kind: "carried", state: "c3RhdGUtMQ==" },
};

/**
 * Code 6.10.1: `getSection`'s answer.
 */
const getSectionText = `{
  "items": { "itemIdentifiers": ["ITEM-1", "ITEM-2", "ITEM-3", "ITEM-4"] },
  "section": ${sectionText}
}`;

const getSectionOut: GetSectionOut = {
  items: { itemIdentifiers: ["ITEM-1", "ITEM-2", "ITEM-3", "ITEM-4"] },
  section,
};

/**
 * Code 6.11.1's `assessmentResult`, each kind of variable once scalar and once a record.
 */
const assessmentResultText = `{
  "context": {
    "sourcedId": "child-7",
    "sessionIdentifiers": [
      { "sourceID": "https://delivery.example.org", "identifier": "sitting-42" },
      { "sourceID": "https://engine.example.org", "identifier": "session-0001" }
    ]
  },
  "testResult": {
    "identifier": "TEST",
    "datestamp": "2026-12-09T10:00:00.000000Z",
    "responseVariables": [
      {
        "identifier": "RESPONSE",
        "cardinality": "single",
        "baseType": "identifier",
        "choiceSequence": ["A B C"],
        "correctResponse": { "interpretation": "the first choice", "value": [{ "value": "A" }] },
        "candidateResponse": { "value": [{ "value": "B" }] }
      },
      {
        "identifier": "PAIR",
        "cardinality": "record",
        "correctResponse": {
          "value": [{ "fieldIdentifier": "x", "baseType": "integer", "value": "1" }]
        },
        "candidateResponse": {
          "value": [
            { "fieldIdentifier": "x", "baseType": "integer", "value": "2" },
            { "fieldIdentifier": "y", "baseType": "string", "value": "two" }
          ]
        }
      }
    ],
    "templateVariables": [
      {
        "identifier": "SEEDS",
        "cardinality": "multiple",
        "baseType": "integer",
        "value": [{ "value": "3" }, { "value": "5" }]
      },
      {
        "identifier": "SETUP",
        "cardinality": "record",
        "value": [{ "fieldIdentifier": "level", "baseType": "identifier", "value": "easy" }]
      }
    ],
    "outcomeVariables": [
      {
        "identifier": "THETA",
        "cardinality": "single",
        "baseType": "float",
        "view": ["candidate", "proctor"],
        "interpretation": "ability",
        "longInterpretation": "https://example.org/theta",
        "normalMaximum": 4,
        "normalMinimum": -4,
        "masteryValue": 0.5,
        "value": [{ "value": "0.25" }]
      },
      {
        "identifier": "BAND",
        "cardinality": "record",
        "value": [{ "fieldIdentifier": "low", "baseType": "float", "value": "-0.5" }]
      }
    ]
  },
  "itemResult": [
    {
      "identifier": "ITEM-1",
      "sequenceIndex": 1,
      "datestamp": "2026-12-09T09:59:00.000000Z",
      "sessionStatus": "final",
      "responseVariables": [
        {
          "identifier": "duration",
          "cardinality": "single",
          "baseType": "float",
          "candidateResponse": { "value": [{ "value": "12.5" }] }
        }
      ],
      "outcomeVariables": [
        {
          "identifier": "SCORE",
          "cardinality": "single",
          "baseType": "float",
          "value": [{ "value": "1" }]
        }
      ],
      "candidateComment": "done"
    }
  ]
}`;

const testResult: TestResult = {
  datestamp: "2026-12-09T10:00:00.000000Z",
  identifier: "TEST",
  outcomeVariables: [
    {
      baseType: "float",
      cardinality: "single",
      identifier: "THETA",
      interpretation: st("ability"),
      longInterpretation: st("https://example.org/theta"),
      masteryValue: st(0.5),
      normalMaximum: st(4),
      normalMinimum: st(-4),
      value: [{ value: "0.25" }],
      view: ["candidate", "proctor"],
    },
    {
      cardinality: "record",
      identifier: "BAND",
      interpretation: un,
      longInterpretation: un,
      masteryValue: un,
      normalMaximum: un,
      normalMinimum: un,
      value: [{ baseType: "float", fieldIdentifier: "low", value: "-0.5" }],
      view: [],
    },
  ],
  responseVariables: [
    {
      baseType: "identifier",
      candidateResponse: { value: [{ value: "B" }] },
      cardinality: "single",
      choiceSequence: ["A B C"],
      correctResponse: {
        kind: "declared",
        response: { interpretation: st("the first choice"), value: [{ value: "A" }] },
      },
      identifier: "RESPONSE",
    },
    {
      candidateResponse: {
        value: [
          { baseType: "integer", fieldIdentifier: "x", value: "2" },
          { baseType: "string", fieldIdentifier: "y", value: "two" },
        ],
      },
      cardinality: "record",
      choiceSequence: [],
      correctResponse: {
        kind: "declared",
        response: {
          interpretation: un,
          value: [{ baseType: "integer", fieldIdentifier: "x", value: "1" }],
        },
      },
      identifier: "PAIR",
    },
  ],
  templateVariables: [
    {
      baseType: "integer",
      cardinality: "multiple",
      identifier: "SEEDS",
      value: [{ value: "3" }, { value: "5" }],
    },
    {
      cardinality: "record",
      identifier: "SETUP",
      value: [{ baseType: "identifier", fieldIdentifier: "level", value: "easy" }],
    },
  ],
};

const itemResult: ItemResult = {
  candidateComment: st("done"),
  datestamp: "2026-12-09T09:59:00.000000Z",
  identifier: "ITEM-1",
  outcomeVariables: [
    {
      baseType: "float",
      cardinality: "single",
      identifier: "SCORE",
      interpretation: un,
      longInterpretation: un,
      masteryValue: un,
      normalMaximum: un,
      normalMinimum: un,
      value: [{ value: "1" }],
      view: [],
    },
  ],
  responseVariables: [
    {
      baseType: "float",
      candidateResponse: { value: [{ value: "12.5" }] },
      cardinality: "single",
      choiceSequence: [],
      correctResponse: { kind: "undeclared" },
      identifier: "duration",
    },
  ],
  sequenceIndex: st(1),
  sessionStatus: "final",
  templateVariables: [],
};

const assessmentResult: AssessmentResult = {
  context: st({
    sessionIdentifiers: [
      { identifier: "sitting-42", sourceID: "https://delivery.example.org" },
      { identifier: "session-0001", sourceID: "https://engine.example.org" },
    ],
    sourcedId: st("child-7"),
  }),
  itemResult: [itemResult],
  testResult: { kind: "reported", result: testResult },
};

/**
 * Code 6.11.1: `submitResults`' request.
 */
const resultsText = `{ "assessmentResult": ${assessmentResultText}, "sessionState": "c3RhdGUtMQ==" }`;

const results: Results = {
  assessmentResult,
  sessionState: { kind: "carried", state: "c3RhdGUtMQ==" },
};

/**
 * Code 6.12.1: `submitResults`' answer, a next stage.
 */
const submitResultsText = `{
  "nextItems": { "itemIdentifiers": ["ITEM-4"], "stageLength": 1 },
  "assessmentResult": ${assessmentResultText},
  "sessionState": "c3RhdGUtMg=="
}`;

const submitResultsOut: SubmitResultsOut = {
  assessmentResult: { kind: "reported", result: assessmentResult },
  kind: "stage",
  nextItems: { itemIdentifiers: ["ITEM-4"], stageLength: { count: 1, kind: "count" } },
  sessionState: { kind: "carried", state: "c3RhdGUtMg==" },
};

/**
 * Code 6.2.2: a status in the `imsx_` form.
 */
const statusText = `{
  "imsx_codeMajor": "failure",
  "imsx_severity": "error",
  "imsx_description": "No section of that identifier",
  "imsx_codeMinor": {
    "imsx_codeMinorField": [
      { "imsx_codeMinorFieldName": "example-engine", "imsx_codeMinorFieldValue": "unknownobject" },
      { "imsx_codeMinorFieldName": "example-engine", "imsx_codeMinorFieldValue": "invaliddata" }
    ]
  }
}`;

const status: StatusInfo = {
  codeMajor: "failure",
  codeMinor: [
    { name: "example-engine", value: "unknownobject" },
    { name: "example-engine", value: "invaliddata" },
  ],
  description: st("No section of that identifier"),
  severity: "error",
};

/**
 * A check of one case: its name, and the assertions it makes.
 */
interface Check {
  readonly name: string;
  readonly check: () => void;
}

/**
 * How long one case may run before it is reported hung.
 */
const caseHang = Duration.seconds(30);

/**
 * The oracle every check here states: the binding's payloads and the IM's classes, by hand.
 */
const oracle: Oracle = {
  kind: "specification",
  name: "CAT 1.0's REST/JSON binding §6 payloads and the IM's classes and multiplicities (IM §7.1), with IG §4.2's session-end forms, written by hand",
};

/**
 * JSON text read as a value.
 *
 * @param text - The text.
 * @returns The value.
 */
const parsed = (text: string): unknown => JSON.parse(text);

/**
 * A class's decoder and encoder.
 */
interface Codec<T> {
  readonly decode: (json: unknown) => Decoded<T>;
  readonly encode: (value: T) => unknown;
}

/**
 * The cases of a list of checks.
 *
 * @param checks - The checks, at least one.
 * @returns Their case list.
 */
const casesOf = (checks: ReadonlyArray<Check>): CaseList<Check> =>
  Arr.isReadonlyArrayNonEmpty(checks)
    ? element(checks)
    : element([{ check: () => assert.fail("no case"), name: "none" }]);

/**
 * Every check of a list run, each a case of an exhaustion.
 *
 * @param ctx - The test's context.
 * @param suite - The exhaustion's suite.
 * @param box - What its cases span.
 * @param checks - The checks.
 * @returns The exhaustion.
 */
const held = (
  ctx: Parameters<typeof searched>[0],
  suite: string,
  box: string,
  checks: ReadonlyArray<Check>,
) =>
  searched(
    ctx,
    exhaust(
      {
        box,
        caseHang,
        coverage: noCoverage,
        generator: casesOf(checks),
        literal: (each) => each.name,
        oracle,
        suite,
      },
      (each) => Effect.sync(each.check),
    ),
  );

/**
 * A JSON value that decodes to a seam value, which encodes to a given JSON value: a binding's
 * example, or another spelling of an absent attribute.
 *
 * @param name - The case.
 * @param json - The JSON value.
 * @param codec - Its class's decoder and encoder.
 * @param value - The seam value it means.
 * @param written - What qti-pie writes of it.
 * @returns The check.
 */
const readsAs = <T>(
  name: string,
  json: unknown,
  codec: Codec<T>,
  value: T,
  written: unknown,
): Check => ({
  check: () => {
    const decoded = valueOf(codec.decode(json));
    const encoded = codec.encode(decoded);
    assert.deepStrictEqual(decoded, value, `${name} decodes`);
    assert.deepStrictEqual(encoded, written, `${name} encodes`);
  },
  name,
});

/**
 * A binding's example: its text decodes to its seam value, which encodes back to the text's value.
 *
 * @param name - The example's code.
 * @param text - Its text.
 * @param codec - Its class's decoder and encoder.
 * @param value - The seam value it means.
 * @returns The check.
 */
const exampleOf = <T>(name: string, text: string, codec: Codec<T>, value: T): Check =>
  readsAs(name, parsed(text), codec, value, parsed(text));

const sectionCodec: Codec<Section> = { decode: decodeSection, encode: sectionJson };
const metadataCodec: Codec<QtiMetadata> = { decode: decodeQtiMetadata, encode: qtiMetadataJson };
const sessionCodec: Codec<Session> = { decode: decodeSession, encode: sessionJson };
const createSessionCodec: Codec<CreateSessionOut> = {
  decode: decodeCreateSessionOut,
  encode: createSessionOutJson,
};
const getSectionCodec: Codec<GetSectionOut> = {
  decode: decodeGetSectionOut,
  encode: getSectionOutJson,
};
const resultsCodec: Codec<Results> = { decode: decodeResults, encode: resultsJson };
const submitResultsCodec: Codec<SubmitResultsOut> = {
  decode: decodeSubmitResultsOut,
  encode: submitResultsOutJson,
};
const statusCodec: Codec<StatusInfo> = { decode: decodeStatus, encode: statusJson };
const assessmentResultCodec: Codec<AssessmentResult> = {
  decode: decodeAssessmentResult,
  encode: assessmentResultJson,
};

describe("the binding's examples", () => {
  it.effect("decode to their seam values and encode back to themselves", (ctx) =>
    held(
      ctx,
      "ledger/cat/json/examples",
      "Code 6.1.1, 6.2.1, 6.2.2, 6.3.1, 6.4.1, 6.10.1, 6.11.1 and 6.12.1, each with every attribute it shows",
      [
        exampleOf("6.1.1", sectionText, sectionCodec, section),
        exampleOf(
          "6.2.1",
          `{ "sectionIdentifier": "section-9" }`,
          { decode: decodeCreateSectionOut, encode: createSectionOutJson },
          { sectionIdentifier: "section-9" },
        ),
        exampleOf("6.2.2", statusText, statusCodec, status),
        readsAs("6.3.1", parsed(sessionText), sessionCodec, session, sessionWritten),
        exampleOf("6.4.1", createSessionText, createSessionCodec, createSessionOut),
        exampleOf("6.10.1", getSectionText, getSectionCodec, getSectionOut),
        exampleOf("6.11.1", resultsText, resultsCodec, results),
        exampleOf("6.12.1", submitResultsText, submitResultsCodec, submitResultsOut),
      ],
    ),
  );
});

const bareSection: Section = {
  qtiMetadata: { kind: "unreferenced" },
  qtiUsagedata: { kind: "unreferenced" },
  sectionConfiguration: "e30=",
};

const emptyMetadata: QtiMetadata = {
  composite: un,
  feedbackType: un,
  interactionType: [],
  itemTemplate: un,
  portableCustomInteractionContext: un,
  scoringMode: [],
  solutionAvailable: un,
  timeDependent: un,
  toolName: un,
  toolVendor: un,
  toolVersion: un,
};

const wholeStage: CreateSessionOut = {
  nextItems: { itemIdentifiers: ["A"], stageLength: { kind: "whole" } },
  sessionIdentifier: "s",
  sessionState: { kind: "stateless" },
};

/**
 * The `nextItems` spellings of IG §4.2's session end: absent (`omitted`), null, an empty object,
 * and a listing of no item (absent, null or empty) with a `stageLength` absent, null or 0.
 */
const endListings = dictionary<"omitted" | null | Readonly<Record<string, unknown>>>([
  "omitted",
  null,
  {},
  { itemIdentifiers: [] },
  { itemIdentifiers: null },
  { itemIdentifiers: [], stageLength: 0 },
  { itemIdentifiers: [], stageLength: null },
  { itemIdentifiers: null, stageLength: 0 },
  { stageLength: 0 },
]);

/**
 * The `sessionState` spellings an end may carry: absent (`omitted`), null or empty.
 */
const endStates = dictionary<"omitted" | null | "">(["omitted", null, ""]);

/**
 * Every end spelling: each `nextItems` spelling with each `sessionState` spelling.
 */
const endSpellings = (source: Source) => {
  const nextItems = source.draw(word(endListings));
  const sessionState = source.draw(word(endStates));

  return {
    ...(nextItems === "omitted" ? {} : { nextItems }),
    ...(sessionState === "omitted" ? {} : { sessionState }),
  };
};

describe("the IG's other spellings", () => {
  it.effect(
    "read null, an empty list and a stageLength of 0 as absent, and write none of them",
    (ctx) =>
      held(
        ctx,
        "ledger/cat/json/absent",
        "each absent spelling of a Section's, a QTIMetadata's, a Session's and a stage's attributes",
        [
          readsAs(
            "section, members omitted",
            { sectionConfiguration: "e30=" },
            sectionCodec,
            bareSection,
            {
              sectionConfiguration: "e30=",
            },
          ),
          readsAs(
            "section, members null",
            { qtiMetadata: null, qtiUsagedata: null, sectionConfiguration: "e30=" },
            sectionCodec,
            bareSection,
            { sectionConfiguration: "e30=" },
          ),
          readsAs("metadata, members omitted", {}, metadataCodec, emptyMetadata, {}),
          readsAs(
            "metadata, lists empty",
            { interactionType: [], scoringMode: [] },
            metadataCodec,
            emptyMetadata,
            {},
          ),
          readsAs(
            "metadata, members null",
            { composite: null, interactionType: null, scoringMode: null, toolName: null },
            metadataCodec,
            emptyMetadata,
            {},
          ),
          readsAs(
            "session, PNP null and prior data empty",
            { personalNeedsAndPreferences: null, priorData: [] },
            sessionCodec,
            { personalNeedsAndPreferences: { kind: "unstated" }, priorData: [] },
            {},
          ),
          readsAs(
            "stageLength omitted",
            { nextItems: { itemIdentifiers: ["A"] }, sessionIdentifier: "s" },
            createSessionCodec,
            wholeStage,
            { nextItems: { itemIdentifiers: ["A"] }, sessionIdentifier: "s" },
          ),
          readsAs(
            "stageLength 0",
            { nextItems: { itemIdentifiers: ["A"], stageLength: 0 }, sessionIdentifier: "s" },
            createSessionCodec,
            wholeStage,
            { nextItems: { itemIdentifiers: ["A"] }, sessionIdentifier: "s" },
          ),
          readsAs(
            "stageLength and sessionState null",
            {
              nextItems: { itemIdentifiers: ["A"], stageLength: null },
              sessionIdentifier: "s",
              sessionState: null,
            },
            createSessionCodec,
            wholeStage,
            { nextItems: { itemIdentifiers: ["A"] }, sessionIdentifier: "s" },
          ),
        ],
      ),
  );

  it.effect(
    "read every session-end form of IG §4.2 as the end, written with no nextItems and no state",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every nextItems spelling of an end with every sessionState an end may carry",
            caseHang,
            coverage: noCoverage,
            generator: endSpellings,
            literal: (json) => JSON.stringify(json),
            oracle,
            suite: "ledger/cat/json/end",
          },
          (json) =>
            Effect.sync(() => {
              const end = valueOf(decodeSubmitResultsOut(json));
              const encoded = submitResultsOutJson(end);
              assert.deepStrictEqual(end, {
                assessmentResult: { kind: "unreported" },
                kind: "end",
              });
              assert.deepStrictEqual(encoded, {});
            }),
        ),
      ),
  );
});

/**
 * A form CAT forbids: refused at its path naming its rule.
 *
 * @param name - The form.
 * @param decoded - What its decoder makes of it.
 * @param path - Where it is refused.
 * @param rule - The rule that forbids it.
 * @returns The check.
 */
const forbiddenOf = (
  name: string,
  decoded: () => Decoded<unknown>,
  path: string,
  rule: CatInvalidRuleTerm,
): Check => ({
  check: () =>
    assert.deepStrictEqual(refusalOf(decoded()), { path, reason: forbidden(rule) }, name),
  name,
});

/**
 * A member of the wrong JSON type or vocabulary, or a required one absent: refused at its path.
 *
 * @param name - The form.
 * @param decoded - What its decoder makes of it.
 * @param path - Where it is refused.
 * @returns The check.
 */
const misshapenOf = (name: string, decoded: () => Decoded<unknown>, path: string): Check => ({
  check: () => {
    const refusal = refusalOf(decoded());
    assert.strictEqual(refusal.path, path, name);
    assert.strictEqual(refusal.reason.kind, "shape", name);
  },
  name,
});

/**
 * An assessment result whose test result holds one variable.
 *
 * @param kind - The variable's list.
 * @param variable - The variable as JSON.
 * @returns The assessment result's JSON.
 */
const resultHolding = (kind: string, variable: unknown): unknown => ({
  testResult: { datestamp: "d", identifier: "T", [kind]: [variable] },
});

describe("forms CAT forbids", () => {
  it.effect("are refused naming their rule", (ctx) =>
    held(ctx, "ledger/cat/json/forbidden", "each form CAT forbids that the seam cannot hold", [
      forbiddenOf(
        "an end with a state",
        () => decodeSubmitResultsOut({ sessionState: "kept" }),
        "$.sessionState",
        "stateAtEnd",
      ),
      forbiddenOf(
        "an empty listing with a state",
        () => decodeSubmitResultsOut({ nextItems: { itemIdentifiers: [] }, sessionState: "kept" }),
        "$.sessionState",
        "stateAtEnd",
      ),
      forbiddenOf(
        "an empty listing with a positive stageLength",
        () => decodeSubmitResultsOut({ nextItems: { itemIdentifiers: [], stageLength: 2 } }),
        "$.nextItems.stageLength",
        "stageLength",
      ),
      forbiddenOf(
        "a first stage of no item",
        () =>
          decodeCreateSessionOut({ nextItems: { itemIdentifiers: [] }, sessionIdentifier: "s" }),
        "$.nextItems",
        "stageMissing",
      ),
      forbiddenOf(
        "no first stage",
        () => decodeCreateSessionOut({ sessionIdentifier: "s" }),
        "$.nextItems",
        "outMissing",
      ),
      forbiddenOf(
        "an empty item set",
        () =>
          decodeGetSectionOut({
            items: { itemIdentifiers: [] },
            section: { sectionConfiguration: "e30=" },
          }),
        "$.items.itemIdentifiers",
        "itemSetForm",
      ),
      forbiddenOf(
        "a code minor of no field",
        () =>
          decodeStatus({
            imsx_codeMajor: "success",
            imsx_codeMinor: { imsx_codeMinorField: [] },
            imsx_severity: "status",
          }),
        "$.imsx_codeMinor",
        "statusTerm",
      ),
      forbiddenOf(
        "a record with a base type",
        () =>
          decodeAssessmentResult(
            resultHolding("outcomeVariables", {
              baseType: "float",
              cardinality: "record",
              identifier: "R",
            }),
          ),
        "$.testResult.outcomeVariables[0].baseType",
        "valueForm",
      ),
      forbiddenOf(
        "a single with no base type",
        () =>
          decodeAssessmentResult(
            resultHolding("templateVariables", { cardinality: "single", identifier: "V" }),
          ),
        "$.testResult.templateVariables[0].baseType",
        "valueForm",
      ),
      forbiddenOf(
        "a scalar value with a field identifier",
        () =>
          decodeAssessmentResult(
            resultHolding("outcomeVariables", {
              baseType: "float",
              cardinality: "single",
              identifier: "V",
              value: [{ fieldIdentifier: "f", value: "1" }],
            }),
          ),
        "$.testResult.outcomeVariables[0].value[0]",
        "valueForm",
      ),
      forbiddenOf(
        "a field value with no base type",
        () =>
          decodeAssessmentResult(
            resultHolding("responseVariables", {
              candidateResponse: { value: [{ fieldIdentifier: "f", value: "1" }] },
              cardinality: "record",
              identifier: "R",
            }),
          ),
        "$.testResult.responseVariables[0].candidateResponse.value[0]",
        "valueForm",
      ),
    ]),
  );

  it.effect("refuse a member of the wrong JSON type or vocabulary at its path", (ctx) =>
    held(
      ctx,
      "ledger/cat/json/misshapen",
      "a member of each JSON type wrong, a term outside its vocabulary and a required member absent",
      [
        misshapenOf(
          "a number for a string",
          () => decodeSection({ sectionConfiguration: 7 }),
          "$.sectionConfiguration",
        ),
        misshapenOf("an array for an object", () => decodeSection([]), "$"),
        misshapenOf(
          "a term outside its vocabulary",
          () => decodeQtiMetadata({ interactionType: ["nope"] }),
          "$.interactionType[0]",
        ),
        misshapenOf(
          "a string for a boolean",
          () => decodeQtiMetadata({ composite: "true" }),
          "$.composite",
        ),
        misshapenOf(
          "a string for a number",
          () =>
            decodeAssessmentResult({
              itemResult: [
                { datestamp: "d", identifier: "I", sequenceIndex: "1", sessionStatus: "final" },
              ],
            }),
          "$.itemResult[0].sequenceIndex",
        ),
        misshapenOf(
          "a severity absent",
          () => decodeStatus({ imsx_codeMajor: "success" }),
          "$.imsx_severity",
        ),
        misshapenOf(
          "a datestamp absent",
          () => decodeResults({ assessmentResult: { itemResult: [{ identifier: "I" }] } }),
          "$.assessmentResult.itemResult[0].datestamp",
        ),
      ],
    ),
  );
});

/**
 * A base record and each change to it, the base first.
 *
 * @param base - The base record.
 * @param changes - The changes, each of some attributes.
 * @returns The variants.
 */
const variantsOf = <T>(base: T, changes: ReadonlyArray<Partial<T>>): ReadonlyArray<T> => [
  base,
  ...changes.map((change) => ({ ...base, ...change })),
];

const metadatas = variantsOf<QtiMetadata>(emptyMetadata, [
  metadata,
  { composite: st(true) },
  { composite: st(false) },
  { feedbackType: st("adaptive") },
  { feedbackType: st("none") },
  { interactionType: ["uploadInteraction"] },
  { itemTemplate: st(true) },
  { portableCustomInteractionContext: st({ customTypeIdentifier: un, interactionKind: un }) },
  { portableCustomInteractionContext: st({ customTypeIdentifier: st("c"), interactionKind: un }) },
  { portableCustomInteractionContext: st({ customTypeIdentifier: un, interactionKind: st("k") }) },
  { scoringMode: ["externalmachine"] },
  { solutionAvailable: st(false) },
  { timeDependent: st(false) },
  { toolName: st("n") },
  { toolVendor: st("v") },
  { toolVersion: st("") },
]);

const sections: ReadonlyArray<Section> = [
  bareSection,
  { ...bareSection, qtiUsagedata: { kind: "referenced", usagedata: "" } },
  ...metadatas.map((each): Section => ({
    qtiMetadata: { kind: "referenced", metadata: each },
    qtiUsagedata: { kind: "referenced", usagedata: "u" },
    sectionConfiguration: "c",
  })),
];

const sessions = variantsOf<Session>(
  { personalNeedsAndPreferences: { kind: "unstated" }, priorData: [] },
  [
    session,
    { personalNeedsAndPreferences: { kind: "stated", pnp: "p" } },
    { priorData: [{ key: "k", value: "" }] },
  ],
);

type ScalarResponse = Exclude<ResponseVariable, { readonly cardinality: "record" }>;
type RecordResponse = Extract<ResponseVariable, { readonly cardinality: "record" }>;

const scalarResponses = variantsOf<ScalarResponse>(
  {
    baseType: "identifier",
    candidateResponse: { value: [] },
    cardinality: "single",
    choiceSequence: [],
    correctResponse: { kind: "undeclared" },
    identifier: "R",
  },
  [
    { baseType: "file" },
    { candidateResponse: { value: [{ value: "a" }, { value: "" }] }, cardinality: "multiple" },
    { cardinality: "ordered" },
    { choiceSequence: ["A B"] },
    { choiceSequence: ["A", "B C"] },
    { correctResponse: { kind: "declared", response: { interpretation: un, value: [] } } },
    {
      correctResponse: {
        kind: "declared",
        response: { interpretation: st("i"), value: [{ value: "x" }] },
      },
    },
  ],
);

const recordResponses = variantsOf<RecordResponse>(
  {
    candidateResponse: { value: [] },
    cardinality: "record",
    choiceSequence: [],
    correctResponse: { kind: "undeclared" },
    identifier: "Q",
  },
  [
    { candidateResponse: { value: [{ baseType: "point", fieldIdentifier: "f", value: "1 2" }] } },
    { choiceSequence: ["A"] },
    {
      correctResponse: {
        kind: "declared",
        response: {
          interpretation: st(""),
          value: [{ baseType: "string", fieldIdentifier: "g", value: "" }],
        },
      },
    },
  ],
);

const responses: ReadonlyArray<ResponseVariable> = [...scalarResponses, ...recordResponses];

const templates: ReadonlyArray<TemplateVariable> = [
  { baseType: "integer", cardinality: "single", identifier: "T", value: [] },
  { baseType: "uri", cardinality: "ordered", identifier: "T", value: [{ value: "1" }] },
  { cardinality: "record", identifier: "U", value: [] },
  {
    cardinality: "record",
    identifier: "U",
    value: [{ baseType: "boolean", fieldIdentifier: "b", value: "true" }],
  },
];

type ScalarOutcome = Exclude<OutcomeVariable, { readonly cardinality: "record" }>;
type RecordOutcome = Extract<OutcomeVariable, { readonly cardinality: "record" }>;

/**
 * An outcome's annotations, each stated alone, and its views.
 */
const annotationChanges = [
  { interpretation: st("i") },
  { longInterpretation: st("https://example.org/l") },
  { masteryValue: st(0) },
  { normalMaximum: st(1.5) },
  { normalMinimum: st(-2) },
  { view: ["author"] },
  { view: ["scorer", "tutor"] },
] as const;

/**
 * An outcome with no annotation.
 */
const unannotated = {
  interpretation: un,
  longInterpretation: un,
  masteryValue: un,
  normalMaximum: un,
  normalMinimum: un,
  view: [],
} as const;

const outcomes: ReadonlyArray<OutcomeVariable> = [
  ...variantsOf<ScalarOutcome>(
    { ...unannotated, baseType: "float", cardinality: "single", identifier: "O", value: [] },
    [
      ...annotationChanges,
      { baseType: "duration", cardinality: "multiple", value: [{ value: "0.5" }, { value: "1" }] },
    ],
  ),
  ...variantsOf<RecordOutcome>(
    { ...unannotated, cardinality: "record", identifier: "P", value: [] },
    [...annotationChanges, { value: [{ baseType: "pair", fieldIdentifier: "p", value: "A B" }] }],
  ),
];

const testResults = variantsOf<TestResult>(
  {
    datestamp: "2026-12-09T00:00:00Z",
    identifier: "TEST",
    outcomeVariables: [],
    responseVariables: [],
    templateVariables: [],
  },
  [
    { outcomeVariables: outcomes },
    { responseVariables: responses },
    { templateVariables: templates },
    testResult,
  ],
);

const itemResults = variantsOf<ItemResult>(
  {
    candidateComment: un,
    datestamp: "2026-12-09T00:00:01Z",
    identifier: "I",
    outcomeVariables: [],
    responseVariables: [],
    sequenceIndex: un,
    sessionStatus: "final",
    templateVariables: [],
  },
  [
    { candidateComment: st("c") },
    { sequenceIndex: st(0) },
    { sessionStatus: "initial" },
    { sessionStatus: "pendingResponseProcessing" },
    { sessionStatus: "pendingSubmission" },
    {
      outcomeVariables: outcomes.slice(0, 2),
      responseVariables: responses.slice(0, 2),
      templateVariables: templates.slice(0, 1),
    },
    itemResult,
  ],
);

const assessmentResults = variantsOf<AssessmentResult>(
  { context: un, itemResult: [], testResult: { kind: "unreported" } },
  [
    { context: st({ sessionIdentifiers: [], sourcedId: un }) },
    {
      context: st({ sessionIdentifiers: [{ identifier: "i", sourceID: "s" }], sourcedId: st("x") }),
    },
    { itemResult: itemResults.slice(0, 1) },
    { itemResult: itemResults },
    ...testResults.map((result) => ({ testResult: { kind: "reported", result } }) as const),
    assessmentResult,
  ],
);

const states: ReadonlyArray<SessionState> = [
  { kind: "stateless" },
  { kind: "carried", state: "s" },
  { kind: "carried", state: "" },
];

const stages: ReadonlyArray<NextItemSet> = [
  { itemIdentifiers: ["A"], stageLength: { kind: "whole" } },
  { itemIdentifiers: ["A", "B"], stageLength: { count: 1, kind: "count" } },
];

const minorLists: ReadonlyArray<ReadonlyArray<CodeMinorField>> = [
  [],
  [{ name: "n", value: "fullsuccess" }],
  [
    { name: "a", value: "forbidden" },
    { name: "b", value: "server_busy" },
  ],
];

const descriptions: ReadonlyArray<Stated<string>> = [un, st("d")];

const statuses: ReadonlyArray<StatusInfo> = codeMajorTerms.flatMap((codeMajor) =>
  severityTerms.flatMap((severity) =>
    descriptions.flatMap((description) =>
      minorLists.map((codeMinor): StatusInfo => ({ codeMajor, codeMinor, description, severity })),
    ),
  ),
);

const reportedResults: ReadonlyArray<Reported<AssessmentResult>> = [
  { kind: "unreported" },
  ...assessmentResults.map((result) => ({ kind: "reported", result }) as const),
];

/**
 * The checks of a class's values: each decodes from its encoding, which writes no null, empty list
 * or undefined member.
 *
 * @param name - The class.
 * @param values - Its values.
 * @param codec - Its decoder and encoder.
 * @returns The checks.
 */
const roundTripsOf = <T>(
  name: string,
  values: ReadonlyArray<T>,
  codec: Codec<T>,
): ReadonlyArray<Check> =>
  values.map((value, index) => ({
    check: () => {
      const json = codec.encode(value);
      assert.isTrue(isClean(json), JSON.stringify(json));
      assert.deepStrictEqual(valueOf(codec.decode(parsed(JSON.stringify(json)))), value);
    },
    name: `${name} ${String(index)}`,
  }));

describe("every arm of every attribute", () => {
  it.effect(
    "decodes from its encoding, which writes no null, empty list or undefined member",
    (ctx) =>
      held(
        ctx,
        "ledger/cat/json/round-trip",
        "every arm of every attribute of every class, each varied alone from a base and all together",
        [
          ...roundTripsOf("QTIMetadata", metadatas, metadataCodec),
          ...roundTripsOf("Section", sections, sectionCodec),
          ...roundTripsOf("Session", sessions, sessionCodec),
          ...roundTripsOf("AssessmentResult", assessmentResults, assessmentResultCodec),
          ...roundTripsOf(
            "Results",
            assessmentResults.flatMap((each) =>
              states.map((sessionState): Results => ({ assessmentResult: each, sessionState })),
            ),
            resultsCodec,
          ),
          ...roundTripsOf(
            "createSession out",
            stages.flatMap((nextItems) =>
              states.map((sessionState): CreateSessionOut => ({
                nextItems,
                sessionIdentifier: "s",
                sessionState,
              })),
            ),
            createSessionCodec,
          ),
          ...roundTripsOf(
            "getSection out",
            sections.map((each): GetSectionOut => ({
              items: { itemIdentifiers: ["A", "B"] },
              section: each,
            })),
            getSectionCodec,
          ),
          ...roundTripsOf(
            "submitResults out",
            reportedResults.flatMap((reported): ReadonlyArray<SubmitResultsOut> => [
              { assessmentResult: reported, kind: "end" },
              ...stages.flatMap((nextItems) =>
                states.map((sessionState): SubmitResultsOut => ({
                  assessmentResult: reported,
                  kind: "stage",
                  nextItems,
                  sessionState,
                })),
              ),
            ]),
            submitResultsCodec,
          ),
          ...roundTripsOf("imsx_StatusInfo", statuses, statusCodec),
        ],
      ),
  );
});
