import { allOf, assertThat, isSortedBy, multisetOf } from "@bjornpagen/testing/matcher";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as gCompile from "@bjornpagen/grizzle/compile";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { word } from "@bjornpagen/testing/dictionary";
import { array, constant, element, oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect, Formatter, Option, Order, pipe, Struct } from "effect";
import { ReaderRefusal, WellFormednessError } from "@qti-pie/crust/errors.ts";
import { lawNameOf, refusalOf, ruleOfLaw, rulesOf } from "#pantry/import/refusal.ts";
import type { LawName } from "#pantry/import/refusal.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { entryOf, lawTable, precedence, rulesRankedOnce } from "#pantry/vocab/laws.ts";
import { beginsWith, mergedAxes } from "#pantry/test/merged-axes.ts";
import type { Axis } from "#pantry/test/merged-axes.ts";
import { UnmodeledVocabulary, unmodeledReasons } from "#pantry/model/shred.ts";
import { PackageReadError } from "#pantry/package/read.ts";
import { PackageTooLarge, ZipRefusal } from "#pantry/package/zip.ts";
import {
  codecRefusalOf,
  containerRefusalOf,
  ImportRefused,
  limitRules,
} from "#pantry/import/rules.ts";
import type { ReadRefusal, Rule } from "#pantry/import/rules.ts";
import { refusedOf, schemaLawsOf, statedLaws } from "#pantry/test/law-namer.ts";
import { searchWidth } from "#pantry/test/settings.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { readerRules } from "#pantry/import/refusal.dictionary.ts";

/**
 * A scratch schema of the shapes whose axes grizzle merges, built with grizzle's own constructors:
 * `node.ts`'s tree, with its parent copy, predecessor copy, last slot, `Follow` step and two count
 * folds; an ordered family with its owner copy and an `or` fold whose running value each member
 * carries as `attrsWas` and `attrsAfter`, the one shape in which a family's predecessor axis
 * carries a fold (`attributes.ts`'s own family is a counted set, whose `or` fold no member
 * carries); and a counted family whose owner copy rides its owner axis. Its laws as grizzle's
 * `lawsOf` lists them, and the law of each statement an axis carries, by the statement's name.
 *
 * `grizzle generate` compiled this schema at 4016b69, with no database, and its foreign keys carry
 * exactly: the tree's owner axis (parent, ‹n›, document, parentKind, parentNearest, ‹ps›);
 * its predecessor axis (pred(at), elementsWas, start, was, the hidden count fold's before); its
 * last axis (pred(children), elementChildren, end, lastState, countedChildren); the attribute
 * family's owner axis (‹n›, document, kind), predecessor axis (pred(at), attrsWas) and last axis
 * (pred(attributes), attrs); and the counted family's owner axis (‹n›, the containment into
 * `Binding.node`).
 */
const scratch = (() => {
  const Kind = g.closed.ordered("Kind", ["document", "e", "text"]);
  const Pos = g.closed.ordered("Pos", ["0", "1", "2"]);
  const Slot = g.closed.ordered("Slot", ["0", "1"]);
  const Name = g.closed.ordered("Name", ["x", "data-*"]);
  const Follow = g.closed.relation(
    "Follow",
    { from: g.closedId(Pos), parent: g.closedId(Kind), to: g.closedId(Pos) },
    ["parent", "from", "to"],
    [{ from: "0", parent: "document", to: "1" }],
  );
  const Path = g.str.regex("^[a-z]{1,8}$");
  const Node = g.relation(
    "Node",
    {
      at: g.drawn(g.natural),
      attributes: g.drawn(g.natural),
      attrs: g.accumulated(g.bit(Slot), g.Bit.of(Slot, [])),
      children: g.drawn(g.natural),
      countedChildren: g.accumulated(g.natural, 0n),
      elementChildren: g.accumulated(g.natural, 0n),
      elements: g.accumulated(g.natural, 0n),
      elementsWas: g.accumulated(g.natural, 0n),
      end: g.drawn(g.natural),
      kind: g.closedId(Kind),
      lastState: g.accumulated(g.closedId(Pos), "0"),
      nearest: g.natural,
      parent: g.drawn(g.natural),
      parentKind: g.accumulated(g.closedId(Kind), "document"),
      parentNearest: g.accumulated(g.natural, 0n),
      path: Path,
      start: g.drawn(g.natural),
      state: g.closedId(Pos),
      was: g.accumulated(g.closedId(Pos), "0"),
    },
    ["path", "start"],
  );
  const Attribute = g.relation(
    "Attribute",
    {
      at: g.drawn(g.natural),
      attrsAfter: g.accumulated(g.bit(Slot), g.Bit.of(Slot, [])),
      attrsWas: g.accumulated(g.bit(Slot), g.Bit.of(Slot, [])),
      kind: g.accumulated(g.closedId(Kind), "document"),
      name: g.closedId(Name),
      path: Path,
      slot: g.bit(Slot),
      start: g.natural,
    },
    ["path", "start", "at"],
  );
  const Binding = g.relation(
    "Binding",
    { choices: g.drawn(g.natural), path: Path, start: g.natural },
    ["path", "start"],
  );
  const Choice = g.relation(
    "Choice",
    {
      identifier: g.str.regex("^[a-z]{1,8}$"),
      interaction: g.natural,
      path: Path,
      start: g.natural,
    },
    ["path", "start"],
  );
  const members = g.select(Node, (n) => n.gt(n.start, 0n));
  const nodeTree = g.tree(g.on(Node, "parent", "at"), g.fin(Node, "children"), { root: ["path"] });
  const attributeFamily = g.ordered(
    g.on(Attribute, "path", "start", "at"),
    g.fin(Node, "attributes"),
  );
  const choiceFamily = g.counted(g.on(Choice, "path", "interaction"), g.fin(Binding, "choices"));
  const parentCopy = g.contained(
    g.on(members, "path", "parent", "parentKind", "parentNearest"),
    g.on(Node, "path", "start", "kind", "nearest"),
  );
  const followStep = g.contained(
    g.on(members, "parentKind", "was", "state"),
    g.on(Follow, "parent", "from", "to"),
  );
  const predecessorCopy = g.contained(
    g.on(members, "path", "parent", g.pred("at"), "was"),
    g.on(members, "path", "parent", "at", "state"),
  );
  const lastSlot = g.contained(
    g.on(Node, "path", "start", g.pred("children"), "lastState"),
    g.on(members, "path", "parent", "at", "state"),
  );
  const elementCount = g.fold(
    nodeTree,
    g.Monoid.count,
    g.on(members, "path", "parent", "elementsWas", "elements"),
    g.on(Node, "path", "start", "elementChildren"),
  );
  const countedCount = g.fold(
    nodeTree,
    g.Monoid.count,
    g.on(
      g.select(Node, (n) => n.and([n.gt(n.start, 0n), n.eq(n.state, "2")])),
      "path",
      "parent",
    ),
    g.on(Node, "path", "start", "countedChildren"),
  );
  const attributeOwner = g.contained(
    g.on(Attribute, "path", "start", "kind"),
    g.on(Node, "path", "start", "kind"),
  );
  const attrsFold = g.fold(
    attributeFamily,
    g.Monoid.or,
    g.on(
      g.select(Attribute, (a) => g.Logic.not(g.Logic.in(a.name, ["data-*"]))),
      "path",
      "start",
      "slot",
      "attrsWas",
      "attrsAfter",
    ),
    g.on(Node, "path", "start", "attrs"),
  );
  const choiceOwner = g.contained(
    g.on(Choice, "path", "interaction"),
    g.on(Binding, "path", "start"),
  );
  const relations = [Attribute, Binding, Choice, Follow, Kind, Name, Node, Pos, Slot] as const;
  const built = g.schema("Scratch", relations, [
    nodeTree,
    parentCopy,
    followStep,
    predecessorCopy,
    lastSlot,
    elementCount,
    countedCount,
    g.check("N1_sentinel", Node, (n) => n.or([n.gt(n.start, 0n), n.eq(n.state, "0")])),
    attributeFamily,
    attributeOwner,
    attrsFold,
    choiceFamily,
    choiceOwner,
    g.mirrors(g.on(Choice, "path", "start"), g.on(Node, "path", "start")),
    g.key(g.on(Choice, "path", "interaction", "identifier")),
  ]);
  const lawsOfStatement = gCompile.lawsByStatement(built);
  const lawOf = (statement: (typeof built.statements)[number]): g.Law =>
    pipe(
      Arr.head(lawsOfStatement(statement)),
      Option.map(({ law }) => law),
      Option.getOrThrowWith(() => new Error("a scratch statement grizzle states no law of")),
    );

  return {
    laws: schemaLawsOf(built),
    named: {
      attributeFamily: lawOf(attributeFamily),
      attributeOwner: lawOf(attributeOwner),
      attrsFold: lawOf(attrsFold),
      choiceFamily: lawOf(choiceFamily),
      choiceOwner: lawOf(choiceOwner),
      countedCount: lawOf(countedCount),
      elementCount: lawOf(elementCount),
      lastSlot: lawOf(lastSlot),
      nodeTree: lawOf(nodeTree),
      parentCopy: lawOf(parentCopy),
      predecessorCopy: lawOf(predecessorCopy),
    },
  };
})();

