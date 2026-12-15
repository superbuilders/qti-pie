/**
 * The law oracle's completeness (lane OL, R87's finding): every law the oracle declares is raised
 * by a package drawn to break it, and every law the schema states is one the oracle declares.
 *
 * R87 found laws the oracle named in its tables that no judgment of it could raise, so a test that
 * said "the law oracle predicts it" was vacuous for each. Three suites hold the oracle to its
 * tables both ways, each a group of this one registry's searches (`groupOf`), so they run side by
 * side: `src/test/complete-passages.oracle.test.ts` (`passages`),
 * `src/test/complete-edits.oracle.test.ts` (`edits`) and `src/test/complete.oracle.test.ts`
 * (`documents`, with the checks over the whole registry and the absent-cardinality search):
 *
 * - **Every declared law is raised.** For each law of `lawNames`, a mutation drawn to break exactly
 *   that law (`#qti/test/oracle-complete/*.ts`) edits a generated package the oracle accepts, the
 *   every-relation package drawn by its member counts unless the mutation brings its own base, at a
 *   site and with a value it draws. The oracle must raise the law, and must raise no law whose rule
 *   stands ahead of the law's in the refusal's precedence (`#qti/vocab/laws.ts` `precedence`), the
 *   order the database names a refusal by, so the database would name the mutated package by the
 *   law's rule. A law over rows no package text can break is broken in the folded rows of one
 *   document instead, and judged by `documentBreaches`.
 * - **Every stated law is declared.** Each law of `lawTable` is the oracle's, or the oracle states it
 *   in parts (`statedInParts`), or no host predicate can judge it, with the reason
 *   (`hostlessLaws`), or only an install's LOM policy states it, with the reason (`policyLaws`).
 *
 * A law no mutation can break alone is a row of {@link owed} with why, a list that only shrinks: a
 * law both owed and mutated fails, and so does a law neither owed nor mutated, so a law that joins
 * the oracle joins this registry.
 *
 * A search's draws are its own: the floor stream's seed is fixed by its suite label and the
 * rotating stream's by that label and the run's seed, so a search draws the same cases in whichever
 * suite runs it, alone or beside the others.
 */
import { drawn, explore } from "@bjornpagen/testing/explore";
import type { Case, Kept } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, it } from "@effect/vitest";
import { Duration, Effect } from "effect";
import { grammar } from "#qti/grammar/production.ts";
import type { Composed } from "#qti/model/composed.ts";
import type { FoldedRows } from "#qti/model/folds.ts";
import { memberCounts } from "#qti/test/gen/every-relation.ts";
import type { MemberCounts, PackageEntries } from "#qti/test/gen/every-relation.ts";
import { laws } from "#qti/test/installed-laws.ts";
import { contentEdits } from "#qti/test/oracle-complete/content-edits.ts";
import { documentMutations } from "#qti/test/oracle-complete/documents.ts";
import { expressionMutations } from "#qti/test/oracle-complete/expressions.ts";
import { foreignEdits } from "#qti/test/oracle-complete/foreign-edits.ts";
import { rowMutations } from "#qti/test/oracle-complete/layer-rows.ts";
import { layerMutations } from "#qti/test/oracle-complete/layer.ts";
import { everyRelationBase, filesOf, foldedDocument } from "#qti/test/oracle-complete/mutation.ts";
import type { Mutation } from "#qti/test/oracle-complete/mutation.ts";
import { overlayMutations } from "#qti/test/oracle-complete/overlays.ts";
import { packageMutations } from "#qti/test/oracle-complete/packages.ts";
import { nodeEdits } from "#qti/test/oracle-complete/row-edits-nodes.ts";
import { rowEdits } from "#qti/test/oracle-complete/row-edits.ts";
import { testMutations } from "#qti/test/oracle-complete/tests.ts";
import { documentBreaches, judge, judgedAlone, ruleOf, shownBreach } from "#qti/test/oracle.ts";
import type { Breach, LawName } from "#qti/test/oracle.ts";
import { precedence } from "#qti/vocab/laws.ts";

/**
 * Every mutation of each group's module, by its name there, each naming the law it breaks
 * (`law`): a law's first mutation is named by the law, and any beside it by a name of its own.
 */
