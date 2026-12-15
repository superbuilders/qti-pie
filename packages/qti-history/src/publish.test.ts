/**
 * How a publish slots a content JSON (`storedJsonOf` of `#qti-history/publish.ts`), against the
 * parsed JSON tree as its oracle (RFC 8259, its positions RFC 6901's): over seeded random trees
 * whose strings are addresses, addresses' prefixes and extensions, member names that are addresses,
 * and the source, each written with random escape forms, and a random set of the tree's positions
 * holding an address named as slots, the stored text parses to the tree with exactly the value at
 * each named position replaced by its placeholder, every other string kept, one that equals an
 * address included, and the root object's `rawXml` member, where it equals the source, replaced by
 * the source's placeholder; each slot covers exactly what it replaced; filling each slot, as a
 * reply does, gives back the sent tree; and a named position that does not hold its address is
 * refused.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option, Result } from "effect";
import type { Munged } from "#qti-history/munged.ts";
import { documentNameOf } from "#qti-history/name.ts";
import type { PublishInput } from "#qti-history/publish.ts";
import { pointerSlotsAt } from "#qti-history/json-slots.ts";
import { noMediaVerdicts, publishFactsOf, storedJsonOf } from "#qti-history/publish.ts";
import { sourceXmlPlaceholder } from "#qti-history/bounds.schema.ts";
import { encodedValue, sourcePlaceholderOf } from "#qti-history/splice.ts";
import { sentDocumentOf } from "#qti-history/sent.ts";

/**
 * The cases' seed, pinned.
 */
const seed = 0x5eed_7b5;

/**
 * A seeded generator of numbers in [0, 1) (mulberry32).
 *
 * @param start - The seed.
 * @returns The generator.
 */
const randomOf = (start: number) => {
  let state = start >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
};

const addressA = "https://media.example.test/media/a.png?Expires=1&Signature=x/y";
const addressB = 'https://media.example.test/media/é "b".png';
const rawXml = '<qti-assessment-item identifier="i" title="Café &amp; \\ / é"/>';
const digests: ReadonlyMap<string, g.Sha256> = new Map([
  [addressA, g.Sha256.ofBytes(new TextEncoder().encode("a"))],
  [addressB, g.Sha256.ofBytes(new TextEncoder().encode("b"))],
]);

type Json = string | number | boolean | null | readonly Json[] | { readonly [name: string]: Json };

/**
 * Whether a JSON value is an array.
 *
 * @param value - The value.
 * @returns Whether it is.
 */
const isJsonArray = (value: Json): value is readonly Json[] => Array.isArray(value);

/**
 * Whether a parsed value is JSON as {@link Json} types it.
 *
 * @param value - The value.
 * @returns Whether it is.
 */
const isJson = (value: unknown): value is Json =>
  value === null ||
  typeof value === "boolean" ||
  typeof value === "number" ||
  typeof value === "string" ||
  (Array.isArray(value) && value.every(isJson)) ||
  (typeof value === "object" && Object.values(value).every(isJson));

/**
 * A JSON text's value, held to be JSON.
 *
 * @param text - The text.
 * @returns Its value.
 */
const parsedOf = (text: string): Json => {
  const value: unknown = JSON.parse(text);
  if (!isJson(value)) {
    throw new TypeError(`not JSON: ${text}`);
  }

  return value;
};

/**
 * A JSON text of a value with each string's characters escaped at random: as themselves, as
 * `\uXXXX`, and `/` sometimes as `\/` (RFC 8259 §7), with random whitespace between tokens.
 *
 * @param value - The value.
 * @param random - The generator.
 * @returns The text.
 */
