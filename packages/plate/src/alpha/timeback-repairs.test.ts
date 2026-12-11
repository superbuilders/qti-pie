/**
 * An item of TimeBack's store converted with every TimeBack repair and written as text
 * (`#plate/alpha/timeback-repairs.ts`), on synthetic look-alikes of the store's shapes with known
 * answers: the text each repair writes, by hand, and the record. The second oracle is processing's
 * own reading: the written text, read again as processing's tests read an item (crust, numbered as
 * pantry numbers it), is the tree the repairs give in memory, but for places, with the same
 * record.
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import {
  choiceIdentity,
  codemodTimeBack,
  enterableKeys,
  gapBins,
  repairedTree,
  repeatedGaps,
  repeatedPoolChoices,
  sharedResponses,
  strayChoices,
  unprefixedGaps,
  treeFallbacks,
} from "@qti-pie/processing/alpha/timeback-repairs.ts";
import type { XmlElement, XmlNode } from "@qti-pie/processing/alpha/timeback-repairs.ts";
import { numbered } from "@qti-pie/processing/testing.ts";
import { convertTimeBackItem } from "#plate/alpha/timeback-repairs.ts";

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * An item with a choice interaction bound to RESPONSE (no typed reading reads it), the
 * declarations and response processing given.
 *
 * @param declarations - Its declarations, SCORE's among them.
 * @param processing - Its response processing's rules.
 * @param prefix - The prefix the item's QTI elements are written with, `""` for none.
 * @returns The item's text.
 */
const choiceItem = (declarations: string, processing: string, prefix: string): string => {
  const p = prefix === "" ? "" : `${prefix}:`;
  const xmlns = prefix === "" ? `xmlns="${ns}"` : `xmlns:${prefix}="${ns}"`;

  return `<${p}qti-assessment-item ${xmlns} identifier="item-1" title="T" adaptive="false" time-dependent="false">${declarations}<${p}qti-item-body><${p}qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><${p}qti-simple-choice identifier="A">A</${p}qti-simple-choice><${p}qti-simple-choice identifier="B">B</${p}qti-simple-choice></${p}qti-choice-interaction></${p}qti-item-body><${p}qti-response-processing>${processing}</${p}qti-response-processing></${p}qti-assessment-item>`;
};

/**
 * An item with a choice interaction, its QTI elements in the default namespace.
 *
 * @param declarations - Its declarations, SCORE's among them.
 * @param processing - Its response processing's rules.
 * @returns The item's text.
 */
const plainItem = (declarations: string, processing: string): string =>
  choiceItem(declarations, processing, "");

/**
 * An item with a text entry bound to RESPONSE, which the typed readings read.
 *
 * @param declared - Its declarations, SCORE's among them.
 * @param processing - Its response processing's rules.
 * @returns The item's text.
 */
