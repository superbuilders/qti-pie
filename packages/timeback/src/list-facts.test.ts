/**
 * The list facts' host functions (`#timeback/list-facts.ts`, lane TIMEBACK-PERF, L1b) against
 * beyond-qti-2 9d08345's own expressions, copied as written: a test's subject and grade
 * (`derivedTestColumns`, `db/document-store.ts`) over every pair of tag values a metadata may hold,
 * and its parts' modes against jsonb containment, `body @> {"qti-test-part": [{"navigationMode":
 * v}]}` (`db/list-predicates.ts`), over bodies of every part shape at each value; a test's item
 * refs against `storedTestStructure`'s walk (`qti/assessment-test.ts`), copied as written, over
 * every placing of two refs; an item's prompt against what PostgreSQL's `body->>'qti-prompt-text'`
 * prints; and a version's facts read from its stored row's columns where it has them, from its
 * source where it has none, as upstream's row held them.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import type { Element } from "@qti-pie/crust/tree.ts";
import { Duration, Effect, Formatter, Option } from "effect";
import type { Json } from "#timeback/list-facts.ts";
import {
  columnFacetsOf,
  listFactsOf,
  metadataFacetsOf,
  promptOf,
  testItemRefsOf,
  testModesOf,
} from "#timeback/list-facts.ts";
import { readTree } from "#timeback/sent.ts";

/**
 * The values a metadata tag may hold, absence among them.
 */
const tagValues = [
  "absent",
  null,
  "",
  "Math",
  0,
  5,
  false,
  true,
  ["Math"],
  { name: "Math" },
] as const;

/**
 * Whether a value is a string, a number or a boolean (beyond-qti-2 `json.ts` `isPrimitive`).
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isPrimitive = (value: unknown): value is string | number | boolean =>
  typeof value === "string" || typeof value === "number" || typeof value === "boolean";

/**
 * Upstream's derived columns, its two lines as written.
 *
 * @param subject - `metadata.subject`.
 * @param grade - `metadata.grade`.
 * @returns The two columns.
 */
const upstreamColumns = (subject: unknown, grade: unknown) => ({
  grade: grade != null && isPrimitive(grade) ? String(grade) : null,
  subject: subject && isPrimitive(subject) ? String(subject) : null,
});

/**
 * Whether a JSON value is an object, not an array.
 *
 * @param value - The value.
 * @returns Whether it is an object.
 */
const isRecord = (value: Json): value is { readonly [key: string]: Json } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Whether jsonb `a @> b` (PostgreSQL's containment: an object contains each pair of the other with
 * a contained value; an array contains each element of the other in some element of its own; a
 * scalar is equal).
 *
 * @param a - The container.
 * @param b - The contained.
 * @returns Whether it contains it.
 */
const contains = (a: Json, b: Json): boolean => {
  if (Array.isArray(b)) {
    return Array.isArray(a) && b.every((x: Json) => a.some((y: Json) => contains(y, x)));
  }
  if (isRecord(b)) {
    return (
      isRecord(a) && Object.entries(b).every(([k, v]) => a[k] !== undefined && contains(a[k], v))
    );
  }

  return a === b;
};

/**
 * The part shapes a body's `qti-test-part` may hold, and the mode values.
 */
const partShapes = [
  "none",
  "not an array",
  "a string",
  "an object",
  "two objects",
  "an object of an array",
] as const;
const modeValues = ["linear", "nonlinear", 1] as const;

/**
 * A body of a part shape whose parts hold `value`.
 *
 * @param shape - The shape.
 * @param value - The value.
 * @returns The body.
 */
const bodyOf = (shape: (typeof partShapes)[number], value: Json): Json => {
  switch (shape) {
    case "none":
      return {};
    case "not an array":
      return { "qti-test-part": { navigationMode: value } };
    case "a string":
      return { "qti-test-part": ["linear"] };
    case "an object":
      return { "qti-test-part": [{ navigationMode: value, submissionMode: "individual" }] };
    case "two objects":
      return { "qti-test-part": [{ navigationMode: value }, { navigationMode: "linear" }] };
    case "an object of an array":
      return { "qti-test-part": [{ navigationMode: [value] }] };
  }
};

