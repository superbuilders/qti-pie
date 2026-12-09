/**
 * The host's collapse (`#pantry/test/gen/genetic/host-laws.ts` `collapse`) is the database's
 * `Text.collapse`, `btrim(regexp_replace(x, '[ \t\n\r]+', ' ', 'g'))`: each run of tab, line
 * feed, carriage return and space one space, then the spaces at either end trimmed, and nothing
 * else. So a value of one no-break space (U+00A0), which XML Schema's `collapse` keeps, is no
 * whitespace to it, and the host holds "E1 derived" as the database does. GEN-A's search found
 * the host alone breaking "E1 derived" where it trimmed with `String.prototype.trim`, which also
 * strips U+00A0: on an interaction attribute (O14) and on a resource's identifier (O29).
 *
 * Oracle: a second implementation, the law oracle (`#pantry/test/oracle.ts` `judge`), against the
 * laws the import's rows break on the host (`#pantry/test/gen/genetic/judge.ts` `judgeOne`).
 *
 * Bound: GEN-A's two reduced packages, an item's `adaptive` and a resource's identifier, each
 * holding every value of one or two characters of {@link spaces}, the characters either collapse
 * reads as whitespace: GEN-A's one U+00A0 among them, and one ASCII space, the control.
 * 2 × (23 + 23²) = 1,104 cases, exhausted ({@link collapseCase}). None shows a disagreement.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { array, characterOf, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect } from "effect";
import { grammar } from "#pantry/grammar/production.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { genomeOf } from "#pantry/test/gen/genetic/genome.ts";
import { judgeOne, shownDisagreement } from "#pantry/test/gen/genetic/judge.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";
import { laws } from "#pantry/test/installed-laws.ts";

/**
 * The text every XML file of the cases opens with.
 */
const declaration = '<?xml version="1.0" encoding="UTF-8"?>';

/**
 * The manifest's opening, through its metadata.
 */
const manifestHead = `${declaration}<manifest identifier="MANIFEST" xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1"><metadata><schemaversion>3.0.1</schemaversion></metadata>`;

/**
 * The characters either collapse reads as whitespace, as the code points they are: XML's `S`
 * (tab, line feed, carriage return and space; XML 1.0 §2.3), which the database's collapse runs
 * and trims, and every other character ECMAScript's `String.prototype.trim` strips (ECMA-262
 * §12.2 WhiteSpace and §12.3 LineTerminator: U+00A0, U+1680, U+2000 to U+200A, U+2028, U+2029,
 * U+202F, U+205F, U+3000 and U+FEFF), which it keeps, but U+000B and U+000C, which XML 1.0's
 * `Char` excludes.
 */
const spaces: Arr.NonEmptyReadonlyArray<string> = Arr.map(
  [
    0x20,
    0x09,
    0x0a,
    0x0d,
    0xa0,
    0x16_80,
    ...Arr.range(0x20_00, 0x20_0a),
    0x20_28,
    0x20_29,
    0x20_2f,
    0x20_5f,
    0x30_00,
    0xfe_ff,
  ] satisfies Arr.NonEmptyReadonlyArray<number>,
  (point) => String.fromCodePoint(point),
);

/**
 * Write a value as an attribute's text: a printable ASCII character as itself, any other as its
 * hexadecimal character reference, so a tab, a line feed or a carriage return reaches the value
 * past attribute-value normalization (XML 1.0 §3.3.3).
 *
 * @param value - The value, its characters in order.
 * @returns Its text.
 */
const attributeText = (value: readonly string[]): string =>
  value
    .map((character) => {
      const point = character.codePointAt(0) ?? 0;

      return point >= 0x20 && point < 0x7f ? character : `&#x${point.toString(16).toUpperCase()};`;
    })
    .join("");

/**
 * Name a value by its code points.
 *
 * @param value - The value, its characters in order.
 * @returns Its name.
 */