const writtenOf = (value: Json, random: () => number): string => {
  const space = () => [" ", "", "\n ", "\t"][Math.floor(random() * 4)] ?? "";
  const stringOf = (text: string) =>
    `"${Array.from(text)
      .map((character) => {
        const plain = JSON.stringify(character).slice(1, -1);
        const code = character.codePointAt(0) ?? 0;
        if (random() < 0.3 && code <= 0xffff) {
          return `\\u${code.toString(16).padStart(4, "0")}`;
        }

        return character === "/" && random() < 0.5 ? "\\/" : plain;
      })
      .join("")}"`;
  if (typeof value === "string") {
    return stringOf(value);
  }
  if (isJsonArray(value)) {
    return `[${space()}${value.map((element) => writtenOf(element, random)).join(`,${space()}`)}${space()}]`;
  }
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  return `{${Object.entries(value)
    .map(
      ([name, member]) =>
        `${space()}${stringOf(name)}${space()}:${space()}${writtenOf(member, random)}`,
    )
    .join(",")}${space()}}`;
};

/**
 * A random tree, of the strings a slotting can confuse.
 *
 * @param random - The generator.
 * @param depth - How deep it may yet nest.
 * @returns The tree.
 */
const treeOf = (random: () => number, depth: number): Json => {
  const strings = [
    addressA,
    addressB,
    `${addressA}#more`,
    addressA.slice(0, -1),
    rawXml,
    `${rawXml} `,
    "rawXml",
    "plain",
  ];
  const pick = () => strings[Math.floor(random() * strings.length)] ?? "";
  const roll = random();
  if (depth === 0 || roll < 0.4) {
    return roll < 0.35 ? pick() : roll < 0.38 ? 1.5 : null;
  }
  if (roll < 0.6) {
    return Array.from({ length: Math.floor(random() * 4) }, () => treeOf(random, depth - 1));
  }
  const names = [addressA, "rawXml", "src", "plain", rawXml];

  return Object.fromEntries(
    Array.from({ length: Math.floor(random() * 4) }, () => [
      names[Math.floor(random() * names.length)] ?? "",
      treeOf(random, depth - 1),
    ]),
  );
};

/**
 * Each string of a JSON value with its RFC 6901 pointer, the oracle's own walk of the parsed tree.
 *
 * @param value - The value.
 * @param at - Its pointer.
 * @returns Each string and its pointer.
 */
const stringsAt = (value: Json, at: string): readonly (readonly [string, string])[] => {
  if (typeof value === "string") {
    return [[at, value]];
  }
  const token = (name: string) => `${at}/${name.replaceAll("~", "~0").replaceAll("/", "~1")}`;
  if (isJsonArray(value)) {
    return value.flatMap((element, k) => stringsAt(element, token(String(k))));
  }
  if (value === null || typeof value !== "object") {
    return [];
  }

  return Object.entries(value).flatMap(([name, member]) => stringsAt(member, token(name)));
};

/**
 * The oracle: the tree with the string at each slotted pointer its address's placeholder, and the
 * root object's `rawXml` member, where it equals the source, the source's placeholder.
 *
 * @param value - The sent tree.
 * @param at - Its pointer.
 * @param slotted - The slotted pointers.
 * @returns The stored tree.
 */
const slottedTreeOf = (value: Json, at: string, slotted: ReadonlySet<string>): Json => {
  const token = (name: string) => `${at}/${name.replaceAll("~", "~0").replaceAll("/", "~1")}`;
  if (typeof value === "string") {
    const digest = digests.get(value);

    return slotted.has(at) && digest !== undefined ? sourcePlaceholderOf(digest) : value;
  }
  if (isJsonArray(value)) {
    return value.map((element, k) => slottedTreeOf(element, token(String(k)), slotted));
  }
  if (value === null || typeof value !== "object") {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([name, member]) => [
      name,
      at === "" && name === "rawXml" && member === rawXml
        ? parsedOf(sourceXmlPlaceholder)
        : slottedTreeOf(member, token(name), slotted),
    ]),
  );
};

/**
 * A slot's spec for an address of {@link digests}.
 *
 * @param address - The address.
 * @returns Its whole-value spec.
 */
const specOf = (address: string) => ({
  address,
  digest: digests.get(address) ?? g.Sha256.ofBytes(new Uint8Array()),
});