describe("the list facts", () => {
  it.effect("derive a test's subject and grade as upstream's columns do", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every pair of a metadata's subject and grade among the values a tag may hold",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace<"kept" | "dropped">(["kept", "dropped"]),
          generator: (source) => ({
            grade: source.draw(element(tagValues)),
            subject: source.draw(element(tagValues)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "second-implementation",
            name: "beyond-qti-2's derivedTestColumns, its two lines as written",
          },
          suite: "timeback/list-facts/facets",
        },
        ({ grade, subject }, c) =>
          Effect.sync(() => {
            const metadata: Json = {
              ...(subject === "absent" ? {} : { subject }),
              ...(grade === "absent" ? {} : { grade }),
            };
            const columns = upstreamColumns(
              subject === "absent" ? undefined : subject,
              grade === "absent" ? undefined : grade,
            );
            const facets = metadataFacetsOf(metadata);
            c.note(facets.length === 2 ? "kept" : "dropped");
            assert.deepStrictEqual(
              {
                grade: facets.find((facet) => facet.facet === "grade")?.value ?? null,
                subject: facets.find((facet) => facet.facet === "subject")?.value ?? null,
              },
              columns,
              `${Formatter.format(metadata)}: the columns`,
            );
          }),
      ),
    ),
  );

  it.effect("hold each mode value a body's parts contain, as jsonb containment finds it", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every part shape of a body at each mode value, asked of each value",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace<"held" | "not held">(["held", "not held"]),
          generator: (source) => ({
            asked: source.draw(element(["linear", "nonlinear"] as const)),
            shape: source.draw(element(partShapes)),
            value: source.draw(element(modeValues)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "PostgreSQL's jsonb containment, body @> {qti-test-part: [{navigationMode: v}]}",
          },
          suite: "timeback/list-facts/modes",
        },
        ({ asked, shape, value }, c) =>
          Effect.sync(() => {
            const body = bodyOf(shape, value);
            const expected = contains(body, { "qti-test-part": [{ navigationMode: asked }] });
            c.note(expected ? "held" : "not held");
            assert.strictEqual(
              testModesOf(body).some((mode) => mode.mode === "navigation" && mode.value === asked),
              expected,
              `${Formatter.format(body)}: navigationMode=${asked}`,
            );
          }),
      ),
    ),
  );
});

/**
 * QTI 3.0.1's namespace, and the old one upstream's parse read as it.
 */
const QTI = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";
const OLD_QTI = "http://www.imsglobal.org/xsd/imsqti_v3p0";

/**
 * An element as upstream's parse gave it (`src/qti/xml/parse.ts`): its local name, its namespace
 * (the old QTI namespace read as QTI 3.0.1's), its attributes by name and its child elements.
 */
interface UpstreamElement {
  readonly attributes: { readonly [name: string]: string | undefined };
  readonly children: readonly UpstreamElement[];
  readonly localName: string;
  readonly namespaceURI: string;
}

/**
 * A crust tree as upstream's parse gave it.
 *
 * @param element - The tree's root.
 * @returns It as upstream held it.
 */
const upstreamOf = (node: Element): UpstreamElement => ({
  attributes: Object.fromEntries(node.attributes.map((a) => [a.qname, a.value])),
  children: node.children.flatMap((child) => (child.kind === "element" ? [upstreamOf(child)] : [])),
  localName: node.local,
  namespaceURI: node.namespace === OLD_QTI ? QTI : node.namespace,
});

/**
 * Upstream's `isQti` and `qtiChildren` (`src/qti/namespace.ts`), as written.
 */
const isQti = (node: UpstreamElement, localName: string): boolean =>
  node.localName === localName && node.namespaceURI === QTI;
const qtiChildren = (node: UpstreamElement, localName: string): UpstreamElement[] =>
  node.children.filter((child) => isQti(child, localName));

/**
 * Upstream's `collectItemRefs` and the walk of `testStructure` that calls it
 * (`src/qti/assessment-test.ts`), as written, giving each ref's identifier.
 *
 * @param root - The test's root.
 * @returns Its item refs' identifiers.
 */
const upstreamItemRefs = (root: UpstreamElement): string[] => {
  const found: string[] = [];
  const collectItemRefs = (section: UpstreamElement): void => {
    for (const child of section.children) {
      if (isQti(child, "qti-assessment-section")) {
        collectItemRefs(child);
      } else if (
        isQti(child, "qti-assessment-item-ref") &&
        child.attributes["identifier"] !== undefined
      ) {
        found.push(child.attributes["identifier"]);
      }
    }
  };
  for (const part of qtiChildren(root, "qti-test-part")) {
    for (const section of qtiChildren(part, "qti-assessment-section")) {
      collectItemRefs(section);
    }
  }

  return found;
};

