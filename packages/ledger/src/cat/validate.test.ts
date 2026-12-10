/**
 * An engine's answer checked whole (`#ledger/cat/validate.ts`) and a stage's arithmetic
 * (`#ledger/cat/stage.ts`), against this file's own statement of docs/cat/engine-seam.md's
 * "Validation" and "Outcomes" and of readings `cat-status`, `cat-luid`, `cat-primitive-types`,
 * `cat-value-forms`, `cat-repeats`, `cat-stage-length` and `cat-session-end`, written from the IM
 * and the IG apart from the code (docs/cat/properties.md, "Schema oracle", "Status oracle", "Stage
 * oracle"):
 *
 * - Every status pair of `imsx_codeMajor` and `imsx_severity`, in and outside their vocabularies,
 *   with no code minor, each alone, two in either order and one outside the vocabulary, is the
 *   outcome IM App. B Table B1.1 and the seam's outcomes make of it, its status kept as given, and
 *   a status that is no success is read alone, its out parameters unread;
 * - An answer breaking one rule alone is invalid under that rule, one breaking two under the earlier
 *   in the rules' order, and a valid one is given back as its clean copy, every attribute the IM
 *   defines and nothing else, an absent [0..1] attribute its union's absent arm and an absent
 *   [0..*] one an empty list; an IM attribute present where its arm forbids it (a record's base
 *   type, an end's state) breaks the rule that governs it;
 * - LUIDs, QTI identifiers, `String256`s and values at the edges of their types land on the right
 *   side of their rules, and a LUID the engine mints is looked up exactly where the verdict waits
 *   on it;
 * - A `DateTime` is read as `xs:dateTime` (XML Schema 1.1), checked against JavaScript's proleptic
 *   Gregorian calendar over a grid of dates, times and timezones, and datestamps are ordered by the
 *   instants they name;
 * - A stage's effective items and count, and `submitResults`' verdict on it, over every stage of up
 *   to three listings of a pool of three, every set of items presented and every `stageLength`.
 *
 * The database half (what a check's verdict writes) is the registration's and the session's
 * properties'.
 *
 * @module
 */
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import {
  array,
  boolean,
  constant,
  element,
  finite,
  int,
  map,
  oneOf,
  shuffled,
  subarray,
  subset,
} from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Duration, Effect, Formatter, Predicate } from "effect";

import { readValue } from "@qti-pie/processing/lexical.ts";

import { baseTypeTerms, catOperationTerms } from "#ledger/cat/seam.ts";
import type { BaseTypeTerm, CatOperationTerm, GetSectionOut } from "#ledger/cat/seam.ts";
import { effectiveStage, stageCount } from "#ledger/cat/stage.ts";
import {
  checkCreateSection,
  checkCreateSession,
  checkEndSection,
  checkEndSession,
  checkGetSection,
  checkSubmitResults,
  compareInstants,
  draftCreateSection,
  draftCreateSession,
  readDateTime,
} from "#ledger/cat/validate.ts";
import type { Checked, DateTimeInstant, Draft } from "#ledger/cat/validate.ts";

/**
 * A `DateTime` read (`readDateTime`), its instant, or `undefined` for text outside the lexical
 * space, as the oracle states it.
 *
 * @param text - The text.
 * @returns The instant.
 */
const instantRead = (text: string): DateTimeInstant | undefined => {
  const read = readDateTime(text);

  return read.kind === "instant" ? read.instant : undefined;
};

/**
 * How long one case may run: a case checks one answer, which takes microseconds.
 */
const caseHang = Duration.seconds(30);

/**
 * The rules in the order engine-seam.md's "Validation" table states them, the first broken being
 * the one an incident records: this file's own copy of the order.
 */