/**
 * Whether a law side reads the relation and the terms of `expected`, whatever its selection: a
 * containment Qti states over a selection of its relation reads it so.
 *
 * @param side - A side of a law Qti states.
 * @param expected - The side, as {@link sideOf} builds it.
 * @returns Whether it reads it.
 */
const readsAs = (side: g.LawSide, expected: g.LawSide): boolean =>
  side.relation === expected.relation &&
  side.terms.length === expected.terms.length &&
  side.terms.every((term, at) => {
    const held = expected.terms[at];

    return held !== undefined && term.kind === held.kind && term.field === held.field;
  });

/**
 * Build a law side over every fact, as an outcome names one.
 *
 * @param name - The relation.
 * @param terms - Its terms: a field's name, or `pred:field`.
 * @returns The side.
 */
const sideOf = (name: string, ...terms: readonly [string, ...string[]]): g.LawSide => {
  const read = pipe(
    terms,
    Arr.map((t): g.LawSide["terms"][number] =>
      t.startsWith("pred:") ? { field: t.slice(5), kind: "pred" } : { field: t, kind: "field" },
    ),
  );

  return { relation: name, selection: { conjuncts: [] }, terms: read };
};

/**
 * Every law, the filter that keeps a table's stated laws whole.
 *
 * @returns True.
 */
const everyLaw = (): boolean => true;

/**
 * Collect the laws of {@link statedLaws} named `name` that `where` holds of.
 *
 * @param name - The law's name.
 * @param where - Which of its laws, every one by default.
 * @returns The laws.
 */
const statedNamed = (
  name: keyof typeof lawTable,
  where: (law: g.Law) => boolean,
): readonly g.Law[] =>
  statedLaws().flatMap(([law, owner]) => (owner === name && where(law) ? [law] : []));

/**
 * Whether a law is a fold.
 *
 * @param law - The law.
 * @returns Whether it is.
 */
const isFold = (law: g.Law): boolean => law.kind === "fold";

/**
 * Whether a law is the family over the slots `owner.count`.
 *
 * @param owner - The owner relation.
 * @param count - Its count.
 * @returns The test.
 */
const familyOver =
  (owner: string, count: string) =>
  (law: g.Law): boolean =>
    law.kind === "family" && law.slots.owner === owner && law.slots.count === count;

/**
 * Whether a law is a fold over the family of the slots `owner.count`.
 *
 * @param owner - The owner relation.
 * @param count - Its count.
 * @returns The test.
 */
const foldOver =
  (owner: string, count: string) =>
  (law: g.Law): boolean =>
    law.kind === "fold" && law.family.owner === owner && law.family.count === count;

/**
 * Whether a law is a containment into `target`.
 *
 * @param target - The target relation.
 * @returns The test.
 */
const containedInto =
  (target: string) =>
  (law: g.Law): boolean =>
    law.kind === "contained" && law.to.relation === target;

/**
 * Whether a law is a containment from `source` whose terms begin with `fields`, each a field.
 *
 * @param source - The source relation.
 * @param fields - The fields its terms begin with.
 * @returns The test.
 */
const containedFrom =
  (source: string, ...fields: readonly string[]) =>
  (law: g.Law): boolean =>
    law.kind === "contained" &&
    law.from.relation === source &&
    beginsWith(
      law.from,
      fields.map((field) => ({ field, kind: "field" as const })),
    );

/**
 * The rules of each tier of the spec's order, from QTI's own rules to the representation's (the
 * plan's §1.3 to §1.7): a refusal that names laws of several tiers names one of the most specific
 * tier's.
 */
const tiers: readonly (readonly Rule[])[] = [
  [
    "document-key",
    "idref-target",
    "label-tool",
    "document-lang",
    "declaration-key",
    "declaration-reserved",
    "reserved-type",
    "declaration-type",
    "value-cardinality",
    "typed-copy",
    "mastery-range",
    "binding-declared",
    "binding-fit",
    "record-binding-fit",
    "binding-unique",
    "choice-bounds",
    "choice-identifier-distinct",
    "hotspot-default",
    "feedback-ref",
    "template-ref",
    "printed-variable-ref",
    "context-variable-ref",
    "pci-module-source",
    "slider-bounds",
    "max-strings-required",
    "aria-value-range",
    "pattern-language",
    "adaptive-feedback",
    "operator-arity",
    "variable-declared",
    "template-variables",
    "variable-kind",
    "set-type",
    "condition-type",
    "lookup-type",
    "operand-type",
    "reference-type",
    "outcome-only",
    "template-reads",
    "mapped-response",
    "weighted-base",
    "mapping-base-type",
    "lookup-cardinality",
    "lom-identifier",
    "lom-title",
    "structure-identifier",
    "test-name-key",
    "selection-bounds",
    "selection-required",
    "branch-target",
    "branch-forward",
    "section-identifier-target",
    "variable-mapping-source",
    "variable-mapping-target",
    "template-default-target",
    "weight-key",
    "stimulus-ref-key",
    "item-ref-target",
    "package-item-ref-target",
    "item-ref-identifier",
    "prefixed-ref",
    "section-ref-target",
    "stimulus-ref-target",
    "include-parse",
    "include-href",
    "include-target",
    "include-root",
    "inclusion-cycle",
    "entry-kind",
    "root-type-reverse",
    "file-listed",
    "file-exists",
    "href-listed",
    "self-dependency",
  ],
  ["math-arity", "share-cycle", "ssml-fragment"],
  [
    "xsi-type",
    "required-attribute",
    "attribute-count",
    "attribute-lexical",
    "text-copy",
    "attribute-admission",
  ],
  ["ancestry-ban", "owner-copy", "ordering", "child-set", "union-count", "admission"],
  [
    "key-text-bound",
    "href-form",
    "data-ssml-text",
    "well-formedness",
    "unmodeled-vocabulary",
    "derived",
    "reachability",
  ],
];

/**
 * Read the tier of a rule: its place in {@link tiers}.
 *
 * @param rule - The rule.
 * @returns Its tier, from 0, or the number of tiers for a rule of none.
 */
const tierOf = (rule: Rule): number => {
  const at = tiers.findIndex((tier) => tier.includes(rule));

  return at === -1 ? tiers.length : at;
};

/**
 * Read the rule of each law of a set by its name, straight from the table.
 *
 * @param laws - The laws.
 * @returns Their rules, one per law the table owns, repeats and order kept.
 */
const lawRules = (laws: readonly g.Law[]): readonly (typeof precedence)[number][] =>
  laws.flatMap((law) => Option.toArray(Option.map(lawNameOf(law), (name) => lawTable[name].rule)));

/**
 * Rules most specific first, by their place in the precedence.
 */
const byPrecedence = Order.mapInput(Order.Number, (rule: string) =>
  precedence.findIndex((ranked) => ranked === rule),
);

