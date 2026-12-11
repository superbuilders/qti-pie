/**
 * The TimeBack fallbacks written into an item's text (`#plate/alpha/timeback-repairs.ts`), on
 * synthetic look-alikes of the store's shapes with known answers: the text each repair writes, by
 * hand, and the fallbacks recorded. The second oracle is processing's own reading: the written
 * text, read again as processing's tests read an item (crust, numbered as pantry numbers it), is
 * the tree the fallbacks give in memory, but for places.
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { repairedTree, treeFallbacks } from "@qti-pie/processing/alpha/timeback-repairs.ts";
import type {
  TreeFallbackId,
  XmlElement,
  XmlNode,
} from "@qti-pie/processing/alpha/timeback-repairs.ts";
import { numbered } from "@qti-pie/processing/testing.ts";
import { repairTimeBackText } from "#plate/alpha/timeback-repairs.ts";

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * Every fallback of the tree.
 */
const every: ReadonlySet<TreeFallbackId> = new Set(treeFallbacks.map(({ id }) => id));

/**
 * The typed readings: each writes an operator around every read of a typed response, so each fires
 * on nearly every text-entry item here; they are written into a text apart, below.
 */
const typedReadings: ReadonlySet<TreeFallbackId> = new Set([
  "string-number-comparison",
  "text-entry-normalise",
  "typed-number-reading",
]);

/**
 * The fallbacks a converter writes into the content, the typed readings aside: every one but
 * gap-capacity, tied to grading.
 */
const content: ReadonlySet<TreeFallbackId> = new Set(
  [...every].filter((id) => id !== "gap-capacity" && !typedReadings.has(id)),
);

/**
 * An item with a text entry bound to RESPONSE, the declarations and response processing given.
 *
 * @param declarations - Its declarations, SCORE's among them.
 * @param processing - Its response processing's rules.
 * @param prefix - The prefix the root and the item body's QTI elements are written with, `""` for
 *   none.
 * @returns The item's text.
 */
const textItem = (declarations: string, processing: string, prefix: string): string => {
  const p = prefix === "" ? "" : `${prefix}:`;
  const xmlns = prefix === "" ? `xmlns="${ns}"` : `xmlns:${prefix}="${ns}"`;

  return `<${p}qti-assessment-item ${xmlns} identifier="item-1" title="T" adaptive="false" time-dependent="false">${declarations}<${p}qti-item-body><p>Q <${p}qti-text-entry-interaction response-identifier="RESPONSE"/></p></${p}qti-item-body><${p}qti-response-processing>${processing}</${p}qti-response-processing></${p}qti-assessment-item>`;
};

/**
 * An item with a text entry bound to RESPONSE, its QTI elements in the default namespace.
 *
 * @param declarations - Its declarations, SCORE's among them.
 * @param processing - Its response processing's rules.
 * @returns The item's text.
 */
const plainItem = (declarations: string, processing: string): string =>
  textItem(declarations, processing, "");

/**
 * RESPONSE a single string, SCORE a float out of 1.
 */
const stringDeclarations = `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>7</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`;

/**
 * SCORE set to 1 where a condition holds.
 *
 * @param condition - The condition.
 * @returns The rule.
 */
const scoredIf = (condition: string): string =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * A tree's content as processing reads it, without places: adjacent character data joined, as a
 * reader joins it, and empty runs dropped.
 *
 * @param element - The tree.
 * @returns Its content.
 */
const content_ = (element: XmlElement): unknown => {
  const children: unknown[] = [];
  for (const child of element.children) {
    const last = children.at(-1);
    if (child.kind === "text") {
      if (child.value === "") {
        continue;
      }

      if (typeof last === "string") {
        children[children.length - 1] = last + child.value;
        continue;
      }

      children.push(child.value);
      continue;
    }

    children.push(child.kind === "element" ? content_(child) : { kind: child.kind });
  }

  return {
    attributes: element.attributes
      .filter((attribute) => attribute.namespace !== "http://www.w3.org/2000/xmlns/")
      .map(({ local, namespace, value }) => ({ local, namespace, value })),
    children,
    local: element.local,
    namespace: element.namespace,
  };
};

