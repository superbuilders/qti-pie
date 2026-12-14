/**
 * The QTI 3 implementation guide's Appendix C JSON binding, both ways: {@link toPciJson} writes a
 * plate value as the JSON a portable custom interaction's `boundTo`, `templateVariables` and
 * `contextVariables` carry, and {@link fromPciJson} reads the JSON its `getResponse()` returns as a
 * value of a declared base type and cardinality, or refuses it with a typed reason and the path at
 * fault.
 *
 * The frame host's island is its caller: it writes the response's value as the PCI's `boundTo`
 * through {@link toPciJson} (`#plate/ui/portable-custom/portable-custom.tsx`), and reads each
 * change the frame relays through {@link fromPciJson} (`#plate/ui/portable-custom/host.ts`).
 *
 * A page loads what an island imports, so it value-imports from `effect` only `Option` and
 * `Result`, never `Schema`, and no server module.
 * {@link fromPciJson} takes parsed JSON, never text, so it never calls `JSON.parse` on untrusted
 * input. It reads only the keys the binding names, along the declared path, so an object of any
 * size or depth below them, or one that refers to itself, costs nothing.
 *
 * The binding leaves some choices, and plate's value model differs from it in some places. This
 * module fixes each by the name the issue gives it:
 *
 * - **J1** A QTI 3 `duration` is a number of seconds. It is written `PT<seconds>S`, the seconds as
 *   processing's `writeValue` writes a float, and a negative one `-PT<seconds>S`, the sign before
 *   the `P` as `xs:duration` and ISO 8601 put it; it is read from the ISO 8601 day-time form
 *   (`PnDTnHnMnS`, each part optional, a fraction allowed on the seconds alone) and from weeks
 *   (`PnW`), each with a leading `-`. Years and months (`Y`, and `M` before `T`) are no fixed
 *   number of seconds, so they are refused as `duration-calendar`. The seconds-only form
 *   `PT<seconds>S` is read in the lexical forms `writeValue` writes, `INF`, `NaN` and an exponent
 *   included, so every duration written reads back. A sign inside the time part (`PT-5S`) is no
 *   duration.
 * - **J2** `intOrIdentifier` is not a QTI 3 base type, so a declaration of it cannot occur, and JSON
 *   that carries it is refused as `base-type-mismatch`.
 * - **J3** Appendix C writes a `file` as `{ "data", "mime", "name" }`, its octets in `data`. A file
 *   value holds no octets: its digest names them in the host's store, which no PCI reaches. So the
 *   binding carries no file ({@link PciBaseType}): a PCI binds no response of base type `file`
 *   (portable-custom's binding refuses one, `#plate/interactions/portable-custom.ts`), JSON keyed
 *   `file` names no base type a PCI's declaration holds and is refused as `base-type-mismatch`, as
 *   an unknown name is, and {@link toPciJson} takes a {@link PciValue}, which holds no file to
 *   write.
 * - **J4** `undefined` and every NULL form read as NULL: a `base` of `null`, a `list` of `null` or of
 *   an empty array, and a `record` of `null` or of an empty array. A NULL value is written as its
 *   cardinality's NULL form: `base`, `list` or `record`, each `null`.
 * - **J5** A field of a record whose base is NULL is no field, since the value model has no NULL
 *   field. An empty `string` or `uri` is NULL, so a field that holds one is dropped too. A record's
 *   fields are kept as processing's `recordOf` keeps them, sorted by name.
 * - **J6** JSON of another base type than the declared one, or a `base` for a `list` declaration or
 *   the reverse, is refused (`base-type-mismatch`, `cardinality-mismatch`). A NULL form of another
 *   cardinality is a mismatch too. A JSON integer is a double, so an integer or a point coordinate
 *   that is not a safe integer is refused as `number-unsafe`: the reader takes parsed JSON, and a
 *   digit string past the safe range has already lost its digits by then.
 *
 * A value read is one the session codec accepts: an identifier and a record's field name are
 * NCNames, text holds only characters XML can carry, and a container holds no NULL. A float is any
 * JavaScript number, so `NaN` and the infinities, which JSON text cannot carry and a structured
 * clone can, read as floats. An empty `string` or `uri` is NULL (QTI 3.0.1 information model
 * §2.2.2: "empty strings are always treated as NULL values").
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import { regex } from "arkregex";
import { isNcName } from "@qti-pie/crust/regex/xml.ts";
import { Array as Arr, Option, Result } from "effect";
import {
  baseTypes,
  nullOf,
  recordOf,
  single,
  textOf,
  textValue,
} from "@qti-pie/processing/value.ts";
import { readValue, writeValue } from "@qti-pie/processing/lexical.ts";
import type { Writable } from "@qti-pie/processing/lexical.ts";
import type {
  BaseType,
  Container,
  ContainerCardinality,
  ContainerOf,
  NonEmpty,
  Null,
  RecordField,
  RecordValue,
  Scalars,
  SingleOf,
  Text,
  Value,
} from "@qti-pie/processing/value.ts";
import { fromSingles, isXmlText, writable } from "#plate/model/values.ts";

/**
 * A base type Appendix C's binding carries: every QTI base type but `file`, whose JSON holds the
 * octets no file value holds (J3).
 */
