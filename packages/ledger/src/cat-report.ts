/**
 * What a CAT 1.0 submission reports (docs/cat/resources.md, `CatSubmissionAttempt`; reading
 * `cat-maximal-report`): every pool item of the section the sitting presented and closed, each an
 * `ItemResult` (IM §7.1.15) of what its item session holds at the claim, and the test, a
 * `TestResult` (IM §7.1.18), so the report of submission `s` is a function of the ledger's facts
 * and is never stored.
 *
 * - `identifier` its item ref's identifier, the name its engine staged it by (reading
 *   `cat-item-identifiers`); `sequenceIndex` its place in the sitting (`MemberPlace`, reading
 *   `cat-sequence-index`); `datestamp` the instant of the read its closing attempt's grade was
 *   computed from, the step's that closed it (`GradedRead`, reading `cat-datestamps`), the same at
 *   every submission that reports it; `sessionStatus` `final`, since a submission waits on every
 *   item it reports being processed (reading `cat-processed-before-submit`).
 * - `responseVariables`: each response its item declares, with the built-in `duration` and
 *   `numAttempts` (QTI 3.0.1 §2.2.2), its candidate response the value its closing attempt holds.
 * - `outcomeVariables`: each outcome its item declares, with the built-in `completionStatus`, its
 *   value the one its closing attempt's processing left, or its engine's latest where its engine
 *   fed it, with the views, interpretation, normal range and mastery value it declares; then each
 *   outcome its engine set that the item declares none of, as the engine gave it.
 * - The `TestResult`: the test's identifier, the instant the submission's step read the sitting,
 *   which its claim stores (`CatSubmission.takenAt`, reading `cat-datestamps`), and the outcomes it
 *   declares that no other engine owns, at the values one run of its outcome processing at the
 *   claim gives (reading `cat-processing-order`), then each outcome the session's engine set that
 *   the test declares none of, as the engine gave it.
 *
 * A delivered test holds no templated item (`#ledger/delivery.ts` "Delivered shape"), so no item
 * reports a template variable; a response its shuffled interaction binds carries its
 * `choiceSequence`, the order plate presented its choices in under the item session's shuffle seed
 * (`#ledger/cat-step.ts`); and a value of base type `file` has no lexical form here, so a file
 * variable reports its declaration and no value.
 *
 * An item is reported answered or skipped (`ReportedItem`, reading `cat-skipped-item`): a skip, an
 * item whose closing attempt submitted its defaults (`DefaultSubmission`), is `final` with its
 * built-ins and its other outcomes, no declared response and no `SCORE`, not even one its engine
 * set, at every submission that reports it.
 *
 * @module
 */
import { declaredAs } from "@qti-pie/processing";
import type { CompiledItem, Declaration, OutcomeDeclaration } from "@qti-pie/processing";
import { writeValue } from "@qti-pie/processing/lexical.ts";
import { single, singlesOf } from "@qti-pie/processing/value.ts";
import type { Single, Value, ValueType } from "@qti-pie/processing/value.ts";
import type {
  BaseTypeTerm,
  CardinalityTerm,
  ItemResult,
  OutcomeVariable,
  ResponseVariable,
  TestResult,
  Value as CatValue,
} from "#ledger/cat/seam.ts";

/**
 * An item a submission reported skipped (reading `cat-skipped-item`): its closing attempt submitted
 * its defaults (`DefaultSubmission`). Its item ref's identifier, its place in the sitting, the
 * instant, in microseconds on the database's clock, of the read its closing attempt's grade was
 * computed from (`takenAt`, its datestamp), its item's program, and what its closing attempt
 * holds: its outcomes (an outcome its engine fed at the engine's latest value, the value in force,
 * since no processing of the item runs after its close), its completion status, its presented time
 * in seconds and its attempts; and the outcomes its engine set on it that it declares none of, as
 * the engine gave them, at their values in force. It holds no response.
 */
export interface SkippedItem {
  readonly completionStatus: string;
  readonly duration: number;
  readonly identifier: string;
  readonly item: CompiledItem;
  readonly kind: "skipped";
  readonly numAttempts: bigint;
  readonly outcomes: ReadonlyMap<string, Value>;
  readonly place: bigint;
  readonly takenAt: bigint;
  readonly undeclared: readonly OutcomeVariable[];
}

/**
 * An item a submission reported answered: its closing attempt submitted a save or posted
 * responses. What a skip holds ({@link SkippedItem}), with the responses its closing attempt holds
 * and the choice sequence of each response its shuffled interaction binds (plate's
 * `choiceSequences`).
 */
export interface AnsweredItem extends Omit<SkippedItem, "kind"> {
  readonly choiceSequences: ReadonlyMap<string, readonly string[]>;
  readonly kind: "answered";
  readonly responses: ReadonlyMap<string, Value>;
}