/**
 * Write rules as one text, so two listings compare by a string's equality.
 *
 * @param named - The rules.
 * @returns Them, space separated.
 */
const listed = (named: readonly string[]): string => named.join(" ");

/**
 * Check the rules of one set of laws one native object carries: every rule of its laws, each once
 * and no other, most specific first by the precedence, whatever the laws' order or repeats, and
 * the first of the most specific tier among them. No law is singled out: a refusal carries them
 * all.
 *
 * @param laws - The laws, in any order, with any repeats.
 */
const assertRules = (laws: Arr.NonEmptyReadonlyArray<g.Law>): void => {
  const rules = rulesOf(laws);
  const expected = Arr.dedupe(lawRules(laws)).toSorted(
    (a, b) => precedence.indexOf(a) - precedence.indexOf(b),
  );
  const reversed = rulesOf(Arr.reverse(laws));
  /**
   * A repeat is a drawn law again, the same value, so the set keeps each value once.
   */
  const once = rulesOf(Arr.dedupeWith(laws, (a, b) => a === b));
  const [first] = rules;
  if (
    first !== undefined &&
    listed(rules) === listed(expected) &&
    listed(reversed) === listed(rules) &&
    listed(once) === listed(rules) &&
    tierOf(first) ===
      Arr.reduce(rules.map(tierOf), Number.POSITIVE_INFINITY, (least, each) =>
        Math.min(least, each),
      )
  ) {
    return;
  }

  const identities = laws.map((law) => Formatter.format(law)).join(" & ");
  assert.isNotEmpty(rules, identities);
  assertThat<Iterable<string>>(
    rules,
    allOf([isSortedBy(byPrecedence), multisetOf<string>(Arr.dedupe(lawRules(laws)))]),
    identities,
  );
  assert.deepStrictEqual(reversed, rules, identities);
  assert.deepStrictEqual(once, rules, identities);
  if (first !== undefined) {
    assert.strictEqual(
      tierOf(first),
      Arr.reduce(rules.map(tierOf), Number.POSITIVE_INFINITY, (least, each) =>
        Math.min(least, each),
      ),
      identities,
    );
  }
};

/**
 * The axes {@link plannedAxes} names, the features the precedence's exhaustion must reach.
 */
const axisLabels = [
  "Node owner",
  "Node predecessor",
  "Node last",
  "Attribute owner",
  "Attribute predecessor and last",
  "OpenAttribute owner",
  "Namespace",
] as const;

/**
 * One of {@link axisLabels}.
 */
type AxisLabel = (typeof axisLabels)[number];

/**
 * Hold a list of laws nonempty, failing the suite where a planned group lost its laws.
 *
 * @param what - What the laws are, for the failure.
 * @param laws - The laws.
 * @returns The laws.
 */
const nonEmpty = <A>(what: string, laws: readonly A[]): Arr.NonEmptyReadonlyArray<A> =>
  Arr.isReadonlyArrayNonEmpty(laws) ? laws : assert.fail(`${what}: no stated law`);

/**
 * Build a planned axis from groups of stated laws, with the rule the spec's order names for it.
 *
 * @param label - The axis.
 * @param rule - Its rule.
 * @param groups - Its laws, by group.
 * @returns The axis.
 */
const plannedAxis = (
  label: AxisLabel,
  rule: Rule,
  ...groups: readonly (readonly g.Law[])[]
): Axis & { readonly label: AxisLabel; readonly rule: Rule } => ({
  label,
  laws: nonEmpty(label, groups.flat()),
  rule,
});

/**
 * The merged axes of the schema's families as `node.ts`, `chardata.ts` and `attributes.ts` state
 * them, each with the rule its refusal names under the spec's order: a content-order law over the
 * tree's own, and an attribute law over its family's.
 */
const plannedAxes = nonEmpty("the planned axes", [
  plannedAxis(
    "Node owner",
    "reachability",
    statedNamed("N2 tree", everyLaw),
    statedNamed("T3 first child", everyLaw),
  ),
  plannedAxis(
    "Node predecessor",
    "ordering",
    statedNamed("N2 tree", everyLaw),
    statedNamed("N5 fold", everyLaw),
    statedNamed("N7 Counted", everyLaw),
    statedNamed("N7 barred by", everyLaw),
    statedNamed("E1 derived", foldOver("Node", "children")),
  ),
  plannedAxis(
    "Node last",
    "ordering",
    statedNamed("N2 tree", everyLaw),
    statedNamed("N7 last slot", everyLaw),
    statedNamed("N5 fold", isFold),
    statedNamed("N7 Counted", everyLaw),
    statedNamed("N7 barred by", everyLaw),
    statedNamed("E1 derived", foldOver("Node", "children")),
  ),
  plannedAxis(
    "Attribute owner",
    "attribute-admission",
    statedNamed("AL2 count", familyOver("Node", "attributes")),
    statedNamed("AL1 owner", containedFrom("Attribute", "package", "path", "start", "kind")),
  ),
  plannedAxis(
    "Attribute predecessor and last",
    "attribute-admission",
    statedNamed("AL2 count", familyOver("Node", "attributes")),
    statedNamed("AL2 fold", everyLaw),
  ),
  plannedAxis(
    "OpenAttribute owner",
    "attribute-admission",
    statedNamed("AL2 count", familyOver("Node", "openAttributes")),
    statedNamed("AL1 owner", containedFrom("OpenAttribute", "package", "path", "start", "kind")),
  ),
  plannedAxis(
    "Namespace",
    "reachability",
    statedNamed("Namespace family", containedFrom("Namespace", "package", "path", "start")),
  ),
]);

/**
 * The laws one refusal may name together across the tiers: a law of each tier, a family law of
 * the QTI tier among them, so a set drawn from it meets every pair of tiers.
 */
const crossTier = nonEmpty("the cross-tier laws", [
  ...statedNamed("Binding declared", containedInto("Declaration")),
  ...statedNamed("Choice bounds", everyLaw),
  {
    entry: { kind: "declared", ...entryOf("MathML arity") },
    kind: "check",
    name: "MathML_arity",
    relation: "Node",
  } satisfies g.Law,
  ...statedNamed("AL1 owner", containedFrom("Attribute", "package", "path", "start", "kind")),
  {
    entry: { kind: "declared", ...entryOf("N5 Follow") },
    kind: "check",
    name: "N5_Follow",
    relation: "Node",
  } satisfies g.Law,
  ...statedNamed("N7 last slot", everyLaw),
  ...statedNamed("N2 tree", everyLaw),
  ...statedNamed("E1 derived", foldOver("Node", "children")),
]);

describe("the law table", () => {
  it("ranks every rule a law keeps once, and a limit's rule among them", () => {
    /**
     * Oracle: the law table itself, each law's rule, held by the types: `rulesRankedOnce` of
     * `#pantry/vocab/laws.ts` typechecks only where the precedence names no rule twice and none no
     * law keeps, and `LawEntry.rule` only where every law's rule is ranked. Bound: every rule.
     */
    const ranked: true = rulesRankedOnce;

    assert.isTrue(ranked);
    for (const rule of limitRules) {
      assert.include(precedence, rule, "a limit's rule ranks among the laws'");
    }
  });
});

/**
 * Write a set of laws as one value to compare: the set of each law's text, which a deep equality
 * compares in no order. An axis's laws are a set, the laws one `some` refusal names together, and
 * `lawsOf` lists them in its canonical order, not as the schema declares them.
 *
 * @param laws - The laws.
 * @returns Their texts, as a set.
 */
const asSet = (laws: readonly g.Law[]): ReadonlySet<string> =>
  new Set(laws.map((law) => Formatter.format(law)));