const ruleOrder = [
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

type Rule = (typeof ruleOrder)[number];

/**
 * A raw answer's object, as a script writes it.
 */
type Raw = Readonly<Record<string, unknown>>;

/**
 * The section's pool, the items its session has presented, and those its stages have named.
 */
const pool: ReadonlySet<string> = new Set(["a", "b", "c", "d"]);
const presented: ReadonlySet<string> = new Set(["a"]);
const staged: ReadonlySet<string> = new Set(["a", "b"]);

/**
 * An identifier the engine returned before.
 */
const taken = "taken";

/**
 * Whether the engine returned an identifier before.
 *
 * @param luid - The identifier.
 * @returns Whether it is `taken`.
 */
const luidTaken = (luid: string): boolean => luid === taken;

/**
 * Each operation's check, over this file's pool, presentations and stages.
 */
const checks: { readonly [O in CatOperationTerm]: (raw: unknown) => Checked<unknown> } = {
  createSection: (raw) => checkCreateSection(raw, { luidTaken }),
  createSession: (raw) => checkCreateSession(raw, { luidTaken, pool }),
  endSection: checkEndSection,
  endSession: checkEndSession,
  getSection: checkGetSection,
  submitResults: (raw) => checkSubmitResults(raw, { pool, presented, staged }),
};

/**
 * A slot's value that leaves its attribute out.
 */
const absent = Symbol("absent");

/**
 * An object of a script, its attributes valued `absent` left out.
 *
 * @param entries - The attributes.
 * @returns The object.
 */
const present = (entries: Raw): Raw =>
  Object.fromEntries(Object.entries(entries).filter(([, value]) => value !== absent));

/**
 * An unstated [0..1] attribute (IM §7.1, an attribute absent).
 */
const unstated = { kind: "unstated" } as const;

/**
 * A stated [0..1] attribute.
 *
 * @param value - Its value.
 * @returns The attribute.
 */
const statedOf = (value: unknown): Raw => ({ kind: "stated", value });

/**
 * A stage's `stageLength` of a count.
 *
 * @param count - The count.
 * @returns The length.
 */
const countOf = (count: unknown): Raw => ({ count, kind: "count" });

/**
 * A `sessionState` carried.
 *
 * @param state - The state.
 * @returns The state.
 */
const carried = (state: unknown): Raw => ({ kind: "carried", state });

/**
 * A section's metadata file's record, referenced.
 *
 * @param metadata - The record as a script writes it.
 * @returns The `qtiMetadata`.
 */
const referencedMetadata = (metadata: Raw): Raw => ({ kind: "referenced", metadata });

/**
 * An answer as the seam holds it, from a status as a script writes it (`imsx_StatusInfo`'s
 * attributes, IM §7.1.22): its code major the answer's `kind`, the rest its `status`.
 *
 * @param status - The status.
 * @param rest - The answer's other attributes, those valued `absent` left out.
 * @returns The answer.
 */
const wired = (status: unknown, rest: Raw): Raw => {
  if (!Predicate.isReadonlyObject(status)) {
    return assert.fail("a status of no object");
  }

  const { codeMajor, ...detail } = status;

  return present({ ...rest, kind: codeMajor, status: detail });
};

/**
 * A status as a script writes it, with a field IM §7.1.22 does not define.
 */
const okStatus: Raw = { codeMajor: "success", severity: "status", vendor: 1 };

/**
 * `success`/`status` with no description and no code minor, as a check gives it back.
 */
const cleanStatus = {
  codeMajor: "success",
  codeMinor: [],
  description: unstated,
  severity: "status",
} as const;

/**
 * One way an answer departs from its operation's valid answer: the slots it writes, and the rule
 * it breaks, or the status outcome it makes (`failure`, `warning`).
 */
interface Plant {
  readonly name: string;
  readonly rule: Rule | "failure" | "warning";
  readonly slots: Raw;
}

/**
 * An operation's valid answer, by slots, and the ways to break it.
 */
interface Script {
  readonly defaults: Raw;
  readonly build: (slots: Raw) => Raw;
  readonly clean: unknown;
  readonly plants: ReadonlyArray<Plant>;
}

/**
 * The status plants every operation has: a code major outside its vocabulary, a forbidden pair, a
 * failure, and a success with a warning.
 */
const statusPlants: ReadonlyArray<Plant> = [
  {
    name: "a code major outside its vocabulary",
    rule: "statusTerm",
    slots: { status: { codeMajor: "ok", severity: "status" } },
  },
  {
    name: "success with severity error",
    rule: "statusPair",
    slots: { status: { codeMajor: "success", severity: "error" } },
  },
  {
    name: "a failure",
    rule: "failure",
    slots: { status: { codeMajor: "failure", severity: "error" } },
  },
  {
    name: "a success with a warning",
    rule: "warning",
    slots: { status: { codeMajor: "success", severity: "warning" } },
  },
];

/**
 * A plant of one slot.
 *
 * @param rule - The rule it breaks.
 * @param name - What it does.
 * @param slots - The slots it writes.
 * @returns The plant.
 */
const plant = (rule: Rule, name: string, slots: Raw): Plant => ({ name, rule, slots });

/**
 * The status and the out parameters of an answer, `out` built from its parts unless a slot
 * replaces it.
 *
 * @param slots - The answer's slots.
 * @param out - The out parameters built from the slots.
 * @returns The answer.
 */
const answerOf = (slots: Raw, out: Raw): Raw =>
  wired(slots["status"], { out: slots["out"] === built ? out : slots["out"] });

/**
 * The `out` slot's default: built from the other slots.
 */
const built = Symbol("built");

/**
 * An ending operation's script: no out parameter, whatever it holds ignored.
 */
const endScript: Script = {
  build: (slots) => answerOf(slots, { vendor: 1 }),
  clean: {},
  defaults: { out: built, status: okStatus },
  plants: statusPlants,
};

/**
 * A text of a number of UTF-8 bytes, of one character repeated and ASCII to make up the rest.
 *
 * @param character - The character.
 * @param bytes - The bytes the text holds.
 * @returns The text.
 */
const textOfBytes = (character: string, bytes: number): string => {
  const width = new TextEncoder().encode(character).length;

  return character.repeat(Math.floor(bytes / width)) + "a".repeat(bytes % width);
};

const createSectionScript: Script = {
  build: (slots) =>
    answerOf(slots, present({ sectionIdentifier: slots["sectionIdentifier"], vendor: 1 })),
  clean: { sectionIdentifier: "S-1" },
  defaults: { out: built, sectionIdentifier: "S-1", status: okStatus },
  plants: [
    ...statusPlants,
    plant("outMissing", "no out parameters", { out: absent }),
    plant("outMissing", "no sectionIdentifier", { sectionIdentifier: absent }),
    plant("outMissing", "a null sectionIdentifier", { sectionIdentifier: null }),
    plant("luidForm", "an empty sectionIdentifier", { sectionIdentifier: "" }),
    plant("luidForm", "a sectionIdentifier of 504 bytes", {
      sectionIdentifier: textOfBytes("é", 504),
    }),
    plant("luidForm", "a numeric sectionIdentifier", { sectionIdentifier: 7 }),
    plant("luidReused", "a sectionIdentifier returned before", { sectionIdentifier: taken }),
  ],
};

const metadata: Raw = {
  interactionType: ["choiceInteraction"],
  toolName: statedOf("t"),
  vendor: true,
};

/**
 * `metadata`'s clean copy: every attribute it leaves out unstated or an empty list.
 */
const cleanMetadata = {
  composite: unstated,
  feedbackType: unstated,
  interactionType: ["choiceInteraction"],
  itemTemplate: unstated,
  portableCustomInteractionContext: unstated,
  scoringMode: [],
  solutionAvailable: unstated,
  timeDependent: unstated,
  toolName: statedOf("t"),
  toolVendor: unstated,
  toolVersion: unstated,
} as const;

const getSectionScript: Script = {
  build: (slots) =>
    answerOf(slots, present({ items: slots["items"], section: slots["section"], vendor: 1 })),
  clean: {
    items: { itemIdentifiers: ["a", "b", "c", "d"] },
    section: {
      qtiMetadata: referencedMetadata(cleanMetadata),
      qtiUsagedata: { kind: "referenced", usagedata: "dXM=" },
      sectionConfiguration: "Zm9v",
    },
  },
  defaults: {
    items: { itemIdentifiers: ["a", "b", "c", "d"], vendor: 1 },
    out: built,
    section: {
      qtiMetadata: { ...referencedMetadata(metadata), vendor: 1 },
      qtiUsagedata: { kind: "referenced", usagedata: "dXM=" },
      sectionConfiguration: "Zm9v",
      vendor: 1,
    },
    status: okStatus,
  },
  plants: [
    ...statusPlants,
    plant("outMissing", "no out parameters", { out: absent }),
    plant("outMissing", "no items", { items: absent }),
    plant("outMissing", "a null section", { section: null }),
    plant("itemSetForm", "an empty item set", { items: { itemIdentifiers: [] } }),
    plant("itemSetForm", "an item twice", { items: { itemIdentifiers: ["a", "a"] } }),
    plant("itemSetForm", "an item that is no QTI identifier", {
      items: { itemIdentifiers: ["1a"] },
    }),
    plant("itemSetForm", "an item set that is a string", { items: "a" }),
    plant("sectionForm", "no sectionConfiguration", {
      section: { qtiUsagedata: { kind: "referenced", usagedata: "dXM=" } },
    }),
    plant("sectionForm", "a toolName of 257 code points", {
      section: {
        qtiMetadata: referencedMetadata({ toolName: statedOf("😀".repeat(257)) }),
        sectionConfiguration: "Zm9v",
      },
    }),
    plant("sectionForm", "an interaction type outside its vocabulary", {
      section: {
        qtiMetadata: referencedMetadata({ interactionType: ["sliderWidget"] }),
        sectionConfiguration: "Zm9v",
      },
    }),
    plant("sectionForm", "an itemTemplate that is no boolean", {
      section: {
        qtiMetadata: referencedMetadata({ itemTemplate: statedOf("yes") }),
        sectionConfiguration: "Zm9v",
      },
    }),
    plant("sectionForm", "an itemTemplate written bare, outside its union", {
      section: {
        qtiMetadata: referencedMetadata({ itemTemplate: true }),
        sectionConfiguration: "Zm9v",
      },
    }),
    plant("sectionForm", "a usage data union of no arm it names", {
      section: {
        qtiUsagedata: { kind: "inline", usagedata: "dXM=" },
        sectionConfiguration: "Zm9v",
      },
    }),
    plant("sectionForm", "a configuration holding U+0000", {
      section: { sectionConfiguration: "\u0000" },
    }),
  ],
};

const createSessionScript: Script = {
  build: (slots) =>
    answerOf(
      slots,
      present({
        nextItems: slots["nextItems"],
        sessionIdentifier: slots["sessionIdentifier"],
        sessionState: slots["sessionState"],
        vendor: 1,
      }),
    ),
  clean: {
    nextItems: { itemIdentifiers: ["b", "a"], stageLength: countOf(1) },
    sessionIdentifier: "s-1",
    sessionState: carried("st"),
  },
  defaults: {
    nextItems: { itemIdentifiers: ["b", "a"], stageLength: countOf(1), vendor: 1 },
    out: built,
    sessionIdentifier: "s-1",
    sessionState: carried("st"),
    status: okStatus,
  },
  plants: [
    ...statusPlants,
    plant("outMissing", "no out parameters", { out: absent }),
    plant("outMissing", "no sessionIdentifier", { sessionIdentifier: absent }),
    plant("outMissing", "no nextItems", { nextItems: absent }),
    plant("outMissing", "a null nextItems", { nextItems: null }),
    plant("luidForm", "an empty sessionIdentifier", { sessionIdentifier: "" }),
    plant("luidReused", "a sessionIdentifier returned before", { sessionIdentifier: taken }),
    plant("stageMissing", "a stage of no item", { nextItems: { itemIdentifiers: [] } }),
    plant("stageMissing", "an empty nextItems", { nextItems: {} }),
    plant("stageMissing", "a stage of null identifiers and a null stageLength", {
      nextItems: { itemIdentifiers: null, stageLength: null },
    }),
    plant("stageMissing", "a stage of no item and a positive count", {
      nextItems: { itemIdentifiers: [], stageLength: countOf(2) },
    }),
    plant("stageItemForm", "a stage item that is no QTI identifier", {
      nextItems: { itemIdentifiers: ["a", "1x"] },
    }),
    plant("stageItemForm", "a stage that is a string", { nextItems: { itemIdentifiers: "a" } }),
    plant("stageItemForm", "a nextItems that is a number", { nextItems: 7 }),
    plant("stageItemForm", "an item outside the pool and one no identifier", {
      nextItems: { itemIdentifiers: ["z", "1x"] },
    }),
    plant("stageOutsidePool", "a stage item outside the pool", {
      nextItems: { itemIdentifiers: ["a", "z"] },
    }),
    plant("stageOutsidePool", "an item outside the pool and a count past the list", {
      nextItems: { itemIdentifiers: ["z"], stageLength: countOf(2) },
    }),
    plant("stageLength", "a count past the list", {
      nextItems: { itemIdentifiers: ["a"], stageLength: countOf(2) },
    }),
    plant("stageLength", "a negative count", {
      nextItems: { itemIdentifiers: ["a"], stageLength: countOf(-1) },
    }),
    plant("stageLength", "a fractional count", {
      nextItems: { itemIdentifiers: ["a"], stageLength: countOf(1.5) },
    }),
    plant("stageLength", "a count of 0, the whole stage being `whole`", {
      nextItems: { itemIdentifiers: ["a"], stageLength: countOf(0) },
    }),
    plant("stageLength", "a stageLength written bare, outside its union", {
      nextItems: { itemIdentifiers: ["a"], stageLength: 1 },
    }),
    plant("stateForm", "a state holding a line feed", { sessionState: carried("a\nb") }),
    plant("stateForm", "a state that is a number", { sessionState: 5 }),
  ],
};

const testResult: Raw = {
  datestamp: "2026-12-08T10:00:00Z",
  identifier: "T",
  outcomeVariables: [
    {
      baseType: "float",
      cardinality: "single",
      identifier: "THETA",
      value: [{ value: "0.5", vendor: 1 }],
      vendor: 1,
    },
  ],
  vendor: 1,
};

const itemA: Raw = {
  datestamp: "2026-12-08T10:00:00Z",
  identifier: "a",
  outcomeVariables: [
    { baseType: "float", cardinality: "single", identifier: "SE", value: [{ value: "0.3" }] },
  ],
  responseVariables: [
    {
      baseType: "identifier",
      candidateResponse: { value: [{ value: "c1" }, { value: "c2" }] },
      cardinality: "multiple",
      choiceSequence: ["c1 c2"],
      correctResponse: { kind: "declared", response: { value: [{ value: "c1" }] } },
      identifier: "RESPONSE",
    },
  ],
  sequenceIndex: statedOf(1),
  sessionStatus: "final",
};

const itemB: Raw = {
  datestamp: "2026-12-08T10:00:00.5Z",
  identifier: "b",
  outcomeVariables: [
    {
      cardinality: "record",
      identifier: "OUT",
      value: [{ baseType: "integer", fieldIdentifier: "x", value: "1" }],
    },
  ],
  sessionStatus: "final",
  templateVariables: [
    { baseType: "integer", cardinality: "single", identifier: "T1", value: [{ value: "3" }] },
  ],
};

const itemC: Raw = {
  datestamp: "2026-12-08T10:00:01Z",
  identifier: "c",
  sessionStatus: "final",
};

const context: Raw = {
  sessionIdentifiers: [{ identifier: "x y", sourceID: "p", vendor: 1 }],
  sourcedId: statedOf("src"),
};

/**
 * What an `OutcomeVariable` that states none of its annotations gives back beside its type and
 * values (IM §7.1.9): no view, every annotation and bound unstated.
 */
const unannotated = {
  interpretation: unstated,
  longInterpretation: unstated,
  masteryValue: unstated,
  normalMaximum: unstated,
  normalMinimum: unstated,
  view: [],
} as const;

/**
 * What an `ItemResult` that states none of its optional attributes gives back beside its
 * identifier, datestamp and status (IM §7.1.5): no sequence index, no comment, no variable.
 */
const unremarked = {
  candidateComment: unstated,
  outcomeVariables: [],
  responseVariables: [],
  sequenceIndex: unstated,
  templateVariables: [],
} as const;

/**
 * The value standing for the `nextItems` slot where the answer is the session's end, which has no
 * stage (reading `cat-session-end`).
 */
const ending = Symbol("ending");

/**
 * An `ItemResult` of an item, closed at an instant, with no variable.
 *
 * @param identifier - The item.
 * @param datestamp - The instant.
 * @returns The result.
 */
const bareResult = (identifier: string, datestamp: string): Raw => ({
  datestamp,
  identifier,
  sessionStatus: "final",
});

/**
 * An item's result with one outcome variable replaced.
 *
 * @param item - The result.
 * @param variable - The outcome variable.
 * @returns The result holding it alone among its outcomes.
 */
const withOutcome = (item: Raw, variable: Raw): Raw => ({ ...item, outcomeVariables: [variable] });

/**
 * A clean datestamp of 2026-12-08 at 10:00 and some seconds, UTC: its text and its instant.
 *
 * @param lexical - The text.
 * @param second - The seconds past 10:00.
 * @param fraction - The fraction of a second's digits, trailing zeros dropped.
 * @returns The datestamp.
 */
const stampAt = (lexical: string, second: number, fraction: string): Raw => ({
  instant: { fraction, seconds: BigInt(Date.UTC(2026, 11, 8, 10, 0, second) / 1000) },
  lexical,
});

const submitResultsScript: Script = {
  build: (slots) => {
    const items = [
      slots["itemA"],
      slots["itemB"],
      itemC,
      slots["extraZ"],
      slots["extraD"],
      slots["tieA"],
    ].filter((item) => item !== absent);
    const assessmentResult =
      slots["result"] === built
        ? {
            kind: "reported",
            result: present({
              context: slots["context"] === absent ? absent : statedOf(slots["context"]),
              itemResult: items,
              testResult:
                slots["test"] === absent ? absent : { kind: "reported", result: slots["test"] },
              vendor: 1,
            }),
          }
        : slots["result"];
    const ended = slots["nextItems"] === ending;

    return answerOf(
      slots,
      present({
        assessmentResult,
        kind: ended ? "end" : "stage",
        nextItems: ended ? absent : slots["nextItems"],
        sessionState: slots["sessionState"],
      }),
    );
  },
  clean: {
    assessmentResult: {
      kind: "reported",
      result: {
        context: statedOf({
          sessionIdentifiers: [{ identifier: "x y", sourceID: "p" }],
          sourcedId: statedOf("src"),
        }),
        itemResult: [
          {
            ...unremarked,
            datestamp: stampAt("2026-12-08T10:00:00Z", 0, ""),
            identifier: "a",
            outcomeVariables: [
              {
                ...unannotated,
                baseType: "float",
                cardinality: "single",
                identifier: "SE",
                value: [{ value: "0.3" }],
              },
            ],
            responseVariables: [
              {
                baseType: "identifier",
                candidateResponse: { value: [{ value: "c1" }, { value: "c2" }] },
                cardinality: "multiple",
                choiceSequence: ["c1 c2"],
                correctResponse: {
                  kind: "declared",
                  response: { interpretation: unstated, value: [{ value: "c1" }] },
                },
                identifier: "RESPONSE",
              },
            ],
            sequenceIndex: statedOf(1),
            sessionStatus: "final",
          },
          {
            ...unremarked,
            datestamp: stampAt("2026-12-08T10:00:00.5Z", 0, "5"),
            identifier: "b",
            outcomeVariables: [
              {
                ...unannotated,
                cardinality: "record",
                identifier: "OUT",
                value: [{ baseType: "integer", fieldIdentifier: "x", value: "1" }],
              },
            ],
            sessionStatus: "final",
            templateVariables: [
              {
                baseType: "integer",
                cardinality: "single",
                identifier: "T1",
                value: [{ value: "3" }],
              },
            ],
          },
          {
            ...unremarked,
            datestamp: stampAt("2026-12-08T10:00:01Z", 1, ""),
            identifier: "c",
            sessionStatus: "final",
          },
        ],
        testResult: {
          kind: "reported",
          result: {
            datestamp: stampAt("2026-12-08T10:00:00Z", 0, ""),
            identifier: "T",
            outcomeVariables: [
              {
                ...unannotated,
                baseType: "float",
                cardinality: "single",
                identifier: "THETA",
                value: [{ value: "0.5" }],
              },
            ],
            responseVariables: [],
            templateVariables: [],
          },
        },
      },
    },
    kind: "stage",
    nextItems: { itemIdentifiers: ["b", "c"], stageLength: countOf(2) },
    sessionState: carried("st2"),
  },
  defaults: {
    context,
    extraD: absent,
    extraZ: absent,
    itemA,
    itemB,
    nextItems: { itemIdentifiers: ["b", "c"], stageLength: countOf(2) },
    out: built,
    result: built,
    sessionState: carried("st2"),
    status: okStatus,
    test: testResult,
    tieA: absent,
  },
  plants: [
    ...statusPlants,
    plant("outMissing", "out parameters that are a number", { out: 5 }),
    plant("outMissing", "a stage of no nextItems", { nextItems: absent }),
    plant("stageItemForm", "a nextItems that is a number", { nextItems: 7 }),
    plant("stageItemForm", "an empty stage identifier", {
      nextItems: { itemIdentifiers: ["b", ""] },
    }),
    plant("stageItemForm", "a stage that is a string", { nextItems: { itemIdentifiers: "b" } }),
    plant("stageOutsidePool", "a stage item outside the pool", {
      nextItems: { itemIdentifiers: ["b", "z"] },
    }),
    plant("stageLength", "a count past the list", {
      nextItems: { itemIdentifiers: ["b"], stageLength: countOf(2) },
    }),
    plant("stageLength", "a stageLength that is a string", {
      nextItems: { itemIdentifiers: ["b"], stageLength: "1" },
    }),
    plant("stageLength", "a count of 0", {
      nextItems: { itemIdentifiers: ["b"], stageLength: countOf(0) },
    }),
    plant("stageLength", "a stage of no item and a positive count", {
      nextItems: { itemIdentifiers: [], stageLength: countOf(1) },
    }),
    plant("stageLength", "a stage of no item", { nextItems: { itemIdentifiers: [] } }),
    plant("stageNothingNew", "a stage of a presented item", {
      nextItems: { itemIdentifiers: ["a"] },
    }),
    plant("stageNothingNew", "a stage of a presented item twice", {
      nextItems: { itemIdentifiers: ["a", "a"], stageLength: countOf(1) },
    }),
    plant("stateForm", "a state holding a tab", { sessionState: carried("a\tb") }),
    plant("stateForm", "a state that is a number", { sessionState: 5 }),
    plant("stateAtEnd", "the session's end carrying a state", { nextItems: ending }),
    plant("resultForm", "a result that is a number", { result: 5 }),
    plant("resultForm", "a test result with no datestamp", {
      test: { identifier: "T" },
    }),
    plant("resultForm", "a test result dated with no time", {
      test: { datestamp: "2026-12-08", identifier: "T" },
    }),
    plant("resultForm", "a session status outside its vocabulary", {
      itemA: { ...itemA, sessionStatus: "done" },
    }),
    plant("resultForm", "a negative sequence index", {
      itemA: { ...itemA, sequenceIndex: statedOf(-1) },
    }),
    plant("resultForm", "a sequence index written bare, outside its union", {
      itemA: { ...itemA, sequenceIndex: 1 },
    }),
    plant("resultForm", "a value holding a tab", {
      itemA: withOutcome(itemA, {
        baseType: "string",
        cardinality: "single",
        identifier: "S",
        value: [{ value: "a\tb" }],
      }),
    }),
    plant("resultForm", "a view outside its vocabulary", {
      itemA: withOutcome(itemA, {
        baseType: "string",
        cardinality: "single",
        identifier: "S",
        view: ["student"],
      }),
    }),
    plant("resultForm", "a normalMaximum of 0", {
      itemB: withOutcome(itemB, {
        baseType: "float",
        cardinality: "single",
        identifier: "S",
        normalMaximum: statedOf(0),
      }),
    }),
    plant("resultForm", "a response variable with no candidateResponse", {
      itemB: {
        ...itemB,
        responseVariables: [{ baseType: "integer", cardinality: "single", identifier: "R" }],
      },
    }),
    plant("resultForm", "a candidate comment that is a number", {
      itemB: { ...itemB, candidateComment: statedOf(5) },
    }),
    plant("resultForm", "a session identifier with no sourceID", {
      context: { sessionIdentifiers: [{ identifier: "x" }] },
    }),
    plant("resultForm", "an empty sourcedId", { context: { sourcedId: statedOf("") } }),
    plant("resultForm", "an assessment result union of no arm it names", {
      result: { kind: "given", result: {} },
    }),
    plant("resultItemOutsidePool", "a result of an item outside the pool", {
      extraZ: bareResult("z", "2026-12-08T10:00:02Z"),
    }),
    plant("resultItemNotStaged", "a pool item's result no stage named, beside a test result", {
      extraD: bareResult("d", "2026-12-08T10:00:03Z"),
    }),
    plant("resultDatestampTie", "two results of an item at one instant, in two zones", {
      tieA: bareResult("a", "2026-12-08T04:00:00-06:00"),
    }),
    plant("resultDatestampTie", "two results of an item at one instant, a fraction of zeros", {
      tieA: bareResult("a", "2026-12-08T10:00:00.000Z"),
    }),
    plant("resultNameTwice", "an outcome and a template variable of one name", {
      itemB: {
        ...itemB,
        templateVariables: [
          {
            baseType: "integer",
            cardinality: "single",
            identifier: "OUT",
            value: [{ value: "3" }],
          },
        ],
      },
    }),
    plant("resultNameTwice", "a test outcome twice", {
      test: {
        ...testResult,
        outcomeVariables: [
          { baseType: "float", cardinality: "single", identifier: "THETA" },
          { baseType: "integer", cardinality: "single", identifier: "THETA" },
        ],
      },
    }),
    plant("valueForm", "a float outside its lexical space", {
      itemA: withOutcome(itemA, {
        baseType: "float",
        cardinality: "single",
        identifier: "S",
        value: [{ value: "x" }],
      }),
    }),
    plant("valueForm", "a single of two values", {
      itemA: withOutcome(itemA, {
        baseType: "integer",
        cardinality: "single",
        identifier: "S",
        value: [{ value: "1" }, { value: "2" }],
      }),
    }),
    plant("valueForm", "a non-record variable with no base type", {
      itemA: withOutcome(itemA, {
        cardinality: "multiple",
        identifier: "S",
        value: [{ value: "1" }],
      }),
    }),
    plant("valueForm", "a non-record variable of no value and no base type", {
      itemA: withOutcome(itemA, { cardinality: "single", identifier: "S" }),
    }),
    plant("valueForm", "a record variable of no value with a base type", {
      itemB: withOutcome(itemB, { baseType: "integer", cardinality: "record", identifier: "OUT" }),
    }),
    plant("valueForm", "a record value with no field identifier", {
      itemB: withOutcome(itemB, {
        cardinality: "record",
        identifier: "OUT",
        value: [{ baseType: "integer", value: "1" }],
      }),
    }),
    plant("valueForm", "a record variable with a base type", {
      itemB: withOutcome(itemB, {
        baseType: "integer",
        cardinality: "record",
        identifier: "OUT",
        value: [{ baseType: "integer", fieldIdentifier: "x", value: "1" }],
      }),
    }),
    plant("valueForm", "a non-record value with a field identifier", {
      itemB: withOutcome(itemB, {
        baseType: "integer",
        cardinality: "ordered",
        identifier: "OUT",
        value: [{ fieldIdentifier: "x", value: "1" }],
      }),
    }),
    plant("valueForm", "a correct response outside its base type's lexical space", {
      itemA: {
        ...itemA,
        responseVariables: [
          {
            baseType: "float",
            candidateResponse: { value: [{ value: "1.5" }] },
            cardinality: "single",
            correctResponse: { kind: "declared", response: { value: [{ value: "x" }] } },
            identifier: "RESPONSE",
          },
        ],
      },
    }),
    plant("valueForm", "a test outcome outside its lexical space", {
      test: {
        ...testResult,
        outcomeVariables: [
          {
            baseType: "float",
            cardinality: "single",
            identifier: "THETA",
            value: [{ value: "1e" }],
          },
        ],
      },
    }),
  ],
};

const scripts: { readonly [O in CatOperationTerm]: Script } = {
  createSection: createSectionScript,
  createSession: createSessionScript,
  endSection: endScript,
  endSession: endScript,
  getSection: getSectionScript,
  submitResults: submitResultsScript,
};

/**
 * A case of the schema oracle: an operation's valid answer with at most two plants of distinct
 * slots.
 */
interface SchemaCase {
  readonly operation: CatOperationTerm;
  readonly plants: ReadonlyArray<Plant>;
}

/**
 * An operation's plants by the slot each writes: every plant of this file writes one slot, so
 * plants of distinct groups write distinct slots and compose.
 *
 * @param plants - The operation's plants.
 * @returns Them, grouped by the slots they write.
 */
const plantsBySlot = (
  plants: ReadonlyArray<Plant>,
): ReadonlyArray<Arr.NonEmptyReadonlyArray<Plant>> =>
  Object.values(Arr.groupBy(plants, (one) => Object.keys(one.slots).join(" ")));

/**
 * A non-empty list of cases, for `element`.
 *
 * @param cases - The cases.
 * @returns The same cases.
 */
const nonEmpty = <A>(cases: ReadonlyArray<A>): Arr.NonEmptyReadonlyArray<A> =>
  Arr.isReadonlyArrayNonEmpty(cases) ? cases : assert.fail("a space of no case");

/**
 * Every schema case: an operation of the roster, then none, one or two of the slots its plants
 * write (an ending operation's plants write its status alone), and one plant of each slot chosen,
 * so every plant alone and every two of distinct slots.
 */
const schemaCases: Gen<SchemaCase> = finite((source): SchemaCase => {
  const operation = source.draw(element(catOperationTerms));
  const groups = plantsBySlot(scripts[operation].plants);
  const slots = source.draw(subset(groups, { max: Math.min(2, groups.length), min: 0 }));

  return { operation, plants: slots.map((written) => source.draw(element(written))) };
});

/**
 * What the oracle derives of a case: invalid under a rule, a failure, or a success (with a
 * warning) giving back the clean copy.
 */
type Expected =
  | { readonly kind: "invalid"; readonly rule: Rule }
  | { readonly kind: "failure" }
  | { readonly kind: "success" | "warning" };

/**
 * The oracle's verdict on a case: a status rule first, then a failure's status read alone, then
 * the earliest rule its plants break.
 *
 * @param plants - The case's plants.
 * @returns The verdict.
 */
const expectedOf = (plants: ReadonlyArray<Plant>): Expected => {
  const rules = plants.flatMap((one) =>
    one.rule === "failure" || one.rule === "warning" ? [] : [one.rule],
  );
  const first = ruleOrder.find((rule) => rules.includes(rule));
  if (first === "statusTerm" || first === "statusPair") {
    return { kind: "invalid", rule: first };
  }

  if (plants.some((one) => one.rule === "failure")) {
    return { kind: "failure" };
  }

  if (first !== undefined) {
    return { kind: "invalid", rule: first };
  }

  return { kind: plants.some((one) => one.rule === "warning") ? "warning" : "success" };
};

/**
 * The verdict a check gave, in the oracle's terms.
 *
 * @param checked - The check's answer.
 * @returns Its verdict.
 */
const verdictOf = (checked: Checked<unknown>): Expected => {
  switch (checked.outcome) {
    case "invalid": {
      return { kind: "invalid", rule: checked.rule };
    }
    case "failure":
    case "unknownobject": {
      return { kind: "failure" };
    }
    case "success":
    case "warning": {
      return { kind: checked.outcome };
    }
  }
};

/**
 * A verdict's situation, the rule an invalid answer broke or its outcome.
 *
 * @param expected - The verdict.
 * @returns Its situation.
 */
const situationOf = (expected: Expected): Rule | "failure" | "success" | "warning" =>
  expected.kind === "invalid" ? expected.rule : expected.kind;

describe("an engine's answer, checked whole", () => {
  it.effect(
    "is invalid under the one rule it breaks, under the earlier of two, read by its status alone where it is no success, and otherwise given back clean",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every operation's valid answer, with every plant of this file alone and every two plants of distinct slots",
            caseHang,
            coverage: requiredInSpace<Rule | "failure" | "success" | "warning">([
              ...ruleOrder,
              "failure",
              "success",
              "warning",
            ]),
            generator: schemaCases,
            literal: (value) =>
              `${value.operation}: ${value.plants.map((one) => one.name).join(" + ") || "valid"}`,
            oracle: {
              kind: "specification",
              name: "docs/cat/engine-seam.md's Validation table, its order and its Outcomes, by hand (ruleOrder, expectedOf)",
            },
            suite: "ledger/cat/validate/schema",
          },
          ({ operation, plants }, c) =>
            Effect.sync(() => {
              const script = scripts[operation];
              const slots: Raw = Object.fromEntries([
                ...Object.entries(script.defaults),
                ...plants.flatMap((one) => Object.entries(one.slots)),
              ]);
              const raw = script.build(slots);
              const checked = checks[operation](raw);
              const expected = expectedOf(plants);
              const named = `${operation} ${Formatter.format(raw)}`;

              c.note(situationOf(expected));
              assert.deepStrictEqual(verdictOf(checked), expected, named);
              if (checked.outcome === "success" || checked.outcome === "warning") {
                assert.deepStrictEqual(checked.out, script.clean, `${named}: the clean copy`);
              }
            }),
        ),
      ),
  );
});

