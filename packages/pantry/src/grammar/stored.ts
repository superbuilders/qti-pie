/**
 * Production's composition stored as data: the one JSON text of its {@link ComposedFacts}, which
 * `#pantry/grammar/production.generate.ts` writes from `composeFacts(vocabularies)` and
 * `#pantry/grammar/production.ts` reads, so no process composes production's grammar to read it.
 *
 * The composition is a pure function of the vocabulary inventory, so it is a derived fact, derived
 * once and stored (Bjorn's rule: a module that only declares data costs what reading the data
 * costs). Composing it took 0.7 s of every process that loaded a schema module, and the
 * module-load budget (`#pantry/grammar/production.load.test.ts`) holds the stored read to its
 * bound.
 *
 * The text is a graph, not a tree: an object the data reaches twice, a roster every field over it
 * shares among them, is written once, in `shared`, and named by its place there,
 * `{ "$ref": n }`, so the decoded data shares it as the composition did. An entry names only
 * entries before it. Beside JSON's own values the text spells:
 *
 * - A roster (`roster` of `#pantry/grammar/closed.ts`) as `{ "$roster": { name, handles } }`.
 * - A sourced relation (`sourced`) as `{ "$sourced": { key, name, payload, sourced } }`, its rows the
 *   sourced rows' own.
 * - An indexed relation (`indexed`) as `{ "$indexed": { key, name, payload, rows } }`, and an indexed
 *   sourced one (`indexedSourced`) as `{ "$indexedSourced": { key, name, payload, sourced } }`: the
 *   decoder indexes each as the generator did, so its lookups are `closed.ts`'s own.
 * - An `Option` as `{ "$option": [] }` or `{ "$option": [value] }`, a bigint as `{ "$bigint":
 *   "<decimal>" }`, and a number JSON has no form of, an unbounded count's `Infinity`, as `{
 *   "$number": "Infinity" }`, as `String` spells it.
 * - A list of two or more objects of one key list as `{ "$rows": [keys], "of": [[values], ...] }`,
 *   one row to a line, so a regeneration's diff reads row by row.
 *
 * Any other function, a class instance, a key that starts with `$`, or `undefined` is no value the
 * text holds, and encoding it throws, naming its path: a view belongs in
 * `#pantry/grammar/views.ts`, read off the data.
 *
 * @module
 */
import { Option } from "effect";
import { closed, indexed, indexedSourced, roster, sourced } from "#pantry/grammar/closed.ts";
import type { ComposedFacts } from "#pantry/grammar/compose.ts";

/**
 * A JSON value.
 */
type Json = boolean | number | string | null | readonly Json[] | { readonly [key: string]: Json };

/**
 * A plain object of the data: no prototype but `Object.prototype`.
 */
type Plain = Readonly<Record<string, unknown>>;

/**
 * The own keys of each form whose functions the decoder rebuilds, sorted.
 */
const shapes = {
  indexed: "key,lookup,name,payload,rows",
  indexedSourced: "key,lookup,name,payload,rows,sourceOf,sourced",
  roster: "codeOf,handles,has,name",
  sourced: "key,name,payload,rows,sourced",
} as const;

/**
 * The forms whose functions the decoder rebuilds.
 */
const forms = ["indexed", "indexedSourced", "roster", "sourced"] as const;

/**
 * The forms a value of the data takes.
 */
type Form =
  | { readonly _tag: "array"; readonly value: readonly unknown[] }
  | { readonly _tag: "bigint"; readonly value: bigint }
  | { readonly _tag: "object"; readonly value: Plain }
  | { readonly _tag: "option"; readonly value: Option.Option<unknown> }
  | { readonly _tag: "primitive"; readonly value: boolean | number | string | null }
  | { readonly _tag: "unbounded"; readonly value: number }
  | { readonly _tag: keyof typeof shapes; readonly value: Plain };

/**
 * Read a value's form.
 *
 * @param value - The value.
 * @param path - Its path from the root, which a refusal names.
 * @returns Its form.
 * @throws {Error} When the value is none the text holds: a function outside the forms, a class
 *   instance, `undefined`, a symbol, or an object key that starts with `$`.
 */