describe("a publish's content JSON", () => {
  it("slots exactly the strings at the slotted positions, never a string for equalling an address", () => {
    const random = randomOf(seed);
    const utf8 = new TextDecoder();
    let collisions = 0;
    for (let round = 0; round < 2000; round += 1) {
      const tree = treeOf(random, 4);
      const text = writtenOf(tree, random);
      const sent = parsedOf(text);
      const held = stringsAt(sent, "").filter(
        ([at, value]) => digests.has(value) && at !== "/rawXml",
      );
      const slotted = new Set(held.filter(() => random() < 0.5).map(([at]) => at));
      collisions += held.filter(([at]) => !slotted.has(at)).length;
      const slotsAt = new Map(
        held.filter(([at]) => slotted.has(at)).map(([at, value]) => [at, specOf(value)] as const),
      );
      const stored = Result.getOrThrow(
        storedJsonOf(text, pointerSlotsAt(slotsAt), Option.some(rawXml)),
      );
      const storedText = utf8.decode(stored.bytes);
      assert.deepStrictEqual(JSON.parse(storedText), slottedTreeOf(sent, "", slotted), text);

      let cursor = 0;
      let filled = "";
      for (const slot of stored.slots) {
        assert.isAtLeast(slot.from, cursor, "the slots are in order and apart");
        const kept = utf8.decode(stored.bytes.subarray(slot.from, slot.to));
        const fill = Option.match(slot.digest, {
          onNone: () => {
            assert.strictEqual(
              kept,
              sourceXmlPlaceholder,
              "the source's slot holds its placeholder",
            );

            return encodedValue(rawXml, "jsonValue");
          },
          onSome: (digest) => {
            assert.strictEqual(
              kept,
              sourcePlaceholderOf(digest),
              "a media slot holds its placeholder",
            );
            const address = [...digests].find(
              ([, one]) => g.Sha256.toHex(one) === g.Sha256.toHex(digest),
            );

            return encodedValue(address?.[0] ?? "", "jsonString");
          },
        });
        filled += utf8.decode(stored.bytes.subarray(cursor, slot.from)) + fill;
        cursor = slot.to;
      }
      filled += utf8.decode(stored.bytes.subarray(cursor));
      assert.deepStrictEqual(JSON.parse(filled), sent, "the filled text is the sent tree");
    }
    assert.isAbove(collisions, 0, "some string equalled an address at no slotted position");
  });

  it("refuses a slotted position that does not hold its address", () => {
    const text = JSON.stringify({ a: { _attributes: { src: addressB } }, p: addressA });
    const slotsAt = new Map([["/a/_attributes/src", specOf(addressA)]]);

    assert.deepStrictEqual(
      storedJsonOf(text, pointerSlotsAt(slotsAt), Option.none()),
      Result.fail("unplaced"),
    );
  });

  it("refuses an object that names one member twice", () => {
    const text = `{"a":{"_attributes":{"src":${JSON.stringify(addressA)},"src":"x"}}}`;

    assert.deepStrictEqual(
      storedJsonOf(text, pointerSlotsAt(new Map()), Option.none()),
      Result.fail("duplicate"),
    );
  });
});

/**
 * A test of two parts, the first of two direct sections, the first of which nests a section, and
 * four item refs, the last naming the first's item again: its stored structure is known by
 * construction, every position the admission's.
 */
const testSource = [
  `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="T">`,
  `<qti-test-part identifier="P1" navigation-mode="linear" submission-mode="individual">`,
  `<qti-assessment-section identifier="S1" title="One" visible="true">`,
  `<qti-assessment-item-ref identifier="R1" href="urn:timeback:item:i1"/>`,
  `<qti-assessment-section identifier="S1a" title="Nested" visible="true">`,
  `<qti-assessment-item-ref identifier="R2" href="urn:timeback:item:i2"/>`,
  `</qti-assessment-section></qti-assessment-section>`,
  `<qti-assessment-section identifier="S2" title="Two" visible="true">`,
  `<qti-assessment-item-ref identifier="R3" href="urn:timeback:item:i3"/>`,
  `</qti-assessment-section></qti-test-part>`,
  `<qti-test-part identifier="P2" navigation-mode="nonlinear" submission-mode="simultaneous">`,
  `<qti-assessment-section identifier="S3" title="Three" visible="true">`,
  `<qti-assessment-item-ref identifier="R4" href="urn:timeback:item:i1"/>`,
  `</qti-assessment-section></qti-test-part></qti-assessment-test>`,
].join("");

