/**
 * A second declaration of a name is refused by `Declaration key` alone, on the import's rows as in
 * the law oracle (spec reading `identifier-names-one-variable`): what a reference or a reading
 * reads of a document's names is a name view over its declarations' `identifier` attributes
 * (`NamedDeclaration` of `#pantry/qti/names.ts`), which states the key no second time, so a second
 * declaration breaks no law beside the key, "E1 derived" among them.
 *
 * Oracle: a second implementation, the law oracle (`#pantry/test/oracle.ts` `judge`), against the
 * laws the import's rows break on the host (`#pantry/test/gen/genetic/judge.ts` `judgeOne`): no
 * case shows any disagreement, and each side breaks `Declaration key` exactly where a name is
 * declared again, the import's rows by the key's restatement over the host's rows
 * (`#pantry/test/declaration-queries.ts`), since the key is a rule over a query the host judge
 * leaves to the database.
 *
 * Bound: the every-relation package, whose item looks up its outcome `SCORE` (its own processing,
 * the test's `ref1.SCORE`, a variable mapping's source and a `qti-test-variables`) and its template
 * `N` (its template processing, a printed variable and the test's template default), with one of
 * the two declared one, two or three times: each added declaration of the original's codes or of
 * others, all of them before the original or after it where any is added. 26 packages, exhausted
 * ({@link duplicateCase}).
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, boolean, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect } from "effect";
import { grammar } from "#pantry/grammar/production.ts";
import { readProgram } from "#pantry/import/program.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { declarationQueryLawsOf } from "#pantry/test/declaration-queries.ts";
import { everyRelationPackage, scopedPackage } from "#pantry/test/gen/every-relation.ts";
import type { PackageEntries } from "#pantry/test/gen/every-relation.ts";
import { genomeOf } from "#pantry/test/gen/genetic/genome.ts";
import { judgeOne, shownDisagreement } from "#pantry/test/gen/genetic/judge.ts";
import { previewRowsOf } from "#pantry/test/host-judge.ts";
import { lawsOf } from "#pantry/test/oracle.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * The oracle's law tables over the composed grammar.
 */
const laws = lawsOf(grammar);

/**
 * The package every case starts from.
 */
const base = everyRelationPackage({ choices: 2, hotspots: 1, hottexts: 1 });

/**
 * The item whose declarations a case adds to.
 */
const itemPath = "items/item.xml";

/**
 * One declared name of the item: the original declaration's start tag, and an added declaration of
 * the original's codes and one of other codes.
 */
interface Declared {
  readonly added: { readonly other: string; readonly same: string };
  readonly original: string;
}

/**
 * The outcome `SCORE`, which the item's processing, the test's `ref1.SCORE`, its variable mapping's
 * source and its `qti-test-variables` look up.
 */
const score: Declared = {
  added: {
    other:
      '<qti-outcome-declaration identifier="SCORE" cardinality="multiple" base-type="integer"/>',
    same: '<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>',
  },
  original:
    '<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="10" normal-minimum="0" mastery-value="5">',
};

/**
 * The template `N`, which the item's template processing and printed variable and the test's
 * template default look up.
 */
const template: Declared = {
  added: {
    other: '<qti-template-declaration identifier="N" cardinality="single" base-type="string"/>',
    same: '<qti-template-declaration identifier="N" cardinality="single" base-type="integer"/>',
  },
  original: '<qti-template-declaration identifier="N" cardinality="single" base-type="integer"/>',
};

/**
 * The codes of an added declaration: the original's, or others.
 */
type Codes = keyof Declared["added"];

/**
 * How many times a case declares its name.
 */
type Times = "declared once" | "declared three times" | "declared twice";

/**
 * A case's added declarations: their codes, and how many times the name is declared with them.
 */
interface Added {
  readonly codes: readonly Codes[];
  readonly times: Times;
}

/**
 * One case: the name declared again, its added declarations, and whether they stand before the
 * original or after its element.
 */
interface Case extends Added {
  readonly before: boolean;
  readonly name: Declared;
}

/**
 * The codes an added declaration takes, each its own: the original's, or others.
 */
const CODES = ["same", "other"] as const satisfies readonly Codes[];

/**
 * Name how many times a case declares its name: once where it adds no declaration, twice where it
 * adds one, three times where it adds two.
 *
 * @param added How many declarations it adds.
 * @returns How many times it declares the name.
 */
const timesOf = (added: number): Times => {
  if (added === 0) {
    return "declared once";
  }

  return added === 1 ? "declared twice" : "declared three times";
};

/**
 * Draw a case: one of the two names, none, one or two added declarations, each of the original's
 * codes or others, and, where it adds any, whether they stand before the original or after it.
 */
const duplicateCase: Gen<Case> = (source) => {
  const name = source.draw(element([score, template]));
  const codes = source.draw(array(element(CODES), { max: 2, min: 0 }));
  const before = codes.length > 0 && source.draw(boolean);

  return {
    before,
    codes,
    name,
    times: timesOf(codes.length),
  };
};

/**
 * How many cases {@link duplicateCase} draws: for each of the two names, its declaration alone, and
 * each of the 2 + 4 lists of one or two codes before the original or after it.
 */