const formOf = (value: unknown, path: string): Form => {
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return { _tag: "primitive", value };
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? { _tag: "primitive", value } : { _tag: "unbounded", value };
  }
  if (typeof value === "bigint") {
    return { _tag: "bigint", value };
  }
  if (Array.isArray(value)) {
    return { _tag: "array", value };
  }
  if (Option.isOption(value)) {
    return { _tag: "option", value };
  }
  if (typeof value !== "object" || Object.getPrototypeOf(value) !== Object.prototype) {
    throw new Error(
      `The composition holds a ${typeof value} at ${path}, which its stored text does not: store data, and read a view off it in #pantry/grammar/views.ts.`,
    );
  }

  const plain: Plain = Object.fromEntries(Object.entries(value));
  const keys = Object.keys(plain).toSorted().join(",");
  for (const form of forms) {
    if (keys === shapes[form]) {
      return { _tag: form, value: plain };
    }
  }
  for (const [key, held] of Object.entries(plain)) {
    if (key.startsWith("$")) {
      throw new Error(
        `The composition holds the key ${key} at ${path}, which the stored text spells its own forms with. Rename the key.`,
      );
    }
    if (typeof held === "function") {
      throw new Error(
        `The composition holds a function at ${path}.${key}, outside the roster and relation forms the stored text rebuilds: store its data, and read the view off it in #pantry/grammar/views.ts.`,
      );
    }
  }

  return { _tag: "object", value: plain };
};

/**
 * Read the values a form holds, in the order the encoder writes them: what the stored text keeps
 * of it, the functions and a sourced relation's own rows left out.
 *
 * @param form - The form.
 * @returns Its stored values, by key.
 */
const partsOf = (form: Form): readonly (readonly [string, unknown])[] => {
  switch (form._tag) {
    case "array":
      return form.value.map((value, at) => [String(at), value] as const);
    case "bigint":
    case "primitive":
    case "unbounded":
      return [];
    case "option":
      return Option.match(form.value, { onNone: () => [], onSome: (value) => [["0", value]] });
    case "object":
      return Object.entries(form.value);
    case "indexed":
      return ["key", "name", "payload", "rows"].map((key) => [key, form.value[key]] as const);
    case "roster":
      return ["name", "handles"].map((key) => [key, form.value[key]] as const);
    case "indexedSourced":
    case "sourced":
      return ["key", "name", "payload", "sourced"].map((key) => [key, form.value[key]] as const);
  }
};

/**
 * Encode a composition's data as its stored text.
 *
 * @param facts - The data, as `composeFacts` gives it.
 * @returns The JSON text: `{ "shared": [...], "root": ... }`, each shared entry and each row on a
 *   line of its own.
 * @throws {Error} When the data holds a value the text does not ({@link formOf}).
 */
