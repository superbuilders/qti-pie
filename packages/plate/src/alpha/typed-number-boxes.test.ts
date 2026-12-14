/**
 * The box `typed-number-reading` converts (`@qti-pie/processing`'s
 * `alpha/timeback/typed-number.ts`: an `integer` or `float` Text Entry or Extended Text declared
 * `string`, marked `plate-typed-integer` or `plate-typed-float`), against the ruling relayed
 * 2026-12-11: nothing changes for a child. A box's keyboard (`inputModeOf`), its keypad
 * (`keypadOf`: keys, layout, whether they type every text) and the texts it takes (`typedEntry`)
 * are each a function of the reading it is entered by (`enteredReading`) and its `pattern-mask`
 * alone, so where the converted box's entered reading is the original's, so is each of them. The
 * oracle is the original item's own box, read by plate from its declaration as it read it before
 * the conversion.
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Option } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { repairedTree } from "@qti-pie/processing/alpha/timeback-repairs.ts";
import type { XmlElement, XmlNode } from "@qti-pie/processing/alpha/timeback-repairs.ts";
import { numbered } from "@qti-pie/processing/testing.ts";
import { enteredReading, radixOf, typedNumberOf } from "#plate/model/typed-text.ts";
import type { TypedReading } from "#plate/model/typed-text.ts";

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * One box: its response's base type, the interaction, and the attributes plate reads of it.
 */
interface BoxCase {
  readonly attributes: string;
  readonly base: "float" | "integer";
  readonly interaction: "qti-extended-text-interaction" | "qti-text-entry-interaction";
}

/**
 * Draw a box over what plate's reading of it branches on: the number type; the interaction; and
 * its `base` (none, one a number keyboard types, one it does not), its `pattern-mask` and the
 * author's own class beside the mark.
 */
const boxes: Gen<BoxCase> = (source) => ({
  attributes: source.draw(
    element([
      "",
      ` base="8"`,
      ` base="16"`,
      ` pattern-mask="[0-9]{1,3}"`,
      ` class="wide"`,
    ] as const),
  ),
  base: source.draw(element(["float", "integer"] as const)),
  interaction: source.draw(
    element(["qti-extended-text-interaction", "qti-text-entry-interaction"] as const),
  ),
});

/**
 * The item of a box: RESPONSE its single number response, scored by a comparison.
 *
 * @param box - The box.
 * @returns The item's text.
 */
const itemOf = ({ attributes, base, interaction }: BoxCase): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="i" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="${base}"><qti-correct-response><qti-value>7</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p><${interaction} response-identifier="RESPONSE"${attributes}/></p></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-gt><qti-variable identifier="RESPONSE"/><qti-base-value base-type="${base}">5</qti-base-value></qti-gt><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>`;

/**
 * The elements of a tree, in pre-order.
 *
 * @param node - The tree.
 * @returns Its elements.
 */
const elementsOf = (node: XmlNode): readonly XmlElement[] =>
  node.kind === "element" ? [node, ...node.children.flatMap(elementsOf)] : [];

/**
 * An attribute of an element, none where it writes none.
 *
 * @param owner - The element.
 * @param name - The attribute.
 * @returns Its value.
 */
const attribute = (owner: XmlElement | undefined, name: string): Option.Option<string> =>
  Option.fromUndefinedOr(
    owner?.attributes.find((each) => each.namespace === "" && each.local === name)?.value,
  );

/**
 * A box as plate reads it from an item's tree: the number type it is marked as typing, the reading
 * it is entered by, and the classes it carries.
 *
 * @param root - The item.
 * @returns What plate reads of the box.
 */
const plateBox = (root: XmlElement) => {
  const elements = elementsOf(root);
  const declaration = elements.find((each) => each.local === "qti-response-declaration");
  const interaction = elements.find((each) => each.local.endsWith("-interaction"));
  const declared = Option.getOrElse(attribute(declaration, "base-type"), () => "string");
  const baseType: TypedReading["baseType"] =
    declared === "integer" || declared === "float" ? declared : "string";
  const typedNumber = typedNumberOf(baseType, attribute(interaction, "class"));

  return {
    classes: attribute(interaction, "class"),
    reading: enteredReading(
      {
        base: Option.flatMap(
          Option.orElse(attribute(interaction, "base"), () => Option.some("10")),
          (base) => radixOf(Number(base)),
        ),
        baseType,
        blankIsEmpty: true,
      },
      typedNumber,
    ),
    typedNumber,
  };
};

/**
 * Read an item's text as processing's tests read it: crust's tree, numbered.
 *
 * @param text - The text.
 * @returns The tree.
 */
const read = (text: string): XmlElement =>
  numbered(Effect.runSync(readXml(new TextEncoder().encode(text))).root);

describe("a box typed-number-reading converts", () => {
  it.effect("is entered, keyboarded and keyed by the reading of the box it was", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "each number type in each typed interaction, with no base, a base a number keyboard types and one it does not, a pattern-mask, and an author's class",
          caseHang: Duration.seconds(30),
          coverage: noCoverage,
          generator: boxes,
          literal: (box) => JSON.stringify(box),
          oracle: {
            kind: "specification",
            name: "the original box as plate reads it from its own declaration (the reading that decides typedEntry, inputModeOf and keypadOf)",
          },
          suite: "plate/alpha/typed-number-boxes",
        },
        (box) =>
          Effect.sync(() => {
            const original = read(itemOf(box));
            const converted = repairedTree(original, new Set(["typed-number-reading"]));
            assert.deepStrictEqual(converted.fired, ["typed-number-reading"]);

            const before = plateBox(original);
            const after = plateBox(converted.root);
            assert.deepStrictEqual(after.typedNumber, Option.some(box.base), "the box is marked");
            assert.deepStrictEqual(after.reading, before.reading, "the reading it is entered by");
            assert.isTrue(
              Option.getOrElse(
                Option.map(before.classes, (classes) =>
                  Option.exists(after.classes, (now) => now.startsWith(classes)),
                ),
                () => true,
              ),
              "the author's class kept",
            );
          }),
      ),
    ),
  );
});
