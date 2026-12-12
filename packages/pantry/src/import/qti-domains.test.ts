/**
 * A package's rows held to their columns' domains before its write (`domainsHeldOf` of
 * `#pantry/import/qti-domains.ts`, grizzle's own insert admission): a text of a package's rows one
 * byte past its field's bound is refused before any SQL, naming its field, under the rule of the
 * law that holds the field's domain where the law table names it, and a text at the bound is
 * admitted. Oracle: each bound as its declaration states it (`#pantry/qti/limits.ts`), one case per
 * kind of bounded field: an identifier key, an entry path key, and a bounded text of a fact.
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Exit } from "effect";
import { packageNameOf } from "#pantry/import/extract.ts";
import { admitPackage } from "#pantry/import/program.ts";
import { domainsHeldOf } from "#pantry/import/qti-domains.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { entryPathBytes, identifierBytes } from "#pantry/qti/limits.ts";
import {
  admitInMemory,
  base,
  item,
  itemResource,
  manifestOf,
  packageOf,
} from "#pantry/test/probe.ts";

/**
 * Admit a package, build its rows and hold them to their columns' domains, giving the field
 * refused where they are refused.
 *
 * @param files - The package's files.
 * @returns The refused field and how it is refused, or "admitted".
 */
const refusedFieldOf = (files: Readonly<Record<string, string>>) =>
  Effect.gen(function* refusedField() {
    const exit = yield* Effect.exit(
      admitInMemory(packageOf(files)).pipe(
        Effect.flatMap((pkg) => admitPackage(pkg, packageNameOf(pkg))),
        Effect.flatMap(domainsHeldOf),
      ),
    );
    if (Exit.isSuccess(exit)) {
      return "admitted";
    }

    const error = Exit.findErrorOption(exit);
    if (error._tag === "None" || !(error.value instanceof ImportRefused)) {
      return assert.fail(`not refused by a rule: ${String(exit)}`);
    }

    const { origin } = error.value;

    return origin._tag === "Domain" ? `${origin.field} ${origin.fault}` : origin._tag;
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

describe("import/qti-domains.ts", () => {
  it.effect("holds an identifier key to its declared bound", () =>
    Effect.gen(function* identifier() {
      assert.strictEqual(
        yield* refusedFieldOf({ ...base, "item.xml": choiceOf(identifierBytes) }),
        "admitted",
      );
      assert.strictEqual(
        yield* refusedFieldOf({ ...base, "item.xml": choiceOf(identifierBytes + 1) }),
        "identifier domain",
      );
    }),
  );

  it.effect("holds an entry path key to its declared bound", () =>
    Effect.gen(function* path() {
      assert.strictEqual(yield* refusedFieldOf(atPath(entryPathBytes)), "admitted");
      assert.strictEqual(yield* refusedFieldOf(atPath(entryPathBytes + 1)), "path domain");
    }),
  );

  it.effect(
    "holds a fact's bounded text, a custom operator's class, to its declared bound, counted in UTF-8 bytes",
    () =>
      Effect.gen(function* text() {
        assert.strictEqual(
          yield* refusedFieldOf({ ...base, "item.xml": operatorOf("é".repeat(64)) }),
          "admitted",
          "64 two-byte characters are 128 bytes",
        );
        assert.strictEqual(
          yield* refusedFieldOf({ ...base, "item.xml": operatorOf(`${"é".repeat(64)}x`) }),
          "className domain",
          "QTI 3.0.1 §5.37: class is any string; CustomOperatorCall bounds it to 128 bytes",
        );
      }),
  );
});