/**
 * An item's text as processing's tests read it: crust's tree, numbered.
 *
 * @param text - The text.
 * @returns The tree.
 */
const processingRead = (text: string) =>
  Effect.map(readXml(new TextEncoder().encode(text)), (document) => numbered(document.root));

/**
 * Repair a text, and hold that its text read again is the tree the fallbacks give in memory.
 *
 * @param text - The item's text.
 * @param chosen - The fallbacks.
 * @returns The repaired text and the fallbacks that changed it.
 */
const repaired = Effect.fn("test.repaired")(function* repaired(
  text: string,
  chosen: ReadonlySet<TreeFallbackId>,
) {
  const written = yield* repairTimeBackText(text, chosen);
  const inMemory = repairedTree(yield* processingRead(text), chosen);
  assert.deepStrictEqual(written.fired, inMemory.fired, "the fallbacks recorded");
  assert.deepStrictEqual(
    content_(yield* processingRead(written.text)),
    content_(inMemory.root),
    "the written text, read again, is the tree in memory",
  );

  return written;
});

/**
 * The elements of a tree, in pre-order.
 *
 * @param node - The tree.
 * @returns Its elements.
 */
const elementsOf = (node: XmlNode): readonly XmlElement[] =>
  node.kind === "element" ? [node, ...node.children.flatMap(elementsOf)] : [];

