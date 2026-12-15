/**
 * The facts TimeBack's lists filter by that a version's stored row holds and the store does not
 * compute (lane SOURCE-LISTS, on TIMEBACK-PERF's L1b): an item's type, a test's item count, its
 * parts' JSON-copy modes, an item's prompt, and a test's subject and grade, each as upstream's
 * column held it, never from pantry's admission of the converted text, which a conversion may name
 * otherwise (QTI-service's parity ruling, 2026-12-12). One function, {@link listFactsOf}, gives a
 * version's facts to every writer: the loader, which hands a loaded current row's own columns
 * (upstream's columns win where they are stored), and the live writer. Each is a port of
 * beyond-qti-2 9d08345: `extractType` (`qti/assessment-item.ts`, munge's `interactionType`),
 * `storedTestStructure(raw_xml).itemRefs` ({@link testItemRefsOf}, which a test's stored
 * `StructureItemRef` rows are held to) and `derivedTestColumns` (`db/document-store.ts`), the JSON
 * copy `navigationMode=` and `submissionMode=` read, and `body->>'qti-prompt-text'`
 * (`db/list-predicates.ts`).
 *
 * @module
 */
import type { Element } from "@qti-pie/crust/tree.ts";
import { Option, Schema } from "effect";
import { folded } from "#qti-history/fold.ts";
import { promptMaxBytes } from "#qti-history/relations.schema.ts";
import { attributeOf, childElements, isQti } from "#qti-history/sent.ts";

/**
 * A value of JSON as a parsed body holds it.
 */
export type Json =
  | null
  | boolean
  | number
  | string
  | readonly Json[]
  | { readonly [key: string]: Json };

/**
 * Whether a JSON value is an object, not an array.
 *
 * @param value - The value.
 * @returns Whether it is an object.
 */
const isObject = (value: unknown): value is { readonly [key: string]: Json } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * A test's item refs, upstream's `item_identifiers` (`storedTestStructure(raw_xml).itemRefs`): the
 * `identifier` of each QTI `qti-assessment-item-ref` that has one, in document order, duplicates
 * kept, found in each QTI `qti-assessment-section` child of each QTI `qti-test-part` child of the
 * root and in the sections those sections nest, never elsewhere. A test's `StructureItemRef` rows,
 * which its count and the items' `subject=` and `grade=` read, are munge's; `publishFactsOf`
 * refuses a test whose rows do not name exactly these, in this order, so the store's refs are
 * upstream's by construction. Measured on TimeBack's T0 export (every 70th test shard,
 * 2026-12-12): the stored column's cardinality equals the count of refs its `raw_xml` holds on
 * 19,693 of 19,693 live rows.
 *
 * @param root - The root of the test's source.
 * @returns The identifiers.
 */
export const testItemRefsOf = (root: Element): readonly string[] => {
  const found: string[] = [];
  const collect = (section: Element): void => {
    for (const child of childElements(section)) {
      if (isQti(child, "qti-assessment-section")) {
        collect(child);
      } else if (isQti(child, "qti-assessment-item-ref")) {
        Option.map(attributeOf(child, "identifier"), (identifier) => found.push(identifier));
      }
    }
  };
  for (const part of childElements(root)) {
    if (isQti(part, "qti-test-part")) {
      for (const section of childElements(part)) {
        if (isQti(section, "qti-assessment-section")) {
          collect(section);
        }
      }
    }
  }

  return found;
};

/**
 * The modes a test's body holds in its JSON copy of its parts, each distinct value once: what
 * `body @> {"qti-test-part": [{"navigationMode": v}]}` finds, each string a part object holds at
 * `navigationMode` or `submissionMode` (a body whose `qti-test-part` is no array holds none). The
 * body is the version's stored one, merged as upstream merged an update's, so an XML update of a
 * test written as JSON keeps its older parts' modes, as upstream's did.
 *
 * @param body - The test's body.
 * @returns Its modes.
 */
export const testModesOf = (
  body: unknown,
): readonly { readonly mode: "navigation" | "submission"; readonly value: string }[] => {
  const parts = isObject(body) ? body["qti-test-part"] : undefined;
  if (!Array.isArray(parts)) {
    return [];
  }
  const objects = parts.filter(isObject);
  const valuesOf = (key: string) => [
    ...new Set(objects.flatMap((part) => (typeof part[key] === "string" ? [part[key]] : []))),
  ];

  return [
    ...valuesOf("navigationMode").map((value) => ({ mode: "navigation" as const, value })),
    ...valuesOf("submissionMode").map((value) => ({ mode: "submission" as const, value })),
  ];
};