export type PciBaseType = Exclude<BaseType, "file">;

/**
 * The base types the binding carries ({@link PciBaseType}), in processing's order: the list a
 * PCI's response declaration is bound against and JSON's base type key is read against.
 */
export const pciBaseTypes: readonly PciBaseType[] = baseTypes.filter(
  (base): base is PciBaseType => base !== "file",
);

/**
 * A container of a base type the binding carries: no file.
 */
type PciContainer = Exclude<
  Container,
  ContainerOf<"file", "multiple"> | ContainerOf<"file", "ordered">
>;

/**
 * A record whose fields are each of a base type the binding carries: no file field.
 */
interface PciRecord {
  readonly fields: NonEmpty<{ readonly name: string; readonly value: Writable }>;
  readonly kind: "record";
}

/**
 * A value the binding writes: NULL, or a single, a container or a record of the base types it
 * carries ({@link PciBaseType}), so no file anywhere in it (J3).
 */
export type PciValue = Null | Writable | PciContainer | PciRecord;

/**
 * Read a value as one the binding writes: itself where it holds no file, none where it does. A
 * PCI binds no file response, and no default, template value or JSON it reads holds a file, so a
 * PCI's response holds none; a value that does is a broken contract its island dies on.
 *
 * @param value The value.
 * @returns The value as a {@link PciValue}, none where a file stands in it.
 */
export const pciValueOf = (value: Value): Option.Option<PciValue> => {
  switch (value.kind) {
    case "null": {
      return Option.some(value);
    }
    case "single":
    case "multiple":
    case "ordered": {
      return value.base === "file" ? Option.none() : Option.some(value);
    }
    case "record": {
      const fields = value.fields.flatMap(({ name, value: field }) =>
        writable(field).map((member) => ({ name, value: member })),
      );

      return Arr.isReadonlyArrayNonEmpty(fields) && fields.length === value.fields.length
        ? Option.some({ fields, kind: "record" })
        : Option.none();
    }
  }
};

/**
 * What Appendix C's `base` and `list` carry under each base type's name: a boolean, a number, a
 * string, or a pair of numbers (a `point`) or of strings (`pair`, `directedPair`); a duration is
 * its ISO 8601 text (J1).
 */
export interface PciJsonPayloads {
  readonly boolean: boolean;
  readonly directedPair: readonly [string, string];
  readonly duration: string;
  readonly float: number;
  readonly identifier: string;
  readonly integer: number;
  readonly pair: readonly [string, string];
  readonly point: readonly [number, number];
  readonly string: string;
  readonly uri: string;
}

/**
 * One value keyed by its base type, `{ "integer": 3 }`: exactly one key, a base type the binding
 * carries, over the payload Appendix C gives it.
 *
 * @template B The base types it may be of.
 */
export type PciJsonBase<B extends PciBaseType = PciBaseType> = {
  readonly [P in B]: { readonly [K in P]: PciJsonPayloads[P] };
}[B];

/**
 * A list keyed by its elements' base type, `{ "identifier": ["A"] }`: exactly one key, a base type
 * the binding carries, over an array of the payload Appendix C gives it.
 *
 * @template B The base types it may be of.
 */
export type PciJsonList<B extends PciBaseType = PciBaseType> = {
  readonly [P in B]: { readonly [K in P]: readonly PciJsonPayloads[P][] };
}[B];

/**
 * A JSON value of the Appendix C binding, as {@link toPciJson} writes it: a `base`, a `list` or a
 * `record` object.
 *
 * `base` is NULL or one value keyed by its base type, `{ "base": { "integer": 3 } }`. `list` is
 * NULL or one array keyed by the base type of its elements, `{ "list": { "identifier": ["A"] } }`;
 * it serves `multiple` and `ordered` alike, which the response declaration tells apart. `record`
 * is NULL or its fields, each a `name` and a `base`; a field holds a value, since a NULL field is
 * no field (J5).
 *
 * Numbers are JSON numbers: a non-finite float has none, so one written here is a JavaScript
 * number that `JSON.stringify` writes as `null`, and survives only a structured clone.
 */
