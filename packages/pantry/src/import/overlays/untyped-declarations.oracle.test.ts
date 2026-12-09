/**
 * A declaration whose cardinality or base type spells nothing is still a declaration (spec reading
 * `unspelled-declaration`): a `cardinality` or a `base-type` that is unwritten, empty, padded or no
 * code of its enumeration is only the absence of its typed row, `DeclarationCardinality` or
 * `DeclarationBaseType`, so AL3 or its value domain refuses it alone, while the declaration's row,
 * its values, its mapping and its map keys are read and judged by every law that does not read the
 * missing attribute. The import wrote no `Declaration` row for it before, so "Declaration
 * overlay"'s copy of its cardinality broke beside the value domain the law oracle alone raised, and
 * the oracle in turn judged nothing of such a declaration but its map keys. No row stands for a
 * declaration or a map key now (C18): each is a view, so no law can refuse one's absence.
 *
 * Oracle: a second implementation, the law oracle (`#pantry/test/oracle.ts` `judge`), against the
 * laws the import's rows break on the host (`#pantry/test/gen/genetic/judge.ts` `judgeOne`): no
 * case shows a disagreement but a class a lane's open fix owns (`known`).
 *
 * Bound: an item with one response declaration, its cardinality and its base type each unwritten,
 * each code of its roster as itself or padded, empty, or a word of no enumeration
 * ({@link writtenCase}), and its children a correct response or none beside a mapping of a key `A`
 * or `1`, alone, repeated or beside its zero-padded form, or no mapping ({@link contentCase}):
 * (1 + 2 × 4 + 2) × (1 + 2 × 11 + 2) × 2 × (1 + 2 × 3) = 3,850 packages, exhausted
 * ({@link untypedCase}).
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, element, option } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect, Option } from "effect";
import { baseTypes } from "#pantry/grammar/base-types.ts";
import { recordCardinality, typedCardinalities } from "#pantry/grammar/cardinalities.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { boxHolds } from "#pantry/test/box.ts";
import type { PackageEntries } from "#pantry/test/gen/every-relation.ts";
import { genomeOf } from "#pantry/test/gen/genetic/genome.ts";
import { judgeOne, recordsClassOf, shownDisagreement } from "#pantry/test/gen/genetic/judge.ts";
import type { Signature } from "#pantry/test/gen/genetic/judge.ts";
import { known } from "#pantry/test/gen/genetic/known.ts";
import { lawsOf } from "#pantry/test/oracle.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";

/**
 * The oracle's law tables over the composed grammar.
 */
const laws = lawsOf(grammar);

/**
 * The signatures of the disagreements a lane's open fix owns (`#pantry/test/gen/genetic/known.ts`),
 * which the box sets aside.
 */
const recorded: readonly Signature[] = known.map(({ signature }) => signature);

/**
 * What an attribute of the box is: unwritten, written as no code of its enumeration, or a code.
 */
type Typing = "a code" | "no code" | "unwritten";

/**
 * One value of an attribute the box writes: its text in the start tag, none where it is unwritten,
 * and what it is.
 */
interface Written {
  readonly attribute: string;
  readonly typing: Typing;
}

/**
 * Draw a value of an attribute: none; a code of its roster, as itself or padded with a space,
 * which spells no code, since the enumeration restricts `xs:string`; the empty one; or a word that
 * is no code of it.
 *
 * @param name - The attribute's name.
 * @param codes - The codes, its roster.
 * @param word - A word no code of the roster spells.
 * @returns The generator.
 */
const writtenCase =
  (name: string, codes: Arr.NonEmptyReadonlyArray<string>, word: string): Gen<Written> =>
  (source) => {
    const form = source.draw(element(["unwritten", "code", "empty", "word"] as const));
    if (form === "unwritten") {
      return { attribute: "", typing: "unwritten" };
    }

    if (form === "code") {
      const code = source.draw(element(codes));

      return source.draw(boolean)
        ? { attribute: ` ${name}="${code} "`, typing: "no code" }
        : { attribute: ` ${name}="${code}"`, typing: "a code" };
    }

    return { attribute: ` ${name}="${form === "empty" ? "" : word}"`, typing: "no code" };
  };

/**
 * Draw a cardinality: of the `Cardinality` roster, `single`, `multiple`, `ordered` and `record`,
 * or `many`, which spells none of them.
 */
const cardinalityCase = writtenCase(
  "cardinality",
  [...typedCardinalities, recordCardinality],
  "many",
);

/**
 * Draw a base type: of the `BaseType` roster ({@link baseTypes}), which holds `identifier` and
 * `integer`, which a mapping takes, and `file`, which it does not (`MappableBaseType`), or `bogus`,
 * which spells none of them.
 */
const baseTypeCase = writtenCase("base-type", baseTypes, "bogus");

/**
 * Write a mapping of some keys.
 *
 * @param keys - Its entries' keys.
 * @returns The mapping.
 */
const mappingOf = (keys: readonly string[]): string =>
  `<qti-mapping default-value="0">${keys.map((key) => `<qti-map-entry map-key="${key}" mapped-value="1"/>`).join("")}</qti-mapping>`;

/**
 * The declaration's children, and their name.
 */
interface Content {
  readonly children: string;
  readonly name: string;
}