const bytesOf = (text: string) => new TextEncoder().encode(text);

/**
 * The source {@link testSource} was converted from, as TimeBack stored it: each item ref named by
 * its item's key, upstream's `item_identifiers` (repeated where the test repeats an item), which
 * the conversion renamed apart.
 */
const testSent = bytesOf(
  [
    ["R1", "i1"],
    ["R2", "i2"],
    ["R3", "i3"],
    ["R4", "i1"],
  ].reduce(
    (text, [converted, key]) =>
      text.replace(`identifier="${converted ?? ""}" href=`, `identifier="${key ?? ""}" href=`),
    testSource,
  ),
);

const rule = (kind: "branchRule" | "preCondition", text: string) => ({
  json: bytesOf(text),
  rule: kind,
});

/**
 * Munge's value of {@link testSource}: its parts listed in the other order, since they pair by
 * identifier, each value as the source wrote it, and its references in document order.
 */
const testMunged: Munged = {
  gapRenames: [],
  interactionType: "unknown",
  media: [],
  references: [
    {
      href: Option.some(bytesOf("items/a.xml")),
      identifier: "i1",
      kind: "item",
      nested: Option.none(),
      rules: [rule("branchRule", "b0"), rule("preCondition", "p0"), rule("branchRule", "b1")],
    },
    {
      href: Option.some(bytesOf("")),
      identifier: "i2",
      kind: "item",
      nested: Option.some(bytesOf("S1a")),
      rules: [],
    },
    { href: Option.none(), identifier: "i3", kind: "item", nested: Option.none(), rules: [] },
    {
      href: Option.some(bytesOf("items/a.xml")),
      identifier: "i1",
      kind: "item",
      nested: Option.some(bytesOf("")),
      rules: [],
    },
  ],
  renames: [],
  repairs: [],
  responseRenames: [],
  responseShifts: [],
  rootTitle: bytesOf("T"),
  rubrics: [],
  sourceRoot: "T",
  sourceSlots: [],
  structure: {
    outcomes: [bytesOf("o0")],
    parts: [
      {
        converted: "P2",
        identifier: Option.some(bytesOf("P2")),
        navigationMode: Option.some(bytesOf("nonlinear")),
        rules: [rule("preCondition", "q0")],
        submissionMode: Option.some(bytesOf("simultaneous")),
      },
      {
        converted: "P1",
        identifier: Option.some(bytesOf("P1")),
        navigationMode: Option.some(bytesOf("linear")),
        rules: [],
        submissionMode: Option.none(),
      },
    ],
    sections: ["S1", "S2", "S3"].map((converted) => ({
      converted,
      fixed: false,
      identifier: Option.some(bytesOf(converted)),
      required: false,
      rules: [],
      title: Option.some(bytesOf(converted === "S2" ? "" : converted)),
      visible: true,
    })),
  },
  text: testSource,
};

const testInput: PublishInput = {
  columns: Option.none(),
  identifier: "T",
  kind: "test",
  received: testSource,
  row: Option.some({ body: bytesOf("{}"), content: bytesOf("{}"), title: bytesOf("T") }),
  verdicts: noMediaVerdicts,
};