export type PciJson =
  | { readonly base: null | PciJsonBase }
  | { readonly list: null | PciJsonList }
  | {
      readonly record: null | readonly { readonly base: PciJsonBase; readonly name: string }[];
    };

/**
 * Why JSON does not fit its declaration, and what to change.
 *
 * - `base-type-mismatch`: the JSON names a base type the declaration cannot hold, `intOrIdentifier`,
 *   `file` and an unknown name included (J2, J3, J6); name the declared base type.
 * - `cardinality-mismatch`: the JSON is a `base`, `list` or `record` of another cardinality than the
 *   declaration (J6); use the object the declared cardinality takes.
 * - `duration-calendar`: a duration with years or months (J1); write it in days, hours, minutes and
 *   seconds, or in weeks.
 * - `malformed`: the JSON is not Appendix C's form, or a value is outside its base type's lexical
 *   space: a missing or extra key, text XML cannot carry, an identifier that is no NCName, a NULL
 *   inside a list, a field named twice.
 * - `number-unsafe`: an integer or a point coordinate is not a safe integer (J6); write a whole
 *   number from -(2^53 - 1) to 2^53 - 1.
 */
type PciJsonRefusalReason =
  | "base-type-mismatch"
  | "cardinality-mismatch"
  | "duration-calendar"
  | "malformed"
  | "number-unsafe";

/**
 * Why a JSON value does not fit its declaration: the reason and the JSON path at fault.
 *
 * `path` is JSONPath's dot form from the root `$`: `$.base.integer`, `$.list.identifier[1]`,
 * `$.record[0].name`. A key that is not an identifier is written `["key"]`, quoted as JSON.
 */
export interface PciJsonRefused {
  readonly reason: PciJsonRefusalReason;
  readonly path: string;
}

/**
 * The declaration of a record response, which has no base type of its own.
 */
interface PciJsonRecordDeclared {
  readonly cardinality: "record";
}

/**
 * The declaration of a response that holds values of a modelled base type.
 */
interface PciJsonValueDeclared {
  readonly baseType: PciBaseType;
  readonly cardinality: "single" | ContainerCardinality;
}

/**
 * The response declaration {@link fromPciJson} reads against.
 */
export type PciJsonDeclared = PciJsonRecordDeclared | PciJsonValueDeclared;

/**
 * A reading's outcome: what it read, or the refusal that stopped it.
 */
type Read<A> = Result.Result<A, PciJsonRefused>;

/**
 * Write a duration's seconds as ISO 8601 text (J1): `PT<seconds>S`, the seconds as `writeValue`
 * writes a float, and `-PT<seconds>S` for a negative one.
 *
 * @param seconds The duration.
 * @returns Its text.
 */
const durationText = (seconds: number): string => {
  const written = writeValue(single("duration", seconds));

  return written.startsWith("-") ? `-PT${written.slice(1)}S` : `PT${written}S`;
};

/**
 * Write each base type's scalar as one value keyed by its base type. An integer past the safe
 * range is written as its nearest double, since a JSON number is a double and the value model has
 * no other spelling; {@link fromPciJson} refuses it as `number-unsafe`.
 */
const bases: {
  readonly [B in PciBaseType]: (value: Scalars[B]) => PciJsonBase<B>;
} = {
  boolean: (value) => ({ boolean: value }),
  directedPair: (value) => ({ directedPair: [value.source, value.target] }),
  duration: (value) => ({ duration: durationText(value) }),
  float: (value) => ({ float: value }),
  identifier: (value) => ({ identifier: value }),
  integer: (value) => ({ integer: Number(value) }),
  pair: (value) => ({ pair: [value.first, value.second] }),
  point: (value) => ({ point: [Number(value.x), Number(value.y)] }),
  string: (value) => ({ string: value }),
  uri: (value) => ({ uri: value }),
};

/**
 * Write each base type's scalars as one list keyed by their base type, each as {@link bases} writes
 * it.
 */
const lists: {
  readonly [B in PciBaseType]: (values: readonly Scalars[B][]) => PciJsonList<B>;
} = {
  boolean: (values) => ({ boolean: values }),
  directedPair: (values) => ({
    directedPair: values.map((value) => [value.source, value.target] as const),
  }),
  duration: (values) => ({ duration: values.map(durationText) }),
  float: (values) => ({ float: values }),
  identifier: (values) => ({ identifier: values }),
  integer: (values) => ({ integer: values.map(Number) }),
  pair: (values) => ({ pair: values.map((value) => [value.first, value.second] as const) }),
  point: (values) => ({
    point: values.map((value) => [Number(value.x), Number(value.y)] as const),
  }),
  string: (values) => ({ string: values }),
  uri: (values) => ({ uri: values }),
};