/**
 * An item a submission reports, answered or skipped, by what its closing attempt submitted.
 */
export type ReportedItem = AnsweredItem | SkippedItem;

/**
 * The outcome a skip never reports (IG §4.3.1, "no response variables and no SCORE outcome
 * variable"; reading `cat-skipped-item`).
 */
const score = "SCORE";

/**
 * The test a submission reports (reading `cat-maximal-report`): its identifier, the instant its
 * submission's step read the sitting (`takenAt`, its datestamp, which the claim stores), the
 * outcomes it declares that no other engine owns (reading `cat-outcome-merge`), at the values one
 * run of its outcome processing at the claim gives, and the outcomes the session's engine set that
 * it declares none of, as the engine gave them, at their values in force.
 */
export interface ReportedTest {
  readonly declarations: readonly OutcomeDeclaration[];
  readonly identifier: string;
  readonly takenAt: bigint;
  readonly undeclared: readonly OutcomeVariable[];
  readonly values: ReadonlyMap<string, Value>;
}

/**
 * A DateTime as the IM writes one (IM §7.3.3, an XML Schema `dateTime`), from microseconds since
 * the epoch on the database's clock: UTC, to the microsecond, so two instants the ledger orders
 * are ordered the same as text (`#ledger/cat/validate.ts` compareInstants).
 *
 * @param micros - The instant.
 * @returns Its text.
 */
export const datestampOf = (micros: bigint): string => {
  const second = micros / 1_000_000n - (micros % 1_000_000n < 0n ? 1n : 0n);
  const fraction = micros - second * 1_000_000n;
  const whole = new Date(Number(second) * 1000).toISOString().slice(0, 19);

  return `${whole}.${fraction.toString(10).padStart(6, "0")}Z`;
};

/**
 * The type of a value a declaration's type gives, as a `Value` carries it: its base type where its
 * cardinality is not `record`.
 *
 * @param type - The declared type.
 * @returns Its cardinality and base type.
 */
const typeOf = (
  type: ValueType,
): { readonly baseType?: BaseTypeTerm; readonly cardinality: CardinalityTerm } =>
  type.cardinality === "record"
    ? { cardinality: "record" }
    : { baseType: type.base, cardinality: type.cardinality };

/**
 * Single values' texts, none for a file's.
 *
 * @param values - The values.
 * @returns Their lexical forms, in order.
 */
const textsOf = (values: readonly Single[]): readonly CatValue[] =>
  values.flatMap((each) => (each.base === "file" ? [] : [{ value: writeValue(each) }]));

/**
 * A value's texts as a CAT `Value` list holds them (reading `cat-value-forms`): none for NULL,
 * one for a single, one each in order for a container, and one each for a record's fields, each
 * with its field's identifier and base type.
 *
 * @param value - The value.
 * @returns Its texts.
 */
export const catValuesOf = (value: Value): readonly CatValue[] => {
  switch (value.kind) {
    case "null": {
      return [];
    }
    case "single": {
      return textsOf([value]);
    }
    case "multiple":
    case "ordered": {
      return textsOf(singlesOf(value));
    }
    case "record": {
      return value.fields.flatMap((field) =>
        field.value.base === "file"
          ? []
          : [
              {
                baseType: field.value.base,
                fieldIdentifier: field.name,
                value: writeValue(field.value),
              },
            ],
      );
    }
  }
};

/**
 * The value a declaration's variable holds in the closing attempt, NULL where it holds none.
 *
 * @param declaration - The declaration.
 * @param values - The attempt's values.
 * @returns Its texts.
 */
const heldOf = (declaration: Declaration, values: ReadonlyMap<string, Value>) =>
  catValuesOf(values.get(declaration.identifier) ?? { kind: "null", type: declaration.type });

/**
 * Each response variable an answered item declares, in declaration order, each bound to a shuffled
 * interaction with its choice sequence, one `IdentifierList` of the choices in the order the
 * candidate was shown them (IM §7.1.12.4, reading `cat-maximal-report`).
 *
 * @param reported - The item.
 * @returns The variables.
 */
const declaredResponsesOf = (reported: AnsweredItem): readonly ResponseVariable[] =>
  [...reported.item.declarations.values()]
    .filter((declaration) => declaration.role === "response")
    .map((declaration) => {
      const values = heldOf(declaration, reported.responses);
      const sequence = reported.choiceSequences.get(declaration.identifier);

      return {
        ...typeOf(declaration.type),
        candidateResponse: values.length === 0 ? {} : { value: values },
        ...(sequence === undefined ? {} : { choiceSequence: [sequence.join(" ")] }),
        identifier: declaration.identifier,
      };
    });

