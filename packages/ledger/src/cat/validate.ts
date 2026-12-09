/**
 * An engine's answer, checked whole before qti-pie keeps any of it (docs/cat/engine-seam.md,
 * "Validation"; CAT reading `cat-status`). An answer is data whatever its type claims: an engine in
 * process is code qti-pie does not own, and an adapter's answer is a binding's message read into
 * the seam's classes, so every check reads it as `unknown`.
 *
 * Each `check…` function reads one operation's answer: its status first, through IM App. B's matrix
 * (`statusTerm`, `statusPair`); a status that is not a success ends the reading there, its out
 * parameters unread (CAT reading `cat-all-parameters`); a success has its out parameters read
 * against every rule, the whole answer, and the first rule broken in `catInvalidRuleTerms`' order
 * is the one an incident records. A rule over what a structure holds is checked only where the
 * structure is whole (`luidReused` over a returned identifier of its form, `stageOutsidePool` over
 * stage identifiers that are QTI identifiers, `valueForm` over a variable of its shape). A valid
 * answer is given back as a clean copy in the seam's classes: every attribute the IM defines, of
 * its type, and nothing else (IG §6.2, "Must ignore unrecognized response fields"; CAT reading
 * `cat-extensions`). A `submitResults` answer that ends the session is given back with no
 * `nextItems` and no `sessionState`, whichever of the IG's end forms it spelled (CAT reading
 * `cat-session-end`).
 *
 * The IM's primitive types are read as XML Schema's (CAT reading `cat-primitive-types`): a `String`
 * is a run of XML characters, a `NormalizedString` one with no carriage return, line feed or tab,
 * an `AnyURI` any `String`, a `NonNegativeInteger` an integral number of 0 or more, a `Double` any
 * number, a `Boolean` a boolean, a `DateTime` `xs:dateTime`'s lexical form ({@link readDateTime}).
 * A LUID the engine mints is a non-empty `String` of at most 503 UTF-8 bytes; one naming a QTI
 * object (an item, a variable, a record field, the test) is a QTI identifier, an NCName of at most
 * 503 UTF-8 bytes (CAT reading `cat-luid`).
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
  NextItemSet,
  NoOut,
  OutcomeVariable,
  PciContext,
  QtiMetadata,
  ResponseVariable,
  ResultContext,
  Section,
  SessionIdentifier,
  StatusInfo,
  SubmitResultsOut,
  TemplateVariable,
  TestResult,
  Value,
} from "#ledger/cat/seam.ts";
import { effectiveStage } from "#ledger/cat/stage.ts";

/**
 * What a valid answer's status makes of it (docs/cat/engine-seam.md, "Outcomes"; CAT reading
 * `cat-status`): `success`, `success`/`status`; `warning`, `success`/`warning`, a success recorded
 * with a `warning` incident beside it; `unknownobject`, a failure whose code minor fields include
 * `unknownobject` (CAT reading `cat-unknownobject`); `failure`, every other `failure` or
 * `unsupported`.
 */
export type CatOutcomeTerm = "failure" | "success" | "unknownobject" | "warning";

/**
 * A checked answer: a success (or a success with a warning) with its out parameters; a failure
 * (`unknownobject` or any other) with its status; or invalid, with the first rule it broke and its
 * status where the status is in the IM's vocabularies.
 */
export type Checked<Out> =
  | {
      readonly outcome: "success" | "warning";
      readonly status: StatusInfo;
      readonly out: Out;
    }
  | {
      readonly outcome: "failure" | "unknownobject";
      readonly status: StatusInfo;
    }
  | {
      readonly outcome: "invalid";
      readonly rule: CatInvalidRuleTerm;
      readonly status?: StatusInfo;
    };

/**
 * What a check reads beside an answer that returns an identifier the engine mints: whether the
 * engine has returned it before, for a section or a session (`luidReused`; CAT reading
 * `cat-luid`). The caller looks the answer's identifier up ({@link returnedLuid}) before it checks.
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
 * The rules an answer breaks, collected over the whole of it.
 */
type Broken = Set<CatInvalidRuleTerm>;

/**
 * An object of an answer, as a check reads it.
 */