/**
 * Write a single value keyed by its base type.
 *
 * @param member The value.
 * @returns `{ "<baseType>": payload }`.
 */
const baseOf = <B extends PciBaseType>(member: SingleOf<B>): PciJsonBase<B> =>
  bases[member.base](member.value);

/**
 * Write a container's values as a list keyed by their base type.
 *
 * @param values The container.
 * @returns `{ "<baseType>": [payload, ...] }`.
 */
const listOf = <B extends PciBaseType>(values: {
  readonly base: B;
  readonly values: readonly Scalars[B][];
}): PciJsonList<B> => lists[values.base](values.values);

/**
 * Write NULL as its cardinality's NULL form (J4).
 *
 * @param value The NULL.
 * @returns `base`, `list` or `record` of `null`.
 */
const nullJson = (value: Null): PciJson => {
  switch (value.type.cardinality) {
    case "single": {
      return { base: null };
    }
    case "multiple":
    case "ordered": {
      return { list: null };
    }
    case "record": {
      return { record: null };
    }
  }
};

/**
 * Write a plate value as Appendix C JSON (J1, J4).
 *
 * A NULL value is written as its cardinality's NULL form (J4): `base` of `null` for `single`,
 * `list` of `null` for `multiple` and `ordered`, and `record` of `null` for a record. `multiple`
 * and `ordered` write the same `list`, which the response declaration tells apart.
 *
 * The JSON is a tree of plain objects and arrays that `JSON.stringify` writes and `postMessage`
 * clones, but for the numbers JSON has none of: a float or duration of `INF`, `-INF` or `NaN`, and
 * an integer past the safe range, which is written as its nearest double.
 *
 * @param value The value of a response, a template variable or a context variable, of the base
 *   types the binding carries, so no file (J3). Its values are of its base type, as
 *   `ValueSchema` requires.
 * @returns The JSON that {@link fromPciJson} reads back to `value` under the same declaration,
 *   with the exceptions above.
 */
export const toPciJson = (value: PciValue): PciJson => {
  switch (value.kind) {
    case "null": {
      return nullJson(value);
    }
    case "record": {
      return {
        record: value.fields.map(({ name, value: field }) => ({ base: baseOf(field), name })),
      };
    }
    case "single": {
      return { base: baseOf(value) };
    }
    case "multiple":
    case "ordered": {
      return { list: listOf(value) };
    }
  }
};

/**
 * A keyed object of parsed JSON.
 */
interface JsonObject {
  readonly [key: string]: unknown;
}

/**
 * The JSON that names one base type: that base type, the payload under its key, and the payload's
 * path.
 */
interface Typed {
  readonly baseType: PciBaseType;
  readonly path: string;
  readonly payload: unknown;
}

/**
 * Report whether a node is a boolean.
 *
 * @param node The node.
 * @returns Whether it is.
 */
const isBoolean = (node: unknown): node is boolean => typeof node === "boolean";

/**
 * Report whether a node is a number.
 *
 * @param node The node.
 * @returns Whether it is, any double included.
 */
const isNumber = (node: unknown): node is number => typeof node === "number";

/**
 * Report whether a node is a string.
 *
 * @param node The node.
 * @returns Whether it is.
 */
const isString = (node: unknown): node is string => typeof node === "string";

/**
 * Report whether a node is a keyed object: not null, not an array.
 *
 * @param node The node.
 * @returns Whether it is a {@link JsonObject}.
 */
const isObject = (node: unknown): node is JsonObject =>
  typeof node === "object" && node !== null && !Array.isArray(node);

/**
 * Report whether a node is an array.
 *
 * @param node The node.
 * @returns Whether it is.
 */
const isList = (node: unknown): node is readonly unknown[] => Array.isArray(node);

/**
 * Refuse JSON.
 *
 * @param reason Why it does not fit.
 * @param path The JSON path at fault.
 * @returns A failed reading.
 */
const refuse = (reason: PciJsonRefusalReason, path: string): Result.Result<never, PciJsonRefused> =>
  Result.fail({ path, reason });

/**
 * A key a path writes after a dot: an ASCII identifier.
 */