/**
 * The declared response variables an item reports: an answered item's, none of a skip's.
 *
 * @param reported - The item.
 * @returns The variables.
 */
const declaredOf = (reported: ReportedItem): readonly ResponseVariable[] => {
  switch (reported.kind) {
    case "answered": {
      return declaredResponsesOf(reported);
    }
    case "skipped": {
      return [];
    }
  }
};

/**
 * Each response variable an item reports: an answered item's declared responses
 * ({@link declaredResponsesOf}), none of a skip's (reading `cat-skipped-item`), then the built-in
 * `duration` and `numAttempts`.
 *
 * @param reported - The item.
 * @returns The variables.
 */
const responsesOf = (reported: ReportedItem): readonly ResponseVariable[] => [
  ...declaredOf(reported),
  {
    baseType: "float",
    candidateResponse: { value: textsOf([single("float", reported.duration)]) },
    cardinality: "single",
    identifier: "duration",
  },
  {
    baseType: "integer",
    candidateResponse: { value: textsOf([single("integer", reported.numAttempts)]) },
    cardinality: "single",
    identifier: "numAttempts",
  },
];

/**
 * A declared outcome as a report carries it: its declaration's type, with what it declares of its
 * audience and scale, at the value given, NULL where none is.
 *
 * @param declaration - The outcome's declaration.
 * @param values - The values, by identifier.
 * @returns The variable.
 */
const declaredOutcomeOf = (
  declaration: OutcomeDeclaration,
  values: ReadonlyMap<string, Value>,
): OutcomeVariable => {
  const held = heldOf(declaration, values);

  return {
    ...typeOf(declaration.type),
    identifier: declaration.identifier,
    ...(declaration.interpretation === undefined
      ? {}
      : { interpretation: declaration.interpretation }),
    ...(declaration.masteryValue === undefined ? {} : { masteryValue: declaration.masteryValue }),
    ...(declaration.normalMaximum === undefined
      ? {}
      : { normalMaximum: declaration.normalMaximum }),
    ...(declaration.normalMinimum === undefined
      ? {}
      : { normalMinimum: declaration.normalMinimum }),
    ...(held.length === 0 ? {} : { value: held }),
    view: declaration.views,
  };
};

/**
 * Whether an item reports an outcome of a name: an answered item every one, a skip every one but
 * `SCORE`, declared or its engine's (reading `cat-skipped-item`).
 *
 * @param reported - The item.
 * @param identifier - The outcome's name.
 * @returns Whether it is reported.
 */
const reportsOutcome = (reported: ReportedItem, identifier: string): boolean => {
  switch (reported.kind) {
    case "answered": {
      return true;
    }
    case "skipped": {
      return identifier !== score;
    }
  }
};

/**
 * Each outcome variable an item reports: its declared outcomes, in declaration order, each with
 * what it declares of its audience and scale, then the built-in `completionStatus`, then the
 * outcomes its engine set that it declares none of; a skip's without `SCORE`
 * ({@link reportsOutcome}).
 *
 * @param reported - The item.
 * @returns The variables.
 */
const outcomesOf = (reported: ReportedItem): readonly OutcomeVariable[] => [
  ...declaredAs(reported.item.declarations, "outcome")
    .filter((declaration) => reportsOutcome(reported, declaration.identifier))
    .map((declaration) => declaredOutcomeOf(declaration, reported.outcomes)),
  {
    baseType: "identifier",
    cardinality: "single",
    identifier: "completionStatus",
    value: [{ value: reported.completionStatus }],
  },
  ...reported.undeclared.filter((variable) => reportsOutcome(reported, variable.identifier)),
];

/**
 * The `ItemResult` a submission reports of an item.
 *
 * @param reported - The item.
 * @returns Its result.
 */
export const itemResultOf = (reported: ReportedItem): ItemResult => ({
  datestamp: datestampOf(reported.takenAt),
  identifier: reported.identifier,
  outcomeVariables: outcomesOf(reported),
  responseVariables: responsesOf(reported),
  sequenceIndex: Number(reported.place),
  sessionStatus: "final",
});

/**
 * The `TestResult` a submission reports (IM §7.1.18; reading `cat-maximal-report`): no response or
 * template variable, since a test declares neither.
 *
 * @param reported - The test.
 * @returns Its result.
 */
export const testResultOf = (reported: ReportedTest): TestResult => ({
  datestamp: datestampOf(reported.takenAt),
  identifier: reported.identifier,
  outcomeVariables: [
    ...reported.declarations.map((declaration) => declaredOutcomeOf(declaration, reported.values)),
    ...reported.undeclared,
  ],
});