/**
 * The UTF-8 bytes of a text, for jsonb's key order.
 */
const encoder = new TextEncoder();

/**
 * Jsonb's order of two object keys: the shorter first, then by bytes.
 *
 * @param a - A key.
 * @param b - Another.
 * @returns Their order.
 */
const jsonbKeyOrder = (a: string, b: string): number => {
  const x = encoder.encode(a);
  const y = encoder.encode(b);
  if (x.length !== y.length) {
    return x.length - y.length;
  }
  const at = x.findIndex((byte, k) => byte !== y[k]);

  return at === -1 ? 0 : (x[at] ?? 0) - (y[at] ?? 0);
};

/**
 * A JSON value as jsonb prints it: `", "` between members and elements, `": "` after a key, an
 * object's keys in jsonb's order. A number prints as JavaScript prints it, which is jsonb's for
 * every number a body read by TimeBack's driver can hold.
 *
 * @param value - The value.
 * @returns Its text.
 */
const jsonbTextOf = (value: Json): string => {
  if (Array.isArray(value)) {
    return `[${value.map(jsonbTextOf).join(", ")}]`;
  }
  if (isObject(value)) {
    const keys = Object.keys(value).sort(jsonbKeyOrder);

    return `{${keys.map((key) => `${JSON.stringify(key)}: ${jsonbTextOf(value[key] ?? null)}`).join(", ")}}`;
  }

  return JSON.stringify(value);
};

/**
 * An item's prompt, upstream's `body->>'qti-prompt-text'`: a string itself, any other JSON value
 * but `null` as jsonb prints it, none for `null` or a body without the member. Upstream's update
 * merged a write's body members over the stored body, so an item's prompt outlives every write that
 * sends none; read from the version's stored, merged body, it does here. Measured on TimeBack's T0
 * export (every 250th item shard, 2026-12-12): 7,156 strings, 12,844 absent, no other value.
 *
 * @param body - The item's body.
 * @returns Its prompt.
 */
export const promptOf = (body: unknown): Option.Option<string> => {
  const prompt = isObject(body) ? body["qti-prompt-text"] : undefined;
  if (prompt === undefined || prompt === null) {
    return Option.none();
  }

  return Option.some(typeof prompt === "string" ? prompt : jsonbTextOf(prompt));
};

/**
 * Whether a JSON value is a string, a number or a boolean (beyond-qti-2 `isPrimitive`).
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isPrimitive = (value: unknown): value is string | number | boolean =>
  typeof value === "string" || typeof value === "number" || typeof value === "boolean";

/**
 * A test's subject and grade as a write carrying metadata derives them (beyond-qti-2
 * `derivedTestColumns`): the subject where `metadata.subject` is a truthy primitive, the grade
 * where `metadata.grade` is a primitive (so `""`, `0` and `false` stand), each `String` of it.
 *
 * @param metadata - The test's metadata.
 * @returns Its facets.
 */
export const metadataFacetsOf = (
  metadata: Json,
): readonly { readonly facet: "grade" | "subject"; readonly value: string }[] => {
  const subject = isObject(metadata) ? metadata["subject"] : undefined;
  const grade = isObject(metadata) ? metadata["grade"] : undefined;

  return columnFacetsOf({
    grade: isPrimitive(grade) ? String(grade) : null,
    subject: isPrimitive(subject) && subject ? String(subject) : null,
  });
};

/**
 * A test's subject and grade columns as facets, each where it is not `NULL`: what a loaded test's
 * change states in place of `metadataFactsOf`'s (`#qti-history/metadata.ts`, a live write's, from
 * its metadata), TimeBack's own `subject` and `grade`, which need not follow its metadata (upstream
 * counted 185 live tests holding a subject and grade their metadata lacks, 2026-11-08).
 *
 * @param columns - The test's `subject` and `grade`.
 * @returns Its facets.
 */
export const columnFacetsOf = (columns: {
  readonly grade: string | null;
  readonly subject: string | null;
}): readonly { readonly facet: "grade" | "subject"; readonly value: string }[] => [
  ...(columns.grade === null ? [] : [{ facet: "grade" as const, value: columns.grade }]),
  ...(columns.subject === null ? [] : [{ facet: "subject" as const, value: columns.subject }]),
];