export const mutations = {
  ...layerMutations,
  ...overlayMutations,
  ...packageMutations,
  ...rowMutations,
  ...rowEdits,
  ...nodeEdits,
  ...foreignEdits,
  ...contentEdits,
  ...documentMutations,
  ...expressionMutations,
  ...testMutations,
} as const satisfies Readonly<Record<string, Mutation>>;

/**
 * A mutation's name in its module's record.
 */
type MutationName = keyof typeof mutations;

/**
 * The laws no mutation breaks alone, each with why: every edit that breaks one breaks a law ranked
 * ahead of it too. The list only shrinks.
 */
export const owed: Readonly<Partial<Record<LawName, string>>> = {
  "AL4 open names":
    "an Attribute row of an open class, or an OpenAttribute row of a closed name, is no row the folded rows can hold: AttributeRow's name is a ClosedName and OpenAttributeRow's class an OpenClass, so no edit of typed rows reaches the law, which the schema's check holds over the import's rows",
  "Card default entry": "its mutation is not written yet",
  "Catalog reference": "its mutation is not written yet",
  "MathML align first": "its mutation is not written yet",
  "MathML align placement": "its mutation is not written yet",
  "MathML cn form": "its mutation is not written yet",
  "MathML head qualifier": "its mutation is not written yet",
  "MathML maction selection": "its mutation is not written yet",
  "MathML share cycle": "its mutation is not written yet",
  "N2 mirrors":
    "each of xdm.ts's mirror corruptions (gap, duplicateSlot, countOffByOne) also leaves a family's last slot unread, which N7 last slot (union-count) refuses ahead of reachability; folds.oracle.test.ts holds each variant to its law",
  "Node key":
    "Node's key is (package, path, start), so a second row at one start (xdm.ts startTaken) breaks T1 document order on the same rows and moves the intervals the fold laws read, which rank ahead of reachability; folds.oracle.test.ts holds the variant to its law",
  "PCI module source": "its mutation is not written yet",
  "T2 root":
    "a second self-parented root also breaks E1's derived fields, which rank ahead of reachability; folds.oracle.test.ts holds the variant to its law",
};

/**
 * The laws the schema states that the oracle owes a declaration and a producer, each with why: the
 * list only shrinks.
 */
export const owedStatements = {} as const satisfies Readonly<Record<string, string>>;

/**
 * The counterexamples each law's search keeps, by law: each replays before the search, by its
 * member counts and the draws its mutation made, and must still raise its law, by no law ahead of
 * its rule.
 */
const keptCases: Readonly<Partial<Record<MutationName, readonly Kept<MemberCounts, string>[]>>> = {
  "AL1 owner": [
    {
      draws: "7",
      note: "TEST_SEED=4172436958's counterexample, whose owner-copy kind of the context declaration's identifier left CTX no ID and raised Idref target ahead of AL1 owner; drawn now among the attributes whose corruption isolates it",
      reaches: ["AL1 owner"],
      sketch: { choices: 2, hotspots: 1, hottexts: 1 },
    },
  ],
};

/**
 * Each rule's place in the refusal's precedence.
 */
const ranks: ReadonlyMap<string, number> = new Map(precedence.map((rule, at) => [rule, at]));

/**
 * Rank a rule by the refusal's precedence: the place the database names a refusal by.
 *
 * @param rule - The rule.
 * @returns Its index in `precedence`. Throws for a rule the precedence does not rank, which no law
 *   of the oracle may keep.
 */
const rankOf = (rule: string): number => {
  const rank = ranks.get(rule);
  if (rank === undefined) {
    throw new Error(`the refusal's precedence does not rank the rule ${rule}`);
  }

  return rank;
};

/**
 * What the suite's mutations have built and judged, each once: the bases, by base function and
 * member counts; what the oracle finds wrong with each base; and the folded rows of each base
 * document a rows mutation edits, by base and path. The suite makes one and hands it to every case.
 */
interface Bases {
  readonly entries: Map<string, PackageEntries>;
  readonly faults: Map<PackageEntries, readonly string[]>;
  readonly folded: Map<string, FoldedRows<Composed>>;
}

/**
 * A suite's bases before its first case.
 *
 * @returns The bases, none built.
 */
