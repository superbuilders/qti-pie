/**
 * An engine's answer, checked whole before qti-pie keeps any of it (docs/cat/engine-seam.md,
 * "Validation"; reading `cat-status`). An answer is data whatever its type claims: an engine in
 * process is code qti-pie does not own, and an adapter's answer is a binding's message read into
 * the seam's classes, so every check reads it as `unknown`.
 *
 * Each `check…` function reads one operation's answer: its status first, through IM App. B's matrix
 * (`statusTerm`, `statusPair`); a status that is not a success ends the reading there, its out
 * parameters unread (reading `cat-all-parameters`); a success has its out parameters read
 * against every rule, the whole answer, and the first rule broken in `catInvalidRuleTerms`' order
 * is the one an incident records. A rule over what a structure holds is checked only where the
 * structure is whole (`luidReused` over a returned identifier of its form, `stageOutsidePool` over
 * stage identifiers that are QTI identifiers, `valueForm` over a variable of its shape). An answer
 * that returns a LUID the engine mints is read first as a {@link Draft}, and the caller looks the
 * LUID up only where whether the engine returned it before can change the verdict (`luidReused`).
 *
 * A valid answer is given back as a clean copy: every attribute the IM defines, of its type, and
 * nothing else (IG §6.2, "Must ignore unrecognized response fields"; reading `cat-extensions`).
 * The copy is in the seam's classes, but where the check proved more than a class says, its type
 * says it: a stage lists at least one item and carries no `stageLength` of 0 ({@link ValidStage}),
 * a `submitResults` answer is a next stage or the session's end, an end with no `sessionState`
 * whichever of the IG's end forms it spelled ({@link ValidSubmitResultsOut}; reading
 * `cat-session-end`), and a result's datestamp carries the instant it names ({@link Datestamp}).
 *
 * The IM's primitive types are read as XML Schema's (reading `cat-primitive-types`): a `String`
 * is a run of XML characters, a `NormalizedString` one with no carriage return, line feed or tab,
 * an `AnyURI` any `String`, a `NonNegativeInteger` an integral number of 0 or more, a `Double` any
 * number, a `Boolean` a boolean, a `DateTime` `xs:dateTime`'s lexical form ({@link readDateTime}).
 * A LUID the engine mints is a non-empty `String` of at most 503 UTF-8 bytes; one naming a QTI
 * object (an item, a variable, a record field, the test) is a QTI identifier, an NCName of at most
 * 503 UTF-8 bytes (reading `cat-luid`).
 *
 * @module
 */
import { isNcName } from "@bjornpagen/grizzle-text/regex/xml";
import {
  codePointAt,
  codePointUnits,
  codePoints,
  isAsciiDigit,
  isAsciiDigits,
  tokens,
} from "@bjornpagen/grizzle-text/text";
import { utf8Length } from "@bjornpagen/grizzle-text/utf8";
import { identifierBytes } from "@qti-pie/pantry/qti/limits.ts";
import { readValue } from "@qti-pie/processing/lexical.ts";
import { Array as Arr, Predicate } from "effect";

import {
  baseTypeTerms,
  cardinalityTerms,
  catInvalidRuleTerms,
  codeMajorTerms,
  codeMinorTerms,
  feedbackTypeTerms,
  interactionTypeTerms,
  scoringModeTerms,
  sessionStatusTerms,
  severityTerms,
  viewTerms,
} from "#ledger/cat/seam.ts";
import type {
  AssessmentResult,
  BaseTypeTerm,
  CandidateResponse,
  CardinalityTerm,
  CatInvalidRuleTerm,
  CodeMinorField,
  CorrectResponse,
  CreateSectionOut,
  CreateSessionOut,
  GetSectionOut,
  ItemResult,
  NoOut,
  OutcomeVariable,
  PciContext,
  QtiMetadata,
  ResponseVariable,
  ResultContext,
  Section,
  SessionIdentifier,
  StatusInfo,
  TemplateVariable,
  TestResult,
  Value,
} from "#ledger/cat/seam.ts";
import { effectiveStage } from "#ledger/cat/stage.ts";

/**
 * What a valid answer's status makes of it (docs/cat/engine-seam.md, "Outcomes"; reading
 * `cat-status`): `success`, `success`/`status`; `warning`, `success`/`warning`, a success recorded
 * with a `warning` incident beside it; `unknownobject`, a failure whose code minor fields include
 * `unknownobject` (reading `cat-unknownobject`); `failure`, every other `failure` or
 * `unsupported`.
 */
export const catOutcomeTerms = ["success", "warning", "unknownobject", "failure"] as const;

/**
 * A valid answer's outcome.
 */
export type CatOutcomeTerm = (typeof catOutcomeTerms)[number];

/**
 * A checked answer: a success, or a success with a warning, with its out parameters; a failure
 * (`unknownobject` or any other) with its status; or invalid, with the first rule it broke and its
 * status, which it has exactly where the rule is not `statusTerm`, the status being then in the
 * IM's vocabularies.
 */
export type Checked<Out> =
  | {
      readonly outcome: "success";
      readonly status: StatusInfo;
      readonly out: Out;
    }
  | {
      readonly outcome: "warning";
      readonly status: StatusInfo;
      readonly out: Out;
    }
  | {
      readonly outcome: "failure" | "unknownobject";
      readonly status: StatusInfo;
    }
  | {
      readonly outcome: "invalid";
      readonly rule: "statusTerm";
    }
  | {
      readonly outcome: "invalid";
      readonly rule: Exclude<CatInvalidRuleTerm, "statusTerm">;
      readonly status: StatusInfo;
    };

/**
 * A checked answer an incident records (reading `cat-status`): every one but a plain success.
 */
export type CheckedIncident = Exclude<Checked<unknown>, { readonly outcome: "success" }>;

/**
 * What a check reads beside an answer that returns an identifier the engine mints: whether the
 * engine has returned it before, for a section or a session (`luidReused`; reading `cat-luid`).
 * It is asked only of a LUID of its form, in an answer whose status is a success and whose out
 * parameters break no rule before `luidReused` ({@link Draft}).
 */
export interface LuidContext {
  readonly luidTaken: (luid: string) => boolean;
}

/**
 * What `createSession`'s check reads beside the answer: the section's pool items, by identifier.
 */
export interface CreateSessionContext extends LuidContext {
  readonly pool: ReadonlySet<string>;
}

/**
 * What `submitResults`' check reads beside the answer: the section's pool items, the items the
 * session has presented, and the items its stages have named, each by identifier.
 */
export interface SubmitResultsContext {
  readonly pool: ReadonlySet<string>;
  readonly presented: ReadonlySet<string>;
  readonly staged: ReadonlySet<string>;
}

/**
 * A stage of a valid answer (IM §7.1.8; readings `cat-stage-length`, `cat-session-end`): at least
 * one item, each a pool item's QTI identifier, and a `stageLength` of at least 1 and at most the
 * items listed where the answer gave one. A `stageLength` of 0 names the whole stage as an absent
 * one does, so a valid stage carries none.
 */
export interface ValidStage {
  readonly itemIdentifiers: readonly [string, ...string[]];
  readonly stageLength?: number;
}

/**
 * `createSession`'s out parameters in a valid answer: its first stage a {@link ValidStage}.
 */
export interface ValidCreateSessionOut extends CreateSessionOut {
  readonly nextItems: ValidStage;
}

/**
 * A datestamp of a valid answer: its text as the engine spelled it, and the instant it names, the
 * order an engine's results of one item apply in (reading `cat-engine-outcomes`;
 * {@link compareInstants}).
 */
export interface Datestamp {
  readonly lexical: string;
  readonly instant: DateTimeInstant;
}

/**
 * An `ItemResult` of a valid answer: its datestamp a {@link Datestamp}.
 */
export interface ValidItemResult extends Omit<ItemResult, "datestamp"> {
  readonly datestamp: Datestamp;
}