const dotKey = regex("^[A-Za-z_][A-Za-z0-9_]*$", "u");

/**
 * Extend a path by an object key.
 *
 * @param path The path to the object.
 * @param key The key.
 * @returns `path.key`, or `path["key"]` for a key that is no identifier.
 */
const member = (path: string, key: string): string =>
  dotKey.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;

/**
 * Extend a path by an array index.
 *
 * @param path The path to the array.
 * @param index The element's index.
 * @returns `path[index]`.
 */
const element = (path: string, index: number): string => `${path}[${String(index)}]`;

/**
 * Read a key an object holds itself, never one it inherits.
 *
 * @param object The object.
 * @param key The key.
 * @returns The node under the key, or undefined when the object has no such own key.
 */
const own = (object: JsonObject, key: string) =>
  Object.hasOwn(object, key) ? object[key] : undefined;

/**
 * Read the one key of an object that names a base type, which JSON puts around a value.
 *
 * @param container The `base` or `list` object, or a record field's `base`.
 * @param path The container's path.
 * @returns The base type, its payload and the payload's path. `malformed` when the container is not
 *   an object with exactly one key, and `base-type-mismatch` for any key that is no base type a
 *   PCI's declaration holds, `intOrIdentifier` and `file` included (J2, J3).
 */
const readTyped = (container: unknown, path: string): Read<Typed> => {
  if (!isObject(container)) {
    return refuse("malformed", path);
  }

  const keys = Object.keys(container);
  const [key] = keys;

  if (key === undefined || keys.length !== 1) {
    return refuse("malformed", path);
  }

  const at = member(path, key);

  return Option.match(Option.fromUndefinedOr(pciBaseTypes.find((base) => base === key)), {
    onNone: () => refuse("base-type-mismatch", at),
    onSome: (baseType) => Result.succeed({ baseType, path: at, payload: container[key] }),
  });
};

/**
 * Require JSON's base type to be the declared one (J6).
 *
 * @param typed The JSON's base type.
 * @param declared The declared base type.
 * @returns `typed`, or `base-type-mismatch` at its key.
 */
const declaredOnly = (typed: Typed, declared: PciBaseType): Read<Typed> =>
  typed.baseType === declared ? Result.succeed(typed) : refuse("base-type-mismatch", typed.path);

/**
 * Read a JSON integer as the exact integer it names.
 *
 * @param payload The node.
 * @param path Its path.
 * @returns The integer; `malformed` for a node that is no number, and `number-unsafe` for a number
 *   that is not a safe integer (J6).
 */
const readSafeInteger = (payload: unknown, path: string): Read<bigint> => {
  if (!isNumber(payload)) {
    return refuse("malformed", path);
  }

  return Number.isSafeInteger(payload)
    ? Result.succeed(BigInt(payload))
    : refuse("number-unsafe", path);
};

/**
 * Read JSON text that XML can carry as a text value, NULL when empty (§2.2.2).
 *
 * @param base `string` or `uri`.
 * @param payload The node.
 * @param path Its path.
 * @returns The value, none for empty text, or `malformed` for a node that is no string or holds a
 *   character XML cannot carry, which the session codec refuses too.
 */
const readText = (
  base: "string" | "uri",
  payload: unknown,
  path: string,
): Read<Option.Option<Writable>> => {
  if (!isString(payload) || !isXmlText(payload)) {
    return refuse("malformed", path);
  }

  const value = textValue(base, payload);

  return Result.succeed(value.kind === "null" ? Option.none() : Option.some(value));
};

/**
 * Read a JSON string as an identifier.
 *
 * @param payload The node.
 * @param path Its path.
 * @returns The identifier, or `malformed` for a node that is no string or no NCName.
 */
const readIdentifier = (payload: unknown, path: string): Read<Text> => {
  const identifier = isString(payload) ? textOf(payload) : undefined;

  return identifier !== undefined && isNcName(identifier)
    ? Result.succeed(identifier)
    : refuse("malformed", path);
};

/**
 * Read a JSON array of exactly two elements, each by one reader.
 *
 * @param payload The node.
 * @param path Its path.
 * @param readElement How to read each element.
 * @returns The two elements in written order, or `malformed` at the array when it is not two long,
 *   or the element's own refusal at its index.
 */
const readTwo = <A>(
  payload: unknown,
  path: string,
  readElement: (node: unknown, at: string) => Read<A>,
): Read<readonly [A, A]> => {
  if (!isList(payload) || payload.length !== 2) {
    return refuse("malformed", path);
  }

  return Result.flatMap(readElement(payload[0], element(path, 0)), (first) =>
    Result.map(readElement(payload[1], element(path, 1)), (second): readonly [A, A] => [
      first,
      second,
    ]),
  );
};