const DUPLICATE_CASES = 2 * (1 + (2 + 4) * 2);

/**
 * Name a case.
 *
 * @param kase - The case.
 * @returns Its name, its added declarations' codes and where they stand.
 */
const caseLiteral = ({ before, codes, name, times }: Case): string =>
  `${name.original} ${times}, added ${codes.join(" and ") || "nothing"} ${before ? "before" : "after"} it`;

/**
 * The end of the original declaration's element: its start tag where it is empty, else the end tag
 * after it.
 *
 * @param text - The item's text.
 * @param original - The original's start tag.
 * @returns The offset just past the element.
 */
const endOf = (text: string, original: string): number => {
  const start = text.indexOf(original);
  const empty = original.endsWith("/>");
  const close = `</${original.slice(1, original.indexOf(" "))}>`;

  return empty ? start + original.length : text.indexOf(close, start) + close.length;
};

/**
 * Write a case's package: the base, its item declaring the name again where the case says.
 *
 * @param kase - The case.
 * @returns Its entries.
 */
const packageOf = ({ before, codes, name }: Case): PackageEntries =>
  new Map(
    [...base].map(([path, bytes]) => {
      if (path !== itemPath || codes.length === 0) {
        return [path, bytes] as const;
      }

      const text = new TextDecoder().decode(bytes);
      const at = before ? text.indexOf(name.original) : endOf(text, name.original);
      const copies = codes.map((code) => `${name.added[code]}\n  `).join("");
      const edited = before
        ? `${text.slice(0, at)}${copies}${text.slice(at)}`
        : `${text.slice(0, at)}\n  ${copies.trimEnd()}${text.slice(at)}`;

      return [path, new TextEncoder().encode(edited)] as const;
    }),
  );

/**
 * A situation the box must reach: a name declared once, twice and three times, an added
 * declaration of other codes, and one standing first.
 */
type Situation = Times | "added declaration first" | "added declaration of other codes";

/**
 * Whether a side's features name a law: the oracle's `o:<law> @ …`, or the import's
 * `i:<rule> @ …`.
 *
 * @param features - The features of a judgment.
 * @param prefix - The side's prefix and the law or rule.
 * @returns Whether one feature names it.
 */
const names = (features: ReadonlySet<string>, prefix: string): boolean =>
  [...features].some((feature) => feature.startsWith(`${prefix} @ `));

layer(NodeServices.layer, { excludeTestServices: true })("a second declaration of a name", (it) => {
  it.effect(
    `is refused by Declaration key alone, on the import's rows as in the law oracle: ${String(DUPLICATE_CASES)} cases`,
    (ctx) =>
      searched(
        ctx,
        Effect.gen(function* duplicateDeclarationRuns() {
          yield* boxHolds(duplicateCase, DUPLICATE_CASES);

          const directory = yield* scratchDirectory("duplicate-declaration-");
          const bench = { directory, grammar, laws };
          const item = new TextDecoder().decode(base.get(itemPath));
          let index = 0;

          return yield* exhaust(
            {
              box: "the every-relation package, its item declaring SCORE or N once, twice or three times, each added declaration of the original's codes or others, before the original or after it: 2 names, 7 lists of added codes and 2 places, 28 packages",
              caseHang: Duration.minutes(5),
              coverage: requiredInSpace<Situation>([
                "added declaration first",
                "added declaration of other codes",
                "declared once",
                "declared three times",
                "declared twice",
              ]),
              generator: duplicateCase,
              literal: caseLiteral,
              oracle: {
                kind: "second-implementation",
                name: "the law oracle against the laws the import's rows break on the host",
              },
              suite: "pantry/duplicate-declaration",
            },
            (kase: Case, c) =>
              Effect.gen(function* duplicateDeclarationCase() {
                assert.strictEqual(
                  item.split(kase.name.original).length - 1,
                  1,
                  `the base's item writes ${kase.name.original} once, where the case adds its declarations`,
                );
                c.note(kase.times);
                if (kase.codes.includes("other")) {
                  c.note("added declaration of other codes");
                }

                if (kase.before && kase.codes.length > 0) {
                  c.note("added declaration first");
                }

                index += 1;
                const judged = yield* judgeOne(yield* genomeOf(packageOf(kase)), bench, index);
                const again = kase.codes.length > 0;
                const verdicts = `${caseLiteral(kase)}: the oracle ${judged.summary.oracle}; the import ${judged.summary.import}`;

                assert.deepStrictEqual(judged.disagreements.map(shownDisagreement), [], verdicts);
                assert.strictEqual(names(judged.features, "o:Declaration key"), again, verdicts);

                const rows = yield* Effect.scoped(
                  Effect.gen(function* importedRows() {
                    const dir = yield* scopedPackage(packageOf(kase));

                    return previewRowsOf(
                      (yield* readProgram(PackageLocation.Directory({ path: dir }), nameOf(dir)))
                        .inputs,
                    );
                  }),
                );
                assert.strictEqual(
                  declarationQueryLawsOf(rows).includes("Declaration key"),
                  again,
                  verdicts,
                );
              }),
          );
        }).pipe(Effect.scoped),
      ),
  );
});