/**
 * Draw the declaration's children: a correct response with one value or none, beside a mapping or
 * none, its key `A` or `1`, alone, written twice, or beside its form with a leading zero, each
 * lawful (spec reading `string-map-key-case`), which `Value cardinality` and `Typed value` read
 * beside the declaration's cardinality and base type.
 */
const contentCase: Gen<Content> = (source) => {
  const correct = source.draw(boolean);
  const keys = Option.map(
    source.draw(
      option((inner) => ({
        key: inner.draw(element(["A", "1"] as const)),
        second: inner.draw(element(["none", "same", "zero-padded"] as const)),
      })),
    ),
    ({ key, second }) => {
      if (second === "none") {
        return [key];
      }

      return second === "same" ? [key, key] : [key, `0${key}`];
    },
  );
  const mapping = Option.match(keys, { onNone: () => "", onSome: mappingOf });
  const response = correct
    ? "<qti-correct-response><qti-value>A</qti-value></qti-correct-response>"
    : "";

  return {
    children: `${response}${mapping}`,
    name: `${correct ? "a correct response" : "no correct response"}, ${Option.match(keys, {
      onNone: () => "no mapping",
      onSome: (written) => `a mapping of ${written.join(" and ")}`,
    })}`,
  };
};

/**
 * One case: a cardinality, a base type and the declaration's children.
 */
interface Case {
  readonly baseType: Written;
  readonly cardinality: Written;
  readonly content: Content;
}

/**
 * Draw a case: a cardinality, a base type and the declaration's children.
 */
const untypedCase: Gen<Case> = (source) => ({
  baseType: source.draw(baseTypeCase),
  cardinality: source.draw(cardinalityCase),
  content: source.draw(contentCase),
});

/**
 * How many cases {@link untypedCase} draws: each cardinality (none, four codes as themselves or
 * padded, the empty one and a word), each base type (none, eleven codes as themselves or padded,
 * the empty one and a word), and each content (a correct response or none, beside no mapping or one
 * of two keys alone, repeated or beside its padded form).
 */
const UNTYPED_CASES = (1 + 2 * 4 + 2) * (1 + 2 * 11 + 2) * 2 * (1 + 2 * 3);

/**
 * Name a case.
 *
 * @param drawn - The case.
 * @returns Its name.
 */
const nameOf = ({ baseType, cardinality, content }: Case): string =>
  `${cardinality.attribute.trim() || "no cardinality"} ${baseType.attribute.trim() || "no base-type"}, ${content.name}`;

/**
 * Write a case's package: its item and the manifest that lists it.
 *
 * @param drawn - The case.
 * @returns Its entries.
 */
const packageOf = ({ baseType, cardinality, content }: Case): PackageEntries => {
  const item = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i" title="t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE"${cardinality.attribute}${baseType.attribute}>${content.children}</qti-response-declaration></qti-assessment-item>`;
  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schemaversion>3.0.1</schemaversion></metadata><resources><resource identifier="R" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/></resource></resources></manifest>`;

  return new Map([
    ["imsmanifest.xml", new TextEncoder().encode(manifest)],
    ["item.xml", new TextEncoder().encode(item)],
  ]);
};

/**
 * A feature a case notes: its cardinality's typing and its base type's.
 */
type Noted = `base type ${Typing}` | `cardinality ${Typing}`;

layer(NodeServices.layer, { excludeTestServices: true })(
  "a declaration whose cardinality or base type spells nothing",
  (it) => {
    it.effect(
      "keeps its row, its values, its mapping and its map keys, and is judged alike on the import's rows and in the law oracle",
      (ctx) =>
        searched(
          ctx,
          Effect.gen(function* untypedDeclarationRuns() {
            const directory = yield* scratchDirectory("untyped-declarations-");
            const bench = { directory, grammar, laws };
            yield* boxHolds(untypedCase, UNTYPED_CASES);
            let index = 0;

            return yield* exhaust(
              {
                box: "an item's response declaration, its cardinality and its base type each unwritten, a code of its roster as itself or padded, empty, or a word of no enumeration, holding a correct response or none beside no mapping or a mapping of A or 1, alone, repeated or beside its zero-padded form",
                caseHang: Duration.minutes(5),
                coverage: requiredInSpace<Noted>([
                  "base type a code",
                  "base type no code",
                  "base type unwritten",
                  "cardinality a code",
                  "cardinality no code",
                  "cardinality unwritten",
                ]),
                generator: untypedCase,
                literal: nameOf,
                oracle: {
                  kind: "second-implementation",
                  name: "the law oracle against the laws the import's rows break on the host",
                },
                suite: "pantry/untyped-declarations",
              },
              (held: Case, c) =>
                Effect.gen(function* untypedDeclarationCase() {
                  c.note(`cardinality ${held.cardinality.typing}`);
                  c.note(`base type ${held.baseType.typing}`);

                  index += 1;
                  const judged = yield* judgeOne(yield* genomeOf(packageOf(held)), bench, index);

                  assert.deepStrictEqual(
                    judged.disagreements
                      .filter((disagreement) => !recordsClassOf(recorded, disagreement))
                      .map(shownDisagreement),
                    [],
                    `${nameOf(held)}: the oracle ${judged.summary.oracle}; the import ${judged.summary.import}`,
                  );
                }),
            );
          }).pipe(Effect.scoped),
        ),
    );
  },
);