describe("the merged axes and the laws no row states", () => {
  it("reads every merged axis of the scratch schema as grizzle generates its foreign key", () => {
    const axes = mergedAxes(scratch.laws);
    const {
      attributeFamily,
      attributeOwner,
      attrsFold,
      choiceFamily,
      choiceOwner,
      countedCount,
      elementCount,
      lastSlot,
      nodeTree,
      parentCopy,
      predecessorCopy,
    } = scratch.named;

    assert.deepStrictEqual(
      Object.fromEntries(axes.map(({ label, laws }) => [label, asSet(laws)])),
      {
        "Attribute last": asSet([attributeFamily, attrsFold]),
        "Attribute owner": asSet([attributeFamily, attributeOwner]),
        "Attribute predecessor": asSet([attributeFamily, attrsFold]),
        "Choice owner": asSet([choiceFamily, choiceOwner]),
        "Choice predecessor and last": asSet([choiceFamily]),
        "Node last": asSet([nodeTree, lastSlot, elementCount, countedCount]),
        "Node owner": asSet([nodeTree, parentCopy]),
        "Node predecessor": asSet([nodeTree, predecessorCopy, elementCount, countedCount]),
      },
    );
  });

  it("names no rule for laws no row states, and still carries each law as the outcome names it", () => {
    /**
     * Oracle: the outcome itself, read back field by field: its decision, the law's display text
     * with no name or rule, no source, the witness's kind, and no rule.
     */
    const law = gRuntime.derivedLaw({
      from: sideOf("Nowhere", "x"),
      kind: "contained",
      to: sideOf("Node", "path", "start"),
    });
    const refused = refusalOf(
      { kind: "every", laws: [refusedOf(law)] },
      { kind: "unreported" },
      Option.none(),
    );

    assert.deepStrictEqual(refused.rules, []);
    assert.deepStrictEqual(refused.origin, {
      _tag: "Database",
      kind: "every",
      laws: [{ _tag: "Unnamed", text: Formatter.format(law) }],
      sources: [],
      witness: "unreported",
    });
    assert.isTrue(
      refused.message.startsWith(
        "The package was refused under laws no rule of the law table names: ",
      ),
      refused.message,
    );
    assert.deepStrictEqual(ruleOfLaw(law), Option.none());
  });
});

/**
 * One set of laws a native object carries: its axis and the laws, in drawn order, with repeats.
 */
interface Carried {
  readonly axis: string;
  readonly laws: Arr.NonEmptyReadonlyArray<g.Law>;
}

/**
 * Every nonempty sequence of at most `max` of one axis's laws, repeats allowed: each order and
 * repeat of each subset.
 *
 * @param axes - The axes, the first the simplest.
 * @param max - The longest sequence.
 * @returns The generator.
 */
const carriedOf =
  (axes: Arr.NonEmptyReadonlyArray<Axis>, max: number): Gen<Carried> =>
  (source) => {
    const axis = source.draw(element(axes));
    const laws = source.draw(array(element(axis.laws), { max, min: 1 }));
    const [first, ...rest] = laws;

    return { axis: axis.label, laws: first === undefined ? axis.laws : [first, ...rest] };
  };

/**
 * Write a drawn set of laws as an exhaustion reports it.
 *
 * @param carried - The set.
 * @returns Its axis and its laws, as grizzle names them.
 */
const carriedText = ({ axis, laws }: Carried): string =>
  `${axis}: ${laws.map((law) => Formatter.format(law)).join(" & ")}`;

/**
 * Each adjacent pair of {@link precedence}, the rule a refusal names first and the one after it,
 * with the reading or source that orders them: the spec's tiers (the precedence's own comment, the
 * plan's §1.3 to §1.7) between tiers, and within one the dependency or the section order that puts
 * the one before the other. A data mutant of the precedence, two rules swapped, breaks its pair
 * here, where no differential can see it: no one cause breaks both rules of a pair such as
 * `binding-declared` and `binding-fit`, since BindingFit reads the declaration Binding declared
 * proves exists.
 */