export const encodeStored = (facts: ComposedFacts): string => {
  /**
   * How often the data reaches each object: one reached twice is written once, in `shared`.
   */
  const reached = new Map<object, number>();
  const count = (value: unknown, path: string): void => {
    if (typeof value !== "object" || value === null) {
      formOf(value, path);

      return;
    }

    const seen = reached.get(value) ?? 0;
    reached.set(value, seen + 1);
    if (seen === 0) {
      for (const [key, part] of partsOf(formOf(value, path))) {
        count(part, `${path}.${key}`);
      }
    }
  };
  count(facts, "facts");

  const shared: string[] = [];
  const written = new Map<object, number>();
  const encode = (value: unknown, path: string): string => {
    if (typeof value === "object" && value !== null) {
      const at = written.get(value);
      if (at !== undefined) {
        return `{"$ref":${String(at)}}`;
      }
      if ((reached.get(value) ?? 0) > 1) {
        const text = spell(value, path);
        written.set(value, shared.length);
        shared.push(text);

        return `{"$ref":${String(shared.length - 1)}}`;
      }
    }

    return spell(value, path);
  };
  const fields = (parts: readonly (readonly [string, unknown])[], path: string): string =>
    `{${parts.map(([key, part]) => `${JSON.stringify(key)}:${encode(part, `${path}.${key}`)}`).join(",")}}`;
  const spell = (value: unknown, path: string): string => {
    const form = formOf(value, path);
    switch (form._tag) {
      case "primitive":
        return JSON.stringify(form.value);
      case "bigint":
        return `{"$bigint":${JSON.stringify(String(form.value))}}`;
      case "unbounded":
        return `{"$number":${JSON.stringify(String(form.value))}}`;
      case "option":
        return `{"$option":[${partsOf(form)
          .map(([key, part]) => encode(part, `${path}.${key}`))
          .join(",")}]}`;
      case "array": {
        const rows = rowsOf(form.value, reached);

        return Option.match(rows, {
          onNone: () =>
            `[${form.value.map((part, at) => encode(part, `${path}.${String(at)}`)).join(",")}]`,
          onSome: (keys) =>
            `{"$rows":${JSON.stringify(keys)},"of":[\n${form.value
              .map(
                (row, at) =>
                  `[${keys.map((key) => encode(isRow(row, reached) ? row[key] : undefined, `${path}.${String(at)}.${key}`)).join(",")}]`,
              )
              .join(",\n")}\n]}`,
        });
      }
      case "object":
        return fields(partsOf(form), path);
      case "indexed":
      case "indexedSourced":
      case "roster":
      case "sourced":
        return `{${JSON.stringify(`$${form._tag}`)}:${fields(partsOf(form), path)}}`;
    }
  };
  const root = encode(facts, "facts");

  return `{"shared":[\n${shared.join(",\n")}\n],\n"root":${root}}\n`;
};

/**
 * Read whether a list is rows: two or more objects, none reached twice, of one key list.
 *
 * @param list - The list.
 * @param reached - How often the data reaches each object.
 * @returns The rows' keys, or none for a list the text writes as a list.
 */
const rowsOf = (
  list: readonly unknown[],
  reached: ReadonlyMap<object, number>,
): Option.Option<readonly string[]> => {
  const [first] = list;
  if (list.length < 2 || !isRow(first, reached)) {
    return Option.none();
  }

  const keys = Object.keys(first);
  const spelled = keys.join(",");

  return list.every((row) => isRow(row, reached) && Object.keys(row).join(",") === spelled)
    ? Option.some(keys)
    : Option.none();
};

/**
 * Read whether a value is a row: a plain object of the data, reached once, of no rebuilt form.
 *
 * @param value - The value.
 * @param reached - How often the data reaches each object.
 * @returns Whether it is one.
 */
const isRow = (value: unknown, reached: ReadonlyMap<object, number>): value is Plain =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  !Option.isOption(value) &&
  Object.getPrototypeOf(value) === Object.prototype &&
  reached.get(value) === 1 &&
  !forms.some((form) => shapes[form] === Object.keys(value).toSorted().join(","));

/**
 * Read a JSON object's member.
 *
 * @param value - The object.
 * @param key - The member's key.
 * @returns The member.
 * @throws {Error} When the value is no object that holds the member: the text is not the encoder's.
 */
const memberOf = (value: Json, key: string): Json => {
  const member = isRecord(value) && Object.hasOwn(value, key) ? value[key] : undefined;
  if (member === undefined) {
    throw new Error(
      `The stored composition holds no ${key} where it should. Regenerate it with pnpm run generate:grammar.`,
    );
  }

  return member;
};

/**
 * Read whether a JSON value is a list.
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isList = (value: Json): value is readonly Json[] => Array.isArray(value);

/**
 * Read a JSON value that should be a list.
 *
 * @param value - The value.
 * @returns It, a list.
 * @throws {Error} When it is none: the text is not the encoder's.
 */
const listOf = (value: Json): readonly Json[] => {
  if (!isList(value)) {
    throw new Error(
      "The stored composition holds a value where a list should be. Regenerate it with pnpm run generate:grammar.",
    );
  }

  return value;
};