/**
 * A `TestResult` of a valid answer: its datestamp a {@link Datestamp}.
 */
export interface ValidTestResult extends Omit<TestResult, "datestamp"> {
  readonly datestamp: Datestamp;
}

/**
 * An `AssessmentResult` of a valid answer: its results' datestamps {@link Datestamp}s.
 */
export interface ValidAssessmentResult extends Omit<AssessmentResult, "itemResult" | "testResult"> {
  readonly testResult?: ValidTestResult;
  readonly itemResult?: ReadonlyArray<ValidItemResult>;
}

/**
 * `submitResults`' out parameters in a valid answer (IM §5.3.3; readings `cat-all-parameters`,
 * `cat-session-end`): a next stage, with the answer's `sessionState` where it gave one, or the
 * session's end, with none; either with the answer's `AssessmentResult` where it gave one.
 */
export type ValidSubmitResultsOut =
  | {
      readonly _tag: "stage";
      readonly nextItems: ValidStage;
      readonly assessmentResult?: ValidAssessmentResult;
      readonly sessionState?: string;
    }
  | {
      readonly _tag: "end";
      readonly assessmentResult?: ValidAssessmentResult;
    };

/**
 * A rule an answer's out parameters can break: every rule but the status's two.
 */
type OutRule = Exclude<CatInvalidRuleTerm, "statusPair" | "statusTerm">;

/**
 * The rules an answer's out parameters can break, in the order of `catInvalidRuleTerms`.
 */
const outRuleTerms: ReadonlyArray<OutRule> = catInvalidRuleTerms.filter(
  (rule): rule is OutRule => rule !== "statusTerm" && rule !== "statusPair",
);

/**
 * A part of an answer that breaks a rule, read no further: the rule.
 */
class Breach {
  readonly rule: OutRule;

  /**
   * @param rule - The rule the part breaks.
   */
  constructor(rule: OutRule) {
    this.rule = rule;
  }
}

/**
 * The rules an answer's out parameters break, collected over the whole of them: a part that breaks
 * a rule and is read on notes it, a part read no further is a {@link Breach}, and the verdict is
 * the first rule broken in `catInvalidRuleTerms`' order.
 */
class Rules {
  readonly #broken = new Set<OutRule>();

  /**
   * Note a rule broken by a part that is read on.
   *
   * @param rule - The rule.
   */
  note(rule: OutRule): void {
    this.#broken.add(rule);
  }

  /**
   * Note a rule broken by a part that is read no further.
   *
   * @param rule - The rule.
   * @returns The part's breach, for its reader to return.
   */
  breach(rule: OutRule): Breach {
    this.note(rule);

    return new Breach(rule);
  }