/**
 * A loaded current row's own list columns, which stand for its version's facts where TimeBack
 * stored them (an item's `type`, a test's `item_identifiers`); a loaded history row and a live
 * write hand none. Measured on TimeBack's T0 export (2026-12-12): `type` equals `extractType` of
 * `raw_xml` on 18,638 of 18,638 live items, and `item_identifiers` holds as many refs as
 * `raw_xml` on 19,693 of 19,693 live tests.
 */
export type StoredColumns =
  | { readonly kind: "item"; readonly type: string }
  | { readonly kind: "test"; readonly itemIdentifiers: readonly string[] };

/**
 * A version, as its list facts are read: its kind, its stored body, an item's interaction type as
 * munge names it from its source (upstream's `extractType`, the value `VersionInteraction` holds),
 * a test's item refs' identifiers in document order as `StructureItemRef` holds them (upstream's
 * `storedTestStructure(raw_xml).itemRefs`, which `publishFactsOf` holds them to,
 * {@link
 * testItemRefsOf}), and a loaded current row's own columns.
 */
export interface ListFactsInput {
  readonly body: unknown;
  readonly columns: Option.Option<StoredColumns>;
  readonly interactionType: string;
  readonly itemRefs: readonly string[];
  readonly kind: "item" | "stimulus" | "test";
}

/**
 * An item whose prompt is longer than {@link promptMaxBytes}: its fold could be longer than the most
 * bytes PostgreSQL holds as an NFC text, so no store of it can list or search it.
 */
export class PromptTooLong extends Schema.TaggedError<PromptTooLong>()("PromptTooLong", {
  bound: Schema.Number,
  bytes: Schema.Number,
  identifier: Schema.String,
}) {
  /**
   * The item, the prompt's bytes and the bound, and the repair.
   */
  override get message(): string {
    return `The prompt (qti-prompt-text) of ${this.identifier} is ${String(this.bytes)} bytes, over the ${String(this.bound)} a prompt may hold: its search fold, up to three times longer, would pass the most bytes PostgreSQL can check as NFC text. Shorten the prompt.`;
  }
}

/**
 * Whether an item's body holds a prompt longer than {@link promptMaxBytes}, the one check a write
 * and the census make before a version's list facts are stated.
 *
 * @param identifier - The item's identifier.
 * @param body - Its stored body.
 * @returns The refusal, or none.
 */
export const promptBoundBreachOf = (
  identifier: string,
  body: unknown,
): Option.Option<PromptTooLong> =>
  Option.flatMap(promptOf(body), (prompt) => {
    if (prompt.length <= promptMaxBytes / 3) {
      return Option.none();
    }
    const bytes = new TextEncoder().encode(prompt).length;

    return bytes > promptMaxBytes
      ? Option.some(PromptTooLong.make({ bound: promptMaxBytes, bytes, identifier }))
      : Option.none();
  });

/**
 * A version's list facts, the one place every writer takes them from: an item's type
 * (`VersionItemType`) and prompt (`VersionPrompt`), a test's count of item refs
 * (`VersionItemCount`) and its parts' modes (`VersionTestMode`), each from the stored row's own
 * column where a loaded current row hands one, else as upstream derived its column. A test's
 * subject and grade are a change's, not a version's ({@link metadataFacetsOf}, {@link
 * columnFacetsOf}); the items a test names are its `StructureItemRef` rows.
 *
 * @param input - The version.
 * @returns Its facts, each list the rows of its relation at the version's key.
 */
export const listFactsOf = (input: ListFactsInput) => {
  const columns = Option.getOrUndefined(input.columns);

  return {
    itemCounts:
      input.kind === "test"
        ? [
            {
              items: BigInt(
                columns?.kind === "test" ? columns.itemIdentifiers.length : input.itemRefs.length,
              ),
            },
          ]
        : [],
    itemTypes:
      input.kind === "item"
        ? [{ itemType: columns?.kind === "item" ? columns.type : input.interactionType }]
        : [],
    prompts:
      input.kind === "item"
        ? Option.match(promptOf(input.body), {
            onNone: () => [],
            onSome: (prompt) => [{ promptFolded: folded(prompt) }],
          })
        : [],
    testModes: input.kind === "test" ? testModesOf(input.body) : [],
  };
};

/**
 * A version's list facts, as {@link listFactsOf} gives them.
 */
export type ListFacts = ReturnType<typeof listFactsOf>;