/**
 * Read whether a JSON value is an object.
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isRecord = (value: Json): value is { readonly [key: string]: Json } =>
  typeof value === "object" && value !== null && !isList(value);

/**
 * Decode a composition's stored text, already parsed, to its data: every roster and relation built
 * again by `closed.ts`, every shared object shared.
 *
 * The data is stated at {@link ComposedFacts} unchecked: the text is the generator's own output of
 * `composeFacts(vocabularies)`, which `#pantry/grammar/production.test.ts` holds it to byte for
 * byte, and which encodes back to itself from what this decodes.
 *
 * @param stored - The parsed text.
 * @returns The composition's data.
 * @throws {Error} When the text is not the encoder's.
 */
export const decodeStored = (stored: unknown): ComposedFacts => {
  const parsed = stored as Json;
  const entries = memberOf(parsed, "shared");
  if (!isList(entries)) {
    throw new Error(
      "The stored composition's shared entries are no list. Regenerate it with pnpm run generate:grammar.",
    );
  }

  const shared: unknown[] = [];
  /**
   * Decode one value. The loops build each object field by field, which the rows, most of the
   * text's objects, are read through: a copy through `Object.fromEntries` took four times as long.
   */
  const decode = (value: Json): unknown => {
    if (!isRecord(value)) {
      return isList(value) ? value.map(decode) : value;
    }

    let tag = "";
    for (const key in value) {
      tag = key;
      break;
    }
    switch (tag) {
      case "$ref":
        return shared[Number(memberOf(value, "$ref"))];
      case "$number": {
        const spelled = memberOf(value, "$number");

        return Number(typeof spelled === "string" ? spelled : Number.NaN);
      }
      case "$bigint": {
        const digits = memberOf(value, "$bigint");

        return BigInt(typeof digits === "string" ? digits : Number.NaN);
      }
      case "$option": {
        const [held] = listOf(memberOf(value, "$option"));

        return held === undefined ? Option.none() : Option.some(decode(held));
      }
      case "$rows": {
        const keys = listOf(memberOf(value, "$rows")).map(String);
        const rows = listOf(memberOf(value, "of"));
        const decoded: Record<string, unknown>[] = Array.from({ length: rows.length });
        for (let at = 0; at < rows.length; at++) {
          const cells = listOf(rows[at] ?? null);
          const row: Record<string, unknown> = {};
          for (let field = 0; field < keys.length; field++) {
            const cell = cells[field] ?? null;
            row[keys[field] ?? ""] =
              typeof cell === "object" && cell !== null ? decode(cell) : cell;
          }
          decoded[at] = row;
        }

        return decoded;
      }
      case "$roster": {
        const { handles, name } = decode(memberOf(value, "$roster")) as {
          readonly handles: readonly string[];
          readonly name: string;
        };

        return roster(name, handles);
      }
      case "$indexed":
        return indexed(closed(decode(memberOf(value, "$indexed")) as Parameters<typeof closed>[0]));
      case "$sourced":
        return sourced(decodeSourced(decode(memberOf(value, "$sourced"))));
      case "$indexedSourced":
        return indexedSourced(sourced(decodeSourced(decode(memberOf(value, "$indexedSourced")))));
      default: {
        const object: Record<string, unknown> = {};
        for (const key in value) {
          object[key] = decode(value[key] ?? null);
        }

        return object;
      }
    }
  };
  for (const entry of entries) {
    shared.push(decode(entry));
  }

  return decode(memberOf(parsed, "root")) as ComposedFacts;
};

/**
 * State a decoded sourced relation as `sourced` takes it: its sourced rows as its rows.
 *
 * @param relation - The decoded `{ key, name, payload, sourced }`.
 * @returns The relation as `sourced` takes it.
 */
const decodeSourced = (relation: unknown): Parameters<typeof sourced>[0] => {
  const {
    key,
    name,
    payload,
    sourced: rows,
  } = relation as {
    readonly key: Parameters<typeof sourced>[0]["key"];
    readonly name: string;
    readonly payload: Parameters<typeof sourced>[0]["payload"];
    readonly sourced: Parameters<typeof sourced>[0]["rows"];
  };

  return { key, name, payload, rows };
};