/**
 * The code majors a status may hold: the IM's four and one outside the vocabulary.
 */
const codeMajors = dictionary([
  "success",
  "processing",
  "failure",
  "unsupported",
  "pending",
] as const);

/**
 * The severities: the IM's three and one outside the vocabulary.
 */
const severities = dictionary(["status", "warning", "error", "fatal"] as const);

/**
 * The seven `CodeMinor` terms (IM §7.3.9).
 */
const minorTerms = dictionary([
  "fullsuccess",
  "forbidden",
  "internal_server_error",
  "invaliddata",
  "server_busy",
  "unauthorisedrequest",
  "unknownobject",
] as const);

/**
 * A status's code minor: none, or its fields' values (an `imsx_CodeMinor` holds at least one
 * field, IM §7.1.20, so none is a list of none).
 */
type Minors =
  | { readonly kind: "none" }
  | { readonly kind: "fields"; readonly values: ReadonlyArray<string> };

/**
 * Every code minor of the box: none, each term alone, two distinct terms in either order, one
 * outside the vocabulary.
 */
const minors: Gen<Minors> = oneOf<Minors>([
  constant({ kind: "none" }),
  map(shuffled(minorTerms, { max: 2, min: 1 }), (values): Minors => ({ kind: "fields", values })),
  constant({ kind: "fields", values: ["retry_later"] }),
]);

