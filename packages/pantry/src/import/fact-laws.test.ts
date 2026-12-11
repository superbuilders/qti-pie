/**
 * Admission's judgement of a package's own facts by the stored level's laws
 * (`#pantry/import/fact-laws.ts`): a package the database's law would refuse is refused before any
 * SQL, under the law's name. Oracle: QTI's binding rule as spec reading `response-identifier-declared`
 * and the law "Binding unique" read it (`docs/spec-readings.md`): an interaction binds a response the
 * item declares, never a built-in, and no two interactions bind one response.
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Exit } from "effect";

import { admitPackage } from "#pantry/import/program.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { StoredName } from "#pantry/qti/limits.ts";
import { admitInMemory, base, packageOf, withItem } from "#pantry/test/probe.ts";

/**
 * The name every package here is admitted under.
 */
const name = StoredName.make("f0000000");

/**
 * Admit a package and build its rows: "admitted", or the stored laws its refusal names.
 *
 * @param files - The package's files.
 * @returns "admitted", or the laws of a `Judge` refusal under `stored-fact`.
 */
const verdictOf = (files: Readonly<Record<string, string>>) =>
  Effect.gen(function* verdict() {
    const exit = yield* Effect.exit(
      Effect.flatMap(admitInMemory(packageOf(files), name), admitPackage),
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
 * The base item's choice interaction's opening tag.
 */
const bound = '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">';

describe("import/fact-laws.ts", () => {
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
});