const noBases = (): Bases => ({ entries: new Map(), faults: new Map(), folded: new Map() });

/**
 * Build a mutation's base for member counts, once.
 *
 * @param bases - What the suite has built.
 * @param build - The base's function of member counts.
 * @param members - The counts.
 * @returns The base's entries.
 */
const baseOf = (
  bases: Bases,
  build: (members: MemberCounts) => PackageEntries,
  members: MemberCounts,
): PackageEntries => {
  const key = `${build.name} ${JSON.stringify(members)}`;
  const cached = bases.entries.get(key);
  if (cached !== undefined) {
    return cached;
  }

  const built = build(members);
  bases.entries.set(key, built);

  return built;
};

/**
 * Judge a base once, for the precondition that the oracle accepts it.
 *
 * @param bases - What the suite has built and judged.
 * @param entries - The base.
 * @returns What the oracle finds wrong with it: its breaches, shown, or its codec refusal; none for a
 *   base it accepts.
 */
const faultsOf = (bases: Bases, entries: PackageEntries) =>
  Effect.gen(function* judgeBase() {
    const cached = bases.faults.get(entries);
    if (cached !== undefined) {
      return cached;
    }

    const judgment = yield* judge(filesOf(entries), grammar, laws);
    const faults =
      judgment._tag === "Judged"
        ? judgment.breaches.map((breach) => shownBreach(breach, grammar))
        : [`the codec refuses it under ${judgment.rule}: ${judgment.detail}`];
    bases.faults.set(entries, faults);

    return faults;
  });

/**
 * Hold a mutated package's breaches to its law: the oracle raises the law, and no law whose rule
 * stands ahead of the law's in the refusal's precedence.
 *
 * @param law - The law the mutation breaks.
 * @param breaches - The oracle's breaches of the mutated package.
 * @param literal - The case, for the assertion's message.
 */
const holdsTo = (law: LawName, breaches: readonly Breach[], literal: string): void => {
  const shown = breaches.map((breach) => `  ${shownBreach(breach, grammar)}`).join("\n");

  assert.isTrue(
    breaches.some((breach) => breach.law === law),
    `${law}: the oracle does not raise it on ${literal}; it raises:\n${shown}`,
  );

  const rank = rankOf(ruleOf(law));
  const ahead = breaches.filter((breach) => rankOf(ruleOf(breach.law)) < rank);

  assert.deepStrictEqual(
    ahead.map((breach) => breach.law),
    [],
    `${law} (rule ${ruleOf(law)}): the oracle raises laws ahead of it on ${literal}:\n${shown}`,
  );
};

/**
 * Judge one drawn case of a law's mutation.
 *
 * @param bases - What the suite has built and judged.
 * @param mutation - The mutation, which names the law it breaks.
 * @returns The property over the case's member counts.
 */
const property = (bases: Bases, mutation: Mutation) => (members: MemberCounts, c: Case<string>) =>
  Effect.gen(function* breaksItsLaw() {
    const { law } = mutation;
    const literal = JSON.stringify(members);
    const entries = baseOf(
      bases,
      mutation.over === "package" ? (mutation.base ?? everyRelationBase) : everyRelationBase,
      members,
    );

    assert.deepStrictEqual(
      yield* faultsOf(bases, entries),
      [],
      `${law}: the base ${literal} breaks a law before its mutation`,
    );

    if (mutation.over === "package") {
      const mutated = c.draw(mutation.mutate({ entries, members }, grammar));
      const judgment = yield* judge(filesOf(mutated), grammar, laws);

      assert.strictEqual(
        judgment._tag,
        "Judged",
        `${law}: the codec refuses the mutated ${literal}: ${judgment._tag === "CodecRefusal" ? `${judgment.rule} ${judgment.detail}` : ""}`,
      );

      holdsTo(law, judgment._tag === "Judged" ? judgment.breaches : [], literal);
      c.note(law);

      return;
    }

    const key = `${literal} ${mutation.document}`;
    const rows =
      bases.folded.get(key) ?? (yield* foldedDocument(entries, mutation.document, grammar));
    bases.folded.set(key, rows);

    assert.deepStrictEqual(
      documentBreaches(mutation.document, rows, laws, judgedAlone).map((breach) =>
        shownBreach(breach, grammar),
      ),
      [],
      `${law}: the folded ${mutation.document} of ${literal} breaks a law before its mutation`,
    );

    const mutated = c.draw(mutation.mutate(rows, grammar));

    holdsTo(law, documentBreaches(mutation.document, mutated, laws, judgedAlone), literal);
    c.note(law);
  });

