/**
 * The law oracle's completeness, its documents group (`#qti/test/oracle-complete/complete.ts`): the
 * searches of the documents', expressions' and tests' mutations, the checks over the whole
 * registry (every declared law mutated or owed, every stated law declared), and the search of a
 * declaration written with no cardinality. The passages and edits groups run beside it, in
 * `complete-passages.oracle.test.ts` and `complete-edits.oracle.test.ts`.
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { int } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Duration, Effect } from "effect";
import { grammar } from "#qti/grammar/production.ts";
import { lawNames as statedLawNames } from "#qti/import/refusal.ts";
import { everyRelationPackage } from "#qti/test/gen/every-relation.ts";
import { laws } from "#qti/test/installed-laws.ts";
import { mutations, owed, owedStatements, searchLaws } from "#qti/test/oracle-complete/complete.ts";
import { filesOf, textOf, withText } from "#qti/test/oracle-complete/mutation.ts";
import type { Mutation } from "#qti/test/oracle-complete/mutation.ts";
import { hostlessLaws, policyLaws, statedInParts } from "#qti/test/oracle-laws.ts";
import { judge, lawNames, ruleOf, shownBreach } from "#qti/test/oracle.ts";
import { lawTable } from "#qti/vocab/laws.ts";

describe("every law the oracle declares", () => {
  it("has a mutation, or is owed one with why, and never both", () => {
    const mutated = new Set(Object.values<Mutation>(mutations).map(({ law }) => law));
    const listed = new Set(lawNames.filter((law) => owed[law] !== undefined));

    assert.deepStrictEqual(
      lawNames.filter((law) => !mutated.has(law) && !listed.has(law)),
      [],
      "laws with no mutation that owed does not list",
    );
    assert.deepStrictEqual(
      [...mutated].filter((law) => listed.has(law)),
      [],
      "laws owed a mutation that have one: strike them from owed",
    );
  });

  searchLaws("documents");
});

/**
 * The every-relation package whose declarations the absent-cardinality search exhausts: its widest
 * member counts.
 */
const absentBase = everyRelationPackage({ choices: 3, hotspots: 2, hottexts: 2 });

/**
 * One declaration of each kind that each of the base's documents writes, by its document and its
 * start tag, each a site a declaration with no cardinality is written at: the declaration's kind
 * and its document are what AL3 and the laws over cardinality read, so a second declaration of one
 * kind in one document is a case the first already decides. The documents are the base's own XML
 * entries, so a document the base gains joins the box.
 */
const declarationSites = [...absentBase.keys()]
  .filter((path) => path.endsWith(".xml"))
  .flatMap((path) => [
    ...new Map(
      [
        ...textOf(absentBase, path).matchAll(
          regex.as<string, { names: Record<string, string | undefined> }>(
            '<qti-(?<kind>context|response|outcome|template)-declaration [^>]*cardinality="[^"]*"[^>]*>',
            "gu",
          ),
        ),
      ].map((match) => [match.groups?.["kind"], { path, tag: match[0] }] as const),
    ).values(),
  ]);

describe("a declaration that writes no cardinality", () => {
  it.effect("is refused under required-attribute alone, an absent attribute no empty one", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          /**
           * One declaration of each kind in each of the every-relation items and in its test, each
           * its cardinality dropped, exhausted.
           */
          box: "one declaration of each kind in each document of the base, its cardinality dropped",
          caseHang: Duration.seconds(60),
          coverage: noCoverage,
          generator: int(0, declarationSites.length - 1),
          literal: String,
          /**
           * The specification as a checker. AL3 refuses a declaration with no cardinality, and no
           * law that reads a declaration's cardinality judges the `single` the schema holds an
           * unwritten one as, so the oracle raises no other rule (the orchestrator's ruling of
           * 2026-11-06: an absent attribute is no empty one, and one cause is refused under one
           * rule).
           */
          oracle: { kind: "specification", name: "AL3's required cardinality, alone" },
          suite: "pantry/oracle-complete/absent-cardinality",
        },
        (at) =>
          Effect.gen(function* absentCardinality() {
            const site = declarationSites[at];
            assert.isDefined(site, `no declaration site ${String(at)}`);

            const { path, tag } = site;
            const mutated = withText(
              absentBase,
              path,
              textOf(absentBase, path).replace(
                tag,
                tag.replace(regex(' cardinality="[^"]*"', "u"), ""),
              ),
            );
            const judgment = yield* judge(filesOf(mutated), grammar, laws);
            const rules =
              judgment._tag === "Judged"
                ? judgment.breaches.map(({ law }) => ruleOf(law))
                : [judgment.rule];

            assert.deepStrictEqual(
              new Set(rules),
              new Set(["required-attribute"]),
              `${path} ${tag}:\n${judgment._tag === "Judged" ? judgment.breaches.map((breach) => shownBreach(breach, grammar)).join("\n") : judgment.detail}`,
            );
          }),
      ),
    ),
  );
});

describe("every law the schema states", () => {
  it("is the oracle's, stated by it in parts, judged by no host predicate, stated by a media policy alone, or owed, each with why", () => {
    const declared = new Set<string>(lawNames);
    for (const law of statedLawNames) {
      const ways = [
        declared.has(law) ? "declared" : "",
        Object.hasOwn(statedInParts, law) ? "in parts" : "",
        Object.hasOwn(hostlessLaws, law) ? "hostless" : "",
        Object.hasOwn(policyLaws, law) ? "policy" : "",
        Object.hasOwn(owedStatements, law) ? "owed" : "",
      ].filter((way) => way !== "");

      assert.strictEqual(ways.length, 1, `${law} is ${ways.join(" and ") || "nowhere"}`);
    }

    for (const [law, parts] of Object.entries(statedInParts)) {
      const stated = statedLawNames.find((name) => name === law);
      for (const part of parts) {
        const declaredPart = lawNames.find((name) => name === part);

        assert.isDefined(declaredPart, `${law}'s part ${part} is no oracle law`);
        assert.strictEqual(
          ruleOf(declaredPart),
          stated === undefined ? "" : lawTable[stated].rule,
          `${law}'s part ${part} keeps another rule`,
        );
      }
    }

    for (const [law, reason] of Object.entries(hostlessLaws)) {
      assert.isTrue(
        statedLawNames.some((name) => name === law),
        `${law} is hostless and the schema states no such law`,
      );
      assert.isAbove(reason.length, 0, `${law} is hostless without a reason`);
    }

    for (const [law, reason] of Object.entries(policyLaws)) {
      assert.isTrue(
        statedLawNames.some((name) => name === law),
        `${law} is a policy's and the law table holds no such law`,
      );
      assert.isAbove(reason.length, 0, `${law} is a policy's without a reason`);
    }
  });
});