const precedencePairs: readonly (readonly [Rule, Rule, string])[] = [
  [
    "document-key",
    "idref-target",
    "O1 (plan §1.7): a document's own IDs stand before every reference a document makes",
  ],
  [
    "idref-target",
    "table-headers",
    "reading `cell-headers`: a cell's headers are IDREFs held to a th of its own table, Idref target's narrower case",
  ],
  [
    "table-headers",
    "label-tool",
    "O1 (plan §1.7): references before a label's tools (reading `label-tool`)",
  ],
  [
    "label-tool",
    "card-support",
    "O1 (phase-9-n §4.1): the catalog's rules join the identity tier after label-tool (reading `catalog-sentences`)",
  ],
  [
    "card-support",
    "card-default",
    "reading `catalog-sentences`: a card's support (§5.26.1) before the entries it holds (§5.27.2), section order and containment",
  ],
  [
    "card-default",
    "document-lang",
    "O1 (phase-9-n §4.1): the catalog's rules before the document's language (R26), an element's own identity first",
  ],
  ["document-lang", "declaration-key", "the tiers: O1 before O2 (plan §1.7)"],
  [
    "declaration-key",
    "declaration-reserved",
    "O2 (plan §1.7): one declaration per identifier before what the identifier may be (reading `completion-status-name`)",
  ],
  [
    "declaration-reserved",
    "reserved-type",
    "reading `completion-status-name`: a reserved name is refused before a reserved variable's type is judged",
  ],
  [
    "reserved-type",
    "declaration-type",
    "O2: a built-in variable's fixed type before a declared variable's (§5.42)",
  ],
  [
    "declaration-type",
    "value-cardinality",
    "O2: a declaration's type before its values' count (§5.42, §5.125)",
  ],
  ["value-cardinality", "typed-copy", "O2: a value set's count before each value's lexical form"],
  [
    "typed-copy",
    "mastery-range",
    "O2: each value's form before the range its number is read in (§5.107)",
  ],
  ["mastery-range", "binding-declared", "the tiers: O2 before O3 (plan §1.7)"],
  [
    "binding-declared",
    "binding-fit",
    "readings `response-identifier-declared` and `binding-and-count-sentences`: BindingFit reads the declaration Binding declared proves exists, so the undeclared binding is the cause",
  ],
  [
    "binding-fit",
    "record-binding-fit",
    "reading `binding-and-count-sentences`: a record response's fit is the record arm of the same binding, read after its base type and cardinality",
  ],
  [
    "record-binding-fit",
    "binding-unique",
    "reading `binding-and-count-sentences`: a binding's fit before the variable's one binding",
  ],
  [
    "binding-unique",
    "choice-bounds",
    "O3 (plan §1.7): bindings before choice counts (reading `order-min-choices`)",
  ],
  [
    "choice-bounds",
    "choice-identifier-distinct",
    "O3: a choice's count before its identifiers (reading `choice-identifier-scope`)",
  ],
  [
    "choice-identifier-distinct",
    "hotspot-default",
    "O3: the choices' identifiers before a default hotspot's place (reading `default-hotspot`)",
  ],
  [
    "hotspot-default",
    "feedback-ref",
    "O3: an interaction's own content before the references it makes (§2.4)",
  ],
  [
    "feedback-ref",
    "template-ref",
    "O3's references in the plan's order: feedback (§5.49), then template (§5.169)",
  ],
  [
    "template-ref",
    "printed-variable-ref",
    "O3's references in the plan's order: template, then printed variable (§7.30)",
  ],
  [
    "printed-variable-ref",
    "context-variable-ref",
    "O3's references in the plan's order: printed variable, then context variable (§5.39)",
  ],
  [
    "context-variable-ref",
    "pci-module-source",
    "O3: references before a PCI's module source (reading `pci-module-naming`)",
  ],
  [
    "pci-module-source",
    "slider-bounds",
    "O3: a PCI's module source before an interaction's numeric bounds (§5.137)",
  ],
  [
    "slider-bounds",
    "max-strings-required",
    "O3: a slider's bounds before an extended text's string count (reading `binding-and-count-sentences`'s cardinality kinds)",
  ],
  [
    "max-strings-required",
    "aria-value-range",
    "O3: QTI's counts before ARIA's range (reading `no-advisory-reading`)",
  ],
  [
    "aria-value-range",
    "pattern-language",
    "O3: an attribute's own range, then its own language: reading `dotted-reference`, then 58",
  ],
  [
    "pattern-language",
    "adaptive-feedback",
    "O3: an attribute's own language (reading `pattern-mask-braces`) before the item's adaptive flag (Q5.09)",
  ],
  ["adaptive-feedback", "source-srcset", "the tiers: O3 before the HTML content (plan §1.7)"],
  [
    "source-srcset",
    "source-src",
    "reading `source-attributes`: a picture's source, then a media element's",
  ],
  ["source-src", "track-srclang", "reading `source-attributes`, then 125"],
  ["track-srclang", "q-punctuation", "reading `track-srclang`, then 127"],
  ["q-punctuation", "operator-arity", "the tiers: the HTML content before O4 (plan §1.7)"],
  [
    "operator-arity",
    "variable-declared",
    "O4: an operator's arity (§2.11.3) before the variables it reads",
  ],
  [
    "variable-declared",
    "template-variables",
    "O4: a variable a processing reads before the variables a response processing template needs declared (reading `template-declares-variables`)",
  ],
  [
    "template-variables",
    "rounding-figures",
    "O4: the variables a processing reads before a rounding operator's figures (reading `rounding-figures`)",
  ],
  [
    "rounding-figures",
    "equal-tolerance",
    "reading `rounding-figures`, then 121: the rounding figures before the tolerance",
  ],
  [
    "equal-tolerance",
    "variable-kind",
    "O4: an operator's own attributes before what kind of variable a reference names",
  ],
  ["variable-kind", "set-type", "O4: a reference's kind before the old checker's rules (Q5.10)"],
  ["set-type", "condition-type", "the old processing checker's numbering (Q5.10)"],
  ["condition-type", "lookup-type", "the old processing checker's numbering (Q5.10)"],
  ["lookup-type", "operand-type", "the old processing checker's numbering (Q5.10)"],
  ["operand-type", "reference-type", "the old processing checker's numbering (Q5.10)"],
  ["reference-type", "outcome-only", "the old processing checker's numbering (Q5.10)"],
  ["outcome-only", "template-reads", "the old processing checker's numbering (Q5.10)"],
  ["template-reads", "mapped-response", "the old processing checker's numbering (Q5.10)"],
  [
    "mapped-response",
    "weighted-base",
    "O4's rules in the old checker's order: `mapped-response`, then `weighted-base` (reading `weighted-test-variables`'s weighted base)",
  ],
  [
    "weighted-base",
    "mapping-base-type",
    "O4 before O5 (plan §1.7): an expression's typing before a mapping's",
  ],
  [
    "mapping-base-type",
    "lookup-cardinality",
    "O5 (plan §1.7): a mapping's base type (§5.5) before a lookup table's cardinality",
  ],
  ["lookup-cardinality", "lom-identifier", "the tiers: O5 before O6 (plan §1.7)"],
  [
    "lom-identifier",
    "lom-title",
    "reading `identity-from-lom`: the record's identifier before its title",
  ],
  ["lom-title", "lom-learning-resource-type", "O6: reading `identity-from-lom`, then 122"],
  [
    "lom-learning-resource-type",
    "structure-identifier",
    "O6 before O7 (plan §1.7): the metadata's laws before a bank's names",
  ],
  [
    "structure-identifier",
    "test-name-key",
    "reading `test-identifier-namespace`: a name repeated within one document before the same name across the assembled test, the wider scope",
  ],
  ["test-name-key", "selection-bounds", "O7: a test's names before a section's selection (§5.129)"],
  [
    "selection-bounds",
    "selection-required",
    "§5.129.1's bound on select before §4.2.2's required parts, which reads the same select",
  ],
  [
    "selection-required",
    "branch-target",
    "O7: selection, the structure of a session, before branching over it (§2.8.1 before §2.8.3)",
  ],
  [
    "branch-target",
    "branch-forward",
    "reading `branch-rule-targets`: one fault, one rule: a target that names no element it may jump to before the order of one that does",
  ],
  [
    "branch-forward",
    "section-identifier-target",
    "O7: the structure's navigation before outcome processing's section filters (§2.8 before §2.9)",
  ],
  [
    "section-identifier-target",
    "variable-mapping-source",
    "O7: outcome processing's filters over sections before an item ref's mappings into its item",
  ],
  [
    "variable-mapping-source",
    "variable-mapping-target",
    "§7.48.1 before §7.48.2: a mapping's source before its target, which reading `variable-mapping-target` reads beside the source",
  ],
  [
    "variable-mapping-target",
    "template-default-target",
    "O7: an item ref's references into its item, its mappings before its template defaults",
  ],
  [
    "template-default-target",
    "weight-key",
    "O7: an item ref's references into its item before its own weights' key (§7.50.1)",
  ],
  ["weight-key", "stimulus-ref-key", "O7: a test's item refs before an item's stimulus refs"],
  [
    "stimulus-ref-key",
    "item-ref-target",
    "O7: an item's stimulus refs before what an item ref names (B2, B3)",
  ],
  [
    "item-ref-target",
    "package-item-ref-target",
    "B2 and B3 before reading `package-item-ref`: an item ref's item in its own package before one in another package",
  ],
  [
    "package-item-ref-target",
    "item-ref-identifier",
    "B2, B3 and reading `package-item-ref` before QTI §4.1.1: an item ref names its item, in whichever package, before its identifier is held to that item's (reading `tests-stored-as-defined`)",
  ],
  [
    "item-ref-identifier",
    "prefixed-ref",
    "QTI §4.1.1's identity of an item ref before the readings through it (readings `dotted-reference` and `numbered-reference`)",
  ],
  [
    "prefixed-ref",
    "section-ref-target",
    "the readings over the assembled test before the sites that place its documents (reading `inclusion-cycles`)",
  ],
  [
    "section-ref-target",
    "stimulus-ref-target",
    "the sites: a section ref's target (§7.5) before a stimulus ref's (§7.6)",
  ],
  ["stimulus-ref-target", "include-parse", "O7: refs before includes (reading `include-target`)"],
  [
    "include-parse",
    "include-href",
    "reading `inclusion-cycles`: whether an include is read as XML (XInclude 1.0 §3.1) before its href's form (XInclude 1.1 §3.1, no fragment identifier)",
  ],
  [
    "include-href",
    "include-target",
    "reading `include-target`: an include's href, then what it names",
  ],
  [
    "include-target",
    "include-root",
    "reading `include-target`: an include names a document before its root is judged (reading `include-as-information-model`)",
  ],
  [
    "include-root",
    "inclusion-cycle",
    "reading `include-as-information-model`, then 85: an include's target before the chain it closes",
  ],
  ["inclusion-cycle", "entry-kind", "the tiers: O7 before packaging's P1 to P4 (plan §1.6)"],
  [
    "entry-kind",
    "root-type-reverse",
    "reading `resource-href` and package.ts's P3: a path's listing before the type of the root it lists, so a path listed under two document types is named for its listing, the cause (Decided 2026-11-07 by the coordinator, under Bjorn's standing ruling of 2026-11-05, from seat OL (0b4d8ec9)). Since reading `path-document-type` the path is typed by the listing its root bears out, so both laws break only where its root fits neither type; there PostgreSQL's immediate RootOfType check reports root-type-reverse before the deferred Document entry key, and the import names that, a stated limit of package.ts's rule, while the law oracle names entry-kind by this order",
  ],
  [
    "root-type-reverse",
    "file-listed",
    "reading `resource-href`, then 33: a listed document's root type before the files a resource lists",
  ],
  ["file-listed", "file-exists", "P2: a listed file before the file it names exists"],
  ["file-exists", "href-listed", "P3: a file's existence before a resource's href among its files"],
  ["href-listed", "self-dependency", "P4: hrefs before dependencies (IMS Content Packaging 1.2)"],
  ["self-dependency", "math-arity", "the tiers: packaging before the embedded languages"],
  [
    "math-arity",
    "share-cycle",
    "reading `mathml-validity`: an operator's arity (MathML 3 §4.3.4) before a share's acyclicity (§4.2.7)",
  ],
  [
    "share-cycle",
    "ssml-fragment",
    "the embedded languages: reading `mathml-validity` (MathML), then reading `ssml-document-is-fragment` (SSML)",
  ],
  ["ssml-fragment", "xsi-type", "the tiers: the embedded languages before XML Schema's assessment"],
  [
    "xsi-type",
    "required-attribute",
    "XML Schema's assessment: an element's governing type (reading `xsi-attributes`) before the attributes it requires (AL3)",
  ],
  [
    "required-attribute",
    "attribute-count",
    "AL3's required attributes before AL5's count (readings `ssml-meta-name` and `ssml-voice-prosody-attributes`)",
  ],
  ["attribute-count", "attribute-lexical", "an attribute's count before its value's lexical form"],
  ["attribute-lexical", "text-copy", "an attribute's form before an element's text (TextDomain)"],
  [
    "text-copy",
    "attribute-admission",
    "a governed value before whether its attribute is admitted at all (AL1), the assessment's most general",
  ],
  [
    "attribute-admission",
    "ancestry-ban",
    "the tiers: XML Schema's assessment before the content model",
  ],
  [
    "ancestry-ban",
    "owner-copy",
    "the content model: the ancestry bans (N6), then the nearest interaction (N8)",
  ],
  [
    "owner-copy",
    "ordering",
    "the content model: the nearest interaction before the automaton's order (N5 Follow)",
  ],
  [
    "ordering",
    "child-set",
    "a content-order law over a family law: the automaton's order before the counts it relaxes (N7)",
  ],
  [
    "child-set",
    "union-count",
    "the content model: the counts the automaton relaxes, then a union's count",
  ],
  [
    "union-count",
    "admission",
    "the content model: the family's end before admission, the most general (N5 admitted)",
  ],
  [
    "admission",
    "media-kind",
    "the tiers: the content model before an install's media policy (media.ts), so content that is not valid QTI is named by the rule that says so",
  ],
  [
    "media-kind",
    "lom-vocabulary",
    "the tiers: an install's media policy (media.ts), the level below its LOM policy (lom.ts)",
  ],
  [
    "lom-vocabulary",
    "lom-vcard",
    "LOM's value spaces: a term of a record before the vCard a contribute names (IEEE 1484.12.1 §4.4, 2.3.2)",
  ],
  ["lom-vcard", "key-text-bound", "the tiers: a level's laws above Qti before the document layer"],
  [
    "key-text-bound",
    "href-form",
    "the document layer: its stated limits first, in limitRules' order, the key-text bound (reading `key-text-length`) before the href form (reading `href-resolution`)",
  ],
  [
    "href-form",
    "data-ssml-text",
    "the document layer: its stated limits in limitRules' order, an href's form (reading `href-resolution`) before a data-ssml string's (reading `data-ssml-judgement`)",
  ],
  [
    "data-ssml-text",
    "namespace-name",
    "the document layer: its stated limits before its laws, the first a namespace name (reading `namespace-uri`)",
  ],
  [
    "namespace-name",
    "well-formedness",
    "the document layer: foreign names before the reader's productions (XML 1.0)",
  ],
  [
    "well-formedness",
    "unmodeled-vocabulary",
    "the document layer: a production's breach before a name no vocabulary models",
  ],
  ["unmodeled-vocabulary", "derived", "the document layer: names before the derived fields (E1)"],
  [
    "derived",
    "reachability",
    "the document layer: the derived fields before the tree itself (N2), the most general",
  ],
];