/**
 * A case of the status oracle.
 */
interface StatusCase {
  readonly operation: CatOperationTerm;
  readonly codeMajor: string;
  readonly severity: string;
  readonly minors: Minors;
  readonly description: boolean;
  readonly brokenOut: boolean;
}

/**
 * Every status case: each operation of the roster, code major, severity and code minor of the
 * box, with a description or none and out parameters valid or breaking a rule.
 */
const statusCases: Gen<StatusCase> = finite((source): StatusCase => {
  const operation = source.draw(element(catOperationTerms));
  const codeMajor = source.draw(word(codeMajors));
  const severity = source.draw(word(severities));
  const minor = source.draw(minors);
  const description = source.draw(boolean);
  const brokenOut = source.draw(boolean);

  return { brokenOut, codeMajor, description, minors: minor, operation, severity };
});

/**
 * Each operation's out parameters breaking one rule, and the rule: an ending operation's are
 * ignored whatever they hold.
 */
const brokenOuts: {
  readonly [O in CatOperationTerm]: { readonly out: Raw; readonly rule?: Rule };
} = {
  createSection: { out: { sectionIdentifier: "" }, rule: "luidForm" },
  createSession: {
    out: { nextItems: { itemIdentifiers: ["a"] }, sessionIdentifier: taken },
    rule: "luidReused",
  },
  endSection: { out: { sectionIdentifier: "" } },
  endSession: { out: { nextItems: 7 } },
  getSection: {
    out: { items: { itemIdentifiers: [] }, section: { sectionConfiguration: "Zm9v" } },
    rule: "itemSetForm",
  },
  submitResults: {
    out: { kind: "stage", nextItems: { itemIdentifiers: ["z"] } },
    rule: "stageOutsidePool",
  },
};

/**
 * The status oracle's own statement of a status (IM §7.1.20–22, §7.3.8–10; App. B Table B1.1;
 * engine-seam.md's "Outcomes"): a term outside a vocabulary is `statusTerm`; `processing`,
 * `success`/`error`, `failure`/`warning`, `unsupported`/`warning` are `statusPair`;
 * `success`/`status` a success, `success`/`warning` a success with a warning; a `failure` or
 * `unsupported` is `unknownobject` where a code minor field is `unknownobject`, else a failure.
 *
 * @param status - The case.
 * @returns The outcome, or the status rule broken.
 */
const statusVerdictOf = (
  status: StatusCase,
): Exclude<StatusSituation, "out read" | "out unread"> => {
  const values = status.minors.kind === "fields" ? status.minors.values : [];
  const inVocabulary =
    ["success", "processing", "failure", "unsupported"].includes(status.codeMajor) &&
    ["status", "warning", "error"].includes(status.severity) &&
    values.every((value) => minorTerms.some((term) => term === value));
  if (!inVocabulary) {
    return "statusTerm";
  }

  const pair = `${status.codeMajor}/${status.severity}`;
  if (
    status.codeMajor === "processing" ||
    ["success/error", "failure/warning", "unsupported/warning"].includes(pair)
  ) {
    return "statusPair";
  }

  if (status.codeMajor === "success") {
    return status.severity === "status" ? "success" : "warning";
  }

  return values.includes("unknownobject") ? "unknownobject" : "failure";
};

/**
 * What a status case reaches: its outcome or status rule, and whether its out parameters were
 * read.
 */
type StatusSituation =
  | "failure"
  | "out read"
  | "out unread"
  | "statusPair"
  | "statusTerm"
  | "success"
  | "unknownobject"
  | "warning";

/**
 * A status case's `imsx_StatusInfo` as a script writes it, and its clean copy.
 *
 * @param status - The case.
 * @returns The written status and the one a valid answer gives back.
 */
const statusOf = (status: StatusCase): { readonly raw: Raw; readonly clean: Raw } => {
  const description = status.description ? { description: statedOf("why") } : {};
  const fields =
    status.minors.kind === "fields"
      ? status.minors.values.map((value) => ({ name: "TargetEndSystem", value }))
      : [];
  const codeMinor =
    status.minors.kind === "none"
      ? {}
      : { codeMinor: fields.map((field) => ({ ...field, vendor: 1 })) };

  return {
    clean: {
      codeMajor: status.codeMajor,
      codeMinor: fields,
      description: status.description ? statedOf("why") : unstated,
      severity: status.severity,
    },
    raw: {
      codeMajor: status.codeMajor,
      severity: status.severity,
      vendor: 1,
      ...description,
      ...codeMinor,
    },
  };
};