const textEntryItem = (declared: string, processing: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false">${declared}<qti-item-body><p>Q <qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing>${processing}</qti-response-processing></qti-assessment-item>`;

/**
 * RESPONSE a single identifier, SCORE a float out of 1.
 */
const declarations = `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`;

/**
 * RESPONSE of a base type, its correct value 7, and SCORE a float out of 1.
 *
 * @param base - RESPONSE's base type.
 * @returns The declarations.
 */
const typedDeclarations = (base: string): string =>
  `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="${base}"><qti-correct-response><qti-value>7</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`;

/**
 * SCORE set to 1 where a condition holds.
 *
 * @param condition - The condition.
 * @returns The rule.
 */
const scoredIf = (condition: string): string =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * A match of RESPONSE with a literal of an element's name.
 *
 * @param name - The literal's element: `qti-value` as the store writes it, or `qti-base-value`.
 * @returns The match.
 */
const literal = (name: string): string =>
  `<qti-match><qti-variable identifier="RESPONSE"/><${name} base-type="identifier">A</${name}></qti-match>`;

/**
 * QTI's elements of a text written with the prefix `qti:`.
 *
 * @param text - The text.
 * @returns It prefixed.
 */
const prefixed = (text: string): string =>
  text.replaceAll("<qti-", "<qti:qti-").replaceAll("</qti-", "</qti:qti-");

/**
 * A tree's content as processing reads it, without places: adjacent character data joined, as a
 * reader joins it, and empty runs dropped.
 *
 * @param element - The tree.
 * @returns Its content.
 */
const contentOf = (element: XmlElement): unknown => {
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

    children.push(child.kind === "element" ? contentOf(child) : { kind: child.kind });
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
 * The text STORE-DECLARE's rules and shims leave of an item.
 *
 * @param xml - The item's text.
 * @returns The text.
 */
const ruledText = (xml: string): string => {
  const read = codemodTimeBack(xml);

  return read.kind === "read" ? (read.codemodded?.xml ?? xml) : assert.fail(read.detail);
};

/**
 * Convert an item, and hold that its text read again is the tree processing's own steps give in
 * memory, with the same record.
 *
 * @param xml - The item's text.
 * @returns The converted item.
 */
const converted = Effect.fn("test.converted")(function* converted(xml: string) {
  const written = yield* convertTimeBackItem(xml);
  const read = codemodTimeBack(xml);
  const ruled = read.kind === "read" ? read.codemodded : assert.fail(read.detail);
  const unprefixed = unprefixedGaps(yield* processingRead(ruled?.xml ?? xml));
  const shared = sharedResponses(unprefixed.root);
  const repaired = repairedTree(shared.root, new Set(treeFallbacks.map(({ id }) => id)));
  const gaps = repeatedGaps(repaired.root);
  const bins = gapBins(gaps.root);
  const stray = strayChoices(bins.root);
  const pools = repeatedPoolChoices(stray.root);
  const choices = choiceIdentity(pools.root);
  if (choices.kind === "refused") {
    return assert.fail(choices.detail);
  }

  assert.deepStrictEqual(written.textRules, ruled?.fired ?? [], "the text rules recorded");
  assert.deepStrictEqual(written.treeFallbacks, repaired.fired, "the tree's fallbacks recorded");
  assert.deepStrictEqual(written.gapRenames, gaps.renames, "the gap renames recorded");
  assert.deepStrictEqual(written.binRewrites, bins.rewrites, "the bin rewrites recorded");
  assert.deepStrictEqual(written.strayChoices, stray.repaired, "the stray choices recorded");
  assert.deepStrictEqual(written.gapsNamed, unprefixed.named, "the QTI 2 gaps named recorded");
  assert.deepStrictEqual(
    written.responsesApart,
    shared.apart,
    "the responses bound apart recorded",
  );
  assert.deepStrictEqual(written.choicesApart, pools.apart, "the repeats written apart recorded");
  assert.deepStrictEqual(written.choiceRenames, choices.renames, "the choice renames recorded");
  assert.deepStrictEqual(written.choiceFeedback, choices.feedback, "the feedback recorded");
  const keys = enterableKeys(repaired.root, choices.root);
  assert.deepStrictEqual(written.keyFates, keys.fates, "the key fates recorded");
  assert.deepStrictEqual(
    contentOf(yield* processingRead(written.text)),
    contentOf(keys.root),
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

describe("convertTimeBackItem", () => {
  it.effect("writes a qti-value literal as the qti-base-value it spells, and records it", () =>
    Effect.gen(function* () {
      const before = plainItem(declarations, scoredIf(literal("qti-value")));
      const written = yield* converted(before);
      assert.deepStrictEqual(written.treeFallbacks, ["value-literal"]);
      assert.strictEqual(
        written.text,
        ruledText(before).replace(literal("qti-value"), literal("qti-base-value")),
      );
    }),
  );

  it.effect("writes a later qti-response-if as a qti-response-else-if", () =>
    Effect.gen(function* () {
      const branch = (kind: string, choice: string): string =>
        `<qti-response-${kind}><qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">${choice}</qti-base-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-${kind}>`;
      const before = plainItem(
        declarations,
        `<qti-response-condition>${branch("if", "A")}${branch("if", "B")}</qti-response-condition>`,
      );
      const written = yield* converted(before);
      assert.deepStrictEqual(written.treeFallbacks, ["later-response-if"]);
      assert.strictEqual(
        written.text,
        ruledText(before).replace(branch("if", "B"), branch("else-if", "B")),
      );
    }),
  );

  it.effect(
    "keeps the prolog, comments, instructions, CDATA, prefixed attributes and entity references a repair does not touch",
    () =>
      Effect.gen(function* () {
        const prolog = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE qti-assessment-item SYSTEM "qti.dtd">\n<!-- authored -->\n`;
        const note = `<qti-outcome-declaration identifier="NOTE" cardinality="single" base-type="string" interpretation="a&nbsp;b" xml:lang="en"><qti-default-value><qti-value><![CDATA[a < b]]></qti-value></qti-default-value></qti-outcome-declaration>`;
        const kept = (name: string): string =>
          `<qti-match><qti-variable identifier="RESPONSE"/><${name} base-type="identifier">A<!-- kept --></${name}></qti-match>`;
        const before = `${prolog}${plainItem(`<?author keep?>${declarations}${note}`, scoredIf(kept("qti-value")))}`;
        const written = yield* converted(before);
        assert.deepStrictEqual(written.treeFallbacks, ["value-literal"]);
        assert.strictEqual(
          written.text,
          ruledText(before).replace(kept("qti-value"), kept("qti-base-value")),
        );
      }),
  );

  it.effect("names a new element with the prefix QTI's namespace is bound to", () =>
    Effect.gen(function* () {
      const operator = `<qti-custom-operator class="com.alpha-1edtech.AlgebraicEquivalence"><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-custom-operator>`;
      const before = choiceItem(prefixed(declarations), prefixed(scoredIf(operator)), "qti");
      const written = yield* converted(before);
      assert.deepStrictEqual(written.treeFallbacks, ["algebraic-equivalence-operands"]);

      const root = numbered((yield* readXml(new TextEncoder().encode(written.text))).root);
      const and = elementsOf(root).find((element) => element.local === "qti-and");
      assert.strictEqual(and?.namespace, ns, "the new and is QTI's");
      assert.isFalse(written.text.includes(" xmlns="), "no namespace declared anew");
      assert.isTrue(written.text.includes("<qti:qti-and>"), "the new and written with qti:");
    }),
  );

  it.effect("gives an item no repair of the tree changes back as the text rules left it", () =>
    Effect.gen(function* () {
      const before = `<?xml version='1.0'?>${plainItem(declarations, scoredIf(`<qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"></qti-correct></qti-match>`))}`;
      const written = yield* converted(before);
      assert.deepStrictEqual(written.treeFallbacks, []);
      assert.strictEqual(written.text, ruledText(before));
    }),
  );

  it.effect("renames a prefixed element with its prefix, and converts nothing twice", () =>
    Effect.gen(function* () {
      const before = choiceItem(
        prefixed(declarations),
        prefixed(scoredIf(literal("qti-value"))),
        "qti",
      );
      const written = yield* converted(before);
      assert.deepStrictEqual(written.treeFallbacks, ["value-literal"]);
      assert.strictEqual(
        written.text,
        ruledText(before).replace(
          prefixed(literal("qti-value")),
          prefixed(literal("qti-base-value")),
        ),
      );

      const again = yield* converted(written.text);
      assert.deepStrictEqual(
        [again.textRules, again.treeFallbacks, again.text],
        [[], [], written.text],
      );
    }),
  );

  it.effect("writes two interactions' repeated choices apart, and records the renames", () =>
    Effect.gen(function* () {
      const inline = (response: string): string =>
        `<qti-inline-choice-interaction response-identifier="${response}"><qti-inline-choice identifier="option_0">x</qti-inline-choice><qti-inline-choice identifier="option_1">y</qti-inline-choice></qti-inline-choice-interaction>`;
      const declared = (response: string): string =>
        `<qti-response-declaration identifier="${response}" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>option_1</qti-value></qti-correct-response></qti-response-declaration>`;
      const before = `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false">${declared("P")}${declared("Q")}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p>${inline("P")} ${inline("Q")}</p></qti-item-body><qti-response-processing>${scoredIf(`<qti-and><qti-match><qti-variable identifier="P"/><qti-correct identifier="P"/></qti-match><qti-match><qti-variable identifier="Q"/><qti-correct identifier="Q"/></qti-match></qti-and>`)}</qti-response-processing></qti-assessment-item>`;
      const written = yield* converted(before);
      assert.deepStrictEqual(written.choiceRenames, [
        {
          pool: [
            { from: "option_0", to: "tb_c_2_option_0" },
            { from: "option_1", to: "tb_c_2_option_1" },
          ],
          response: "Q",
          shape: "identifier",
        },
      ]);
      assert.isTrue(written.text.includes(`<qti-inline-choice identifier="tb_c_2_option_1">y`));
    }),
  );

  it.effect("drops a key's later repeat of a value, and records its fate", () =>
    Effect.gen(function* () {
      const key = (values: readonly string[]): string =>
        `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier"><qti-correct-response>${values.map((value) => `<qti-value>${value}</qti-value>`).join("")}</qti-correct-response></qti-response-declaration>`;
      const rest = `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`;
      const matched = scoredIf(
        `<qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match>`,
      );
      const before = plainItem(`${key(["A", "B", "A"])}${rest}`, matched).replace(
        `max-choices="1"`,
        `max-choices="2"`,
      );
      const written = yield* converted(before);
      assert.deepStrictEqual(written.keyFates, [
        { kind: "deduplicated", removed: ["A"], response: "RESPONSE" },
      ]);
      assert.strictEqual(
        written.text,
        ruledText(before).replace(key(["A", "B", "A"]), key(["A", "B"])),
      );
    }),
  );

  it.effect("writes the typed readings into a text as they read the tree, and records each", () =>
    Effect.gen(function* () {
      const text = yield* converted(
        textEntryItem(
          typedDeclarations("string"),
          scoredIf(
            `<qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match>`,
          ),
        ),
      );
      assert.deepStrictEqual(text.treeFallbacks, ["text-entry-normalise"]);
      assert.isTrue(text.text.includes("custom-operator/normalize-text"));

      const number = yield* converted(
        textEntryItem(
          typedDeclarations("integer"),
          scoredIf(
            `<qti-gt><qti-variable identifier="RESPONSE"/><qti-base-value base-type="integer">5</qti-base-value></qti-gt>`,
          ),
        ),
      );
      assert.deepStrictEqual(number.treeFallbacks, ["typed-number-reading"]);
      assert.isTrue(number.text.includes(`base-type="string"`));
      assert.isTrue(number.text.includes("custom-operator/read-integer"));
    }),
  );

  it.effect(
    "converts a text entry keyed several ways and read as a condition once: a second conversion changes nothing",
    () =>
      Effect.gen(function* () {
        const before = textEntryItem(
          `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>Magnetic resonance imaging</qti-value><qti-value>MRI</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-outcome-declaration identifier="FEEDBACK-INLINE" cardinality="single" base-type="string"/>`,
          `<qti-response-condition><qti-response-if><qti-correct identifier="RESPONSE"/><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1.0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0.0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition><qti-set-outcome-value identifier="FEEDBACK-INLINE"><qti-variable identifier="RESPONSE"/></qti-set-outcome-value>`,
        );
        const written = yield* converted(before);
        assert.deepStrictEqual(written.treeFallbacks, ["text-entry-normalise"]);

        const again = yield* converted(written.text);
        assert.deepStrictEqual(
          [again.textRules, again.treeFallbacks, again.keyFates, again.text],
          [[], [], [], written.text],
        );
      }),
  );

  it.effect("refuses a text whose declaration names an encoding other than UTF-8", () =>
    Effect.gen(function* () {
      const before = `<?xml version="1.0" encoding="ISO-8859-1"?>${plainItem(declarations, scoredIf(literal("qti-value")))}`;
      const refused = yield* Effect.flip(convertTimeBackItem(before));
      assert.strictEqual(refused._tag, "DeclaredEncoding");
    }),
  );
});