/**
 * Where a ref may sit in a test, how its identifier may be written, and its namespace.
 */
const placings = [
  "in a part's section",
  "in a nested section",
  "in a part",
  "in a section outside any part",
  "in a foreign section",
  "in an item ref",
] as const;
const identifiers = ["a", "b", "", "none"] as const;
const namespaces = ["qti", "old qti", "foreign"] as const;

/**
 * A test holding two refs, each placed, named and namespaced, the first before the second.
 *
 * @param refs - The two refs.
 * @returns The test's text.
 */
const testOf = (
  refs: readonly {
    readonly identifier: (typeof identifiers)[number];
    readonly namespace: (typeof namespaces)[number];
    readonly placing: (typeof placings)[number];
  }[],
): string => {
  const refText = (ref: (typeof refs)[number]) => {
    const name = ref.identifier === "none" ? "" : ` identifier="${ref.identifier}"`;
    switch (ref.namespace) {
      case "qti":
        return `<qti-assessment-item-ref${name} href="x.xml"/>`;
      case "old qti":
        return `<old:qti-assessment-item-ref xmlns:old="${OLD_QTI}"${name}/>`;
      case "foreign":
        return `<f:qti-assessment-item-ref xmlns:f="urn:f"${name}/>`;
    }
  };
  const placed = (ref: (typeof refs)[number]) => {
    const inner = refText(ref);
    switch (ref.placing) {
      case "in a part's section":
        return `<qti-test-part identifier="P"><qti-assessment-section identifier="S">${inner}</qti-assessment-section></qti-test-part>`;
      case "in a nested section":
        return `<qti-test-part identifier="P"><qti-assessment-section identifier="S"><qti-assessment-section identifier="T">${inner}</qti-assessment-section></qti-assessment-section></qti-test-part>`;
      case "in a part":
        return `<qti-test-part identifier="P">${inner}</qti-test-part>`;
      case "in a section outside any part":
        return `<qti-assessment-section identifier="S">${inner}</qti-assessment-section>`;
      case "in a foreign section":
        return `<qti-test-part identifier="P"><f:qti-assessment-section xmlns:f="urn:f">${inner}</f:qti-assessment-section></qti-test-part>`;
      case "in an item ref":
        return `<qti-test-part identifier="P"><qti-assessment-section identifier="S"><qti-assessment-item-ref identifier="outer">${inner}</qti-assessment-item-ref></qti-assessment-section></qti-test-part>`;
    }
  };

  return `<qti-assessment-test xmlns="${QTI}" identifier="t" title="t">${refs.map(placed).join("")}</qti-assessment-test>`;
};

/**
 * The root of a document read as a write's is.
 *
 * @param text - The document.
 * @returns Its root.
 */
const rootOf = (text: string) => readTree(text).pipe(Effect.orDie);

/**
 * A JSON object of members in the order given, as a body read from text holds them.
 *
 * @param members - Its members.
 * @returns The object.
 */
const objectOf = (members: readonly (readonly [string, Json])[]): Json => {
  const object: Record<string, Json> = {};
  for (const [key, value] of members) {
    object[key] = value;
  }

  return object;
};

/**
 * The values a body's `qti-prompt-text` may hold, each with what PostgreSQL's `->>` gives of it
 * (jsonb's output: `", "` and `": "` between members, an object's keys shorter first, then by
 * bytes), none for JSON `null` and absence.
 */
const promptValues = [
  { printed: undefined, value: Option.none() },
  { printed: undefined, value: Option.some(null) },
  { printed: "What is 2 + 2?", value: Option.some("What is 2 + 2?") },
  { printed: "", value: Option.some("") },
  { printed: "12", value: Option.some(12) },
  { printed: "1.5", value: Option.some(1.5) },
  { printed: "true", value: Option.some(true) },
  { printed: '["a", 1, null]', value: Option.some(["a", 1, null]) },
  {
    printed: '{"a": "x", "b": 1, "aa": {"c": []}}',
    value: Option.some(
      objectOf([
        ["b", 1],
        ["aa", objectOf([["c", []]])],
        ["a", "x"],
      ]),
    ),
  },
  {
    printed: '{"z": 2, "é": 1}',
    value: Option.some(
      objectOf([
        ["é", 1],
        ["z", 2],
      ]),
    ),
  },
] as const satisfies readonly {
  readonly printed: string | undefined;
  readonly value: Option.Option<Json>;
}[];