describe("an engine's status", () => {
  it.effect(
    "is the outcome IM App. B and the seam's Outcomes make of it, kept as given, and a status that is no success is read alone",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every operation, every code major and severity of the IM's and one outside each vocabulary, no code minor, each of the seven alone, two in either order and one outside the vocabulary, a description or none, and out parameters valid or breaking a rule",
            caseHang,
            coverage: requiredInSpace<StatusSituation>([
              "statusTerm",
              "statusPair",
              "success",
              "warning",
              "failure",
              "unknownobject",
              "out read",
              "out unread",
            ]),
            generator: statusCases,
            literal: (value) => Formatter.format(value),
            oracle: {
              kind: "specification",
              name: "IM §7.1.20–22, §7.3.8–10, App. B Table B1.1 and engine-seam.md's Outcomes, by hand (statusVerdictOf)",
            },
            suite: "ledger/cat/validate/status",
          },
          (status, c) =>
            Effect.sync(() => {
              const script = scripts[status.operation];
              const { clean, raw } = statusOf(status);
              const broken = brokenOuts[status.operation];
              const answer = status.brokenOut
                ? wired(raw, { out: broken.out })
                : script.build({ ...script.defaults, status: raw });
              const checked = checks[status.operation](answer);
              const verdict = statusVerdictOf(status);
              const named = Formatter.format(answer);

              c.note(verdict === "success" || verdict === "warning" ? "out read" : "out unread");
              c.note(verdict);
              switch (verdict) {
                case "success":
                case "warning": {
                  if (status.brokenOut && broken.rule !== undefined) {
                    assert.deepStrictEqual<unknown>(
                      checked,
                      { outcome: "invalid", rule: broken.rule, status: clean },
                      named,
                    );

                    return;
                  }

                  assert.deepStrictEqual<unknown>(
                    checked,
                    {
                      out: status.brokenOut ? {} : script.clean,
                      outcome: verdict,
                      status: clean,
                    },
                    named,
                  );

                  return;
                }
                case "failure":
                case "unknownobject": {
                  assert.deepStrictEqual<unknown>(
                    checked,
                    { outcome: verdict, status: clean },
                    named,
                  );

                  return;
                }
                case "statusPair": {
                  assert.deepStrictEqual<unknown>(
                    checked,
                    { outcome: "invalid", rule: verdict, status: clean },
                    named,
                  );

                  return;
                }
                case "statusTerm": {
                  assert.deepStrictEqual<unknown>(
                    checked,
                    { outcome: "invalid", rule: verdict },
                    named,
                  );
                }
              }
            }),
        ),
      ),
  );
});

/**
 * `createSection`'s answer returning an identifier.
 *
 * @param sectionIdentifier - The identifier.
 * @returns The answer.
 */
const sectionAnswer = (sectionIdentifier: string): Raw =>
  wired(okStatus, { out: { sectionIdentifier } });

/**
 * `getSection`'s answer returning an item set of one item and a section's metadata.
 *
 * @param item - The item.
 * @param toolName - The metadata's `toolName`.
 * @returns The answer.
 */
const itemsAnswer = (item: string, toolName: string): Raw =>
  wired(okStatus, {
    out: {
      items: { itemIdentifiers: [item] },
      section: {
        qtiMetadata: referencedMetadata({ toolName: statedOf(toolName) }),
        sectionConfiguration: "Zm9v",
      },
    },
  });

/**
 * `submitResults`' answer ending the session and reporting one outcome of the test, and a
 * context's session identifier.
 *
 * @param variable - The outcome variable.
 * @param sessionIdentifier - The context's session identifier.
 * @returns The answer.
 */
const resultAnswer = (variable: Raw, sessionIdentifier: string): Raw =>
  wired(okStatus, {
    out: {
      assessmentResult: {
        kind: "reported",
        result: {
          context: statedOf({
            sessionIdentifiers: [{ identifier: sessionIdentifier, sourceID: "p" }],
          }),
          testResult: { kind: "reported", result: { ...testResult, outcomeVariables: [variable] } },
        },
      },
      kind: "end",
    },
  });

/**
 * Where a LUID is returned: `createSection`'s `sectionIdentifier`, `createSession`'s
 * `sessionIdentifier`, a result context's session identifier.
 */
const luidPlaces = dictionary(["sectionIdentifier", "sessionIdentifier", "context"] as const);

type LuidPlace = (typeof luidPlaces)[number];

/**
 * The rule a LUID outside its form breaks where it is returned.
 */
const luidRules: { readonly [P in LuidPlace]: "luidForm" | "resultForm" } = {
  context: "resultForm",
  sectionIdentifier: "luidForm",
  sessionIdentifier: "luidForm",
};

/**
 * A LUID's case: a run of one character to a number of UTF-8 bytes, a character after it that
 * the type branches on, and where it is returned.
 */
interface LuidCase {
  readonly character: string;
  readonly bytes: number;
  readonly after: string;
  readonly place: LuidPlace;
}

/**
 * A character of each UTF-8 width.
 */
const widths = dictionary(["a", "é", "€", "😀"] as const);

/**
 * What a LUID's last character may be: none, U+0000 and a lone surrogate (no XML `Char`), a line
 * feed and a space (XML `Char`s a LUID, a `String`, holds).
 */
const lastCharacters = dictionary(["", "\u0000", "\uD800", "\n", " "] as const);

/**
 * The byte counts a LUID's length branches on: either side of its bounds, 1 and 503.
 */
const luidBytes = dictionary([0, 1, 503, 504] as const);

/**
 * Every LUID case: each width, byte count, last character and place.
 */
const luidCases: Gen<LuidCase> = finite((source): LuidCase => {
  const character = source.draw(word(widths));
  const bytes = source.draw(word(luidBytes));
  const after = source.draw(word(lastCharacters));
  const place = source.draw(word(luidPlaces));

  return { after, bytes, character, place };
});

/**
 * Whether a text is a run of XML `Char`s (XML 1.0 §2.2): the oracle's own statement, by UTF-16
 * code unit, a surrogate being a `Char` only in a pair.
 *
 * @param text - The text.
 * @returns Whether every character is a `Char`.
 */
const allXmlChars = (text: string): boolean =>
  Array.from({ length: text.length }, (_, k) => k).every((k) => {
    const unit = text.charCodeAt(k);
    const high = unit >= 0xd8_00 && unit <= 0xdb_ff;
    const low = unit >= 0xdc_00 && unit <= 0xdf_ff;
    const next = text.charCodeAt(k + 1);
    const previous = text.charCodeAt(k - 1);
    if (high) {
      return next >= 0xdc_00 && next <= 0xdf_ff;
    }

    if (low) {
      return previous >= 0xd8_00 && previous <= 0xdb_ff;
    }

    return (
      unit === 0x09 ||
      unit === 0x0a ||
      unit === 0x0d ||
      (unit >= 0x20 && unit <= 0xd7_ff) ||
      (unit >= 0xe0_00 && unit <= 0xff_fd)
    );
  });

/**
 * A LUID case's answer.
 *
 * @param place - Where the LUID is returned.
 * @param luid - The LUID.
 * @returns The answer and its operation.
 */
const luidAnswerOf = (
  place: LuidPlace,
  luid: string,
): { readonly operation: CatOperationTerm; readonly answer: Raw } => {
  switch (place) {
    case "sectionIdentifier": {
      return { answer: sectionAnswer(luid), operation: "createSection" };
    }
    case "sessionIdentifier": {
      return {
        answer: createSessionScript.build({
          ...createSessionScript.defaults,
          sessionIdentifier: luid,
        }),
        operation: "createSession",
      };
    }
    case "context": {
      return {
        answer: resultAnswer({ baseType: "float", cardinality: "single", identifier: "V" }, luid),
        operation: "submitResults",
      };
    }
  }
};

/**
 * An identifier's case: its first character, the rest, and a run of `a` making it up to a number
 * of UTF-8 bytes or none.
 */
interface IdentifierCase {
  readonly first: string;
  readonly rest: string;
  readonly bytes: number | undefined;
  readonly place: "item" | "variable";
}

/**
 * The first characters an NCName branches on (XML Schema 1.0 Part 2's `NCName`, XML Namespaces 1.0
 * (1999) §2 over XML 1.0 Second Edition's Appendix B `Letter`): a letter, a letter past ASCII and
 * `_` start one; a character past the Basic Multilingual Plane is no Appendix B `Letter` and starts
 * none, though XML 1.0 Fifth Edition's `NameStartChar` admits it; a digit, `-` and `.` are name
 * characters that start none; `:` is no NCName's.
 */
const firstCharacters = dictionary(["a", "é", "_", "😀", "1", "-", ".", ":"] as const);

/**
 * The first characters that start an NCName: the oracle's own reading of Appendix B's `Letter` and
 * `_`.
 */
const startCharacters: ReadonlySet<string> = new Set(["a", "é", "_"]);

/**
 * What follows an identifier's first character: nothing, name characters, a colon, a space.
 */
const restOfIdentifier = dictionary(["", "-1.y", ":z", " z"] as const);

/**
 * The lengths an identifier's 503-byte bound branches on: as written, at it and past it.
 */
const identifierBytes = dictionary([undefined, 503, 504] as const);

/**
 * Where an identifier is checked: an item of a section's set, an outcome variable's name.
 */
const identifierPlaces = dictionary(["item", "variable"] as const);

/**
 * Every identifier case: each first character, rest, length and place.
 */
const identifierCases: Gen<IdentifierCase> = finite((source): IdentifierCase => {
  const first = source.draw(word(firstCharacters));
  const rest = source.draw(word(restOfIdentifier));
  const bytes = source.draw(word(identifierBytes));
  const place = source.draw(word(identifierPlaces));

  return { bytes, first, place, rest };
});

/**
 * An identifier case's text.
 *
 * @param identifier - The case.
 * @returns Its text.
 */
const identifierText = (identifier: IdentifierCase): string => {
  const text = identifier.first + identifier.rest;
  const written = new TextEncoder().encode(text).length;

  return identifier.bytes === undefined
    ? text
    : text + "a".repeat(Math.max(identifier.bytes - written, 0));
};

/**
 * A `String256`'s case: a run of one character, a number of code points long.
 */
interface ToolNameCase {
  readonly character: string;
  readonly points: number;
}

/**
 * The code point counts a `String256` branches on: either side of 0 and of 256.
 */
const toolNamePoints = dictionary([0, 1, 256, 257] as const);

/**
 * Every `String256` case: each width and count.
 */
const toolNameCases: Gen<ToolNameCase> = finite((source): ToolNameCase => {
  const character = source.draw(word(widths));
  const points = source.draw(word(toolNamePoints));

  return { character, points };
});

/**
 * The texts a value's lexical reading branches on: signs, leading zeros, fractions, exponents, the
 * special doubles, booleans' four forms, one, two and three tokens, durations' ISO form, empty and
 * space-only texts, and whitespace around a form.
 */
const valueTexts = [
  "-12",
  "+007",
  "1.5",
  ".5",
  "1e3",
  "1e",
  "-INF",
  "inf",
  "NaN",
  "true",
  "0",
  "yes",
  "3 -4",
  "3",
  "3.5 4",
  "a b",
  "a b c",
  "a",
  "PT1S",
  "",
  " ",
  " 7 ",
  "https://example.com/a",
] as const;

/**
 * A value's case: its base type and its text.
 */
interface ValueCase {
  readonly baseType: BaseTypeTerm;
  readonly text: string;
}

const valueCases: Gen<ValueCase> = element(
  nonEmpty(
    baseTypeTerms.flatMap((baseType) => valueTexts.map((text): ValueCase => ({ baseType, text }))),
  ),
);

/**
 * Whether a value's text is in its base type's lexical space, as reading `cat-value-forms`
 * defines it: a `string`'s and a `file`'s any text, every other base type's as qti-pie's one
 * lexical reader reads it.
 *
 * @param value - The case.
 * @returns Whether the value is in its form.
 */