/**
 * Present a value read: not NULL.
 *
 * @param value The value.
 * @returns A successful reading that holds it.
 */
const found = (value: Writable): Read<Option.Option<Writable>> => Result.succeedSome(value);

/**
 * Read a pair or a directed pair: two identifiers, kept in written order, the source first.
 *
 * @param baseType Which of the two to read.
 * @param payload The node.
 * @param path Its path.
 * @returns The value, or the reason the node is not two NCNames.
 */
const readPair = (
  baseType: "directedPair" | "pair",
  payload: unknown,
  path: string,
): Read<Option.Option<Writable>> =>
  Result.flatMap(readTwo(payload, path, readIdentifier), ([first, second]) =>
    found(
      baseType === "pair"
        ? single("pair", { first, second })
        : single("directedPair", { source: first, target: second }),
    ),
  );

/**
 * The seconds-only duration `PT<seconds>S` as {@link toPciJson} writes it: the lexical forms
 * `writeValue` writes a float in, a decimal, a lowercase exponent, `INF` and `NaN`, and a negative
 * one's sign before the `P`. Read through the value model's own lexical reading, so a duration
 * reads as a float does.
 */
const writtenSeconds = regex(
  "^(?<sign>-?)PT(?<seconds>[0-9]+(?:\\.[0-9]+)?(?:e[+-]?[0-9]+)?|INF|NaN)S$",
  "u",
);

/**
 * The ISO 8601 day-time duration, or weeks alone: `PnDTnHnMnS`, each part optional but one, `T`
 * only before a time part, a fraction on the seconds alone; `PnW`; each negative with a `-` before
 * the `P`.
 */
const dayTime = regex(
  "^(?<sign>-)?P(?=[0-9]|T[0-9])(?:(?<weeks>[0-9]+)W|(?:(?<days>[0-9]+)D)?(?:T(?=[0-9])(?:(?<hours>[0-9]+)H)?(?:(?<minutes>[0-9]+)M)?(?:(?<seconds>[0-9]+(?:\\.[0-9]+)?)S)?)?)$",
  "u",
);

/**
 * An ISO 8601 duration in the same form with years or months, which no fixed number of seconds
 * names. `years` or `months` is present when it has them.
 */
const calendar = regex(
  "^-?P(?=[0-9])(?:(?<years>[0-9]+)Y)?(?:(?<months>[0-9]+)M)?(?:[0-9]+D)?(?:T(?=[0-9])(?:[0-9]+H)?(?:[0-9]+M)?(?:[0-9]+(?:\\.[0-9]+)?S)?)?$",
  "u",
);

/**
 * The seconds each part of {@link dayTime} stands for, by its group name.
 */
const secondsPerPart: readonly (readonly [part: string, seconds: number])[] = [
  ["weeks", 604_800],
  ["days", 86_400],
  ["hours", 3600],
  ["minutes", 60],
  ["seconds", 1],
];

/**
 * Add up the parts of a day-time duration.
 *
 * @param groups The named groups of {@link dayTime}.
 * @returns The seconds. A sum past the largest finite double is the largest finite double, as
 *   reading `double-overflow` reads a literal there for a float or duration.
 */
const durationSeconds = (groups: Readonly<Record<string, string | undefined>>): number => {
  const seconds = secondsPerPart.reduce(
    (sum, [part, size]) => sum + Number(groups[part] ?? "0") * size,
    0,
  );

  return Number.isFinite(seconds) ? seconds : Number.MAX_VALUE;
};

/**
 * Read a JSON ISO 8601 duration as a number of seconds (J1).
 *
 * @param payload The node.
 * @param path Its path.
 * @returns The duration; `duration-calendar` for years or months, and `malformed` for a node that
 *   is no string or no duration of the forms the module documents.
 */
const readDuration = (payload: unknown, path: string): Read<Option.Option<Writable>> => {
  if (!isString(payload)) {
    return refuse("malformed", path);
  }

  const secondsForm = writtenSeconds.exec(payload)?.groups;

  if (secondsForm !== undefined) {
    const read = readValue("duration", `${secondsForm.sign}${secondsForm.seconds}`);

    return read.kind === "read" && read.value.kind === "single" && read.value.base === "duration"
      ? found(read.value)
      : refuse("malformed", path);
  }

  const groups = dayTime.exec(payload)?.groups;

  if (groups !== undefined) {
    const seconds = durationSeconds(groups);

    return found(single("duration", groups.sign === undefined ? seconds : 0 - seconds));
  }

  const calendared = calendar.exec(payload)?.groups;

  return calendared?.years === undefined && calendared?.months === undefined
    ? refuse("malformed", path)
    : refuse("duration-calendar", path);
};

