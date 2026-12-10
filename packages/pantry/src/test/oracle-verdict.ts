/**
 * The law oracle (`#pantry/test/oracle.ts`) as the importer's tests use it: the verdict it
 * predicts of a package ({@link oracleVerdict}), which an import test compares with the
 * database's ({@link importAgreesWithOracle}); the rule its reader and codec refuse a package under
 * before any law ({@link oracleCodecRule}); and the packaging fixtures the import tests judge by
 * it.
 */
import { assert } from "@effect/vitest";
import { Effect, Option, Result } from "effect";
import { grammar } from "#pantry/grammar/production.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import type { PackageFile } from "#pantry/package/read.ts";
import { judge, ruleOf } from "#pantry/test/oracle.ts";
import { ImportRefused, subsetRules } from "#pantry/import/rules.ts";
import { admitEntries } from "#pantry/import/admit.ts";
import { manifestPath } from "#pantry/vocab/terms/package.ts";
import { laws } from "#pantry/test/installed-laws.ts";
import { factRules, judgedLawNames, packageLawNames } from "#pantry/test/held-laws.ts";

/**
 * What the law oracle predicts of a package: accepted, or refused under the rules its breaches keep
 * (or its codec refusal's), with the documents they fall in. The database refuses a package by the
 * first native object that fails, under every rule of the laws that object discharges, so an import
 * agrees with the oracle when one of its rules is one of these.
 */
export type OracleVerdict =
  | { readonly kind: "accepted" }
  | {
      readonly documents: ReadonlySet<string>;
      readonly kind: "refused";
      readonly rules: ReadonlySet<string>;
    };

/**
 * Predict a package's verdict by the law oracle over its entries, by the laws design T holds at
 * admission (`#pantry/test/held-laws.ts`): its codec's refusal, or its breaches of those laws.
 *
 * @param files - The package's entries, as `readEntries` read them.
 * @returns The verdict.
 */
export const oracleVerdict = (files: readonly PackageFile[]): Effect.Effect<OracleVerdict> =>
  Effect.map(judge(files, grammar, laws), (judgment): OracleVerdict => {
    if (judgment._tag === "CodecRefusal") {
      return {
        documents: new Set([judgment.document]),
        kind: "refused",
        rules: new Set([judgment.rule]),
      };
    }

    const held = judgment.breaches.filter(
      ({ law }) =>
        judgedLawNames.has(law) || packageLawNames.has(law) || factRules.has(ruleOf(law)),
    );

    return held.length === 0
      ? { kind: "accepted" }
      : {
          documents: new Set(held.map(({ document }) => document)),
          kind: "refused",
          rules: new Set(held.map(({ law }) => ruleOf(law))),
        };
  });

/**
 * The rule the oracle's reader and codec refuse a package under, before any law is judged.
 *
 * @param files - The package's entries, as `readEntries` read them.
 * @returns The rule, or none when the oracle reads every document and judges the laws.
 */
export const oracleCodecRule = (
  files: readonly PackageFile[],
): Effect.Effect<Option.Option<string>> =>
  Effect.map(judge(files, grammar, laws), (judgment) =>
    judgment._tag === "CodecRefusal" ? Option.some(judgment.rule) : Option.none(),
  );

/**
 * Import a package into the run's database, and hold its verdict to the oracle's: accepted where
 * the oracle accepts, or where every document it refuses (by its codec or its breaches) is one
 * design T stores no tree of (an entry of no item, stimulus or test resource, kept as media);
 * refused under rules that meet the rules the oracle's breaches keep where it refuses; or refused
 * under the strict subset's rules alone (`subsetRules`), valid QTI the store refuses, where it
 * accepts or keeps only rules of the facts the database judges (`factRules`), which a package the
 * host refused never reaches.
 *
 * @param dir - The package directory.
 * @param label - Its name, for the assertion's message.
 * @returns The package's id when it was accepted, none when it was refused; fails the test when
 *   the verdicts disagree.
 */
export const importAgreesWithOracle = (dir: string, label: string) =>
  Effect.gen(function* agreesWithOracle() {
    const entries = yield* readEntries(PackageLocation.Directory({ path: dir }));
    const expected = yield* oracleVerdict(entries);
    const outcome = yield* Effect.result(importDir(dir, nameOf(dir)));

    if (Result.isSuccess(outcome)) {
      const stored = new Set(
        (yield* admitEntries(entries, nameOf(dir))).documents.map(({ path }): string => path),
      );
      assert.isTrue(
        expected.kind === "accepted" ||
          [...expected.documents].every(
            (document) => !stored.has(document) && document !== manifestPath,
          ),
        `${label} was accepted, and the oracle refuses it`,
      );

      return Option.some(outcome.success);
    }

    const refused = outcome.failure;
    if (!(refused instanceof ImportRefused)) {
      return assert.fail(`${label} failed with ${refused.message}`);
    }

    const subsetAlone = refused.rules.every((rule) => subsetRules.has(rule));
    if (
      subsetAlone &&
      (expected.kind === "accepted" || [...expected.rules].every((held) => factRules.has(held)))
    ) {
      return Option.none();
    }

    if (expected.kind === "accepted") {
      return assert.fail(`${label} was refused, and the oracle accepts it: ${refused.message}`);
    }

    assert.isTrue(
      refused.rules.some(
        (rule) =>
          expected.rules.has(rule) ||
          (rule === "stored-fact" && [...expected.rules].some((held) => factRules.has(held))),
      ),
      `${label}: ${refused.message}; the oracle's rules are ${[...expected.rules].join(", ")}`,
    );

    return Option.none();
  });