const inForm = (value: ValueCase): boolean =>
  value.baseType === "string" ||
  value.baseType === "file" ||
  readValue(value.baseType, value.text).kind === "read";

/**
 * The characters a `NormalizedString` branches on: none, a letter, a space, a tab, a line feed, a
 * carriage return, U+0000, U+FFFE, a character past the Basic Multilingual Plane.
 */
const stateCharacters = dictionary(["", "a", " ", "\t", "\n", "\r", "\u0000", "￾", "😀"] as const);

/**
 * Every state of the box: each character a `NormalizedString` branches on, alone or between two
 * letters.
 */
const stateCases: Gen<string> = finite((source): string => {
  const character = source.draw(word(stateCharacters));

  return source.draw(boolean) ? `x${character}y` : character;
});

/**
 * The statuses of a draft's case: a success, a warning, a failure, a forbidden pair, a code major
 * outside its vocabulary.
 */
const draftStatusTerms = dictionary([
  "success",
  "warning",
  "failure",
  "statusPair",
  "statusTerm",
] as const);

/**
 * A draft's case: an operation that returns a LUID the engine mints, its status, whether its out
 * parameters are an object, its identifier's bytes, and whether a session's first stage names an
 * item outside the pool.
 */
interface DraftCase {
  readonly operation: "createSection" | "createSession";
  readonly status: (typeof draftStatusTerms)[number];
  readonly object: boolean;
  readonly bytes: number;
  readonly outsidePool: boolean;
}

/**
 * Each status of a draft's case as a script writes it but for its vendor field, which is a status
 * of the IM's vocabularies as a check gives it back but for its unstated description and its code
 * minor of no field.
 */
const draftStatuses: { readonly [S in DraftCase["status"]]: Raw } = {
  failure: { codeMajor: "failure", severity: "error" },
  statusPair: { codeMajor: "success", severity: "error" },
  statusTerm: { codeMajor: "ok", severity: "status" },
  success: { codeMajor: "success", severity: "status" },
  warning: { codeMajor: "success", severity: "warning" },
};

/**
 * The operations that return a LUID the engine mints.
 */
const draftOperations = dictionary(["createSection", "createSession"] as const);

/**
 * The byte counts a draft's identifier branches on: none (no LUID), a LUID, and one past 503.
 */
const draftBytes = dictionary([0, 1, 504] as const);

/**
 * Every draft case: each operation, status, out parameters an object or not and identifier
 * length, and a session's first stage in or outside the pool.
 */
const draftCases: Gen<DraftCase> = finite((source): DraftCase => {
  const operation = source.draw(word(draftOperations));
  const status = source.draw(word(draftStatusTerms));
  const object = source.draw(boolean);
  const bytes = source.draw(word(draftBytes));
  const outsidePool = operation === "createSession" && source.draw(boolean);

  return { bytes, object, operation, outsidePool, status };
});

/**
 * A draft case's answer.
 *
 * @param value - The case.
 * @param luid - The identifier it returns.
 * @returns The answer.
 */
const draftAnswerOf = (value: DraftCase, luid: string): Raw => {
  const status = { ...draftStatuses[value.status], vendor: 1 };
  if (!value.object) {
    return wired(status, { out: luid });
  }

  return value.operation === "createSection"
    ? wired(status, { out: { sectionIdentifier: luid } })
    : wired(status, {
        out: {
          nextItems: { itemIdentifiers: [value.outsidePool ? "z" : "a"] },
          sessionIdentifier: luid,
        },
      });
};

describe("a value at the edge of its type", () => {
  it.effect(
    "a LUID is valid from 1 to 503 UTF-8 bytes of XML characters, wherever it is returned",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "runs of 1-, 2-, 3- and 4-byte characters to 0, 1, 503 and 504 bytes, each followed by nothing, U+0000, a lone surrogate, a line feed or a space, returned as a section's, a session's and a context's identifier",
            caseHang,
            coverage: requiredInSpace<"valid" | "luidForm" | "resultForm">([
              "valid",
              "luidForm",
              "resultForm",
            ]),
            generator: luidCases,
            literal: (value) => Formatter.format(value),
            oracle: {
              kind: "specification",
              name: "reading `cat-luid` (a non-empty String of at most 503 UTF-8 bytes) and XML 1.0 §2.2's Char, by hand (allXmlChars)",
            },
            suite: "ledger/cat/validate/luid",
          },
          (value, c) =>
            Effect.sync(() => {
              const luid = textOfBytes(value.character, value.bytes) + value.after;
              const { answer, operation } = luidAnswerOf(value.place, luid);
              const valid =
                luid.length > 0 &&
                allXmlChars(luid) &&
                new TextEncoder().encode(luid).length <= 503;
              const expected = valid ? "valid" : luidRules[value.place];
              const checked = checks[operation](answer);

              c.note(expected === "valid" ? "valid" : luidRules[value.place]);
              assert.strictEqual(
                checked.outcome === "invalid" ? checked.rule : "valid",
                expected,
                Formatter.format(answer),
              );
            }),
        ),
      ),
  );

  it.effect("a QTI identifier is an NCName of at most 503 UTF-8 bytes", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "a first character of each kind an NCName branches on, followed by nothing, name characters, a colon or a space, as written or made up to 503 or 504 bytes, as an item of a section's set and as an outcome variable's name",
          caseHang,
          coverage: requiredInSpace<"valid" | "itemSetForm" | "resultForm">([
            "valid",
            "itemSetForm",
            "resultForm",
          ]),
          generator: identifierCases,
          literal: (value) => Formatter.format(value),
          oracle: {
            kind: "specification",
            name: "XML Schema 1.0's NCName over XML 1.0 Second Edition's Letter and reading `cat-luid`'s 503 bytes, by hand (startCharacters)",
          },
          suite: "ledger/cat/validate/identifier",
        },
        (value, c) =>
          Effect.sync(() => {
            const identifier = identifierText(value);
            const valid =
              startCharacters.has(value.first) &&
              (value.rest === "" || value.rest === "-1.y") &&
              new TextEncoder().encode(identifier).length <= 503;
            const answer =
              value.place === "item"
                ? itemsAnswer(identifier, "t")
                : resultAnswer({ baseType: "float", cardinality: "single", identifier }, "x");
            const checked = checks[value.place === "item" ? "getSection" : "submitResults"](answer);
            const expected = valid
              ? "valid"
              : value.place === "item"
                ? "itemSetForm"
                : "resultForm";

            c.note(expected);
            assert.strictEqual(
              checked.outcome === "invalid" ? checked.rule : "valid",
              expected,
              identifier,
            );
          }),
      ),
    ),
  );

  it.effect("a String256 holds at most 256 code points", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "a toolName of 0, 1, 256 and 257 code points of 1-, 2-, 3- and 4-byte characters",
          caseHang,
          coverage: requiredInSpace<"valid" | "sectionForm">(["valid", "sectionForm"]),
          generator: toolNameCases,
          literal: (value) => Formatter.format(value),
          oracle: {
            kind: "specification",
            name: "IM §7.2.4's String256 and reading `cat-primitive-types`, by hand",
          },
          suite: "ledger/cat/validate/string256",
        },
        (value, c) =>
          Effect.sync(() => {
            const checked = checkGetSection(itemsAnswer("a", value.character.repeat(value.points)));
            const expected = value.points <= 256 ? "valid" : "sectionForm";

            c.note(expected);
            assert.strictEqual(
              checked.outcome === "invalid" ? checked.rule : "valid",
              expected,
              Formatter.format(value),
            );
          }),
      ),
    ),
  );

  it.effect("a value is in its base type's lexical space", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every base type of the IM's roster, each with every text its lexical reading branches on",
          caseHang,
          coverage: requiredInSpace<"valid" | "valueForm">(["valid", "valueForm"]),
          generator: valueCases,
          literal: (value) => Formatter.format(value),
          oracle: {
            kind: "specification",
            name: "reading `cat-value-forms`: a string's and a file's any text, every other base type's as processing's one lexical reader reads it (inForm)",
          },
          suite: "ledger/cat/validate/value-form",
        },
        (value, c) =>
          Effect.sync(() => {
            const checked = checkSubmitResults(
              resultAnswer(
                {
                  baseType: value.baseType,
                  cardinality: "single",
                  identifier: "V",
                  value: [{ value: value.text }],
                },
                "x",
              ),
              { pool, presented, staged },
            );
            const expected = inForm(value) ? "valid" : "valueForm";

            c.note(expected);
            assert.strictEqual(
              checked.outcome === "invalid" ? checked.rule : "valid",
              expected,
              Formatter.format(value),
            );
          }),
      ),
    ),
  );

  it.effect("a session state is a NormalizedString", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "a state of each character a NormalizedString branches on, alone and between two letters",
          caseHang,
          coverage: requiredInSpace<"valid" | "stateForm">(["valid", "stateForm"]),
          generator: stateCases,
          literal: (value) => JSON.stringify(value),
          oracle: {
            kind: "specification",
            name: "IM §7.2.3, xs:normalizedString: XML Chars, none a carriage return, line feed or tab, by hand",
          },
          suite: "ledger/cat/validate/state",
        },
        (state, c) =>
          Effect.sync(() => {
            const checked = checks.createSession(
              createSessionScript.build({
                ...createSessionScript.defaults,
                sessionState: carried(state),
              }),
            );
            const expected =
              allXmlChars(state) && !["\t", "\n", "\r"].some((white) => state.includes(white))
                ? "valid"
                : "stateForm";

            c.note(expected);
            assert.strictEqual(
              checked.outcome === "invalid" ? checked.rule : "valid",
              expected,
              JSON.stringify(state),
            );
          }),
      ),
    ),
  );

  it.effect(
    "a draft asks for its LUID's lookup exactly where the verdict waits on it, and is the check finished",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "createSection and createSession, a status that is a success, a warning, a failure, a forbidden pair or outside its vocabulary, out parameters that are an object or none, an identifier of 0, 1 and 504 bytes, and a session's first stage in or outside the pool",
            caseHang,
            coverage: requiredInSpace<"checked" | "lookup">(["checked", "lookup"]),
            generator: draftCases,
            literal: (value) => Formatter.format(value),
            oracle: {
              kind: "specification",
              name: "reading `cat-luid` and engine-seam.md's Validation order (luidReused after luidForm, before every stage rule), by hand",
            },
            suite: "ledger/cat/validate/draft",
          },
          (value, c) =>
            Effect.sync(() => {
              const luid = "a".repeat(value.bytes);
              const answer = draftAnswerOf(value, luid);
              const named = Formatter.format(value);
              const draft: Draft<unknown> =
                value.operation === "createSection"
                  ? draftCreateSection(answer)
                  : draftCreateSession(answer, { pool });
              const asked: Array<string> = [];
              const checkedWith = (reused: boolean): Checked<unknown> => {
                const lookedUp = (looked: string): boolean => {
                  asked.push(looked);

                  return reused;
                };

                return value.operation === "createSection"
                  ? checkCreateSection(answer, { luidTaken: lookedUp })
                  : checkCreateSession(answer, { luidTaken: lookedUp, pool });
              };
              const success = value.status === "success" || value.status === "warning";
              const lookup = success && value.object && value.bytes === 1;

              c.note(lookup ? "lookup" : "checked");
              if (draft._tag === "checked") {
                assert.isFalse(lookup, named);
                assert.deepStrictEqual<unknown>(checkedWith(true), draft.checked, named);
                assert.deepStrictEqual(asked, [], named);

                return;
              }

              assert.isTrue(lookup, named);
              assert.strictEqual(draft.luid, luid, named);
              assert.deepStrictEqual<unknown>(
                draft.finish(true),
                {
                  outcome: "invalid",
                  rule: "luidReused",
                  status: { ...draftStatuses[value.status], codeMinor: [], description: unstated },
                },
                named,
              );
              assert.strictEqual(
                situationOf(verdictOf(draft.finish(false))),
                value.outsidePool ? "stageOutsidePool" : value.status,
                named,
              );
              assert.deepStrictEqual<unknown>(checkedWith(true), draft.finish(true), named);
              assert.deepStrictEqual<unknown>(checkedWith(false), draft.finish(false), named);
              assert.deepStrictEqual(asked, [luid, luid], named);
            }),
        ),
      ),
  );
});