type Fields = { readonly [key: PropertyKey]: unknown };

/**
 * The most code points a `String256` holds (IM §7.2.4.1; CAT reading `cat-primitive-types`).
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
 * A QTI identifier, the LUID of a QTI object (CAT reading `cat-luid`): an NCName of at most 503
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
 * A LUID an engine mints (CAT reading `cat-luid`): a non-empty `String` of at most 503 UTF-8 bytes,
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
 * An `IdentifierList` (IM §7.2.1; CAT reading `cat-clerical`): a `NormalizedString` of identifiers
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
 * Note a rule broken.
 *
 * @param broken - The rules broken so far.
 * @param rule - The rule.
 * @returns Nothing, for a reader to return.
 */
const breaks = (broken: Broken, rule: CatInvalidRuleTerm): undefined => {
  broken.add(rule);
};

/**
 * The first rule broken, in the order of `catInvalidRuleTerms`.
 *
 * @param broken - The rules broken.
 * @returns The first, or `undefined` where none is.
 */
const firstBroken = (broken: Broken): CatInvalidRuleTerm | undefined =>
  catInvalidRuleTerms.find((rule) => broken.has(rule));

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
 * Read a `DateTime` (CAT reading `cat-primitive-types`): `xs:dateTime`'s lexical form, XML Schema
 * 1.1's, a year of four digits or more (no leading zero past four, a `-` before a year before
 * 0000), a month, a day within its month, a time of day (or 24:00:00, the next day's start), any
 * number of fractional digits, and a timezone, none read as UTC.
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
 * Two instants in time order.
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
 * Two datestamps of a valid answer in time order, the order an engine's results of one item apply
 * in (CAT reading `cat-engine-outcomes`). A datestamp outside `xs:dateTime`'s lexical form, which
 * no valid answer holds, sorts before every other.
 *
 * @param a - The first.
 * @param b - The second.
 * @returns -1 where `a` is earlier, 1 where later, 0 where they name one instant.
 */
export const compareDatestamps = (a: string, b: string): -1 | 0 | 1 => {
  const x = readDateTime(a);
  const y = readDateTime(b);
  if (x === undefined || y === undefined) {
    if (x === y) {
      return 0;
    }

    return x === undefined ? -1 : 1;
  }

  return compareInstants(x, y);
};

/**
 * A `DateTime`.
 *
 * @param value - The value.
 * @returns The text, or `undefined` where it is not of the type.
 */
const readDatestamp = (value: unknown): string | undefined =>
  Predicate.isString(value) && readDateTime(value) !== undefined ? value : undefined;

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
const readCodeMinor = object((shape) => {
  const fields = shape.one("fields", (value) => readArray(value, readMinorField));

  return fields === undefined || fields.length === 0 ? undefined : { fields };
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
 * An `ItemSet` (IM §7.1.6): at least one identifier, each a QTI identifier, none twice (CAT reading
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
 * Whether a value's text is in its base type's lexical space (CAT reading `cat-value-forms`): a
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
 * Whether a variable's values are in their forms (`valueForm`; CAT reading `cat-value-forms`): a
 * record has no base type of its own and each value carries its field identifier and base type; any
 * other variable has a base type, no value of it carries either, and a `single` holds at most one;
 * every value's text is in its base type's lexical space.
 *
 * @param cardinality - The variable's cardinality.
 * @param baseType - Its base type, where it has one.
 * @param values - Its values.
 * @returns Whether every value is in its form.
 */
const valuesInForm = (
  cardinality: CardinalityTerm,
  baseType: BaseTypeTerm | undefined,
  values: ReadonlyArray<Value>,
): boolean => {
  if (cardinality === "record") {
    return (
      baseType === undefined &&
      values.every(
        (value) =>
          value.fieldIdentifier !== undefined &&
          value.baseType !== undefined &&
          inLexicalSpace(value.baseType, value.value),
      )
    );
  }

  return (
    baseType !== undefined &&
    (cardinality !== "single" || values.length <= 1) &&
    values.every(
      (value) =>
        value.fieldIdentifier === undefined &&
        value.baseType === undefined &&
        inLexicalSpace(baseType, value.value),
    )
  );
};

/**
 * Note `valueForm` where a variable's values are not in their forms.
 *
 * @param broken - The rules broken so far.
 * @param cardinality - The variable's cardinality.
 * @param baseType - Its base type, where it has one.
 * @param values - Its values, every list of them it holds.
 */
const checkValues = (
  broken: Broken,
  cardinality: CardinalityTerm,
  baseType: BaseTypeTerm | undefined,
  ...values: ReadonlyArray<ReadonlyArray<Value> | undefined>
): void => {
  if (!values.every((list) => list === undefined || valuesInForm(cardinality, baseType, list))) {
    broken.add("valueForm");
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
 * @param broken - The rules broken so far.
 * @returns The reader.
 */
const readResponseVariable = (broken: Broken) =>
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

    checkValues(broken, cardinality, baseType, candidateResponse.value, correctResponse?.value);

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
 * @param broken - The rules broken so far.
 * @returns The reader.
 */
const readTemplateVariable = (broken: Broken) =>
  object((shape): TemplateVariable | undefined => {
    const identifier = shape.one("identifier", readQtiIdentifier);
    const cardinality = shape.one("cardinality", readCardinality);
    const baseType = shape.maybe("baseType", readBaseType);
    const value = shape.many("value", readValueShape);
    if (identifier === undefined || cardinality === undefined) {
      return undefined;
    }

    checkValues(broken, cardinality, baseType, value);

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
 * @param broken - The rules broken so far.
 * @returns The reader.
 */
const readOutcomeVariable = (broken: Broken) =>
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

    checkValues(broken, cardinality, baseType, value);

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
 * @param broken - The rules broken so far.
 * @returns The variables it holds.
 */
const readVariables = (shape: Shape, broken: Broken): Variables => {
  const responseVariables = shape.many("responseVariables", readResponseVariable(broken));
  const templateVariables = shape.many("templateVariables", readTemplateVariable(broken));
  const outcomeVariables = shape.many("outcomeVariables", readOutcomeVariable(broken));

  return {
    ...(responseVariables === undefined ? {} : { responseVariables }),
    ...(templateVariables === undefined ? {} : { templateVariables }),
    ...(outcomeVariables === undefined ? {} : { outcomeVariables }),
  };
};

/**
 * Whether one variable name appears twice in one result, over its response, template and outcome
 * variables (`resultNameTwice`; CAT reading `cat-engine-outcomes`).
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
 * @param broken - The rules broken so far.
 * @returns The reader.
 */
const readItemResult = (broken: Broken) =>
  object((shape): ItemResult | undefined => {
    const identifier = shape.one("identifier", readQtiIdentifier);
    const sequenceIndex = shape.maybe("sequenceIndex", readNonNegativeInteger);
    const datestamp = shape.one("datestamp", readDatestamp);
    const sessionStatus = shape.one("sessionStatus", termOf(sessionStatusTerms));
    const variables = readVariables(shape, broken);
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
 * @param broken - The rules broken so far.
 * @returns The reader.
 */
const readTestResult = (broken: Broken) =>
  object((shape): TestResult | undefined => {
    const identifier = shape.one("identifier", readQtiIdentifier);
    const datestamp = shape.one("datestamp", readDatestamp);
    const variables = readVariables(shape, broken);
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
 * @param broken - The rules broken so far.
 * @returns The result's clean copy, or `undefined` where it is not of its shape.
 */
const checkAssessmentResult = (
  value: unknown,
  context: SubmitResultsContext,
  staged: ReadonlyArray<string>,
  broken: Broken,
): AssessmentResult | undefined => {
  const result = object((shape): AssessmentResult => {
    const resultContext = shape.maybe("context", readContext);
    const testResult = shape.maybe("testResult", readTestResult(broken));
    const itemResult = shape.many("itemResult", readItemResult(broken));

    return {
      ...(resultContext === undefined ? {} : { context: resultContext }),
      ...(testResult === undefined ? {} : { testResult }),
      ...(itemResult === undefined ? {} : { itemResult }),
    };
  })(value);
  if (result === undefined) {
    return breaks(broken, "resultForm");
  }

  const items = result.itemResult ?? [];
  if (items.some((item) => !context.pool.has(item.identifier))) {
    broken.add("resultItemOutsidePool");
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
    broken.add("resultItemNotStaged");
  }

  const stamps = items.map((item) => {
    const instant = readDateTime(item.datestamp);

    return `${item.identifier} ${String(instant?.seconds)}.${instant?.fraction ?? ""}`;
  });
  if (new Set(stamps).size !== stamps.length) {
    broken.add("resultDatestampTie");
  }

  if (items.some(nameTwice) || (result.testResult !== undefined && nameTwice(result.testResult))) {
    broken.add("resultNameTwice");
  }

  return result;
};

/**
 * A stage an answer returned (IM §7.1.8), checked against the pool and what the session has
 * presented: its identifiers QTI identifiers (`stageItemForm`) of pool items
 * (`stageOutsidePool`), a `stageLength` no greater than the list (`stageLength`), and an effective
 * item (`stageNothingNew`). One listing no item is the session's end where an end may come
 * (`submitResults`, with no `stageLength` above 0) and `stageMissing` where it may not
 * (`createSession`). `itemIdentifiers` and `stageLength` may be null (IG §4.2).
 *
 * @param value - The `nextItems`, present and not null.
 * @param pool - The section's pool items.
 * @param presented - The items the session has presented.
 * @param endAllowed - Whether the answer may end the session.
 * @param broken - The rules broken so far.
 * @returns The stage's clean copy, `"end"` for an end, or `undefined` where a rule is broken.
 */
const checkStage = (
  value: unknown,
  pool: ReadonlySet<string>,
  presented: ReadonlySet<string>,
  endAllowed: boolean,
  broken: Broken,
): NextItemSet | "end" | undefined => {
  if (!Predicate.isReadonlyObject(value)) {
    return breaks(broken, "stageItemForm");
  }

  const identifiers = value["itemIdentifiers"] ?? [];
  const lengthValue = value["stageLength"] ?? undefined;
  const stageLength = readNonNegativeInteger(lengthValue);
  const lengthWrong = lengthValue !== undefined && stageLength === undefined;
  if (lengthWrong) {
    broken.add("stageLength");
  }

  if (!Arr.isArray(identifiers)) {
    return breaks(broken, "stageItemForm");
  }

  if (identifiers.length === 0) {
    if (!endAllowed) {
      return breaks(broken, "stageMissing");
    }

    return lengthWrong || (stageLength ?? 0) > 0 ? breaks(broken, "stageLength") : "end";
  }

  const itemIdentifiers = identifiers.filter(isQtiIdentifier);
  if (itemIdentifiers.length !== identifiers.length) {
    return breaks(broken, "stageItemForm");
  }

  if (itemIdentifiers.some((item) => !pool.has(item))) {
    broken.add("stageOutsidePool");
  }

  if (stageLength !== undefined && stageLength > itemIdentifiers.length) {
    broken.add("stageLength");
  }

  if (effectiveStage(itemIdentifiers, presented).length === 0) {
    broken.add("stageNothingNew");
  }

  if (lengthWrong) {
    return undefined;
  }

  return { itemIdentifiers, ...(stageLength === undefined ? {} : { stageLength }) };
};

/**
 * A `sessionState` an answer returned (IM §7.2.3): a `NormalizedString` (`stateForm`), or none
 * where it is absent or null (IG §3.3, §3.4).
 *
 * @param value - The value.
 * @param broken - The rules broken so far.
 * @returns The state, or `undefined` where it is none or not of its type.
 */
const checkState = (value: unknown, broken: Broken): string | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }

  return isNormalized(value) ? value : breaks(broken, "stateForm");
};

/**
 * A LUID an engine minted and returned: of its form (`luidForm`), and never returned before by the
 * engine, for a section or a session (`luidReused`).
 *
 * @param value - The value.
 * @param context - Whether the engine has returned it before.
 * @param broken - The rules broken so far.
 * @returns The LUID, or `undefined` where a rule is broken.
 */
const checkLuid = (value: unknown, context: LuidContext, broken: Broken): string | undefined => {
  if (!isLuid(value)) {
    return breaks(broken, "luidForm");
  }

  return context.luidTaken(value) ? breaks(broken, "luidReused") : value;
};

/**
 * Check an answer whole: its status, then, for a success, its out parameters.
 *
 * @param raw - The answer.
 * @param readOut - The reader of the operation's out parameters, given them as the answer holds
 *   them; it notes each rule they break.
 * @returns The checked answer.
 */
const checkAnswer = <Out>(
  raw: unknown,
  readOut: (out: unknown, broken: Broken) => Out | undefined,
): Checked<Out> => {
  const status = Predicate.isReadonlyObject(raw) ? readStatusInfo(raw["status"]) : undefined;
  if (status === undefined) {
    return { outcome: "invalid", rule: "statusTerm" };
  }

  const outcome = outcomeOf(status);
  if (outcome === undefined) {
    return { outcome: "invalid", rule: "statusPair", status };
  }

  if (outcome === "failure" || outcome === "unknownobject") {
    return { outcome, status };
  }

  const broken: Broken = new Set();
  const out = readOut(Predicate.isReadonlyObject(raw) ? raw["out"] : undefined, broken);
  const rule = firstBroken(broken);
  if (rule !== undefined || out === undefined) {
    return { outcome: "invalid", rule: rule ?? "outMissing", status };
  }

  return { out, outcome, status };
};

/**
 * An operation's out parameters as an object, noting `outMissing` where they are none.
 *
 * @param out - The out parameters as the answer holds them.
 * @param broken - The rules broken so far.
 * @returns The object, or `undefined` where the answer holds none.
 */
const outObject = (out: unknown, broken: Broken): Fields | undefined =>
  Predicate.isReadonlyObject(out) ? out : breaks(broken, "outMissing");

/**
 * An out parameter the operation requires (`outMissing`), absent or null.
 *
 * @param value - The parameter as the answer holds it.
 * @param broken - The rules broken so far.
 * @returns The parameter, or `undefined` where it is missing.
 */
const required = (value: unknown, broken: Broken): unknown => value ?? breaks(broken, "outMissing");

/**
 * Check `createSection`'s answer (IM §5.2.1): a success returns a `sectionIdentifier`, a LUID the
 * engine never returned before.
 *
 * @param raw - The answer.
 * @param context - Whether the engine returned an identifier before.
 * @returns The checked answer.
 */
export const checkCreateSection = (raw: unknown, context: LuidContext): Checked<CreateSectionOut> =>
  checkAnswer(raw, (out, broken) => {
    const fields = outObject(out, broken) ?? {};
    const value = required(fields["sectionIdentifier"], broken);
    const sectionIdentifier = value === undefined ? undefined : checkLuid(value, context, broken);

    return sectionIdentifier === undefined ? undefined : { sectionIdentifier };
  });

/**
 * Check `getSection`'s answer (IM §5.2.2): a success returns the engine's `items`, a set of QTI
 * identifiers (`itemSetForm`), and its `section`, of its shape (`sectionForm`).
 *
 * @param raw - The answer.
 * @returns The checked answer.
 */
export const checkGetSection = (raw: unknown): Checked<GetSectionOut> =>
  checkAnswer(raw, (out, broken) => {
    const fields = outObject(out, broken) ?? {};
    const itemsValue = required(fields["items"], broken);
    const sectionValue = required(fields["section"], broken);
    const items =
      itemsValue === undefined
        ? undefined
        : (readItemSet(itemsValue) ?? breaks(broken, "itemSetForm"));
    const section =
      sectionValue === undefined
        ? undefined
        : (readSection(sectionValue) ?? breaks(broken, "sectionForm"));

    return items === undefined || section === undefined ? undefined : { items, section };
  });

/**
 * Check `endSection`'s answer (IM §5.2.3): no out parameter.
 *
 * @param raw - The answer.
 * @returns The checked answer.
 */
export const checkEndSection = (raw: unknown): Checked<NoOut> => checkAnswer(raw, () => ({}));

/**
 * Check `createSession`'s answer (IM §5.3.1; CAT readings `cat-all-parameters`,
 * `cat-session-end`): a success returns a `sessionIdentifier`, a LUID the engine never returned
 * before, and a first stage of at least one item, and may return a `sessionState`.
 *
 * @param raw - The answer.
 * @param context - Whether the engine returned an identifier before, and the pool.
 * @returns The checked answer.
 */
export const checkCreateSession = (
  raw: unknown,
  context: CreateSessionContext,
): Checked<CreateSessionOut> =>
  checkAnswer(raw, (out, broken) => {
    const fields = outObject(out, broken) ?? {};
    const identifierValue = required(fields["sessionIdentifier"], broken);
    const stageValue = required(fields["nextItems"], broken);
    const sessionIdentifier =
      identifierValue === undefined ? undefined : checkLuid(identifierValue, context, broken);
    const stage =
      stageValue === undefined
        ? undefined
        : checkStage(stageValue, context.pool, new Set(), false, broken);
    const sessionState = checkState(fields["sessionState"], broken);

    return sessionIdentifier === undefined || stage === undefined || stage === "end"
      ? undefined
      : {
          nextItems: stage,
          sessionIdentifier,
          ...(sessionState === undefined ? {} : { sessionState }),
        };
  });

/**
 * Check `submitResults`' answer (IM §5.3.3; CAT readings `cat-all-parameters`, `cat-session-end`,
 * `cat-engine-outcomes`): a success may return a next stage, an `AssessmentResult` and a
 * `sessionState`, and so may return no out parameter at all, absent or null. An absent or null
 * `nextItems`, or one of the IG's end forms, ends the session,
 * and then a non-empty `sessionState` is `stateAtEnd`; the clean copy of an end has no `nextItems`
 * and no `sessionState`.
 *
 * @param raw - The answer.
 * @param context - The pool, and the session's presented and staged items.
 * @returns The checked answer.
 */
export const checkSubmitResults = (
  raw: unknown,
  context: SubmitResultsContext,
): Checked<SubmitResultsOut> =>
  checkAnswer(raw, (out, broken) => {
    const fields = outObject(out ?? {}, broken) ?? {};
    const stageValue = fields["nextItems"] ?? undefined;
    const stage =
      stageValue === undefined
        ? "end"
        : checkStage(stageValue, context.pool, context.presented, true, broken);
    const sessionState = checkState(fields["sessionState"], broken);
    if (stage === "end" && sessionState !== undefined && sessionState !== "") {
      broken.add("stateAtEnd");
    }

    const resultValue = fields["assessmentResult"] ?? undefined;
    const assessmentResult =
      resultValue === undefined
        ? undefined
        : checkAssessmentResult(
            resultValue,
            context,
            stage === "end" || stage === undefined ? [] : stage.itemIdentifiers,
            broken,
          );
    return stage === undefined
      ? undefined
      : {
          ...(stage === "end" ? {} : { nextItems: stage }),
          ...(assessmentResult === undefined ? {} : { assessmentResult }),
          ...(stage === "end" || sessionState === undefined ? {} : { sessionState }),
        };
  });

/**
 * Check `endSession`'s answer (IM §5.3.2): no out parameter.
 *
 * @param raw - The answer.
 * @returns The checked answer.
 */
export const checkEndSession = (raw: unknown): Checked<NoOut> => checkAnswer(raw, () => ({}));

/**
 * The LUID an answer returns, where it holds one of its form, for the caller to look up before it
 * checks the answer ({@link LuidContext}).
 *
 * @param raw - The answer.
 * @param key - The out parameter: `sectionIdentifier` of `createSection`, `sessionIdentifier` of
 *   `createSession`.
 * @returns The LUID, or `undefined` where the answer holds none of its form.
 */
export const returnedLuid = (
  raw: unknown,
  key: "sectionIdentifier" | "sessionIdentifier",
): string | undefined => {
  const out = Predicate.isReadonlyObject(raw) ? raw["out"] : undefined;
  const luid = Predicate.isReadonlyObject(out) ? out[key] : undefined;

  return isLuid(luid) ? luid : undefined;
};
