/**
 * The host's judgment of the schema's declared text bounds (`#pantry/import/bounds.ts`): a text of
 * a package's rows one byte past its field's bound is refused under `key-text-bound` before any
 * SQL, naming its field and bound, and a text at the bound is admitted. Oracle: each bound as its
 * declaration states it (`#pantry/qti/limits.ts`), one case per kind of bounded field: an
 * identifier key, an entry path key, and a bounded text of a fact.
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Exit } from "effect";
import { admitEntries } from "#pantry/import/admit.ts";
import { admitPackage } from "#pantry/import/program.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { entryPathBytes, identifierBytes, StoredName } from "#pantry/qti/limits.ts";
import { base, item, itemResource, manifestOf, packageOf } from "#pantry/test/probe.ts";

/**
 * The name every package here is admitted under.
 */
const name = StoredName.make("b0000000");

/**
 * Admit a package and build its rows, giving the bound refusal's origin where it is refused.
 *
 * @param files - The package's files.
 * @returns The refusal's origin, or "admitted".
 */
const boundOf = (files: Readonly<Record<string, string>>) =>
  Effect.gen(function* bound() {
    const exit = yield* Effect.exit(
      Effect.flatMap(admitEntries(packageOf(files), name), admitPackage),
    );
    if (Exit.isSuccess(exit)) {
      return "admitted";
    }

    const error = Exit.findErrorOption(exit);
    if (error._tag === "None" || !(error.value instanceof ImportRefused)) {
      return assert.fail(`not refused by a rule: ${String(exit)}`);
    }

    const { origin, rules } = error.value;
    assert.deepStrictEqual(rules, ["key-text-bound"], error.value.message);

    return origin._tag === "Bound" ? `${origin.field} ${String(origin.bound)}` : origin._tag;
  });

/**
 * The base item with one choice identifier of a given length, in ASCII.
 *
 * @param length - The identifier's bytes.
 * @returns The item.
 */
const choiceOf = (length: number) => {
  const identifier = `c${"x".repeat(length - 1)}`;

  return item.replace('identifier="B">B<', `identifier="${identifier}">B<`);
};

/**
 * The base item at a path of a given length, in ASCII, its manifest naming it there.
 *
 * @param length - The path's bytes.
 * @returns The package's files.
 */
const atPath = (length: number) => {
  const path = `${"d".repeat(length - 4)}.xml`;

  return {
    "imsmanifest.xml": manifestOf(itemResource.replaceAll("item.xml", path)),
    [path]: item,
  };
};

/**
 * The base item with a custom operator of a given class in its response processing.
 *
 * @param className - The class.
 * @returns The item.
 */
const operatorOf = (className: string) =>
  item.replace(
    "<qti-response-processing>",
    `<qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="${className}"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-set-outcome-value>`,
  );

describe("import/bounds.ts", () => {
  it.effect("holds an identifier key to its declared bound", () =>
    Effect.gen(function* identifier() {
      assert.strictEqual(
        yield* boundOf({ ...base, "item.xml": choiceOf(identifierBytes) }),
        "admitted",
      );
      assert.strictEqual(
        yield* boundOf({ ...base, "item.xml": choiceOf(identifierBytes + 1) }),
        `identifier ${String(identifierBytes)}`,
      );
    }),
  );

  it.effect("holds an entry path key to its declared bound", () =>
    Effect.gen(function* path() {
      assert.strictEqual(yield* boundOf(atPath(entryPathBytes)), "admitted");
      assert.strictEqual(
        yield* boundOf(atPath(entryPathBytes + 1)),
        `path ${String(entryPathBytes)}`,
      );
    }),
  );

  it.effect(
    "holds a fact's bounded text, a custom operator's class, to its declared bound, counted in UTF-8 bytes",
    () =>
      Effect.gen(function* text() {
        assert.strictEqual(
          yield* boundOf({ ...base, "item.xml": operatorOf("é".repeat(64)) }),
          "admitted",
          "64 two-byte characters are 128 bytes",
        );
        assert.strictEqual(
          yield* boundOf({ ...base, "item.xml": operatorOf(`${"é".repeat(64)}x`) }),
          "className 128",
          "QTI 3.0.1 §5.37: class is any string; CustomOperatorCall bounds it to 128 bytes",
        );
      }),
  );
});