/**
 * Two digits.
 *
 * @param n - A number below 100.
 * @returns Its two digits.
 */
const pad2 = (n: number): string => String(n).padStart(2, "0");

/**
 * A year of four digits or more, a `-` before a year before 0000.
 *
 * @param year - The year.
 * @returns Its digits as `xs:dateTime` writes them.
 */
const yearText = (year: number): string =>
  year < 0 ? `-${String(-year).padStart(4, "0")}` : String(year).padStart(4, "0");

/**
 * A case of the date grid: a date and time of day and a timezone.
 */
interface DateCase {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minuteSecond: number;
  readonly zone: string;
}

/**
 * The years the calendar and the year's digits branch on: year 0 and either side of it, two and
 * three digits, the Gregorian reform's year, centuries leap and not, either side of the epoch, a
 * leap year, the last year of four digits and one of five.
 */
const years = dictionary([
  -1, 0, 1, 99, 100, 1582, 1600, 1900, 1969, 1970, 2000, 2024, 2100, 9999, 12_026,
] as const);

/**
 * The days a month's length branches on: its first, and the last days of the months' four lengths.
 */
const days = dictionary([1, 28, 29, 30, 31] as const);

/**
 * The hours a day branches on: its first, its last, and 24, the next day's start.
 */
const hours = dictionary([0, 23, 24] as const);

/**
 * The minutes and seconds a time branches on: either end of their range.
 */
const minuteSeconds = dictionary([0, 59] as const);

/**
 * The timezones a `DateTime` branches on: none, `Z`, either bound, an offset of half an hour and
 * `-00:00`.
 */
const zones = dictionary(["", "Z", "+14:00", "-14:00", "+05:30", "-00:00"] as const);

/**
 * Every date of the grid: each year, every month, and each day, hour, minute and second and
 * timezone.
 */
const dateCases: Gen<DateCase> = finite((source): DateCase => {
  const year = source.draw(word(years));
  const month = source.draw(int(1, 12));
  const day = source.draw(word(days));
  const hour = source.draw(word(hours));
  const minuteSecond = source.draw(word(minuteSeconds));
  const zone = source.draw(word(zones));

  return { day, hour, minuteSecond, month, year, zone };
});

/**
 * The offset of a timezone of the grid, in minutes east of UTC.
 *
 * @param zone - The timezone.
 * @returns Its offset.
 */
const offsetOf = (zone: string): number => {
  if (zone === "" || zone === "Z" || zone === "-00:00") {
    return 0;
  }

  const sign = zone.startsWith("-") ? -1 : 1;

  return sign * (Number(zone.slice(1, 3)) * 60 + Number(zone.slice(4, 6)));
};

/**
 * JavaScript's reading of a grid case, its second implementation: the proleptic Gregorian calendar
 * of ECMAScript's time values (astronomical years, 0 the year before 1), a day that rolls over
 * being no date, and 24:00:00 the next day's start.
 *
 * @param date - The case.
 * @returns Whole seconds since the epoch, or `undefined` where the case names no instant.
 */
const instantByDate = (date: DateCase): bigint | undefined => {
  const midnight = new Date(0);
  midnight.setUTCFullYear(date.year, date.month - 1, date.day);
  if (
    midnight.getUTCFullYear() !== date.year ||
    midnight.getUTCMonth() !== date.month - 1 ||
    midnight.getUTCDate() !== date.day ||
    (date.hour === 24 && date.minuteSecond !== 0)
  ) {
    return undefined;
  }

  const seconds =
    midnight.getTime() / 1000 +
    date.hour * 3600 +
    date.minuteSecond * 61 -
    offsetOf(date.zone) * 60;

  return BigInt(seconds);
};

/**
 * The forms of a `DateTime`'s parts, each with whether XML Schema 1.1's `xs:dateTime` admits it
 * (§3.3.7.2): a year of four digits or more with no leading zero past four, a `-` before a year
 * before 0000 and no `+`; a month and a day of two digits; `T` alone between date and time; a time
 * of two-digit hours, minutes and seconds, a fraction of one digit or more, 24:00:00 with no
 * fraction but zeros; a timezone `Z` or `±hh:mm` within ±14:00, or none.
 */
const yearForms: Readonly<Record<string, boolean>> = {
  "+2026": false,
  "-0001": true,
  "0000": true,
  "02026": false,
  "12026": true,
  "2026": true,
  "226": false,
};

const monthDayForms: Readonly<Record<string, boolean>> = {
  "00-08": false,
  "1-08": false,
  "12-08": true,
  "12-8": false,
  "13-08": false,
};

const separatorForms: Readonly<Record<string, boolean>> = {
  " ": false,
  T: true,
  t: false,
};

const timeForms: Readonly<Record<string, boolean>> = {
  "10:00": false,
  "10:00:00": true,
  "10:00:00.": false,
  "10:00:00.250": true,
  "10:00:60": false,
  "10:60:00": false,
  "1:00:00": false,
  "24:00:00": true,
  "24:00:00.000": true,
  "24:00:00.1": false,
};

const zoneForms: Readonly<Record<string, boolean>> = {
  "": true,
  "+0500": false,
  "+05:30 ": false,
  "+14:00": true,
  "+14:01": false,
  "+15:00": false,
  "-00:00": true,
  Z: true,
  "Z ": false,
  z: false,
};

/**
 * A `DateTime` of one form of each part.
 */
interface FormCase {
  readonly year: string;
  readonly monthDay: string;
  readonly separator: string;
  readonly time: string;
  readonly zone: string;
}

const formCases: Gen<FormCase> = element(
  nonEmpty(
    Object.keys(yearForms).flatMap((year) =>
      Object.keys(monthDayForms).flatMap((monthDay) =>
        Object.keys(separatorForms).flatMap((separator) =>
          Object.keys(timeForms).flatMap((time) =>
            Object.keys(zoneForms).map((zone): FormCase => ({
              monthDay,
              separator,
              time,
              year,
              zone,
            })),
          ),
        ),
      ),
    ),
  ),
);

/**
 * The hundredths of a second a fraction's digits name.
 */
const fractionHundredths: Readonly<Record<string, number>> = {
  "": 0,
  ".0": 0,
  ".09": 9,
  ".1": 10,
  ".10": 10,
  ".5": 50,
};

/**
 * A datestamp of 2026-12-08 at 10:00:00 or 10:00:01 and a fraction, in UTC or an hour east.
 */
interface Stamp {
  readonly second: number;
  readonly fraction: string;
  readonly east: boolean;
}

/**
 * The fractions of the grid, the digits `fractionHundredths` reads.
 */
const fractions = dictionary(nonEmpty(Object.keys(fractionHundredths)));

/**
 * Every datestamp of the grid: either second, each fraction, in UTC or an hour east.
 */
const stamps: Gen<Stamp> = (source): Stamp => {
  const second = source.draw(int(0, 1));
  const fraction = source.draw(word(fractions));
  const east = source.draw(boolean);

  return { east, fraction, second };
};

/**
 * Every pair of the grid's datestamps.
 */
const stampPairs: Gen<{ readonly a: Stamp; readonly b: Stamp }> = finite((source) => {
  const a = source.draw(stamps);
  const b = source.draw(stamps);

  return { a, b };
});

/**
 * A stamp's text.
 *
 * @param stamp - The stamp.
 * @returns Its text.
 */
const stampText = (stamp: Stamp): string =>
  `2026-12-08T10:00:0${String(stamp.second)}${stamp.fraction}${stamp.east ? "+01:00" : "Z"}`;

/**
 * A stamp's instant in hundredths of a second after 2026-12-08T10:00:00Z.
 *
 * @param stamp - A stamp.
 * @returns Its hundredths.
 */
const hundredthsOf = (stamp: Stamp): number =>
  (stamp.second - (stamp.east ? 3600 : 0)) * 100 + (fractionHundredths[stamp.fraction] ?? 0);

describe("an engine's texts, in NFC", () => {
  it("reads a free text as its NFC and refuses a QTI identifier in another form, café's é written U+00E9 or e then U+0301 (UAX #15): a text is kept in the one form every text column holds, and an identifier is never rewritten", () => {
    const composed = "caf\u00E9";
    const decomposed = "cafe\u0301";
    const toolOf = (checked: Checked<GetSectionOut>) =>
      checked.outcome === "success" ? checked.out.section.qtiMetadata : checked.outcome;
    const itemOutcome = (item: string) => checkGetSection(itemsAnswer(item, "tool")).outcome;

    assert.deepStrictEqual(
      {
        decomposedTool: toolOf(checkGetSection(itemsAnswer("a", decomposed))),
        items: { composed: itemOutcome(composed), decomposed: itemOutcome(decomposed) },
      },
      {
        decomposedTool: toolOf(checkGetSection(itemsAnswer("a", composed))),
        items: { composed: "success", decomposed: "invalid" },
      },
    );
    assert.strictEqual(checkGetSection(itemsAnswer("a", composed)).outcome, "success");
  });
});