describe("the rules of the laws one native object carries, in the precedence's order", () => {
  it("holds each adjacent pair of the precedence to the reading or source that orders it", () => {
    assert.deepStrictEqual(
      precedencePairs.map(([earlier, later]) => `${earlier} before ${later}`),
      precedence.slice(1).map((later, at) => `${precedence[at] ?? ""} before ${later}`),
      "the precedence's order, every adjacent pair of its rules against the reading or plan tier that orders it (precedencePairs), so a swap of any two neighbours, or a rule moved or added, breaks a pair",
    );
    assert.isTrue(precedencePairs.every((pair) => pair[2].length > 0));
  });

  it("lists each planned axis's rules with the one the spec's order names first", () => {
    for (const { label, laws, rule } of plannedAxes) {
      assert.isAbove(laws.length, 0, label);
      assert.deepStrictEqual(Arr.head(rulesOf(laws)), Option.some(rule), label);
    }
  });

  it.effect(
    "lists the rules of every sequence of at most 4 of each planned axis's laws, any order and repeats, each once, most specific first",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every nonempty sequence of at most 4 laws, repeats allowed, of each of the 10 planned axes (at most 6 laws each)",
            caseHang: Duration.seconds(10),
            concurrency: searchWidth,
            coverage: requiredInSpace<AxisLabel>(axisLabels),
            generator: carriedOf(plannedAxes, 4),
            literal: carriedText,
            oracle: {
              kind: "specification",
              name: "the plan's tiers (§1.3 to §1.7): a QTI rule over a tree law, a content-order law over a family law",
            },
            suite: "import/refusal/precedence-axes",
          },
          (carried, c) =>
            Effect.sync(() => {
              const label = axisLabels.find((known) => known === carried.axis);
              if (label !== undefined) {
                c.note(label);
              }

              assertRules(carried.laws);
            }),
        ),
      ),
  );

  it.effect(
    "lists the rules of every sequence of at most 3 laws across the tiers each once, most specific first",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every nonempty sequence of at most 3 of 8 laws spanning the five tiers, repeats allowed",
            caseHang: Duration.seconds(10),
            concurrency: searchWidth,
            coverage: requiredInSpace<"cross-tier">(["cross-tier"]),
            generator: carriedOf([{ label: "cross-tier", laws: crossTier }], 3),
            literal: carriedText,
            oracle: {
              kind: "specification",
              name: "the plan's tiers (§1.3 to §1.7): a QTI rule over a tree law, a content-order law over a family law",
            },
            suite: "import/refusal/precedence-tiers",
          },
          (carried, c) =>
            Effect.sync(() => {
              c.note("cross-tier");
              assertRules(carried.laws);
            }),
        ),
      ),
  );
});

/**
 * An error of the read-refusals box: one the reader, the container or the codec raised, none the
 * importer raised itself.
 */
type ReadError = Exclude<ReadRefusal, ImportRefused>;

/**
 * The tag of a {@link ReadError}, what a case of the box reaches.
 */
type ReadRefusalTag = ReadError["_tag"];

/**
 * Draw an error of the read-refusals box: shred's UnmodeledVocabulary of an element or an
 * attribute under each of its reasons, a PackageReadError and a ZipRefusal under each rule its
 * schema names, crust's ReaderRefusal under each of its rules, and a WellFormednessError.
 */
const readRefusals: Gen<ReadError> = oneOf<ReadError>([
  (source) =>
    new UnmodeledVocabulary({
      kind: source.draw(element(["element", "attribute"] as const)),
      name: "x",
      parent: Option.none(),
      reason: source.draw(element(unmodeledReasons)),
    }),
  (source) =>
    new PackageReadError({
      dir: "d",
      path: "p",
      rule: source.draw(element(PackageReadError.fields.rule.literals)),
    }),
  (source) =>
    new ZipRefusal({
      entry: "e",
      feature: "f",
      rule: source.draw(element(ZipRefusal.fields.rule.literals)),
    }),
  constant(new PackageTooLarge({ entry: "e", feature: "f" })),
  (source) =>
    new ReaderRefusal({
      detail: "d",
      position: Option.none(),
      rule: source.draw(word(readerRules)),
    }),
  constant(new WellFormednessError({ column: 1, line: 1, message: "m" })),
]);

/**
 * How many errors {@link readRefusals} draws: an UnmodeledVocabulary of each of 2 kinds under each
 * reason, a PackageReadError under each of its 2 rules, a ZipRefusal under each of its 3, a
 * PackageTooLarge, a ReaderRefusal under each of crust's rules, and 1 WellFormednessError.
 */
const READ_REFUSALS = 2 * unmodeledReasons.length + 2 + 3 + 1 + readerRules.length + 1;