const valueName = (value: readonly string[]): string =>
  value
    .map(
      (character) =>
        `U+${(character.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`,
    )
    .join(" ");

/**
 * Where the value is written: an item's `adaptive` (O14) or a resource's identifier (O29).
 */
const places = [
  {
    entries: (value: string): ReadonlyMap<string, string> =>
      new Map([
        [
          "es/choice.xml",
          `${declaration}<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" adaptive="${value}"/>`,
        ],
        [
          "imsmanifest.xml",
          `${manifestHead}<resources><resource type="imsqti_item_xmlv3p0" href="es/choice.xml"/></resources></manifest>`,
        ],
      ]),
    name: "an item's adaptive",
  },
  {
    entries: (value: string): ReadonlyMap<string, string> =>
      new Map([
        [
          "imsmanifest.xml",
          `${manifestHead}<resources><resource identifier="${value}"/></resources></manifest>`,
        ],
      ]),
    name: "a resource's identifier",
  },
] as const;

/**
 * One case of the bound: where its value is written, and the value.
 */
interface Case {
  readonly place: (typeof places)[number];
  readonly value: readonly string[];
}

/**
 * Draw a case: one of the two places, and a value of one or two characters of {@link spaces}.
 */
const collapseCase: Gen<Case> = (source) => ({
  place: source.draw(element(places)),
  value: source.draw(array(characterOf(spaces), { max: 2, min: 1 })),
});

/**
 * How many cases {@link collapseCase} draws: for each place, each value of one character and of
 * two.
 */
const COLLAPSE_CASES = places.length * (spaces.length + spaces.length ** 2);

/**
 * Build a case's package.
 *
 * @param of - The case.
 * @returns The package's entries.
 */
const packageOf = (of: Case): ReadonlyMap<string, Uint8Array> => {
  const text = new TextEncoder();

  return new Map(
    [...of.place.entries(attributeText(of.value))].map(
      ([path, body]) => [path, text.encode(body)] as const,
    ),
  );
};

/**
 * Name a case.
 *
 * @param of - The case.
 * @returns Its name.
 */
const nameOf = (of: Case): string => `${of.place.name} of ${valueName(of.value)}`;

layer(NodeServices.layer, { excludeTestServices: true })(
  "the host's collapse, against the database's",
  (it) => {
    it.effect(
      "trims only the spaces the database trims, so a no-break space breaks no E1 derived on the host",
      (ctx) =>
        searched(
          ctx,
          Effect.gen(function* hostCollapseRuns() {
            const directory = yield* scratchDirectory("host-collapse-");
            const bench = { directory, grammar, laws };

            yield* boxHolds(collapseCase, COLLAPSE_CASES);
            let index = 0;

            return yield* exhaust(
              {
                box: "2 places (an item's adaptive, a resource's identifier) and every value of one or two of the 23 characters either collapse reads as whitespace",
                caseHang: Duration.minutes(5),
                coverage: noCoverage,
                generator: collapseCase,
                literal: nameOf,
                oracle: {
                  kind: "second-implementation",
                  name: "the law oracle, against the laws the import's rows break on the host",
                },
                suite: "pantry/host-collapse",
              },
              (of: Case) =>
                Effect.gen(function* hostCollapseCase() {
                  index += 1;
                  const judged = yield* judgeOne(yield* genomeOf(packageOf(of)), bench, index);
                  const said = `${nameOf(of)}: the oracle ${judged.summary.oracle}; the import ${judged.summary.import}`;
                  const derived = judged.disagreements.filter(
                    (disagreement) =>
                      disagreement.kind === "import-only-law" && disagreement.law === "E1 derived",
                  );

                  assert.deepStrictEqual(derived.map(shownDisagreement), [], said);
                  assert.deepStrictEqual(judged.disagreements.map(shownDisagreement), [], said);
                }),
            );
          }).pipe(Effect.scoped),
        ),
    );
  },
);