describe("repairTimeBackText", () => {
  it.effect("writes a qti-value literal as the qti-base-value it spells, and records it", () =>
    Effect.gen(function* () {
      const literal = (name: string): string =>
        `<qti-match><qti-variable identifier="RESPONSE"/><${name} base-type="string">7</${name}></qti-match>`;
      const before = plainItem(stringDeclarations, scoredIf(literal("qti-value")));
      const written = yield* repaired(before, content);
      assert.deepStrictEqual(written.fired, ["value-literal"]);
      assert.strictEqual(
        written.text,
        plainItem(stringDeclarations, scoredIf(literal("qti-base-value"))),
      );
    }),
  );

  it.effect("writes a later qti-response-if as a qti-response-else-if", () =>
    Effect.gen(function* () {
      const branch = (kind: string, text: string): string =>
        `<qti-response-${kind}><qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">${text}</qti-base-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-${kind}>`;
      const before = plainItem(
        stringDeclarations,
        `<qti-response-condition>${branch("if", "1000")}${branch("if", "1,000")}</qti-response-condition>`,
      );
      const written = yield* repaired(before, content);
      assert.deepStrictEqual(written.fired, ["later-response-if"]);
      assert.strictEqual(
        written.text,
        plainItem(
          stringDeclarations,
          `<qti-response-condition>${branch("if", "1000")}${branch("else-if", "1,000")}</qti-response-condition>`,
        ),
      );
    }),
  );

  it.effect(
    "keeps the prolog, comments, instructions, CDATA, prefixed attributes and entity references a repair does not touch",
    () =>
      Effect.gen(function* () {
        const prolog = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE qti-assessment-item SYSTEM "qti.dtd">\n<!-- authored -->\n`;
        const note = `<qti-outcome-declaration identifier="NOTE" cardinality="single" base-type="string" interpretation="a&nbsp;b" xml:lang="en"><qti-default-value><qti-value><![CDATA[a < b]]></qti-value></qti-default-value></qti-outcome-declaration>`;
        const before = `${prolog}${plainItem(
          `<?author keep?>${stringDeclarations}${note}`,
          scoredIf(
            `<qti-match><qti-variable identifier="RESPONSE"/><qti-value base-type="string">7&nbsp;<!-- kept --></qti-value></qti-match>`,
          ),
        )}`;
        const written = yield* repaired(before, content);
        assert.deepStrictEqual(written.fired, ["value-literal"]);
        assert.strictEqual(
          written.text,
          `${prolog}${plainItem(
            `<?author keep?>${stringDeclarations}${note}`,
            scoredIf(
              `<qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">7&nbsp;<!-- kept --></qti-base-value></qti-match>`,
            ),
          )}`,
        );
      }),
  );

  it.effect("names a new element with the prefix QTI's namespace is bound to", () =>
    Effect.gen(function* () {
      const q = (text: string): string =>
        text.replaceAll("<qti-", "<qti:qti-").replaceAll("</qti-", "</qti:qti-");
      const operator = `<qti-custom-operator class="com.alpha-1edtech.AlgebraicEquivalence"><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-custom-operator>`;
      const before = textItem(q(stringDeclarations), q(scoredIf(operator)), "qti");
      const written = yield* repaired(before, content);
      assert.deepStrictEqual(written.fired, ["algebraic-equivalence-operands"]);

      const root = numbered((yield* readXml(new TextEncoder().encode(written.text))).root);
      const and = elementsOf(root).find((element) => element.local === "qti-and");
      assert.strictEqual(and?.namespace, ns, "the new and is QTI's");
      assert.isFalse(written.text.includes(" xmlns="), "no namespace declared anew");
      assert.isTrue(written.text.includes("<qti:qti-and>"), "the new and written with qti:");
    }),
  );

  it.effect("gives an item no chosen fallback changes back as written", () =>
    Effect.gen(function* () {
      const before = `<?xml version='1.0'?>${plainItem(stringDeclarations, scoredIf(`<qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"></qti-correct></qti-match>`))}`;
      const written = yield* repaired(before, content);
      assert.deepStrictEqual(written, { fired: [], text: before });

      const literal = plainItem(
        stringDeclarations,
        scoredIf(
          `<qti-match><qti-variable identifier="RESPONSE"/><qti-value base-type="string">7</qti-value></qti-match>`,
        ),
      );
      assert.deepStrictEqual(yield* repaired(literal, new Set()), { fired: [], text: literal });
    }),
  );

  it.effect("renames a prefixed element with its prefix, and repairs nothing twice", () =>
    Effect.gen(function* () {
      const q = (text: string): string =>
        text.replaceAll("<qti-", "<qti:qti-").replaceAll("</qti-", "</qti:qti-");
      const literal = (name: string): string =>
        q(
          `<qti-match><qti-variable identifier="RESPONSE"/><${name} base-type="string">7</${name}></qti-match>`,
        );
      const before = textItem(q(stringDeclarations), q(scoredIf(literal("qti-value"))), "qti");
      const written = yield* repaired(before, content);
      assert.deepStrictEqual(written.fired, ["value-literal"]);
      assert.strictEqual(
        written.text,
        textItem(q(stringDeclarations), q(scoredIf(literal("qti-base-value"))), "qti"),
      );
      assert.deepStrictEqual(yield* repaired(written.text, content), {
        fired: [],
        text: written.text,
      });
    }),
  );

  it.effect("refuses a text whose declaration names an encoding other than UTF-8", () =>
    Effect.gen(function* () {
      const before = `<?xml version="1.0" encoding="ISO-8859-1"?>${plainItem(stringDeclarations, scoredIf(`<qti-match><qti-variable identifier="RESPONSE"/><qti-value base-type="string">7 × 2</qti-value></qti-match>`))}`;
      const refused = yield* Effect.flip(repairTimeBackText(before, content));
      assert.strictEqual(refused._tag, "DeclaredEncoding");
    }),
  );

  it.effect("writes the typed readings into a text as they read the tree, and records each", () =>
    Effect.gen(function* () {
      const text = yield* repaired(
        plainItem(
          stringDeclarations,
          scoredIf(
            `<qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match>`,
          ),
        ),
        typedReadings,
      );
      assert.deepStrictEqual(text.fired, ["text-entry-normalise"]);
      assert.isTrue(text.text.includes("custom-operator/normalize-text"));

      const number = yield* repaired(
        plainItem(
          `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="integer"><qti-correct-response><qti-value>7</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
          scoredIf(
            `<qti-gt><qti-variable identifier="RESPONSE"/><qti-base-value base-type="integer">5</qti-base-value></qti-gt>`,
          ),
        ),
        typedReadings,
      );
      assert.deepStrictEqual(number.fired, ["typed-number-reading"]);
      assert.isTrue(number.text.includes(`base-type="string"`));
      assert.isTrue(number.text.includes("custom-operator/read-integer"));
    }),
  );
});