/**
 * The rule the read gives an error the reader, the container or the codec raised:
 * shred's UnmodeledVocabulary attribute-admission for an attribute its element admits under no
 * name or open class (reason `unadmitted`, AL1's rule) and unmodeled-vocabulary for every other
 * name it cannot represent; a PackageReadError manifest-root for a missing manifest and href-path
 * for an entry outside the package; a ZipRefusal its own rule; a ReaderRefusal reader-refusal; and
 * a WellFormednessError well-formedness.
 *
 * @param error - The error.
 * @returns Its rule.
 */
const ruleStated = (error: ReadError): Rule => {
  switch (error._tag) {
    case "UnmodeledVocabulary": {
      return error.reason === "unadmitted" ? "attribute-admission" : "unmodeled-vocabulary";
    }
    case "PackageReadError": {
      return error.rule === "manifest-root" ? "manifest-root" : "href-path";
    }
    case "ZipRefusal": {
      return error.rule;
    }
    case "PackageTooLarge": {
      return "package-budget";
    }
    case "ReaderRefusal": {
      return "reader-refusal";
    }
    case "WellFormednessError": {
      return "well-formedness";
    }
  }
};

/**
 * The document every codec refusal of the box is raised reading.
 */
const boxDocument = "items/doc.xml";

/**
 * The refusal the read builds of an error of the box: a container's or the reader's by the entry
 * it names, the codec's under {@link boxDocument}, as `readPackage` reads the document.
 *
 * @param error - The error.
 * @returns The refusal.
 */
const refusalOfRead = (error: ReadError): ImportRefused => {
  switch (error._tag) {
    case "PackageReadError":
    case "PackageTooLarge":
    case "ZipRefusal": {
      return containerRefusalOf(error);
    }
    case "ReaderRefusal":
    case "UnmodeledVocabulary":
    case "WellFormednessError": {
      return codecRefusalOf(error, boxDocument);
    }
  }
};

/**
 * The entry a refusal of the box names: the path a PackageReadError names, the entry a
 * ZipRefusal or a PackageTooLarge names, and the document a codec error was raised reading.
 *
 * @param error - The error.
 * @returns The entry.
 */
const entryStated = (error: ReadError): string => {
  switch (error._tag) {
    case "PackageReadError": {
      return error.path;
    }
    case "PackageTooLarge":
    case "ZipRefusal": {
      return error.entry;
    }
    case "ReaderRefusal":
    case "UnmodeledVocabulary":
    case "WellFormednessError": {
      return boxDocument;
    }
  }
};

describe("the refusals made before the database", () => {
  it.effect(
    `names each reader, container and codec refusal by the rule the read states for it, under the entry it names, for every form of each: ${String(READ_REFUSALS)} refusals`,
    (ctx) =>
      Effect.andThen(
        boxHolds(readRefusals, READ_REFUSALS),
        searched(
          ctx,
          exhaust(
            {
              box: "shred's UnmodeledVocabulary of an element and of an attribute under every reason, PackageReadError, ZipRefusal and ReaderRefusal under every rule each names, and a WellFormednessError",
              caseHang: Duration.seconds(10),
              coverage: requiredInSpace<ReadRefusalTag>([
                "PackageReadError",
                "PackageTooLarge",
                "ReaderRefusal",
                "UnmodeledVocabulary",
                "WellFormednessError",
                "ZipRefusal",
              ]),
              generator: readRefusals,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "the read's stated reading: an unadmitted attribute attribute-admission (AL1's rule) and every other name shred cannot represent unmodeled-vocabulary; a missing manifest manifest-root and an entry outside the package href-path; a ZipRefusal its own rule; a ReaderRefusal reader-refusal and a WellFormednessError well-formedness",
              },
              suite: "import/refusal/read-refusals",
            },
            (refusal, c) =>
              Effect.sync(() => {
                c.note(refusal._tag);
                const refused = refusalOfRead(refusal);

                assert.deepStrictEqual(
                  refused.rules,
                  [ruleStated(refusal)],
                  Formatter.format(refusal),
                );
                assert.deepStrictEqual(
                  refused.origin,
                  { _tag: "Reader", entry: entryStated(refusal) },
                  `${Formatter.format(refusal)}: the refusal names the entry it refused`,
                );
                assert.include(refused.detail, entryStated(refusal), Formatter.format(refusal));
              }),
          ),
        ),
      ),
  );

  it("names a reader refusal's line and column when it has a position, as a well-formedness error's", () => {
    const placed = codecRefusalOf(
      new ReaderRefusal({
        detail: "d",
        position: Option.some({ column: 7, line: 3 }),
        rule: "element-depth",
      }),
      boxDocument,
    );
    const unplaced = codecRefusalOf(
      new ReaderRefusal({ detail: "d", position: Option.none(), rule: "element-depth" }),
      boxDocument,
    );

    assert.deepStrictEqual(placed.rules, ["reader-refusal"]);
    assert.isTrue(placed.detail.endsWith(" at line 3, column 7"), placed.detail);
    assert.deepStrictEqual(unplaced.rules, ["reader-refusal"]);
    assert.notInclude(unplaced.detail, " at line ");
  });
});

/**
 * The pattern law of a field of the small schema of the per-field test, `Club`'s, of `^[a-z]*$`.
 *
 * @param field - The field.
 * @returns Its law.
 */
const clubLaw = (field: string): Extract<g.StatedLaw, { readonly kind: "pattern" }> => ({
  field,
  kind: "pattern",
  patterns: [{ flags: "u", source: "^[a-z]*$" }],
  relation: "Club",
});

/**
 * The pattern law `Qti` states of one field, as {@link statedLaws} names it.
 *
 * @param owner - The field's relation.
 * @param field - The field.
 * @returns Its law; a field with none fails the test, naming it.
 */
const statedPatternLaw = (
  owner: string,
  field: string,
): Extract<g.Law, { readonly kind: "pattern" }> =>
  pipe(
    Arr.findFirst(
      statedLaws().flatMap(([law]) => (law.kind === "pattern" ? [law] : [])),
      (law) => law.relation === owner && law.field === field,
    ),
    Option.getOrThrowWith(() => new Error(`${owner}.${field} states no pattern law`)),
  );

/**
 * The pattern laws of the small schema of the per-field test, each with its name: `Club`, whose
 * `code` is of a text type that declares "Key text bound", whose `joined` is generated of that
 * type, whose `alias` is of the type given, and whose `name` is of a tautology, which states no
 * law.
 *
 * @param alias - The type of `alias`, of `^[a-z]*$`.
 * @returns Each pattern law, its entry left out, with its name.
 */
const clubNamesOf = (alias: g.RegexText<string>) => {
  const code = g.law(entryOf("Key text bound"), g.str.regex("^[a-z]*$"));
  const Club = g.relation.generated(
    "Club",
    { alias, code, id: g.natural, name: g.str.regex("^.*$", "su") },
    ["id"],
    (r) => ({ joined: g.generated(code, g.Text.concat(r.code, r.alias)) }),
  );

  return schemaLawsOf(g.schema("Club", [Club], [])).flatMap((stated) =>
    stated.kind === "pattern" ? [[Struct.omit(stated, ["entry"]), lawNameOf(stated)] as const] : [],
  );
};