describe("a publish's test structure", () => {
  it.effect("is munge's values at the admission's positions, paired by identifier", () =>
    Effect.gen(function* structure() {
      const published = yield* publishFactsOf(
        yield* sentDocumentOf(testSent),
        testMunged,
        testInput,
      );
      const { qti, timeback } = published;
      const partStarts = qti.Scope.filter((row) => row.scopeKind === "part").map(
        (row) => row.start,
      );
      const memberStarts = qti.DocumentReference.filter((row) => row.scope === "external").map(
        (row) => row.start,
      );
      const sectionStarts = new Map(qti.Section.map((row) => [row.identifier, row.start]));

      const attributeOf = (start: bigint | undefined, name: string) =>
        timeback.StructureAttribute.filter((row) => row.start === start && row.name === name).map(
          (row) => new TextDecoder().decode(row.value),
        );
      assert.deepStrictEqual(
        timeback.StructurePart.map((row) => [
          attributeOf(row.start, "identifier"),
          row.part,
          row.start,
        ]),
        [
          [["P1"], 0n, partStarts[0]],
          [["P2"], 1n, partStarts[1]],
        ],
      );
      assert.deepStrictEqual(
        attributeOf(partStarts[0], "submissionMode"),
        [],
        "an attribute the source omits is no row",
      );
      assert.deepStrictEqual(attributeOf(partStarts[1], "submissionMode"), ["simultaneous"]);
      assert.deepStrictEqual(
        attributeOf(sectionStarts.get("S2"), "title"),
        [""],
        "an attribute written empty is a row of no bytes",
      );
      assert.deepStrictEqual(
        timeback.StructureSection.map((row) => [
          attributeOf(row.start, "identifier"),
          row.part,
          row.ordinal,
          row.start,
          row.partStart,
        ]),
        [
          [["S1"], 0n, 0n, sectionStarts.get("S1"), partStarts[0]],
          [["S2"], 0n, 1n, sectionStarts.get("S2"), partStarts[0]],
          [["S3"], 1n, 0n, sectionStarts.get("S3"), partStarts[1]],
        ],
      );
      assert.deepStrictEqual(
        timeback.StructureItemRef.map((row) => [
          row.identifier,
          row.part,
          row.section,
          row.place,
          row.start,
        ]),
        [
          ["i1", 0n, 0n, 0n, memberStarts[0]],
          ["i2", 0n, 0n, 1n, memberStarts[1]],
          ["i3", 0n, 1n, 0n, memberStarts[2]],
          ["i1", 1n, 0n, 0n, memberStarts[3]],
        ],
      );
      assert.deepStrictEqual(
        timeback.StructureNestedRef.map((row) => [
          new TextDecoder().decode(row.section),
          row.start,
        ]),
        [
          ["S1a", memberStarts[1]],
          ["", memberStarts[3]],
        ],
        "a nested section with no identifier is served as empty",
      );
      assert.deepStrictEqual(
        memberStarts.map((start) => attributeOf(start, "href")),
        [["items/a.xml"], [""], [], ["items/a.xml"]],
        "a ref's href as written, empty where written empty, no row where absent",
      );
      assert.sameDeepMembers(
        timeback.StructureRule.map((row) => [
          row.ownerKind,
          row.owner,
          row.rule,
          row.place,
          new TextDecoder().decode(row.json),
        ]),
        [
          ["member", memberStarts[0], "branchRule", 0n, "b0"],
          ["member", memberStarts[0], "branchRule", 1n, "b1"],
          ["member", memberStarts[0], "preCondition", 0n, "p0"],
          ["part", partStarts[1], "preCondition", 0n, "q0"],
        ],
        "the rules, each once, in no promised order",
      );
      assert.deepStrictEqual(
        timeback.StructureOutcome.map((row) => row.place),
        [0n],
      );
    }),
  );

  it.effect(
    "names a key's document by its identifier alone, so X and _X publish apart as upstream accepts both, and refuses a root that carries another name",
    () =>
      Effect.gen(function* namedByKey() {
        const rooted = (root: string): Munged => ({
          ...testMunged,
          text: testMunged.text.replace(
            `identifier="T" title="T"`,
            `identifier="${root}" title="T"`,
          ),
        });
        const publishedAs = (identifier: string, root: string) =>
          Effect.flatMap(sentDocumentOf(testSent), (sent) =>
            publishFactsOf(sent, rooted(root), { ...testInput, identifier }),
          );
        const digitLed = yield* publishedAs("1292736", documentNameOf("1292736"));
        const underscored = yield* publishedAs("_1292736", documentNameOf("_1292736"));
        assert.strictEqual(digitLed.version.document.name, "_.1292736");
        assert.strictEqual(underscored.version.document.name, "_1292736");
        const refused = yield* Effect.flip(publishedAs("1292736", "_1292736"));
        assert.strictEqual(
          refused._tag === "PublishRefused" ? refused.reason : refused._tag,
          "name",
          "TimeBack's toNCName root of 1292736 is _1292736's name",
        );
      }),
  );

  it.effect("refuses munge's structure where a direct section of the text is missing", () =>
    Effect.gen(function* missingSection() {
      const refused = yield* Effect.flip(
        publishFactsOf(
          yield* sentDocumentOf(testSent),
          {
            ...testMunged,
            structure: {
              ...testMunged.structure,
              sections: testMunged.structure.sections.slice(0, 2),
            },
          },
          testInput,
        ),
      );
      assert.strictEqual(
        refused._tag === "PublishRefused" ? refused.reason : refused._tag,
        "structure",
      );
    }),
  );

  it.effect("refuses munge's references where they do not pair one to one with the text's", () =>
    Effect.gen(function* missingReference() {
      const refused = yield* Effect.flip(
        publishFactsOf(
          yield* sentDocumentOf(testSent),
          { ...testMunged, references: testMunged.references.slice(0, 3) },
          testInput,
        ),
      );
      assert.strictEqual(
        refused._tag === "PublishRefused" ? refused.reason : refused._tag,
        "references",
      );
    }),
  );

  it.effect("refuses a reference whose href names another key than munge stores for it", () =>
    Effect.gen(function* hrefMismatch() {
      const [first, ...rest] = testMunged.references;
      if (first === undefined) {
        return assert.fail("the test has references");
      }
      const refused = yield* Effect.flip(
        publishFactsOf(
          yield* sentDocumentOf(bytesOf(testSource)),
          { ...testMunged, references: [{ ...first, identifier: "i9" }, ...rest] },
          testInput,
        ),
      );
      assert.strictEqual(
        refused._tag === "PublishRefused" ? refused.reason : refused._tag,
        "references",
        "the converted text's href names i1, munge's key i9",
      );
    }),
  );

  it.effect(
    "refuses munge's references where their identifiers are not the source's item refs, upstream's item_identifiers",
    () =>
      Effect.gen(function* renamedReference() {
        const refused = yield* Effect.flip(
          publishFactsOf(
            yield* sentDocumentOf(
              bytesOf(
                new TextDecoder()
                  .decode(testSent)
                  .replace('identifier="i3" href=', 'identifier="i9" href='),
              ),
            ),
            testMunged,
            testInput,
          ),
        );
        assert.strictEqual(
          refused._tag === "PublishRefused" ? refused.reason : refused._tag,
          "itemRefs",
          "the source's third ref is i9, munge's and the converted href's i3",
        );
      }),
  );

  it.effect(
    "refuses response renames of one source response of two kinds, or a rule's rename to two identifiers",
    () =>
      Effect.gen(function* mixedRenames() {
        const reasonOf = (responseRenames: Munged["responseRenames"]) =>
          Effect.map(
            Effect.flip(
              Effect.flatMap(sentDocumentOf(testSent), (sent) =>
                publishFactsOf(sent, { ...testMunged, responseRenames }, testInput),
              ),
            ),
            (refused) => (refused._tag === "PublishRefused" ? refused.reason : refused._tag),
          );

        assert.strictEqual(
          yield* reasonOf([
            { fresh: "R_2", kind: "split", old: "R" },
            { fresh: "R_typed", kind: "unscored-text", old: "R" },
          ]),
          "renames",
          "one source response's renames are of one kind",
        );
        assert.strictEqual(
          yield* reasonOf([
            { fresh: "R_a", kind: "renamed", old: "R" },
            { fresh: "R_b", kind: "renamed", old: "R" },
          ]),
          "renames",
          "a rename by rule names one new identifier",
        );
      }),
  );
});