  /**
   * Whether a rule earlier in the order than one is broken, so that whether the one is broken
   * cannot change the verdict.
   *
   * @param rule - The rule.
   * @returns Whether an earlier rule is broken.
   */
  before(rule: OutRule): boolean {
    return outRuleTerms
      .slice(0, outRuleTerms.indexOf(rule))
      .some((earlier) => this.#broken.has(earlier));
  }

  /**
   * The verdict over out parameters read whole.
   *
   * @param read - What the reader made of them: their clean copy, or a breach.
   * @param also - Rules broken beside those noted.
   * @returns The clean copy where no rule is broken, else the breach of the first rule broken.
   */
  verdict<Out>(read: Out | Breach, ...also: ReadonlyArray<OutRule>): Out | Breach {
    const broken = new Set([...this.#broken, ...also]);
    if (read instanceof Breach) {
      broken.add(read.rule);
    }

    const first = outRuleTerms.find((rule) => broken.has(rule));

    return first === undefined ? read : new Breach(first);
  }
}

/**
 * An object of an answer, as a check reads it.
 */
type Fields = { readonly [key: PropertyKey]: unknown };

/**
 * The most code points a `String256` holds (IM §7.2.4.1; reading `cat-primitive-types`).
 */
const string256Points = 256;

/**
 * Whether every code point of a text is an XML `Char` (XML 1.0 §2.2), and, for a
 * `NormalizedString`, none a carriage return, line feed or tab.
 *
 * @param text - The text.
 * @param normalized - Whether the text is a `NormalizedString`.
 * @returns Whether the text is of its type.
 */
const isXmlText = (text: string, normalized: boolean): boolean => {
  for (let at = 0; at < text.length;) {
    const point = codePointAt(text, at);
    const whitespace = point === 0x09 || point === 0x0a || point === 0x0d;
    const char =
      (point >= 0x20 && point <= 0xd7ff) ||
      (point >= 0xe000 && point <= 0xfffd) ||
      point >= 0x1_00_00;
    if (whitespace ? normalized : !char) {
      return false;
    }

    at += codePointUnits(point);
  }

  return true;
};

/**
 * A `String` (and an `AnyURI`): `xs:string`, a run of XML characters.
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isText = (value: unknown): value is string =>
  Predicate.isString(value) && isXmlText(value, false);

/**
 * A `NormalizedString`: `xs:normalizedString`, a `String` with no carriage return, line feed or
 * tab.
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isNormalized = (value: unknown): value is string =>
  Predicate.isString(value) && isXmlText(value, true);

/**
 * A `String256`: a `String` of at most 256 code points (IM §7.2.4).
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isString256 = (value: unknown): value is string =>
  isText(value) && codePoints(value).length <= string256Points;

/**
 * A QTI identifier, the LUID of a QTI object (reading `cat-luid`): an NCName of at most 503
 * UTF-8 bytes, the bound a key holds one to (reading `key-text-length`). The NCName is XML Schema
 * 1.0's, as the package reader's: XML Namespaces 1.0 (1999) over XML 1.0 Second Edition's Appendix
 * B `Letter`, so a character past the Basic Multilingual Plane starts none.
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isQtiIdentifier = (value: unknown): value is string =>
  Predicate.isString(value) && isNcName(value) && utf8Length(value) <= identifierBytes;

/**
 * A LUID an engine mints (reading `cat-luid`): a non-empty `String` of at most 503 UTF-8 bytes,
 * never parsed.
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isLuid = (value: unknown): value is string =>
  isText(value) && value.length > 0 && utf8Length(value) <= identifierBytes;

/**
 * A `NonNegativeInteger`: an integral number of 0 or more.
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isNonNegativeInteger = (value: unknown): value is number =>
  Predicate.isNumber(value) && Number.isInteger(value) && value >= 0;

/**
 * An `IdentifierList` (IM §7.2.1; reading `cat-clerical`): a `NormalizedString` of identifiers
 * separated by spaces, each an NCName.
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isIdentifierList = (value: unknown): value is string =>
  isNormalized(value) && tokens(value).every(isNcName);

/**
 * A term of a vocabulary.
 *
 * @param terms - The vocabulary's terms.
 * @returns The reader of a term: the term, or `undefined` for any other value.
 */
const termOf =
  <T extends string>(terms: ReadonlyArray<T>) =>
  (value: unknown): T | undefined =>
    terms.find((term) => term === value);

/**
 * A reader of a primitive type from its guard.
 *
 * @param guard - The type's guard.
 * @returns The reader: the value where the guard holds, else `undefined`.
 */
const primitive =
  <T>(guard: (value: unknown) => value is T) =>
  (value: unknown): T | undefined =>
    guard(value) ? value : undefined;

const readText = primitive(isText);
const readNormalized = primitive(isNormalized);
const readQtiIdentifier = primitive(isQtiIdentifier);
const readLuid = primitive(isLuid);
const readNonNegativeInteger = primitive(isNonNegativeInteger);
const readDouble = primitive(Predicate.isNumber);
const readBoolean = primitive(Predicate.isBoolean);
const readString256 = primitive(isString256);
const readIdentifierList = primitive(isIdentifierList);
const readBaseType = termOf(baseTypeTerms);
const readCardinality = termOf(cardinalityTerms);

/**
 * One object of an answer, read attribute by attribute at its multiplicity: each reader gives the
 * attribute's clean value, and an attribute absent where it is required, or present and not of its
 * type, makes the object wrong.
 */
class Shape {
  readonly #fields: Fields;
  #wrong = false;

  /**
   * @param fields - The object.
   */
  constructor(fields: Fields) {
    this.#fields = fields;
  }

  /**
   * Whether an attribute was absent where required, or not of its type.
   *
   * @returns Whether the object is wrong.
   */
  get wrong(): boolean {
    return this.#wrong;
  }

  /**
   * A [1] attribute.
   *
   * @param key - The attribute's name.
   * @param read - The reader of its type.
   * @returns Its value, or `undefined` where it is absent or not of its type.
   */
  one<T>(key: string, read: (value: unknown) => T | undefined): T | undefined {
    const value = read(this.#fields[key]);
    if (value === undefined) {
      this.#wrong = true;
    }

    return value;
  }

  /**
   * A [0..1] attribute.
   *
   * @param key - The attribute's name.
   * @param read - The reader of its type.
   * @returns Its value, or `undefined` where it is absent or not of its type.
   */
  maybe<T>(key: string, read: (value: unknown) => T | undefined): T | undefined {
    return this.#fields[key] === undefined ? undefined : this.one(key, read);
  }

  /**
   * A [0..*] attribute: an array, each of its entries of the type.
   *
   * @param key - The attribute's name.
   * @param read - The reader of its entries' type.
   * @returns Its entries, or `undefined` where it is absent or not of its type.
   */
  many<T>(key: string, read: (value: unknown) => T | undefined): ReadonlyArray<T> | undefined {
    return this.maybe(key, (value) => readArray(value, read));
  }
}

/**
 * An array, each of its entries read; every entry is read, so every rule an entry breaks is seen.
 *
 * @param value - The value.
 * @param read - The reader of an entry.
 * @returns The entries, or `undefined` where the value is no array or an entry is not of its type.
 */
const readArray = <T>(
  value: unknown,
  read: (value: unknown) => T | undefined,
): ReadonlyArray<T> | undefined => {
  if (!Arr.isArray(value)) {
    return undefined;
  }

  const entries = value.map(read);
  const kept = entries.filter(Predicate.isNotUndefined);

  return kept.length === entries.length ? kept : undefined;
};

/**
 * An object read by a function of its shape.
 *
 * @param read - The reader of the object's attributes, given its shape.
 * @returns The reader of a value: the object's clean copy, or `undefined` where the value is no
 *   object or an attribute is not of its type.
 */
const object =
  <T>(read: (shape: Shape) => T | undefined) =>
  (value: unknown): T | undefined => {
    if (!Predicate.isReadonlyObject(value)) {
      return undefined;
    }

    const shape = new Shape(value);
    const copy = read(shape);

    return shape.wrong ? undefined : copy;
  };

/**
 * An instant on the time line, as a `DateTime` names it: whole seconds since 1970-01-01T00:00:00Z,
 * and the fraction's decimal digits with no trailing zero.
 */
export interface DateTimeInstant {
  readonly seconds: bigint;
  readonly fraction: string;
}

/**
 * Two ASCII digits read as a number.
 *
 * @param text - The text.
 * @param at - Where the digits start.
 * @returns The number, or `undefined` where the two units are not both digits.
 */
const twoDigits = (text: string, at: number): number | undefined =>
  at + 2 <= text.length && isAsciiDigits(text, at, at + 2)
    ? Number(text.slice(at, at + 2))
    : undefined;

/**
 * The days of a month of the proleptic Gregorian calendar, a year numbered as XML Schema 1.1
 * numbers it (0000 the year before 0001).
 *
 * @param year - The year.
 * @param month - The month, 1 to 12.
 * @returns How many days it has.
 */
const daysInMonth = (year: bigint, month: number): number => {
  if (month === 2) {
    const leap = year % 4n === 0n && (year % 100n !== 0n || year % 400n === 0n);

    return leap ? 29 : 28;
  }

  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
};

/**
 * Days from 1970-01-01 to a date of the proleptic Gregorian calendar.
 *
 * @param year - The year.
 * @param month - The month, 1 to 12.
 * @param day - The day of the month.
 * @returns The days, negative before 1970.
 */
const daysFromEpoch = (year: bigint, month: number, day: number): bigint => {
  const shifted = month <= 2 ? year - 1n : year;
  const era = (shifted >= 0n ? shifted : shifted - 399n) / 400n;
  const yearOfEra = shifted - era * 400n;
  const monthOfYear = BigInt(month > 2 ? month - 3 : month + 9);
  const dayOfYear = (153n * monthOfYear + 2n) / 5n + BigInt(day - 1);
  const dayOfEra = yearOfEra * 365n + yearOfEra / 4n - yearOfEra / 100n + dayOfYear;

  return era * 146_097n + dayOfEra - 719_468n;
};

/**
 * A decimal fraction's digits without their trailing zeros.
 *
 * @param digits - The digits.
 * @returns The digits, less every trailing zero.
 */
const withoutTrailingZeros = (digits: string): string => {
  let end = digits.length;
  while (end > 0 && digits.codePointAt(end - 1) === 0x30) {
    end -= 1;
  }

  return digits.slice(0, end);
};

/**
 * A timezone's offset in minutes east of UTC: `Z` or none is 0, `±hh:mm` at most 14:00.
 *
 * @param zone - The text after the time.
 * @returns The offset, or `undefined` for text that is no timezone.
 */
const zoneOffset = (zone: string): number | undefined => {
  if (zone === "" || zone === "Z") {
    return 0;
  }

  const sign = zone.startsWith("+") ? 1 : -1;
  const hours = twoDigits(zone, 1);
  const minutes = twoDigits(zone, 4);
  if (
    zone.length !== 6 ||
    !(zone.startsWith("+") || zone.startsWith("-")) ||
    zone.slice(3, 4) !== ":" ||
    hours === undefined ||
    minutes === undefined ||
    minutes > 59 ||
    hours > 14 ||
    (hours === 14 && minutes > 0)
  ) {
    return undefined;
  }

  return sign * (hours * 60 + minutes);
};

/**
 * Read a `DateTime` (reading `cat-primitive-types`): `xs:dateTime`'s lexical form, XML Schema
 * 1.1's, a year of four digits or more (no leading zero past four; a `-` before it negates it, so
 * `-0000` is 0000), a month, a day within its month, a time of day (or 24:00:00, the next day's
 * start), any number of fractional digits, and a timezone, none read as UTC.
 *
 * @param text - The text.
 * @returns The instant it names, or `undefined` for text outside the lexical space.
 */
export const readDateTime = (text: string): DateTimeInstant | undefined => {
  const start = text.startsWith("-") ? 1 : 0;
  const yearEnd = text.indexOf("-", start);
  if (
    yearEnd - start < 4 ||
    !isAsciiDigits(text, start, yearEnd) ||
    (yearEnd - start > 4 && text.codePointAt(start) === 0x30)
  ) {
    return undefined;
  }

  const year = BigInt(text.slice(0, yearEnd));
  const at = yearEnd + 1;
  const month = twoDigits(text, at);
  const day = twoDigits(text, at + 3);
  const hour = twoDigits(text, at + 6);
  const minute = twoDigits(text, at + 9);
  const second = twoDigits(text, at + 12);
  if (
    text.slice(at + 2, at + 3) !== "-" ||
    text.slice(at + 5, at + 6) !== "T" ||
    text.slice(at + 8, at + 9) !== ":" ||
    text.slice(at + 11, at + 12) !== ":" ||
    month === undefined ||
    day === undefined ||
    hour === undefined ||
    minute === undefined ||
    second === undefined
  ) {
    return undefined;
  }

  let end = at + 14;
  let fraction = "";
  if (text.slice(end, end + 1) === ".") {
    let digitsEnd = end + 1;
    while (digitsEnd < text.length && isAsciiDigit(text.charCodeAt(digitsEnd))) {
      digitsEnd += 1;
    }

    if (digitsEnd === end + 1) {
      return undefined;
    }

    fraction = withoutTrailingZeros(text.slice(end + 1, digitsEnd));
    end = digitsEnd;
  }

  const offset = zoneOffset(text.slice(end));
  const endOfDay = hour === 24 && minute === 0 && second === 0 && fraction === "";
  if (
    offset === undefined ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth(year, month) ||
    !((hour <= 23 && minute <= 59 && second <= 59) || endOfDay)
  ) {
    return undefined;
  }

  const seconds =
    daysFromEpoch(year, month, day) * 86_400n +
    BigInt(hour * 3600 + minute * 60 + second - offset * 60);

  return { fraction, seconds };
};

/**
 * Two instants in time order, the order of two datestamps ({@link Datestamp}).
 *
 * @param a - The first.
 * @param b - The second.
 * @returns -1 where `a` is earlier, 1 where later, 0 where they are one instant.
 */
export const compareInstants = (a: DateTimeInstant, b: DateTimeInstant): -1 | 0 | 1 => {
  if (a.seconds !== b.seconds) {
    return a.seconds < b.seconds ? -1 : 1;
  }

  const width = Math.max(a.fraction.length, b.fraction.length);
  const x = a.fraction.padEnd(width, "0");
  const y = b.fraction.padEnd(width, "0");
  if (x === y) {
    return 0;
  }

  return x < y ? -1 : 1;
};

/**
 * A `DateTime`, kept with the instant it names.
 *
 * @param value - The value.
 * @returns The datestamp, or `undefined` where it is not of the type.
 */
const readDatestamp = (value: unknown): Datestamp | undefined => {
  if (!Predicate.isString(value)) {
    return undefined;
  }

  const instant = readDateTime(value);

  return instant === undefined ? undefined : { instant, lexical: value };
};

/**
 * What an answer's status makes of it.
 *
 * @param status - A status in the IM's vocabularies.
 * @returns Its outcome, or `undefined` for a pair IM App. B Table B1.1 forbids (`statusPair`).
 */
export const outcomeOf = (status: StatusInfo): CatOutcomeTerm | undefined => {
  switch (status.codeMajor) {
    case "success": {
      if (status.severity === "error") {
        return undefined;
      }

      return status.severity === "status" ? "success" : "warning";
    }
    case "failure":
    case "unsupported": {
      if (status.severity === "warning") {
        return undefined;
      }

      const unknown = status.codeMinor?.fields.some((field) => field.value === "unknownobject");

      return unknown === true ? "unknownobject" : "failure";
    }
    case "processing": {
      return undefined;
    }
  }
};

/**
 * An `imsx_CodeMinorField` (IM §7.1.21).
 */
const readMinorField = object((shape): CodeMinorField | undefined => {
  const name = shape.one("name", readNormalized);
  const value = shape.one("value", termOf(codeMinorTerms));

  return name === undefined || value === undefined ? undefined : { name, value };
});

/**
 * An `imsx_CodeMinor` (IM §7.1.20): at least one field.
 */
const readCodeMinor = object((shape): StatusInfo["codeMinor"] => {
  const fields = shape.one("fields", (value) => readArray(value, readMinorField));

  return fields !== undefined && Arr.isReadonlyArrayNonEmpty(fields) ? { fields } : undefined;
});

/**
 * An `imsx_StatusInfo` (IM §7.1.22).
 */
const readStatusInfo = object((shape): StatusInfo | undefined => {
  const codeMajor = shape.one("codeMajor", termOf(codeMajorTerms));
  const severity = shape.one("severity", termOf(severityTerms));
  const description = shape.maybe("description", readText);
  const codeMinor = shape.maybe("codeMinor", readCodeMinor);
  if (codeMajor === undefined || severity === undefined) {
    return undefined;
  }

  return {
    codeMajor,
    severity,
    ...(description === undefined ? {} : { description }),
    ...(codeMinor === undefined ? {} : { codeMinor }),
  };
});

/**
 * A `PCIContext` (IM §7.1.10).
 */
const readPciContext = object((shape): PciContext => {
  const customTypeIdentifier = shape.maybe("customTypeIdentifier", readNormalized);
  const interactionKind = shape.maybe("interactionKind", readNormalized);

  return {
    ...(customTypeIdentifier === undefined ? {} : { customTypeIdentifier }),
    ...(interactionKind === undefined ? {} : { interactionKind }),
  };
});

/**
 * A `QTIMetadata` (IM §7.1.11): each attribute of its type or vocabulary, a `String256` of at most
 * 256 code points.
 */
const readQtiMetadata = object((shape): QtiMetadata => {
  const itemTemplate = shape.maybe("itemTemplate", readBoolean);
  const timeDependent = shape.maybe("timeDependent", readBoolean);
  const composite = shape.maybe("composite", readBoolean);
  const interactionType = shape.many("interactionType", termOf(interactionTypeTerms));
  const portableCustomInteractionContext = shape.maybe(
    "portableCustomInteractionContext",
    readPciContext,
  );
  const feedbackType = shape.maybe("feedbackType", termOf(feedbackTypeTerms));
  const solutionAvailable = shape.maybe("solutionAvailable", readBoolean);
  const scoringMode = shape.many("scoringMode", termOf(scoringModeTerms));
  const toolName = shape.maybe("toolName", readString256);
  const toolVersion = shape.maybe("toolVersion", readString256);
  const toolVendor = shape.maybe("toolVendor", readString256);

  return {
    ...(itemTemplate === undefined ? {} : { itemTemplate }),
    ...(timeDependent === undefined ? {} : { timeDependent }),
    ...(composite === undefined ? {} : { composite }),
    ...(interactionType === undefined ? {} : { interactionType }),
    ...(portableCustomInteractionContext === undefined ? {} : { portableCustomInteractionContext }),
    ...(feedbackType === undefined ? {} : { feedbackType }),
    ...(solutionAvailable === undefined ? {} : { solutionAvailable }),
    ...(scoringMode === undefined ? {} : { scoringMode }),
    ...(toolName === undefined ? {} : { toolName }),
    ...(toolVersion === undefined ? {} : { toolVersion }),
    ...(toolVendor === undefined ? {} : { toolVendor }),
  };
});

/**
 * A `Section` (IM §7.1.14): `sectionConfiguration` required.
 */
const readSection = object((shape): Section | undefined => {
  const sectionConfiguration = shape.one("sectionConfiguration", readText);
  const qtiUsagedata = shape.maybe("qtiUsagedata", readText);
  const qtiMetadata = shape.maybe("qtiMetadata", readQtiMetadata);
  if (sectionConfiguration === undefined) {
    return undefined;
  }

  return {
    sectionConfiguration,
    ...(qtiUsagedata === undefined ? {} : { qtiUsagedata }),
    ...(qtiMetadata === undefined ? {} : { qtiMetadata }),
  };
});

/**
 * An `ItemSet` (IM §7.1.6): at least one identifier, each a QTI identifier, none twice (reading
 * `cat-pool-agreement`).
 */
const readItemSet = object((shape) => {
  const itemIdentifiers = shape.one("itemIdentifiers", (value) =>
    readArray(value, readQtiIdentifier),
  );

  return itemIdentifiers === undefined ||
    itemIdentifiers.length === 0 ||
    new Set(itemIdentifiers).size !== itemIdentifiers.length
    ? undefined
    : { itemIdentifiers };
});

/**
 * A `Value` (IM §7.1.19), its shape: `value` a `NormalizedString`, `fieldIdentifier` a QTI
 * identifier, `baseType` a term. Its lexical form is `valueForm`'s ({@link valuesInForm}).
 */
const readValueShape = object((shape): Value | undefined => {
  const fieldIdentifier = shape.maybe("fieldIdentifier", readQtiIdentifier);
  const baseType = shape.maybe("baseType", readBaseType);
  const value = shape.one("value", readNormalized);
  if (value === undefined) {
    return undefined;
  }

  return {
    ...(fieldIdentifier === undefined ? {} : { fieldIdentifier }),
    ...(baseType === undefined ? {} : { baseType }),
    value,
  };
});

/**
 * Whether a value's text is in its base type's lexical space (reading `cat-value-forms`): a
 * `string`'s and a `file`'s any text, every other base type's as qti-pie's one lexical reader reads
 * it (`@qti-pie/processing/lexical.ts`).
 *
 * @param baseType - The base type.
 * @param text - The value's text.
 * @returns Whether the text is a value of the type.
 */
const inLexicalSpace = (baseType: BaseTypeTerm, text: string): boolean =>
  baseType === "string" || baseType === "file" || readValue(baseType, text).kind === "read";

/**
 * A variable's form (`valueForm`; reading `cat-value-forms`): a record's, with no base type of its
 * own, or any other cardinality's, with its base type.
 */
type Form =
  | { readonly kind: "record" }
  | {
      readonly kind: "plain";
      readonly cardinality: Exclude<CardinalityTerm, "record">;
      readonly baseType: BaseTypeTerm;
    };

/**
 * A variable's form, from its cardinality and base type: a non-record variable with no base type,
 * or a record with one, has none, whatever values it holds (`valueForm`).
 *
 * @param cardinality - The variable's cardinality.
 * @param baseType - Its base type, where it has one.
 * @returns Its form, or `undefined` where it has none.
 */
const formOf = (
  cardinality: CardinalityTerm,
  baseType: BaseTypeTerm | undefined,
): Form | undefined => {
  if (cardinality === "record") {
    return baseType === undefined ? { kind: "record" } : undefined;
  }

  return baseType === undefined ? undefined : { baseType, cardinality, kind: "plain" };
};

/**
 * Whether a variable's values are in its form (`valueForm`; reading `cat-value-forms`): a record's
 * each carry their field identifier and base type; any other's carry neither, and a `single` holds
 * at most one; every value's text is in its base type's lexical space.
 *
 * @param form - The variable's form.
 * @param values - Its values.
 * @returns Whether every value is in its form.
 */
const valuesInForm = (form: Form, values: ReadonlyArray<Value>): boolean => {
  if (form.kind === "record") {
    return values.every(
      (value) =>
        value.fieldIdentifier !== undefined &&
        value.baseType !== undefined &&
        inLexicalSpace(value.baseType, value.value),
    );
  }

  return (
    (form.cardinality !== "single" || values.length <= 1) &&
    values.every(
      (value) =>
        value.fieldIdentifier === undefined &&
        value.baseType === undefined &&
        inLexicalSpace(form.baseType, value.value),
    )
  );
};

/**
 * Note `valueForm` where a variable has no form, or values out of it.
 *
 * @param rules - The rules broken so far.
 * @param cardinality - The variable's cardinality.
 * @param baseType - Its base type, where it has one.
 * @param values - Its values, every list of them it holds.
 */
const checkValues = (
  rules: Rules,
  cardinality: CardinalityTerm,
  baseType: BaseTypeTerm | undefined,
  ...values: ReadonlyArray<ReadonlyArray<Value> | undefined>
): void => {
  const form = formOf(cardinality, baseType);
  if (
    form === undefined ||
    !values.every((list) => list === undefined || valuesInForm(form, list))
  ) {
    rules.note("valueForm");
  }
};

/**
 * A `CandidateResponse` (IM §7.1.2).
 */
const readCandidateResponse = object((shape): CandidateResponse => {
  const value = shape.many("value", readValueShape);

  return value === undefined ? {} : { value };
});

/**
 * A `CorrectResponse` (IM §7.1.4).
 */
const readCorrectResponse = object((shape): CorrectResponse => {
  const interpretation = shape.maybe("interpretation", readText);
  const value = shape.many("value", readValueShape);

  return {
    ...(interpretation === undefined ? {} : { interpretation }),
    ...(value === undefined ? {} : { value }),
  };
});

/**
 * A `ResponseVariable` (IM §7.1.12), `candidateResponse` required; its values checked for
 * `valueForm`.
 *
 * @param rules - The rules broken so far.
 * @returns The reader.
 */
const readResponseVariable = (rules: Rules) =>
  object((shape): ResponseVariable | undefined => {
    const identifier = shape.one("identifier", readQtiIdentifier);
    const cardinality = shape.one("cardinality", readCardinality);
    const baseType = shape.maybe("baseType", readBaseType);
    const choiceSequence = shape.many("choiceSequence", readIdentifierList);
    const correctResponse = shape.maybe("correctResponse", readCorrectResponse);
    const candidateResponse = shape.one("candidateResponse", readCandidateResponse);
    if (identifier === undefined || cardinality === undefined || candidateResponse === undefined) {
      return undefined;
    }

    checkValues(rules, cardinality, baseType, candidateResponse.value, correctResponse?.value);

    return {
      cardinality,
      identifier,
      ...(baseType === undefined ? {} : { baseType }),
      ...(choiceSequence === undefined ? {} : { choiceSequence }),
      ...(correctResponse === undefined ? {} : { correctResponse }),
      candidateResponse,
    };
  });

/**
 * A `TemplateVariable` (IM §7.1.17); its values checked for `valueForm`.
 *
 * @param rules - The rules broken so far.
 * @returns The reader.
 */
const readTemplateVariable = (rules: Rules) =>
  object((shape): TemplateVariable | undefined => {
    const identifier = shape.one("identifier", readQtiIdentifier);
    const cardinality = shape.one("cardinality", readCardinality);
    const baseType = shape.maybe("baseType", readBaseType);
    const value = shape.many("value", readValueShape);
    if (identifier === undefined || cardinality === undefined) {
      return undefined;
    }

    checkValues(rules, cardinality, baseType, value);

    return {
      cardinality,
      identifier,
      ...(baseType === undefined ? {} : { baseType }),
      ...(value === undefined ? {} : { value }),
    };
  });

/**
 * A positive `Double`: an `OutcomeVariable`'s `normalMaximum`.
 *
 * @param value - The value.
 * @returns The number, or `undefined` where it is no number above 0.
 */
const readPositive = (value: unknown): number | undefined =>
  Predicate.isNumber(value) && value > 0 ? value : undefined;

/**
 * An `OutcomeVariable` (IM §7.1.9), a `normalMaximum` positive; its values checked for
 * `valueForm`.
 *
 * @param rules - The rules broken so far.
 * @returns The reader.
 */
const readOutcomeVariable = (rules: Rules) =>
  object((shape): OutcomeVariable | undefined => {
    const identifier = shape.one("identifier", readQtiIdentifier);
    const cardinality = shape.one("cardinality", readCardinality);
    const baseType = shape.maybe("baseType", readBaseType);
    const view = shape.many("view", termOf(viewTerms));
    const interpretation = shape.maybe("interpretation", readText);
    const longInterpretation = shape.maybe("longInterpretation", readText);
    const normalMaximum = shape.maybe("normalMaximum", readPositive);
    const normalMinimum = shape.maybe("normalMinimum", readDouble);
    const masteryValue = shape.maybe("masteryValue", readDouble);
    const value = shape.many("value", readValueShape);
    if (identifier === undefined || cardinality === undefined) {
      return undefined;
    }

    checkValues(rules, cardinality, baseType, value);

    return {
      cardinality,
      identifier,
      ...(baseType === undefined ? {} : { baseType }),
      ...(view === undefined ? {} : { view }),
      ...(interpretation === undefined ? {} : { interpretation }),
      ...(longInterpretation === undefined ? {} : { longInterpretation }),
      ...(normalMaximum === undefined ? {} : { normalMaximum }),
      ...(normalMinimum === undefined ? {} : { normalMinimum }),
      ...(masteryValue === undefined ? {} : { masteryValue }),
      ...(value === undefined ? {} : { value }),
    };
  });

/**
 * The variables of an `ItemResult` or a `TestResult`.
 */
interface Variables {
  readonly responseVariables?: ReadonlyArray<ResponseVariable>;
  readonly templateVariables?: ReadonlyArray<TemplateVariable>;
  readonly outcomeVariables?: ReadonlyArray<OutcomeVariable>;
}

/**
 * The variables of a result, read from its shape.
 *
 * @param shape - The result's shape.
 * @param rules - The rules broken so far.
 * @returns The variables it holds.
 */
const readVariables = (shape: Shape, rules: Rules): Variables => {
  const responseVariables = shape.many("responseVariables", readResponseVariable(rules));
  const templateVariables = shape.many("templateVariables", readTemplateVariable(rules));
  const outcomeVariables = shape.many("outcomeVariables", readOutcomeVariable(rules));

  return {
    ...(responseVariables === undefined ? {} : { responseVariables }),
    ...(templateVariables === undefined ? {} : { templateVariables }),
    ...(outcomeVariables === undefined ? {} : { outcomeVariables }),
  };
};

/**
 * Whether one variable name appears twice in one result, over its response, template and outcome
 * variables (`resultNameTwice`; reading `cat-engine-outcomes`).
 *
 * @param variables - The result's variables.
 * @returns Whether a name repeats.
 */
const nameTwice = (variables: Variables): boolean => {
  const names = [
    ...(variables.responseVariables ?? []),
    ...(variables.templateVariables ?? []),
    ...(variables.outcomeVariables ?? []),
  ].map((variable) => variable.identifier);

  return new Set(names).size !== names.length;
};

/**
 * An `ItemResult` (IM §7.1.5).
 *
 * @param rules - The rules broken so far.
 * @returns The reader.
 */
const readItemResult = (rules: Rules) =>
  object((shape): ValidItemResult | undefined => {
    const identifier = shape.one("identifier", readQtiIdentifier);
    const sequenceIndex = shape.maybe("sequenceIndex", readNonNegativeInteger);
    const datestamp = shape.one("datestamp", readDatestamp);
    const sessionStatus = shape.one("sessionStatus", termOf(sessionStatusTerms));
    const variables = readVariables(shape, rules);
    const candidateComment = shape.maybe("candidateComment", readText);
    if (identifier === undefined || datestamp === undefined || sessionStatus === undefined) {
      return undefined;
    }

    return {
      identifier,
      ...(sequenceIndex === undefined ? {} : { sequenceIndex }),
      datestamp,
      sessionStatus,
      ...variables,
      ...(candidateComment === undefined ? {} : { candidateComment }),
    };
  });

/**
 * A `TestResult` (IM §7.1.18).
 *
 * @param rules - The rules broken so far.
 * @returns The reader.
 */
const readTestResult = (rules: Rules) =>
  object((shape): ValidTestResult | undefined => {
    const identifier = shape.one("identifier", readQtiIdentifier);
    const datestamp = shape.one("datestamp", readDatestamp);
    const variables = readVariables(shape, rules);
    if (identifier === undefined || datestamp === undefined) {
      return undefined;
    }

    return { datestamp, identifier, ...variables };
  });

/**
 * A `SessionIdentifier` (IM §7.1.16).
 */
const readSessionIdentifier = object((shape): SessionIdentifier | undefined => {
  const sourceID = shape.one("sourceID", readText);
  const identifier = shape.one("identifier", readLuid);

  return sourceID === undefined || identifier === undefined ? undefined : { identifier, sourceID };
});

/**
 * A `Context` (IM §7.1.3).
 */
const readContext = object((shape): ResultContext => {
  const sourcedId = shape.maybe("sourcedId", readLuid);
  const sessionIdentifiers = shape.many("sessionIdentifiers", readSessionIdentifier);

  return {
    ...(sourcedId === undefined ? {} : { sourcedId }),
    ...(sessionIdentifiers === undefined ? {} : { sessionIdentifiers }),
  };
});

/**
 * An `AssessmentResult` (IM §7.1.1) an engine returned, checked whole: its shape (`resultForm`),
 * then its items against the pool and the session's stages, its datestamps and its names; its
 * values are checked as it is read (`valueForm`).
 *
 * @param value - The value.
 * @param context - The pool and the session's stages.
 * @param staged - The items the answer's own stage names.
 * @param rules - The rules broken so far.
 * @returns The result's clean copy, or the breach of `resultForm` where it is not of its shape.
 */
const checkAssessmentResult = (
  value: unknown,
  context: SubmitResultsContext,
  staged: ReadonlyArray<string>,
  rules: Rules,
): ValidAssessmentResult | Breach => {
  const result = object((shape): ValidAssessmentResult => {
    const resultContext = shape.maybe("context", readContext);
    const testResult = shape.maybe("testResult", readTestResult(rules));
    const itemResult = shape.many("itemResult", readItemResult(rules));

    return {
      ...(resultContext === undefined ? {} : { context: resultContext }),
      ...(testResult === undefined ? {} : { testResult }),
      ...(itemResult === undefined ? {} : { itemResult }),
    };
  })(value);
  if (result === undefined) {
    return rules.breach("resultForm");
  }

  const items = result.itemResult ?? [];
  if (items.some((item) => !context.pool.has(item.identifier))) {
    rules.note("resultItemOutsidePool");
  }

  if (
    result.testResult !== undefined &&
    items.some(
      (item) =>
        context.pool.has(item.identifier) &&
        !context.staged.has(item.identifier) &&
        !staged.includes(item.identifier),
    )
  ) {
    rules.note("resultItemNotStaged");
  }

  const stamps = items.map(
    ({ datestamp: { instant }, identifier }) =>
      `${identifier} ${String(instant.seconds)}.${instant.fraction}`,
  );
  if (new Set(stamps).size !== stamps.length) {
    rules.note("resultDatestampTie");
  }

  if (items.some(nameTwice) || (result.testResult !== undefined && nameTwice(result.testResult))) {
    rules.note("resultNameTwice");
  }

  return result;
};

/**
 * A stage as an answer lists it (IM §7.1.8), read before its identifiers: an object
 * (`stageItemForm`), its `itemIdentifiers` an array (`stageItemForm`) and its `stageLength` a
 * `NonNegativeInteger` (`stageLength`), either of them null as absent (IG §4.2), absent
 * identifiers none.
 */
interface Listing {
  readonly identifiers: ReadonlyArray<unknown>;
  readonly stageLength: number | undefined | Breach;
}

/**
 * Read a stage's listing.
 *
 * @param value - The `nextItems`, present and not null.
 * @param rules - The rules broken so far.
 * @returns The listing, or the breach of `stageItemForm` where it is not of its shape.
 */
const readListing = (value: unknown, rules: Rules): Listing | Breach => {
  if (!Predicate.isReadonlyObject(value)) {
    return rules.breach("stageItemForm");
  }

  const lengthValue = value["stageLength"] ?? undefined;
  const stageLength =
    lengthValue === undefined
      ? undefined
      : (readNonNegativeInteger(lengthValue) ?? rules.breach("stageLength"));
  const identifiers = value["itemIdentifiers"] ?? [];

  return Arr.isArray(identifiers) ? { identifiers, stageLength } : rules.breach("stageItemForm");
};

/**
 * A stage that lists items, checked against the pool and what the session has presented: its
 * identifiers QTI identifiers (`stageItemForm`) of pool items (`stageOutsidePool`), a
 * `stageLength` no greater than the list (`stageLength`), and an effective item
 * (`stageNothingNew`).
 *
 * @param listing - The stage's listing, at least one identifier.
 * @param pool - The section's pool items.
 * @param presented - The items the session has presented.
 * @param rules - The rules broken so far.
 * @returns The stage's clean copy, or a breach.
 */
const readListed = (
  listing: Listing,
  pool: ReadonlySet<string>,
  presented: ReadonlySet<string>,
  rules: Rules,
): ValidStage | Breach => {
  const itemIdentifiers = listing.identifiers.filter(isQtiIdentifier);
  if (
    itemIdentifiers.length !== listing.identifiers.length ||
    !Arr.isReadonlyArrayNonEmpty(itemIdentifiers)
  ) {
    return rules.breach("stageItemForm");
  }

  const { stageLength } = listing;
  if (itemIdentifiers.some((item) => !pool.has(item))) {
    rules.note("stageOutsidePool");
  }

  if (Predicate.isNumber(stageLength) && stageLength > itemIdentifiers.length) {
    rules.note("stageLength");
  }

  if (effectiveStage(itemIdentifiers, presented).length === 0) {
    rules.note("stageNothingNew");
  }

  if (stageLength instanceof Breach) {
    return stageLength;
  }

  return {
    itemIdentifiers,
    ...(stageLength === undefined || stageLength === 0 ? {} : { stageLength }),
  };
};

/**
 * `createSession`'s first stage (reading `cat-session-end`): required (`outMissing`), and
 * listing at least one item (`stageMissing`).
 *
 * @param value - The `nextItems` as the answer holds it.
 * @param pool - The section's pool items.
 * @param rules - The rules broken so far.
 * @returns The stage's clean copy, or a breach.
 */
const checkFirstStage = (
  value: unknown,
  pool: ReadonlySet<string>,
  rules: Rules,
): ValidStage | Breach => {
  const present = required(value, rules);
  const listing = present instanceof Breach ? present : readListing(present, rules);
  if (listing instanceof Breach) {
    return listing;
  }

  return listing.identifiers.length === 0
    ? rules.breach("stageMissing")
    : readListed(listing, pool, new Set(), rules);
};

/**
 * `submitResults`' next stage, or the session's end (reading `cat-session-end`): a `nextItems`
 * absent or null, or one listing no item with no `stageLength` above 0 (`stageLength`).
 *
 * @param value - The `nextItems` as the answer holds it.
 * @param context - The pool, and the session's presented items.
 * @param rules - The rules broken so far.
 * @returns The stage's clean copy, `"end"` for an end, or a breach.
 */
const checkNextStage = (
  value: unknown,
  context: SubmitResultsContext,
  rules: Rules,
): ValidStage | "end" | Breach => {
  if (value === undefined || value === null) {
    return "end";
  }

  const listing = readListing(value, rules);
  if (listing instanceof Breach) {
    return listing;
  }

  if (listing.identifiers.length > 0) {
    return readListed(listing, context.pool, context.presented, rules);
  }

  if (listing.stageLength instanceof Breach) {
    return listing.stageLength;
  }

  return (listing.stageLength ?? 0) > 0 ? rules.breach("stageLength") : "end";
};

/**
 * A `sessionState` an answer returned (IM §7.2.3): a `NormalizedString` (`stateForm`), or none
 * where it is absent or null (IG §3.3, §3.4).
 *
 * @param value - The value.
 * @param rules - The rules broken so far.
 * @returns The state, `undefined` where it is none, or the breach of `stateForm`.
 */
const checkState = (value: unknown, rules: Rules): string | undefined | Breach => {
  if (value === undefined || value === null) {
    return undefined;
  }

  return isNormalized(value) ? value : rules.breach("stateForm");
};

/**
 * An operation's out parameters as an object (`outMissing`).
 *
 * @param out - The out parameters as the answer holds them.
 * @param rules - The rules broken so far.
 * @returns The object, or the breach of `outMissing` where the answer holds none.
 */
const outObject = (out: unknown, rules: Rules): Fields | Breach =>
  Predicate.isReadonlyObject(out) ? out : rules.breach("outMissing");

/**
 * An out parameter the operation requires (`outMissing`), absent or null.
 *
 * @param value - The parameter as the answer holds it.
 * @param rules - The rules broken so far.
 * @returns The parameter, or the breach of `outMissing` where it is missing.
 */
const required = (value: unknown, rules: Rules): unknown => value ?? rules.breach("outMissing");

/**
 * A LUID an engine minted and returned, required (`outMissing`) and of its form (`luidForm`).
 * Whether the engine returned it before (`luidReused`) is its {@link Draft}'s to finish.
 *
 * @param value - The parameter as the answer holds it.
 * @param rules - The rules broken so far.
 * @returns The LUID, or a breach.
 */
const mintedLuid = (value: unknown, rules: Rules): string | Breach => {
  const present = required(value, rules);
  if (present instanceof Breach) {
    return present;
  }

  return isLuid(present) ? present : rules.breach("luidForm");
};

/**
 * An answer's status read (`statusTerm`, `statusPair`): the answer settled, where the status is
 * not a success, or a success with its out parameters as the answer holds them, to be read.
 */
type StatusRead =
  | { readonly _tag: "settled"; readonly checked: Checked<never> }
  | {
      readonly _tag: "success";
      readonly outcome: "success" | "warning";
      readonly status: StatusInfo;
      readonly out: unknown;
    };

/**
 * Read an answer's status.
 *
 * @param raw - The answer.
 * @returns What its status makes of it.
 */
const readStatus = (raw: unknown): StatusRead => {
  const status = Predicate.isReadonlyObject(raw) ? readStatusInfo(raw["status"]) : undefined;
  if (status === undefined) {
    return { _tag: "settled", checked: { outcome: "invalid", rule: "statusTerm" } };
  }

  const outcome = outcomeOf(status);
  if (outcome === undefined) {
    return { _tag: "settled", checked: { outcome: "invalid", rule: "statusPair", status } };
  }

  if (outcome === "failure" || outcome === "unknownobject") {
    return { _tag: "settled", checked: { outcome, status } };
  }

  const out = Predicate.isReadonlyObject(raw) ? raw["out"] : undefined;

  return { _tag: "success", out, outcome, status };
};

/**
 * A success's checked answer, from the verdict over its out parameters.
 *
 * @param success - The success's status read.
 * @param verdict - The verdict: the out parameters' clean copy, or the first rule broken.
 * @returns The checked answer.
 */
const checkedOf = <Out>(
  success: Extract<StatusRead, { readonly _tag: "success" }>,
  verdict: Out | Breach,
): Checked<Out> =>
  verdict instanceof Breach
    ? { outcome: "invalid", rule: verdict.rule, status: success.status }
    : { out: verdict, outcome: success.outcome, status: success.status };

/**
 * Check an answer whole: its status, then, for a success, its out parameters.
 *
 * @param raw - The answer.
 * @param readOut - The reader of the operation's out parameters, given them as the answer holds
 *   them: their clean copy, or a breach, each rule they break noted.
 * @returns The checked answer.
 */
const checkAnswer = <Out>(
  raw: unknown,
  readOut: (out: unknown, rules: Rules) => Out | Breach,
): Checked<Out> => {
  const read = readStatus(raw);
  if (read._tag === "settled") {
    return read.checked;
  }

  const rules = new Rules();

  return checkedOf(read, rules.verdict(readOut(read.out, rules)));
};

/**
 * An answer that returns a LUID the engine mints (`createSection`, `createSession`), checked but
 * for whether the engine returned the LUID before (`luidReused`; reading `cat-luid`): `checked`
 * where that cannot change the verdict (a status that is not a success, no LUID of its form, or a
 * rule before `luidReused` broken); else `lookup`, the LUID for the caller to look up, and the
 * check finished on whether the engine returned it before.
 */
export type Draft<Out> =
  | { readonly _tag: "checked"; readonly checked: Checked<Out> }
  | {
      readonly _tag: "lookup";
      readonly luid: string;
      readonly finish: (taken: boolean) => Checked<Out>;
    };

/**
 * Draft an answer that returns a LUID the engine mints.
 *
 * @param raw - The answer.
 * @param readOut - The reader of the operation's out parameters, given them as the answer holds
 *   them: the LUID they return and their clean copy, each a breach where a rule is broken.
 * @returns The draft.
 */
const draftAnswer = <Out>(
  raw: unknown,
  readOut: (
    out: unknown,
    rules: Rules,
  ) => { readonly luid: string | Breach; readonly out: Out | Breach },
): Draft<Out> => {
  const read = readStatus(raw);
  if (read._tag === "settled") {
    return { _tag: "checked", checked: read.checked };
  }

  const rules = new Rules();
  const { luid, out } = readOut(read.out, rules);
  if (luid instanceof Breach || rules.before("luidReused")) {
    return { _tag: "checked", checked: checkedOf(read, rules.verdict(out)) };
  }

  return {
    _tag: "lookup",
    finish: (taken) =>
      checkedOf(read, taken ? rules.verdict(out, "luidReused") : rules.verdict(out)),
    luid,
  };
};

/**
 * A draft checked whole, its LUID looked up where the verdict waits on it.
 *
 * @param draft - The draft.
 * @param context - Whether the engine returned the LUID before.
 * @returns The checked answer.
 */
const finished = <Out>(draft: Draft<Out>, context: LuidContext): Checked<Out> =>
  draft._tag === "checked" ? draft.checked : draft.finish(context.luidTaken(draft.luid));

/**
 * Draft `createSection`'s answer (IM §5.2.1): a success returns a `sectionIdentifier`, a LUID the
 * engine never returned before.
 *
 * @param raw - The answer.
 * @returns The draft.
 */
export const draftCreateSection = (raw: unknown): Draft<CreateSectionOut> =>
  draftAnswer<CreateSectionOut>(raw, (out, rules) => {
    const fields = outObject(out, rules);
    if (fields instanceof Breach) {
      return { luid: fields, out: fields };
    }

    const luid = mintedLuid(fields["sectionIdentifier"], rules);

    return { luid, out: luid instanceof Breach ? luid : { sectionIdentifier: luid } };
  });

/**
 * Check `createSection`'s answer, its LUID looked up where the verdict waits on it.
 *
 * @param raw - The answer.
 * @param context - Whether the engine returned an identifier before.
 * @returns The checked answer.
 */
export const checkCreateSection = (raw: unknown, context: LuidContext): Checked<CreateSectionOut> =>
  finished(draftCreateSection(raw), context);

/**
 * Check `getSection`'s answer (IM §5.2.2): a success returns the engine's `items`, a set of QTI
 * identifiers (`itemSetForm`), and its `section`, of its shape (`sectionForm`).
 *
 * @param raw - The answer.
 * @returns The checked answer.
 */
export const checkGetSection = (raw: unknown): Checked<GetSectionOut> =>
  checkAnswer<GetSectionOut>(raw, (out, rules) => {
    const fields = outObject(out, rules);
    if (fields instanceof Breach) {
      return fields;
    }

    const itemsValue = required(fields["items"], rules);
    const sectionValue = required(fields["section"], rules);
    const items =
      itemsValue instanceof Breach
        ? itemsValue
        : (readItemSet(itemsValue) ?? rules.breach("itemSetForm"));
    const section =
      sectionValue instanceof Breach
        ? sectionValue
        : (readSection(sectionValue) ?? rules.breach("sectionForm"));
    if (items instanceof Breach) {
      return items;
    }

    return section instanceof Breach ? section : { items, section };
  });

/**
 * Check `endSection`'s answer (IM §5.2.3): no out parameter.
 *
 * @param raw - The answer.
 * @returns The checked answer.
 */
export const checkEndSection = (raw: unknown): Checked<NoOut> =>
  checkAnswer<NoOut>(raw, () => ({}));

/**
 * Draft `createSession`'s answer (IM §5.3.1; readings `cat-all-parameters`, `cat-session-end`): a
 * success returns a `sessionIdentifier`, a LUID the engine never returned before, and a first stage
 * of at least one item, and may return a `sessionState`.
 *
 * @param raw - The answer.
 * @param context - The section's pool items.
 * @returns The draft.
 */
export const draftCreateSession = (
  raw: unknown,
  context: Pick<CreateSessionContext, "pool">,
): Draft<ValidCreateSessionOut> =>
  draftAnswer<ValidCreateSessionOut>(raw, (out, rules) => {
    const fields = outObject(out, rules);
    if (fields instanceof Breach) {
      return { luid: fields, out: fields };
    }

    const luid = mintedLuid(fields["sessionIdentifier"], rules);
    const stage = checkFirstStage(fields["nextItems"], context.pool, rules);
    const sessionState = checkState(fields["sessionState"], rules);
    if (luid instanceof Breach) {
      return { luid, out: luid };
    }

    if (stage instanceof Breach) {
      return { luid, out: stage };
    }

    if (sessionState instanceof Breach) {
      return { luid, out: sessionState };
    }

    return {
      luid,
      out: {
        nextItems: stage,
        sessionIdentifier: luid,
        ...(sessionState === undefined ? {} : { sessionState }),
      },
    };
  });

/**
 * Check `createSession`'s answer, its LUID looked up where the verdict waits on it.
 *
 * @param raw - The answer.
 * @param context - Whether the engine returned an identifier before, and the pool.
 * @returns The checked answer.
 */
export const checkCreateSession = (
  raw: unknown,
  context: CreateSessionContext,
): Checked<ValidCreateSessionOut> => finished(draftCreateSession(raw, context), context);

/**
 * Check `submitResults`' answer (IM §5.3.3; readings `cat-all-parameters`, `cat-session-end`,
 * `cat-engine-outcomes`): a success may return a next stage, an `AssessmentResult` and a
 * `sessionState`, and so may return no out parameter at all, absent or null. An absent or null
 * `nextItems`, or one of the IG's end forms, ends the session, and then a non-empty `sessionState`
 * is `stateAtEnd`.
 *
 * @param raw - The answer.
 * @param context - The pool, and the session's presented and staged items.
 * @returns The checked answer.
 */
export const checkSubmitResults = (
  raw: unknown,
  context: SubmitResultsContext,
): Checked<ValidSubmitResultsOut> =>
  checkAnswer<ValidSubmitResultsOut>(raw, (out, rules) => {
    const fields = outObject(out ?? {}, rules);
    if (fields instanceof Breach) {
      return fields;
    }

    const stage = checkNextStage(fields["nextItems"], context, rules);
    const sessionState = checkState(fields["sessionState"], rules);
    if (stage === "end" && Predicate.isString(sessionState) && sessionState !== "") {
      rules.note("stateAtEnd");
    }

    const resultValue = fields["assessmentResult"] ?? undefined;
    const staged = stage === "end" || stage instanceof Breach ? [] : stage.itemIdentifiers;
    const assessmentResult =
      resultValue === undefined
        ? undefined
        : checkAssessmentResult(resultValue, context, staged, rules);
    if (stage instanceof Breach) {
      return stage;
    }

    if (sessionState instanceof Breach) {
      return sessionState;
    }

    if (assessmentResult instanceof Breach) {
      return assessmentResult;
    }

    const result = assessmentResult === undefined ? {} : { assessmentResult };

    return stage === "end"
      ? { _tag: "end", ...result }
      : {
          _tag: "stage",
          nextItems: stage,
          ...result,
          ...(sessionState === undefined ? {} : { sessionState }),
        };
  });

/**
 * Check `endSession`'s answer (IM §5.3.2): no out parameter.
 *
 * @param raw - The answer.
 * @returns The checked answer.
 */
export const checkEndSession = (raw: unknown): Checked<NoOut> =>
  checkAnswer<NoOut>(raw, () => ({}));
