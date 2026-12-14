/**
 * The property contract a suite draws from a module's record (`#specimen/alpha/pci-contract.ts`),
 * held to the record's own grammar and presence rules on made-up records at the edges no Alpha
 * module reaches today: a value outside a grammar lies outside it, whatever the grammar's least or
 * values; a grammar value no set a form accepts writes is named, with its form, in every form it is
 * missing from; a record with two deciding properties is refused; and an `outside` case passes only
 * on the module's own refusal naming the property, never on any error at all.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { int, map } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { regex } from "arkregex";
import { Effect } from "effect";
import type { AlphaPciGrammar, AlphaPciModule } from "@qti-pie/plate/alpha/pci-modules";
import { contractOf, judge, outsideValuesOf } from "#specimen/alpha/pci-contract.ts";

/**
 * A made-up module of a record, its script and type identifier its id's.
 *
 * @param properties The record.
 * @returns The module.
 */
const madeUpOf = (properties: AlphaPciModule<string>["properties"]): AlphaPciModule<string> => ({
  id: "made-up",
  path: "modules/made-up.js",
  properties,
  role: "interaction",
  script: new URL("file:///made-up.js"),
  typeIdentifier: "urn:fdc:alpha.school:2026:made-up",
});

/**
 * Tell whether a value lies inside a grammar, as `AlphaPciGrammar`'s documentation states it: one
 * of an enumeration's values; decimal digits with no sign and no leading zero, from least to most;
 * a text of least to most characters with no space at either end.
 *
 * @param grammar The grammar.
 * @param value The value.
 * @returns Whether it lies inside.
 */
const inside = (grammar: AlphaPciGrammar, value: string): boolean => {
  switch (grammar.kind) {
    case "enumeration": {
      return grammar.values.includes(value);
    }
    case "integer": {
      return (
        regex("^(?:0|[1-9][0-9]*)$", "u").test(value) &&
        Number(value) >= grammar.least &&
        Number(value) <= grammar.most
      );
    }
    case "text": {
      return (
        value.length >= grammar.least && value.length <= grammar.most && value.trim() === value
      );
    }
  }
};

/**
 * The enumeration values a grammar of the box draws its values from: `none`, which an outside
 * value must not be, and values of one and two characters.
 */
const enumerated = ["none", "x", "xx", "a"] as const;

/**
 * The grammar a code of the box names, in mixed radix: its kind (integer, text, enumeration), then
 * an integer's or a text's least, 0 to 2, and how far its most lies past it, 0 to 4; or an
 * enumeration's values, the nonempty subset of {@link enumerated} the next digits write in binary.
 *
 * @param code The code, 0 to 44.
 * @returns The grammar.
 */
const grammarOf = (code: number): AlphaPciGrammar => {
  const rest = Math.floor(code / 3);

  if (code % 3 === 2) {
    const [first = "none", ...others] = enumerated.filter(
      (_value, at) => ((rest + 1) & (1 << at)) !== 0,
    );

    return { kind: "enumeration", values: [first, ...others] };
  }

  const least = rest % 3;

  return { kind: code % 3 === 0 ? "integer" : "text", least, most: least + Math.floor(rest / 3) };
};

/**
 * Every grammar of the box ({@link grammarOf}).
 */
const grammars = map(int(0, 44), grammarOf);

describe("a module's property contract", () => {
  it.effect("PC1: steps outside every grammar, whatever its least or values: 45 grammars", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every grammar of integers and texts from a least of 0 to 2 to a most up to 4 past it, and every enumeration of a nonempty subset of none, x, xx and a",
          caseHang: "1 minute",
          coverage: noCoverage,
          generator: grammars,
          literal: (grammar) => JSON.stringify(grammar),
          oracle: {
            kind: "specification",
            name: "AlphaPciGrammar's documentation: an enumeration's values; decimal digits with no sign or leading zero from least to most; a text of least to most characters with no space at either end",
          },
          suite: "specimen-alpha/pci-contract",
        },
        (grammar) =>
          Effect.sync(() => {
            const outside = outsideValuesOf(grammar);

            assert.isNotEmpty(outside, `${JSON.stringify(grammar)} has a value outside`);

            for (const { edge, outside: value } of outside) {
              assert.isTrue(
                inside(grammar, edge),
                `${edge} lies inside ${JSON.stringify(grammar)}`,
              );
              assert.isFalse(
                inside(grammar, value),
                `"${value}" lies outside ${JSON.stringify(grammar)}`,
              );
            }
          }),
      ),
    ),
  );

  it("PC2: names a value no accepted set writes in each form it is missing from", () => {
    const madeUp = madeUpOf({
      count: {
        grammar: { kind: "integer", least: 1, most: 2 },
        presence: { kind: "required" },
      },
      shape: {
        grammar: { kind: "enumeration", values: ["round", "square"] },
        presence: { kind: "required" },
      },
      side: {
        grammar: { kind: "integer", least: 1, most: 2 },
        presence: { kind: "required-when", property: "shape", values: ["square"] },
      },
    });
    const { unwritten } = contractOf(
      madeUp,
      (set) => !(set["shape"] === "square" && set["count"] === "2"),
    );

    assert.deepStrictEqual(unwritten, ["shape=square: count=2"]);
  });

  it("PC3: refuses a record two properties decide", () => {
    const madeUp = madeUpOf({
      kind: {
        grammar: { kind: "enumeration", values: ["a", "b"] },
        presence: { kind: "required" },
      },
      look: {
        grammar: { kind: "enumeration", values: ["c", "d"] },
        presence: { kind: "required" },
      },
      size: {
        grammar: { kind: "integer", least: 1, most: 2 },
        presence: { kind: "required-when", property: "kind", values: ["a"] },
      },
      tint: {
        grammar: { kind: "integer", least: 1, most: 2 },
        presence: { kind: "required-when", property: "look", values: ["c"] },
      },
    });

    assert.throws(() => contractOf(madeUp, () => true), regex("kind and look", "u"));
  });

  it("PC4: passes an outside case only on the module's refusal naming the property", () => {
    const madeUp = madeUpOf({
      count: { grammar: { kind: "integer", least: 1, most: 2 }, presence: { kind: "required" } },
    });
    const outside = { kind: "outside", name: "count", properties: { count: "3" } } as const;

    assert.throws(() => {
      judge(madeUp, outside, "failed", ["TypeError: boom"]);
    });
    assert.throws(() => {
      judge(madeUp, outside, "failed", ["MadeUpRefusedError: the PCI cannot run: data-size"]);
    });
    judge(madeUp, outside, "failed", [
      'MadeUpRefusedError: the PCI cannot run: its property data-count is "3"',
    ]);
  });
});