describe("a version's list facts", () => {
  it.effect("give a test's item refs as upstream's storedTestStructure finds them", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every placing, identifier and namespace of two refs in one test",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace<"none" | "one" | "two">(["none", "one", "two"]),
          generator: (source) =>
            [0, 1].map(() => ({
              identifier: source.draw(element(identifiers)),
              namespace: source.draw(element(namespaces)),
              placing: source.draw(element(placings)),
            })),
          literal: Formatter.format,
          oracle: {
            kind: "second-implementation",
            name: "beyond-qti-2's testStructure and collectItemRefs, as written",
          },
          suite: "timeback/list-facts/item-refs",
        },
        (refs, c) =>
          Effect.gen(function* refsCase() {
            const root = yield* rootOf(testOf(refs));
            const expected = upstreamItemRefs(upstreamOf(root));
            c.note((["none", "one", "two"] as const)[expected.length] ?? "two");
            assert.deepStrictEqual(testItemRefsOf(root), expected, testOf(refs));
          }),
      ),
    ),
  );

  it.effect("give an item's prompt as PostgreSQL's body->>'qti-prompt-text' prints it", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "each value an item body's qti-prompt-text may hold, absence among them",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace<"none" | "printed" | "a string">([
            "none",
            "printed",
            "a string",
          ]),
          generator: (source) => source.draw(element(promptValues)),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "PostgreSQL's ->> of jsonb: a string itself, JSON null none, any other value its jsonb output text",
          },
          suite: "timeback/list-facts/prompt",
        },
        ({ printed, value }, c) =>
          Effect.sync(() => {
            const body: Json = Option.match(value, {
              onNone: () => ({}),
              onSome: (held) => ({ "qti-prompt-text": held }),
            });
            c.note(
              printed === undefined
                ? "none"
                : Option.exists(value, (held) => typeof held === "string")
                  ? "a string"
                  : "printed",
            );
            assert.deepStrictEqual(promptOf(body), Option.fromNullishOr(printed));
          }),
      ),
    ),
  );

  it.effect("read a stored row's columns where it has them, its source where it has none", () =>
    Effect.gen(function* columnsCase() {
      const item = yield* rootOf(
        `<qti-assessment-item xmlns="${QTI}" identifier="i" title="i"><qti-item-body><qti-text-entry-interaction response-identifier="R"/><qti-choice-interaction response-identifier="C"/></qti-item-body></qti-assessment-item>`,
      );
      const test = yield* rootOf(
        testOf([
          { identifier: "a", namespace: "qti", placing: "in a part's section" },
          { identifier: "a", namespace: "qti", placing: "in a nested section" },
        ]),
      );
      const facts = (
        kind: "item" | "test",
        root: Option.Option<Element>,
        columns: Parameters<typeof listFactsOf>[0]["columns"],
      ) => listFactsOf({ body: { "qti-prompt-text": "Pick" }, columns, kind, root });

      assert.deepStrictEqual(facts("item", Option.some(item), Option.none()).itemTypes, [
        { itemType: "choice" },
      ]);
      assert.deepStrictEqual(
        facts("item", Option.some(item), Option.some({ kind: "item", type: "legacy" })).itemTypes,
        [{ itemType: "legacy" }],
      );
      assert.deepStrictEqual(facts("item", Option.none(), Option.none()).itemTypes, [
        { itemType: "unknown" },
      ]);
      assert.deepStrictEqual(facts("item", Option.some(item), Option.none()).prompts, [
        { promptFolded: "pick" },
      ]);
      const fromSource = facts("test", Option.some(test), Option.none());
      assert.deepStrictEqual(
        { counts: fromSource.itemCounts, refs: fromSource.itemRefs },
        { counts: [{ items: 2n }], refs: [{ item: "a" }] },
      );
      const fromColumns = facts(
        "test",
        Option.some(test),
        Option.some({ itemIdentifiers: ["x", "", "y", "x"], kind: "test" }),
      );
      assert.deepStrictEqual(
        {
          counts: fromColumns.itemCounts,
          prompts: fromColumns.prompts,
          refs: fromColumns.itemRefs,
        },
        { counts: [{ items: 4n }], prompts: [], refs: [{ item: "x" }, { item: "y" }] },
      );
      assert.deepStrictEqual(columnFacetsOf({ grade: "", subject: null }), [
        { facet: "grade", value: "" },
      ]);
    }),
  );
});