/**
 * Read a node as a value of each base type the binding carries: the value, or none for NULL,
 * which only an empty `string` or `uri` is. Each is JSON's own type for it, Appendix C's table: a
 * boolean, an integer, a number, a string, `[x, y]`, `["a", "b"]` and an ISO 8601 duration string.
 */
const readers = {
  boolean: (payload: unknown, path: string): Read<Option.Option<Writable>> =>
    isBoolean(payload) ? found(single("boolean", payload)) : refuse("malformed", path),
  directedPair: (payload: unknown, path: string): Read<Option.Option<Writable>> =>
    readPair("directedPair", payload, path),
  duration: readDuration,
  float: (payload: unknown, path: string): Read<Option.Option<Writable>> =>
    isNumber(payload) ? found(single("float", payload)) : refuse("malformed", path),
  identifier: (payload: unknown, path: string): Read<Option.Option<Writable>> =>
    Result.flatMap(readIdentifier(payload, path), (value) => found(single("identifier", value))),
  integer: (payload: unknown, path: string): Read<Option.Option<Writable>> =>
    Result.flatMap(readSafeInteger(payload, path), (value) => found(single("integer", value))),
  pair: (payload: unknown, path: string): Read<Option.Option<Writable>> =>
    readPair("pair", payload, path),
  point: (payload: unknown, path: string): Read<Option.Option<Writable>> =>
    Result.flatMap(readTwo(payload, path, readSafeInteger), ([x, y]) =>
      found(single("point", { x, y })),
    ),
  string: (payload: unknown, path: string): Read<Option.Option<Writable>> =>
    readText("string", payload, path),
  uri: (payload: unknown, path: string): Read<Option.Option<Writable>> =>
    readText("uri", payload, path),
} as const satisfies Record<
  PciBaseType,
  (payload: unknown, path: string) => Read<Option.Option<Writable>>
>;

/**
 * Read a `base`: NULL, or one value keyed by the declared base type.
 *
 * @param container The `base`'s node.
 * @param declared The declaration, of cardinality `single`.
 * @param path The container's path.
 * @returns A single value, NULL for `null` and for an empty `string`.
 */
const readBase = (container: unknown, declared: PciJsonValueDeclared, path: string): Read<Value> =>
  container === null
    ? Result.succeed(nullOf({ base: declared.baseType, cardinality: declared.cardinality }))
    : readTyped(container, path).pipe(
        Result.flatMap((typed) => declaredOnly(typed, declared.baseType)),
        Result.flatMap((typed) => readers[typed.baseType](typed.payload, typed.path)),
        Result.map((read) =>
          fromSingles(declared.baseType, declared.cardinality, Option.toArray(read)),
        ),
      );

/**
 * Read each element of a list, none of which may be NULL: a container holds values only.
 *
 * @param baseType The elements' base type.
 * @param items The array's elements. A hole of a sparse array, which a structured clone keeps, is
 *   read as `undefined`, so it is `malformed` where it stands.
 * @param path The array's path.
 * @returns The values in order, or the first refusal.
 */
const readElements = (
  baseType: PciBaseType,
  items: readonly unknown[],
  path: string,
): Read<readonly Writable[]> =>
  Result.all(
    Array.from(items, (item, index): Read<Writable> =>
      Result.flatMap(readers[baseType](item, element(path, index)), (read) =>
        Option.isSome(read)
          ? Result.succeed(read.value)
          : refuse("malformed", element(path, index)),
      ),
    ),
  );

/**
 * Read a `list`: NULL, or one array keyed by the declared base type.
 *
 * @param container The `list`'s node.
 * @param declared The declaration, of cardinality `multiple` or `ordered`.
 * @param path The container's path.
 * @returns A container of the declared cardinality; an empty array is NULL.
 */
const readList = (container: unknown, declared: PciJsonValueDeclared, path: string): Read<Value> =>
  container === null
    ? Result.succeed(nullOf({ base: declared.baseType, cardinality: declared.cardinality }))
    : readTyped(container, path).pipe(
        Result.flatMap((typed) => declaredOnly(typed, declared.baseType)),
        Result.flatMap((typed) =>
          isList(typed.payload)
            ? readElements(typed.baseType, typed.payload, typed.path)
            : refuse("malformed", typed.path),
        ),
        Result.map((values) => fromSingles(declared.baseType, declared.cardinality, values)),
      );