/**
 * A suite of the registry's searches: `passages`, the package mutations that replace a passage of a
 * document (`passageAt`); `edits`, the package mutations that build their edit, and the overlays',
 * layer's, rows', nodes', foreign elements' and content's; `documents`, the documents',
 * expressions' and tests'. Each search's measured time at one seed is what puts it in its group:
 * the three, and the folds suite, take about as long as each other, so the gate's workers finish
 * together.
 */
type Group = "passages" | "edits" | "documents";

/**
 * The package mutations that build their edit rather than replace one passage (`passageAt`): the
 * edits group's, where every other package mutation is the passages group's.
 */
const builtPackageEdits: ReadonlySet<string> = new Set<keyof typeof packageMutations>([
  "Card support",
  "Document entry",
  "File listed",
  "Key text bound",
  "LOM learning resource type",
  "N5 Follow",
  "N6 ancestry",
  "N7 Counted",
  "RecordBindingFit",
  "value domain",
  "value domain, a card's support",
]);

/**
 * The record each mutation's name comes from, by name.
 */
const groupOfName: ReadonlyMap<string, Group> = new Map([
  ...Object.keys(packageMutations).map(
    (name) => [name, builtPackageEdits.has(name) ? "edits" : "passages"] as const,
  ),
  ...[
    layerMutations,
    overlayMutations,
    rowMutations,
    rowEdits,
    nodeEdits,
    foreignEdits,
    contentEdits,
  ].flatMap((record) => Object.keys(record).map((name) => [name, "edits"] as const)),
  ...[documentMutations, expressionMutations, testMutations].flatMap((record) =>
    Object.keys(record).map((name) => [name, "documents"] as const),
  ),
]);

/**
 * The suite a mutation's search runs in: one group for each name of the registry.
 *
 * @param name - The mutation's name in {@link mutations}.
 * @returns Its group. Throws for a name no record of the registry holds.
 */
const groupOf = (name: string): Group => {
  const group = groupOfName.get(name);
  if (group === undefined) {
    throw new Error(`no record of the oracle-completeness registry holds the mutation ${name}`);
  }

  return group;
};

/**
 * Register one group's searches, each a test of its own under its mutation's name: a package drawn
 * to break the mutation's law is refused by it, and by no law ahead of its rule. Call it inside the
 * suite's `describe("every law the oracle declares")`.
 *
 * @param group - The group whose searches to register.
 */
export const searchLaws = (group: Group): void => {
  const bases = noBases();

  for (const [name, mutation] of Object.entries<Mutation>(mutations)) {
    if (groupOf(name) !== group) {
      continue;
    }

    it.effect(
      `${name}: a package drawn to break ${mutation.law} is refused by it, and by no law ahead of its rule`,
      (ctx) =>
        searched(
          ctx,
          explore(
            {
              caseHang: Duration.seconds(60),
              coverage: noCoverage,
              draw: drawn(memberCounts),
              floor: 1,
              kept: Object.entries(keptCases).find(([kept]) => kept === name)?.[1] ?? [],
              literal: JSON.stringify,
              /**
               * The specification as a checker. The law's own source names what breaks it, and the
               * mutation writes exactly that into a package the oracle accepts.
               */
              oracle: {
                kind: "specification",
                name: `${mutation.law}'s source, written into an accepted package`,
              },
              /**
               * One rotating case and one floor case per law, each drawing the member counts of the
               * every-relation package (or the mutation's own base) and the mutation's site and
               * value, so the run's seed moves every law to another corner: completeness asks for
               * one package per law that raises it, and the eight bases are judged once each.
               */
              shrink: completeShrink,
              steerEvery: 16,
              suite: `pantry/oracle-complete/${name}`,
            },
            property(bases, mutation),
          ),
        ),
    );
  }
};
