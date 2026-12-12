/**
 * Admission's judgement of a package's own facts by the stored level's laws
 * (`#pantry/import/fact-laws.ts`): a package the database's law would refuse is refused before any
 * SQL, under the law's name, by the committed table of laws, which is the one grizzle's
 * `lawsOf(QtiStored)` derives (`#pantry/import/fact-laws.derive.ts`). Oracle: QTI's binding rule as
 * spec reading `response-identifier-declared` and the law "Binding unique" read it
 * (`docs/spec-readings.md`): an interaction binds a response the item declares, never a built-in,
 * and no two interactions bind one response; and QTI 3.0.1 §5.21's choice identifier, which "must
 * not be used by any other choice", which `Choice`'s primary key holds within a response.
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Exit } from "effect";

import { derivedFactLaws } from "#pantry/import/fact-laws.derive.ts";
import { factLaws } from "#pantry/import/fact-laws.generated.ts";
import { admitPackage } from "#pantry/import/program.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { packageNameOf } from "#pantry/import/extract.ts";
import {
  admitInMemory,
  asi,
  base,
  itemResource,
  manifestOf,
  packageOf,
  withItem,
} from "#pantry/test/probe.ts";

/**
 * Admit a package and build its rows: "admitted", or the stored laws its refusal names.
 *
 * @param files - The package's files.
 * @returns "admitted", or the laws of a `Judge` refusal under `stored-fact`.
 */
const verdictOf = (files: Readonly<Record<string, string>>) =>
  Effect.gen(function* verdict() {
    const exit = yield* Effect.exit(
      Effect.flatMap(admitInMemory(packageOf(files)), (pkg) =>
        admitPackage(pkg, packageNameOf(pkg)),
      ),
    );
    if (Exit.isSuccess(exit)) {
      return "admitted";
    }

    const error = Exit.findErrorOption(exit);
    if (error._tag === "None" || !(error.value instanceof ImportRefused)) {
      return assert.fail(`not refused by a rule: ${String(exit)}`);
    }

    const { origin, rules } = error.value;
    assert.deepStrictEqual(rules, ["stored-fact"], error.value.message);

    return origin._tag === "Judge" ? origin.laws.join("|") : origin._tag;
  });

/**
 * A package of one gap-match item whose gaps are `first` and `second`, beside two gap texts: the
 * shape a converter's gap renames leave where two of an item's gaps take one name.
 *
 * @param first - The first gap's identifier.
 * @param second - The second gap's identifier.
 * @returns The package's files.
 */
const gapsNamed = (first: string, second: string) => ({
  "imsmanifest.xml": manifestOf(itemResource),
  "item.xml": `<qti-assessment-item xmlns="${asi}" identifier="item" title="Item" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"/>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <qti-gap-match-interaction response-identifier="RESPONSE">
      <qti-gap-text identifier="W1" match-max="1">cat</qti-gap-text>
      <qti-gap-text identifier="W2" match-max="1">dog</qti-gap-text>
      <p>The <qti-gap identifier="${first}"/> chased the <qti-gap identifier="${second}"/>.</p>
    </qti-gap-match-interaction>
  </qti-item-body>
</qti-assessment-item>`,
});

/**
 * The base item's choice interaction's opening tag.
 */
const bound = '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">';

describe("import/fact-laws.ts", () => {
  it("judges by the committed table of laws, which is the one grizzle's lawsOf(QtiStored) derives", () => {
    assert.deepStrictEqual(
      factLaws,
      derivedFactLaws(),
      "the stored laws changed: run `node src/import/fact-laws.generate.ts` in packages/pantry and format src/import/fact-laws.generated.ts with oxfmt",
    );
  });

  it.effect("admits the base item, whose one interaction binds its one response", () =>
    Effect.gen(function* admitted() {
      assert.strictEqual(yield* verdictOf(base), "admitted");
    }),
  );

  it.effect(
    "refuses an interaction bound to a response the item does not declare, under Interaction facts",
    () =>
      Effect.gen(function* undeclared() {
        assert.strictEqual(
          yield* verdictOf(
            withItem(bound, '<qti-choice-interaction response-identifier="OTHER" max-choices="1">'),
          ),
          "Interaction facts",
        );
      }),
  );

  it.effect(
    "refuses an interaction bound to the built-in numAttempts, which no declaration declares",
    () =>
      Effect.gen(function* builtIn() {
        assert.strictEqual(
          yield* verdictOf(
            withItem(
              bound,
              '<qti-choice-interaction response-identifier="numAttempts" max-choices="1">',
            ),
          ),
          "Interaction facts",
        );
      }),
  );

  it.effect("refuses two interactions bound to one response, under Interaction facts", () =>
    Effect.gen(function* twice() {
      assert.strictEqual(
        yield* verdictOf(
          withItem(
            '<p id="intro">Pick one.</p>',
            '<p id="intro">Pick one.</p><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="C">C</qti-simple-choice><qti-simple-choice identifier="D">D</qti-simple-choice></qti-choice-interaction>',
          ),
        ),
        "Interaction facts",
      );
    }),
  );

  it.effect("admits a gap-match item whose gaps hold two identifiers", () =>
    Effect.gen(function* distinctGaps() {
      assert.strictEqual(yield* verdictOf(gapsNamed("pos1", "pos2")), "admitted");
    }),
  );

  it.effect(
    "refuses two gaps of one response under one identifier, under Interaction facts: Choice's primary key",
    () =>
      Effect.gen(function* repeatedGaps() {
        assert.strictEqual(yield* verdictOf(gapsNamed("pos1", "pos1")), "Interaction facts");
      }),
  );
});