describe("the pattern laws, one per field", () => {
  it("names each law grizzle states by the entry its field's type declares, a generated field's included, and none whose type declares none", () => {
    assert.deepStrictEqual(
      clubNamesOf(g.law(entryOf("XML production"), g.str.regex("^[a-z]*$"))),
      [
        [clubLaw("alias"), Option.some<LawName>("XML production")],
        [clubLaw("code"), Option.some<LawName>("Key text bound")],
        [clubLaw("joined"), Option.some<LawName>("Key text bound")],
      ],
      "grizzle's pattern laws (lawsOf), one per stored field whose pattern states one, by relation name and declared field order, a tautology's field none, each carry the entry its field's type declares (law(entry, str.regex(...))), the type's one entry at every field it types: two types of one pattern, each declaring its own entry, and a generated field of one of them",
    );
    assert.deepStrictEqual(
      clubNamesOf(g.str.regex("^[a-z]*$")),
      [
        [clubLaw("alias"), Option.none<LawName>()],
        [clubLaw("code"), Option.some<LawName>("Key text bound")],
        [clubLaw("joined"), Option.some<LawName>("Key text bound")],
      ],
      "a type that declares no entry has a law that carries the entry grizzle derives, which names no row",
    );
  });

  it("names two fields of one pattern apart: Node.chars an XML production, OpenElementName.namespace a key text's bound", () => {
    /**
     * Oracle: grizzle's per-field pattern law, its relation and field beside the patterns the
     * field spells (changeset.ts's Law), and the entries their types declare
     * (`#pantry/qti/law-entries.ts`): a node's characters and a foreign namespace name are both
     * `Char*`, but only the name is bounded, so a refusal of the one is crust's production and
     * of the other the stated limit.
     */
    const chars = statedPatternLaw("Node", "chars");
    const namespace = statedPatternLaw("OpenElementName", "namespace");

    assert.deepStrictEqual(chars.patterns, namespace.patterns, "the two fields spell one pattern");
    assert.isFalse(g.sameLaw(chars, namespace));
    assert.deepStrictEqual(
      [lawNameOf(chars), lawNameOf(namespace)],
      [Option.some("XML production"), Option.some("Key text bound")],
    );
  });
});

/**
 * The rules a law over a dangling site names, reading `include-target`'s.
 */
const danglingRules = ["file-exists", "include-target", "section-ref-target"] as const;

/**
 * A {@link danglingRules} member.
 */
type DanglingRule = (typeof danglingRules)[number];

/**
 * Whether a rule is one a law over a dangling site names.
 *
 * @param rule - The rule.
 * @returns Whether it is.
 */
const isDanglingRule = (rule: Rule): rule is DanglingRule =>
  danglingRules.some((dangling) => dangling === rule);

/**
 * The laws of one pair of sides, by relation and terms: the rules they name, in order.
 */
interface DanglingGroup {
  readonly from: g.LawSide;
  readonly rules: readonly Rule[];
  readonly to: g.LawSide;
}

/**
 * Whether a containment checks a dangling site: into a site's target by its place, into a site's
 * path by its place and kind, or into a package's entry from a path's target.
 *
 * @param from - The containment's from side.
 * @param to - Its to side.
 * @returns Whether it does.
 */
const checksDanglingSite = (from: g.LawSide, to: g.LawSide): boolean =>
  readsAs(to, sideOf("SiteTarget", "package", "path", "start")) ||
  readsAs(to, sideOf("SitePath", "package", "path", "start", "kind")) ||
  (readsAs(to, sideOf("Entry", "package", "path")) &&
    readsAs(from, sideOf(from.relation, "package", "target")));

/**
 * Group the containments a schema states over a dangling site by their pair of sides, by relation
 * and terms, as an outcome names a law.
 *
 * @param laws - The schema's laws.
 * @returns Each pair's laws' rules, sorted.
 */
const danglingGroupsOf = (laws: readonly g.Law[]): readonly DanglingGroup[] => {
  const groups = new Map<string, DanglingGroup>();

  for (const stated of laws) {
    if (stated.kind !== "contained" || !checksDanglingSite(stated.from, stated.to)) {
      continue;
    }

    const pair = Formatter.format([
      stated.from.relation,
      stated.from.terms,
      stated.to.relation,
      stated.to.terms,
    ]);
    const held = groups.get(pair);
    const rules = [...(held === undefined ? [] : held.rules), ...Option.toArray(ruleOfLaw(stated))];

    groups.set(pair, { from: stated.from, rules: rules.toSorted(), to: stated.to });
  }

  return [...groups.values()];
};

/**
 * The rules reading `include-target` gives the laws of a pair of sides over a dangling site: an
 * include's place checked against its target include-target, a section ref's section-ref-target, a
 * site's path checked against its place and kind one law per site kind, each its kind's, and a
 * path's target checked against the package's entries file-exists; none for any other pair, so a
 * law Qti gains over a dangling site is held here once its reading is stated.
 *
 * @param from - The pair's from side.
 * @param to - Its to side.
 * @returns The rules, sorted.
 */
const danglingRulesOf = (from: g.LawSide, to: g.LawSide): readonly Rule[] => {
  if (to.relation === "Entry") {
    return ["file-exists"];
  }

  if (to.relation === "SitePath") {
    return ["include-target", "section-ref-target"];
  }

  if (from.relation === "PlacedIncludePath") {
    return ["include-target"];
  }

  return from.relation === "SitePath" ? ["section-ref-target"] : [];
};

describe("the census of the composed Qti schema", () => {
  it.effect(
    "names every law Qti states, and lists every merged axis's rules each once, most specific first",
    (ctx) =>
      Effect.gen(function* census() {
        const laws = schemaLawsOf(Qti);
        const unowned = laws
          .filter((law) => Option.isNone(lawNameOf(law)))
          .map((law) => Formatter.format(law));

        assert.deepStrictEqual(
          unowned,
          [],
          "laws Qti states that no row of the table owns, among grizzle's laws (lawsOf), every law an outcome over Qti can name: each primary key, each statement's laws, each contract, each pattern law and each generated field's law",
        );

        const axes = mergedAxes(laws);
        for (const { laws: carried } of axes) {
          assertRules(carried);
        }

        yield* Effect.promise(() =>
          ctx.annotate(
            `${String(laws.length)} laws, ${String(axes.length)} merged axes`,
            "the census",
          ),
        );
      }),
  );

  it.effect(
    "refuses a site that names no document by its own law: an include under include-target, a section ref under section-ref-target, an absent file under file-exists, for every law Qti states over a dangling site",
    (ctx) =>
      Effect.gen(function* danglingSites() {
        const groups = danglingGroupsOf(schemaLawsOf(Qti));

        if (!Arr.isReadonlyArrayNonEmpty(groups)) {
          return assert.fail("Qti states no law over a dangling site");
        }

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every pair of sides, by relation and terms, of the containments Qti states into a site's target by its place, into a site's path by its place and kind, or into a package's entry from a path's target",
              caseHang: Duration.seconds(10),
              coverage: requiredInSpace<DanglingRule>([
                "file-exists",
                "include-target",
                "section-ref-target",
              ]),
              generator: element(groups),
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "the specification as a checker, reading `include-target`: an include whose path an entry holds but that names no document the manifest lists, and holds no xi:fallback (XInclude 1.0 §3.2), or names no path of the package, breaks Include target; a section ref that does so breaks Section ref target (§7.5), its own; a site whose path no entry holds breaks File exists, its path's check; each site kind's containment is stated once per kind, so a dangling site is refused under one rule",
              },
              suite: "import/refusal/dangling-sites",
            },
            ({ from, rules, to }, c) =>
              Effect.sync(() => {
                c.noteAll(rules.filter(isDanglingRule));
                assert.deepStrictEqual(
                  rules,
                  danglingRulesOf(from, to),
                  Formatter.format({ from, to }),
                );
              }),
          ),
        );
      }),
  );

  it("names no generated field that declares no entry, so a field Qti gains without one fails the census", () => {
    /**
     * Oracle: grizzle's laws (`lawsOf`) of a schema of one generated field that declares no entry
     * (`law(entry, generated(...))`): its law is listed, with the entry grizzle derives, and named
     * none, never another law's name.
     */
    const Planted = g.relation.generated(
      "Planted",
      { form: g.lexical(g.int8), start: g.natural },
      ["start"],
      (r) => ({ value: g.generated(g.int8, g.Type.cast(r.form, g.int8)) }),
    );
    const raised = schemaLawsOf(g.schema("Planted", [Planted], [])).filter(
      (law): law is Extract<g.Law, { readonly kind: "generated" }> => law.kind === "generated",
    );

    assert.deepStrictEqual(
      raised.map((law) => Struct.omit(law, ["entry"])),
      [{ field: "value", kind: "generated", relation: "Planted" }],
    );
    assert.deepStrictEqual(
      raised.map(({ entry }) => entry.kind),
      ["derived"],
    );
    assert.deepStrictEqual(raised.map(lawNameOf), [Option.none()]);
  });
});