/**
 * Read one entry of a `record`: its name and its `base`.
 *
 * @param entry The entry's node.
 * @param path The entry's path.
 * @param seen The names the earlier entries gave, which this entry's joins.
 * @returns The field, or none when its `base` is NULL (J5). `malformed` for an entry that is no
 *   object with a `name` and a `base` and nothing else, a name that is no NCName or that an
 *   earlier entry gave, or a `base` that is no object; a field's base type is any the binding
 *   carries.
 */
const readEntry = (
  entry: unknown,
  path: string,
  seen: Set<string>,
): Read<Option.Option<RecordField>> => {
  if (!isObject(entry)) {
    return refuse("malformed", path);
  }

  const extra = Object.keys(entry).find((key) => key !== "name" && key !== "base");

  if (extra !== undefined) {
    return refuse("malformed", member(path, extra));
  }

  const name = own(entry, "name");

  if (!isString(name) || !isNcName(name) || seen.has(name)) {
    return refuse("malformed", member(path, "name"));
  }

  seen.add(name);

  const base = own(entry, "base");

  return base === null
    ? Result.succeedNone
    : readTyped(base, member(path, "base")).pipe(
        Result.flatMap((typed) => readers[typed.baseType](typed.payload, typed.path)),
        Result.map(Option.map((value): RecordField => ({ name, value }))),
      );
};

/**
 * Read a `record`: NULL, or an array of named fields.
 *
 * @param container The `record`'s node.
 * @param path The container's path.
 * @returns The record with its non-NULL fields, sorted by name; none is the NULL record.
 */
const readRecord = (container: unknown, path: string): Read<Null | RecordValue> => {
  if (container === null) {
    return Result.succeed(nullOf({ cardinality: "record" }));
  }

  if (!isList(container)) {
    return refuse("malformed", path);
  }

  const seen = new Set<string>();
  const fields: RecordField[] = [];

  for (const [index, entry] of container.entries()) {
    const read = readEntry(entry, element(path, index), seen);

    if (Result.isFailure(read)) {
      return Result.fail(read.failure);
    }

    if (Option.isSome(read.success)) {
      fields.push(read.success.value);
    }
  }

  return Result.succeed(recordOf(fields));
};

/**
 * Refuse the one key of a JSON object that its declaration does not take.
 *
 * @param key The key.
 * @param path The key's path.
 * @returns `cardinality-mismatch` for `base`, `list` and `record`, which Appendix C does name, and
 *   `malformed` for any other key.
 */
const mismatch = (key: string, path: string): Result.Result<never, PciJsonRefused> =>
  key === "base" || key === "list" || key === "record"
    ? refuse("cardinality-mismatch", path)
    : refuse("malformed", path);

/**
 * Read Appendix C JSON (parsed, or `undefined`) as a value of a declared base type and cardinality
 * (J1 to J6); `record` takes no base type.
 *
 * `undefined` is what a portable custom interaction's `getResponse()` returns for "not yet
 * interacted, or not valid", and reads as NULL like every NULL form (J4). The first thing that does
 * not fit stops the reading, so a refusal names one path.
 *
 * @param json The JSON a PCI returned, parsed; never text. A function, a symbol or a bigint at the
 *   root is `malformed`.
 * @param declared The response declaration the JSON must fit.
 * @returns The value of the declared base type and cardinality: a {@link Value} whose
 *   `cardinality` is `declared`'s, NULL when the JSON is a NULL form; or the {@link PciJsonRefused}
 *   with the reason and the path.
 */
export const fromPciJson = (
  json: unknown,
  declared: PciJsonDeclared,
): Result.Result<Value, PciJsonRefused> => {
  if (json === undefined) {
    return Result.succeed(
      nullOf(
        declared.cardinality === "record"
          ? { cardinality: "record" }
          : { base: declared.baseType, cardinality: declared.cardinality },
      ),
    );
  }

  const keys = isObject(json) ? Object.keys(json) : [];
  const [key] = keys;

  if (!isObject(json) || key === undefined || keys.length !== 1) {
    return refuse("malformed", "$");
  }

  const at = member("$", key);
  const container = json[key];

  if (declared.cardinality === "record") {
    return key === "record" ? readRecord(container, at) : mismatch(key, at);
  }

  if (declared.cardinality === "single") {
    return key === "base" ? readBase(container, declared, at) : mismatch(key, at);
  }

  return key === "list" ? readList(container, declared, at) : mismatch(key, at);
};