describe("a DateTime", () => {
  it.effect("is read as xs:dateTime, the instant JavaScript's calendar names", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "years -1, 0, 1, 99, 100, 1582, 1600, 1900, 1969, 1970, 2000, 2024, 2100, 9999 and 12026, every month, days 1, 28, 29, 30 and 31, hours 0, 23 and 24, minutes and seconds 0 or 59, and no timezone, Z, ±14:00, +05:30 and -00:00",
          caseHang,
          coverage: requiredInSpace<"an instant" | "no date" | "the day's end">([
            "an instant",
            "no date",
            "the day's end",
          ]),
          generator: dateCases,
          literal: (value) => Formatter.format(value),
          oracle: {
            kind: "second-implementation",
            name: "ECMAScript's Date, its proleptic Gregorian calendar of astronomical years (instantByDate)",
          },
          suite: "ledger/cat/validate/date-time",
        },
        (date, c) =>
          Effect.sync(() => {
            const text = `${yearText(date.year)}-${pad2(date.month)}-${pad2(date.day)}T${pad2(date.hour)}:${pad2(date.minuteSecond)}:${pad2(date.minuteSecond)}${date.zone}`;
            const expected = instantByDate(date);
            const read = instantRead(text);

            c.note(
              expected === undefined
                ? "no date"
                : date.hour === 24
                  ? "the day's end"
                  : "an instant",
            );
            assert.deepStrictEqual(
              read,
              expected === undefined ? undefined : { fraction: "", seconds: expected },
              text,
            );
          }),
      ),
    ),
  );

  it.effect(
    "is refused outside xs:dateTime's lexical space, its fraction kept without trailing zeros",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every combination of the forms of a year, a month and day, a separator, a time and a timezone this file lists",
            caseHang,
            coverage: requiredInSpace<"admitted" | "refused">(["admitted", "refused"]),
            generator: formCases,
            literal: (value) => Formatter.format(value),
            oracle: {
              kind: "specification",
              name: "XML Schema 1.1 §3.3.7.2, xs:dateTime's lexical space, by hand (yearForms … zoneForms)",
            },
            suite: "ledger/cat/validate/date-time-form",
          },
          (value, c) =>
            Effect.sync(() => {
              const text = `${value.year}-${value.monthDay}${value.separator}${value.time}${value.zone}`;
              const admitted =
                (yearForms[value.year] ?? false) &&
                (monthDayForms[value.monthDay] ?? false) &&
                (separatorForms[value.separator] ?? false) &&
                (timeForms[value.time] ?? false) &&
                (zoneForms[value.zone] ?? false);
              const read = instantRead(text);

              c.note(admitted ? "admitted" : "refused");
              assert.strictEqual(read !== undefined, admitted, text);
              if (read !== undefined) {
                assert.strictEqual(read.fraction, value.time.endsWith(".250") ? "25" : "", text);
              }
            }),
        ),
      ),
  );

  it.effect("orders datestamps by the instants they name", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every pair of datestamps of two seconds, six fractions (trailing zeros among them) and two timezones",
          caseHang,
          coverage: requiredInSpace<"earlier" | "same" | "later">(["earlier", "same", "later"]),
          generator: stampPairs,
          literal: (value) => Formatter.format(value),
          oracle: {
            kind: "specification",
            name: "XML Schema 1.1's dateTime order and reading `cat-engine-outcomes`, by hand (hundredthsOf)",
          },
          suite: "ledger/cat/validate/datestamp-order",
        },
        ({ a, b }, c) =>
          Effect.sync(() => {
            const expected = Math.sign(hundredthsOf(a) - hundredthsOf(b));
            const named = `${stampText(a)} against ${stampText(b)}`;
            const first = instantRead(stampText(a));
            const second = instantRead(stampText(b));

            c.note(expected < 0 ? "earlier" : expected > 0 ? "later" : "same");
            assert.isDefined(first, named);
            assert.isDefined(second, named);
            assert.strictEqual(compareInstants(first, second), expected, named);
          }),
      ),
    ),
  );
});

/**
 * A case of the stage oracle: a stage's listings over the pool `a`, `b`, `c`, the items presented,
 * and its `stageLength`.
 */
interface StageCase {
  readonly listed: ReadonlyArray<string>;
  readonly presented: ReadonlyArray<string>;
  readonly stageLength: number | undefined;
}

/**
 * The pool of three a stage case's items are drawn from.
 */
const stageItems = dictionary(["a", "b", "c"] as const);

/**
 * What a stage case reaches.
 */
type StageSituation =
  | "a presented item dropped"
  | "a prefix"
  | "a repeat dropped"
  | "stageLength"
  | "stageNothingNew"
  | "whole stage";

/**
 * Every stage case: a listing of one to three of the pool's items, repeats allowed, every set of
 * the pool presented, and a `stageLength` absent (`whole`) or a count from 0 to the listing's
 * length plus one.
 */
const stageCases: Gen<StageCase> = finite((source): StageCase => {
  const listed = source.draw(array(word(stageItems), { max: 3, min: 1 }));
  const shown = source.draw(subarray(stageItems));
  const stageLength = source.draw(boolean) ? source.draw(int(0, listed.length + 1)) : undefined;

  return { listed, presented: shown, stageLength };
});

/**
 * What a `submitResults` answer of no stage reaches (reading `cat-session-end`): the session's end;
 * `outMissing`, a success with no out parameter or a stage with no `nextItems`; `stageLength`, a
 * stage listing no item, the end having an arm of its own; `stateAtEnd`, an end carrying a
 * non-empty state.
 */
type EndSituation = "an end" | "outMissing" | "stageLength" | "stateAtEnd";

/**
 * A `submitResults` answer of no stage: its out parameters, and what it reaches.
 */
interface EndCase {
  readonly out: unknown;
  readonly expected: EndSituation;
}

/**
 * The values an optional attribute branches on: absent, null, and the others.
 *
 * @param others - The values beside absent and null.
 * @returns Absent, null, or one of the others.
 */
const optional = <A>(others: Gen<A>): Gen<A | typeof absent | null> =>
  oneOf<A | typeof absent | null>([constant(absent), constant(null), others]);

/**
 * The states an end branches on beside absent and null: `stateless`, and a carried state empty or
 * not.
 */
const endStates = dictionary(["stateless", "", "x"] as const);

/**
 * Every end case: out parameters absent or null; an end with a state absent, null, `stateless`, or
 * carried empty or not; a stage with a `nextItems` absent or null; a stage whose item identifiers
 * are absent, null or empty and whose `stageLength` is absent, null, `whole` or a count of 1.
 */
const endCases: Gen<EndCase> = finite(
  oneOf<EndCase>([
    map(boolean, (isNull): EndCase => ({ expected: "outMissing", out: isNull ? null : absent })),
    (source): EndCase => {
      const state = source.draw(optional(word(endStates)));
      const sessionState =
        state === absent || state === null || state === "stateless"
          ? state === "stateless"
            ? { kind: "stateless" }
            : state
          : carried(state);

      return {
        expected: state === "x" ? "stateAtEnd" : "an end",
        out: present({ kind: "end", sessionState }),
      };
    },
    map(boolean, (isNull): EndCase => ({
      expected: "outMissing",
      out: { kind: "stage", ...(isNull ? { nextItems: null } : {}) },
    })),
    (source): EndCase => {
      const itemIdentifiers = source.draw(optional(constant([])));
      const stageLength = source.draw(
        optional(oneOf<Raw>([constant({ kind: "whole" }), constant(countOf(1))])),
      );

      return {
        expected: "stageLength",
        out: { kind: "stage", nextItems: present({ itemIdentifiers, stageLength }) },
      };
    },
  ]),
);

describe("a stage", () => {
  it.effect(
    "presents its effective items, its count of them, and is refused where it is past its list or has nothing new",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every stage of one to three listings of a pool of three, every set of the pool presented, and a stageLength absent or a count of 0 to the list's length plus one",
            caseHang,
            coverage: requiredInSpace<StageSituation>([
              "whole stage",
              "a prefix",
              "a repeat dropped",
              "a presented item dropped",
              "stageLength",
              "stageNothingNew",
            ]),
            generator: stageCases,
            literal: (value) => Formatter.format(value),
            oracle: {
              kind: "specification",
              name: "readings `cat-repeats`, `cat-stage-length` and `cat-session-end` and IG §4.2, by hand",
            },
            suite: "ledger/cat/stage/arithmetic",
          },
          (stage, c) =>
            Effect.sync(() => {
              const done = new Set(stage.presented);
              const effective = stage.listed.filter(
                (item, k) => !done.has(item) && stage.listed.indexOf(item) === k,
              );
              const count =
                stage.stageLength === undefined
                  ? effective.length
                  : Math.min(stage.stageLength, effective.length);
              const stageLength =
                stage.stageLength === undefined ? { kind: "whole" } : countOf(stage.stageLength);
              const checked = checkSubmitResults(
                wired(okStatus, {
                  out: { kind: "stage", nextItems: { itemIdentifiers: stage.listed, stageLength } },
                }),
                { pool: new Set(stageItems), presented: done, staged: done },
              );
              const named = Formatter.format(stage);
              const rule =
                stage.stageLength !== undefined &&
                (stage.stageLength === 0 || stage.stageLength > stage.listed.length)
                  ? "stageLength"
                  : effective.length === 0
                    ? "stageNothingNew"
                    : undefined;

              if (rule !== undefined) {
                c.note(rule);
                assert.deepStrictEqual<unknown>(
                  checked,
                  { outcome: "invalid", rule, status: cleanStatus },
                  named,
                );

                return;
              }

              c.note(count < effective.length ? "a prefix" : "whole stage");
              if (new Set(stage.listed).size < stage.listed.length) {
                c.note("a repeat dropped");
              }

              if (stage.listed.some((item) => done.has(item))) {
                c.note("a presented item dropped");
              }

              assert.deepStrictEqual(effectiveStage(stage.listed, done), effective, named);
              assert.deepStrictEqual<unknown>(
                checked,
                {
                  out: {
                    assessmentResult: { kind: "unreported" },
                    kind: "stage",
                    nextItems: { itemIdentifiers: stage.listed, stageLength },
                    sessionState: { kind: "stateless" },
                  },
                  outcome: "success",
                  status: cleanStatus,
                },
                named,
              );
              if (checked.outcome !== "success" || checked.out.kind !== "stage") {
                assert.fail(named);
              }

              assert.strictEqual(stageCount(effective.length, checked.out.nextItems), count, named);
            }),
        ),
      ),
  );

  it.effect(
    "ends the session in its end arm, its state dropped where empty, refused where it carries a state that is not empty, where it has no out parameter, or where a stage stands in for it",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "no out parameters or null ones; an end with a session state absent, null, stateless, or carried empty or not; a stage with a nextItems absent or null, or with item identifiers absent, null or empty and a stageLength absent, null, whole or a count of 1",
            caseHang,
            coverage: requiredInSpace<EndSituation>([
              "an end",
              "outMissing",
              "stageLength",
              "stateAtEnd",
            ]),
            generator: endCases,
            literal: (value) => Formatter.format(value),
            oracle: {
              kind: "specification",
              name: "reading `cat-session-end`, IM §7.1.8.1's [1..unbounded] stage and reading `cat-all-parameters`, by hand",
            },
            suite: "ledger/cat/stage/end",
          },
          (end, c) =>
            Effect.sync(() => {
              const checked = checkSubmitResults(wired(okStatus, { out: end.out }), {
                pool,
                presented,
                staged,
              });
              const { expected } = end;
              const status = cleanStatus;

              c.note(expected);
              if (expected !== "an end") {
                assert.deepStrictEqual<unknown>(
                  checked,
                  { outcome: "invalid", rule: expected, status },
                  Formatter.format(end),
                );

                return;
              }

              assert.deepStrictEqual<unknown>(
                checked,
                {
                  out: { assessmentResult: { kind: "unreported" }, kind: "end" },
                  outcome: "success",
                  status,
                },
                Formatter.format(end),
              );
            }),
        ),
      ),
  );
});
