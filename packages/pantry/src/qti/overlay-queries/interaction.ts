/**
 * The interaction overlays' rules over their node (`#pantry/qti/interactions.ts`): each law that
 * pairs an overlay's fact with its node's kind, parent or nearest interaction, which only
 * `Node` holds, read through a query. Each query matches an overlay with `Node` at its own key, and
 * a hotspot's read `shape` with its node and its parent, so every fact a law reads is its own
 * relation's. A binding's variable is its item's response declaration of its name: a query over a
 * binding matches a name view of `QtiViews` (`#pantry/qti/names.ts`) by `(package, path,
 * identifier)`, of kind `qti-response-declaration` (decision S3), the placed binding's in its
 * assembly's item (spec reading `fragment-placement`).
 */
import * as g from "@bjornpagen/grizzle";
import { Option } from "effect";
import {
  BindingFit,
  ChoiceBound,
  Enters,
  interactionKinds,
  lastWhereRules,
  natural,
  RecordBindingFit,
} from "#pantry/grammar/install.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import {
  anyTypeKinds,
  boundKinds,
  cardinalityKinds,
  Choice,
  choiceCountKinds,
  CountBound,
  defaultArea,
  feedbackKind,
  gapMatchKind,
  graphicGapMatch,
  Hottext,
  integerReadOf,
  Interaction,
  InteractionAttribute,
  LeastCount,
  maxNames,
  minNames,
  MostCount,
  PlacedBinding,
} from "#pantry/qti/interactions.ts";
import { doublesInOrder } from "#pantry/qti/declarations.ts";
import { keyedPattern, parsedNumericBytes, patternTextBytes } from "#pantry/qti/limits.ts";
import { VariableRef } from "#pantry/qti/expressions.ts";
import {
  attributeValues,
  ContextNode,
  DeclarationName,
  QtiViews,
  TypedDeclarationName,
} from "#pantry/qti/names.ts";
import { Node } from "#pantry/qti/node.ts";
import { BoundVariable, boundVariables } from "#pantry/qti/overlay-queries/bindings.ts";
import {
  choiceKinds,
  countDefault,
  extendedTextKind,
  gapKind,
  hotspotKinds,
  pciKind,
} from "#pantry/vocab/terms/interactions.ts";
import { declared } from "#pantry/qti/law-entries.ts";

/**
 * Each interaction beside its node's kind, by its place: its {@link Interaction} row's count of
 * module forms, which "PCI module source" reads.
 */
const InteractionNode = g.derived(
  "InteractionNode",
  g.query(QtiBase).rule((r) => {
    const { moduleForms, package: pkg, path, start } = g.v(Interaction, "interaction");
    const { kind } = g.v(Node, "node");

    return r
      .match(Interaction, { moduleForms, package: pkg, path, start })
      .match(Node, { kind, package: pkg, path, start })
      .find({ kind, moduleForms, package: pkg, path, start });
  }),
);

/**
 * Each choice beside its node's kind and its nearest interaction under its document's context
 * (`ContextNode`), by its place: its {@link Choice} row's identifier.
 */
const ChoiceNode = g.derived(
  "ChoiceNode",
  g.query(QtiViews).rule((r) => {
    const { identifier, package: pkg, path, start } = g.v(Choice, "choice");
    const { kind, nearest } = g.v(ContextNode, "node");

    return r
      .match(Choice, { identifier, package: pkg, path, start })
      .match(ContextNode, { kind, nearest, package: pkg, path, start })
      .find({ identifier, kind, nearest, package: pkg, path, start });
  }),
);

/**
 * Each hottext beside its node's nearest interaction under its document's context, by its place
 * (`ContextNode`): the interaction's position (`nearest`, the document node's 0 where it sits in
 * none), its kind (`document` there), and the document it is a position in (`nearestPath`: the
 * hottext's own, or its document's context's).
 */
const HottextNode = g.derived(
  "HottextNode",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, path, start } = g.v(Hottext, "hottext");
    const { nearest, nearestKind, nearestPath } = g.v(ContextNode, "node");

    return r
      .match(Hottext, { package: pkg, path, start })
      .match(ContextNode, { nearest, nearestKind, nearestPath, package: pkg, path, start })
      .find({ nearest, nearestKind, nearestPath, package: pkg, path, start });
  }),
);

/**
 * Each hotspot beside its node and its parent, by its place: the value of its read `shape`
 * (`area`, the kind of area it is), its node's kind and element rank among its siblings
 * (`elements`), and its parent's kind and element count (`parentElementChildren`), which the
 * last-slot law compares. A hotspot that writes no `shape` has none, and AL3 refuses it.
 */
const HotspotNode = g.derived(
  "HotspotNode",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, value: area } = g.v(InteractionAttribute, "shape");
    const { elements, kind, parent, parentKind } = g.v(Node, "node");
    const { elementChildren: parentElementChildren } = g.v(Node, "parent");

    return r
      .match(InteractionAttribute, { name: "shape", package: pkg, path, start, value: area })
      .match(Node, { elements, kind, package: pkg, parent, parentKind, path, start })
      .match(Node, { elementChildren: parentElementChildren, package: pkg, path, start: parent })
      .where(r.in(kind, hotspotKinds))
      .find({
        area,
        elements,
        kind,
        package: pkg,
        parentElementChildren,
        parentKind,
        path,
        start,
      });
  }),
);

/**
 * Each bound beside its node's kind, by its place: what its {@link CountBound} row
 * writes of its counts.
 */
const CountBoundNode = g.derived(
  "CountBoundNode",
  g.query(QtiBase).rule((r) => {
    const {
      maxName,
      maxWritten,
      minName,
      minWritten,
      package: pkg,
      path,
      start,
    } = g.v(CountBound, "bound");
    const { kind } = g.v(Node, "node");

    return r
      .match(CountBound, { maxName, maxWritten, minName, minWritten, package: pkg, path, start })
      .match(Node, { kind, package: pkg, path, start })
      .find({ kind, maxName, maxWritten, minName, minWritten, package: pkg, path, start });
  }),
);

/**
 * Each least count beside its bound and its node, by its bound's place: its {@link LeastCount}
 * row's value as written and as an integer, its {@link CountBound}'s least attribute and whether
 * it writes it, and its node's kind.
 */
const LeastCountNode = g.derived(
  "LeastCountNode",
  g.query(QtiBase).rule((r) => {
    const { least, leastValue, package: pkg, path, start } = g.v(LeastCount, "least");
    const { minName, minWritten } = g.v(CountBound, "bound");
    const { kind } = g.v(Node, "node");

    return r
      .match(LeastCount, { least, leastValue, package: pkg, path, start })
      .match(CountBound, { minName, minWritten, package: pkg, path, start })
      .match(Node, { kind, package: pkg, path, start })
      .find({ kind, least, leastValue, minName, minWritten, package: pkg, path, start });
  }),
);

/**
 * Each most count beside its bound and its node, by its bound's place, as {@link LeastCountNode}
 * is the least's, with whether its bound writes its least.
 */
const MostCountNode = g.derived(
  "MostCountNode",
  g.query(QtiBase).rule((r) => {
    const { most, mostValue, package: pkg, path, start } = g.v(MostCount, "most");
    const { maxName, maxWritten, minWritten } = g.v(CountBound, "bound");
    const { kind } = g.v(Node, "node");

    return r
      .match(MostCount, { most, mostValue, package: pkg, path, start })
      .match(CountBound, { maxName, maxWritten, minWritten, package: pkg, path, start })
      .match(Node, { kind, package: pkg, path, start })
      .find({
        kind,
        maxName,
        maxWritten,
        minWritten,
        most,
        mostValue,
        package: pkg,
        path,
        start,
      });
  }),
);

/**
 * Each choice beside its interaction, by the choice's place (N8): its nearest interaction under its
 * document's context (`ContextNode`), the interaction itself in its own document or, where none of
 * its document encloses it, the one its fragment's include stands in (`Document.contextNearest` and
 * `contextPath`, spec reading `fragment-placement`), at `(package, interactionPath, interaction)`.
 * A choice no interaction encloses has no row, and "N8 nearest" refuses it.
 */
const choiceInteractions = g.query(QtiViews).rule((r) => {
  const { package: pkg, path, start } = g.v(Choice, "choice");
  const { nearest, nearestKind, nearestPath } = g.v(ContextNode, "node");

  return r
    .match(Choice, { package: pkg, path, start })
    .match(ContextNode, { nearest, nearestKind, nearestPath, package: pkg, path, start })
    .where(r.in(nearestKind, interactionKinds))
    .find({ interaction: nearest, interactionPath: nearestPath, package: pkg, path, start });
});

/**
 * {@link choiceInteractions} as a relation of `Qti`, which every choice has ("N8 nearest").
 */
const ChoiceInteraction = g.derived("ChoiceInteraction", choiceInteractions);

/**
 * Each interaction's count of the choices it holds, by the interaction's place (C15): the choices
 * whose interaction it is ({@link choiceInteractions}), 0 for an interaction that holds none.
 */
const choiceCounts = g
  .query(QtiViews)
  .rule((r) => {
    const {
      interaction,
      interactionPath,
      package: pkg,
      path,
      start,
    } = g.v(choiceInteractions, "choice");

    return r
      .match(choiceInteractions, { interaction, interactionPath, package: pkg, path, start })
      .find({ choices: r.count(), package: pkg, path: interactionPath, start: interaction });
  })
  .rule((r) => {
    const { package: pkg, path, start } = g.v(Interaction, "interaction");

    return r
      .match(Interaction, { package: pkg, path, start })
      .where(r.not(choiceInteractions, { interaction: start, interactionPath: path, package: pkg }))
      .find({ choices: g.Type.literal(natural, 0n), package: pkg, path, start });
  });

/**
 * Each least count of an interaction whose choices bound its counts (`ChoiceCount`, reading
 * `order-min-choices`) beside the interaction's choices, by its place: its {@link LeastCount} row's
 * integer, whether its bound writes it, its node's kind, and its count of choices
 * ({@link choiceCounts}).
 */
const LeastChoiceBound = g.derived(
  "LeastChoiceBound",
  g.query(QtiViews).rule((r) => {
    const { leastValue, package: pkg, path, start } = g.v(LeastCount, "least");
    const { minWritten } = g.v(CountBound, "bound");
    const { kind } = g.v(Node, "node");
    const { choices } = g.v(choiceCounts, "counted");

    return r
      .match(LeastCount, { leastValue, package: pkg, path, start })
      .match(CountBound, { minWritten, package: pkg, path, start })
      .match(Node, { kind, package: pkg, path, start })
      .match(choiceCounts, { choices, package: pkg, path, start })
      .where(r.in(kind, choiceCountKinds))
      .find({ choices, kind, leastValue, minWritten, package: pkg, path, start });
  }),
);

/**
 * Each most count of an interaction whose choices bound its counts beside the interaction's
 * choices, by its place, as {@link LeastChoiceBound} is the least's.
 */
const MostChoiceBound = g.derived(
  "MostChoiceBound",
  g.query(QtiViews).rule((r) => {
    const { mostValue, package: pkg, path, start } = g.v(MostCount, "most");
    const { minWritten } = g.v(CountBound, "bound");
    const { kind } = g.v(Node, "node");
    const { choices } = g.v(choiceCounts, "counted");

    return r
      .match(MostCount, { mostValue, package: pkg, path, start })
      .match(CountBound, { minWritten, package: pkg, path, start })
      .match(Node, { kind, package: pkg, path, start })
      .match(choiceCounts, { choices, package: pkg, path, start })
      .where(r.in(kind, choiceCountKinds))
      .find({ choices, kind, minWritten, mostValue, package: pkg, path, start });
  }),
);

/**
 * Each bound both of whose counts have a value, by its place: its {@link LeastCount} and
 * {@link MostCount} rows' integers, whether it writes its least, and its node's kind.
 */
const BoundRange = g.derived(
  "BoundRange",
  g.query(QtiBase).rule((r) => {
    const { leastValue, package: pkg, path, start } = g.v(LeastCount, "least");
    const { mostValue } = g.v(MostCount, "most");
    const { minWritten } = g.v(CountBound, "bound");
    const { kind } = g.v(Node, "node");

    return r
      .match(LeastCount, { leastValue, package: pkg, path, start })
      .match(MostCount, { mostValue, package: pkg, path, start })
      .match(CountBound, { minWritten, package: pkg, path, start })
      .match(Node, { kind, package: pkg, path, start })
      .find({ kind, leastValue, minWritten, mostValue, package: pkg, path, start });
  }),
);

/**
 * Each binding of a single response by an interaction whose response cardinality its most count
 * decides (spec reading `binding-and-count-sentences`, {@link cardinalityKinds}), where that most
 * has a value, by the binding's place and attribute: the {@link MostCount} row's integer.
 */
const SingleBindingMost = g.derived(
  "SingleBindingMost",
  g.query(QtiViews).rule((r) => {
    const { attribute, identifier, package: pkg, path, start } = g.v(boundVariables, "binding");
    const { kind } = g.v(Node, "node");
    const { mostValue } = g.v(MostCount, "most");

    return r
      .match(boundVariables, { attribute, identifier, package: pkg, path, start })
      .match(DeclarationName, {
        cardinality: "single",
        declarationKind: "qti-response-declaration",
        identifier,
        package: pkg,
        path,
      })
      .match(Node, { kind, package: pkg, path, start })
      .match(MostCount, { mostValue, package: pkg, path, start })
      .where(r.eq(attribute, "response-identifier"), r.in(kind, cardinalityKinds))
      .find({ attribute, mostValue, package: pkg, path, start });
  }),
);

/**
 * Each placed binding of a single response by such an interaction, where its most has a value, by
 * the placement and the binding's place and attribute, as {@link SingleBindingMost} is an item's
 * own binding's.
 */
const PlacedSingleBindingMost = g.derived(
  "PlacedSingleBindingMost",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      identifier,
      instance,
      package: pkg,
      path,
      start,
    } = g.v(PlacedBinding, "binding");
    const { kind } = g.v(Node, "node");
    const { mostValue } = g.v(MostCount, "most");

    return r
      .match(PlacedBinding, {
        assembly,
        attribute,
        identifier,
        instance,
        package: pkg,
        path,
        start,
      })
      .match(DeclarationName, {
        cardinality: "single",
        declarationKind: "qti-response-declaration",
        identifier,
        package: pkg,
        path: assembly,
      })
      .match(Node, { kind, package: pkg, path, start })
      .match(MostCount, { mostValue, package: pkg, path, start })
      .where(r.eq(attribute, "response-identifier"), r.in(kind, cardinalityKinds))
      .find({ assembly, attribute, instance, mostValue, package: pkg, start });
  }),
);

/**
 * Each bound variable's cardinality beside its interaction's kind, by the binding's place and
 * attribute, where its response declaration has a cardinality: its {@link DeclarationName}'s. A
 * binding to a declaration whose cardinality is unwritten or spells nothing has none, so no fit law
 * reads a cardinality it does not have, and AL3 or its value domain refuses it alone (spec readings
 * `unspelled-declaration` and `binding-by-name`).
 */
const BindingCardinalityNode = g.derived(
  "BindingCardinalityNode",
  g.query(QtiViews).rule((r) => {
    const { attribute, identifier, package: pkg, path, start } = g.v(boundVariables, "binding");
    const { cardinality } = g.v(DeclarationName, "name");
    const { kind } = g.v(Node, "node");

    return r
      .match(boundVariables, { attribute, identifier, package: pkg, path, start })
      .match(DeclarationName, {
        cardinality,
        declarationKind: "qti-response-declaration",
        identifier,
        package: pkg,
        path,
      })
      .match(Node, { kind, package: pkg, path, start })
      .find({ attribute, cardinality, kind, package: pkg, path, start });
  }),
);

/**
 * Each placed bound variable's cardinality beside its interaction's kind, by the placement, the
 * binding's place and attribute, as {@link BindingCardinalityNode} is an item's own binding's: its
 * response declaration the assembly's item's.
 */
const PlacedBindingCardinalityNode = g.derived(
  "PlacedBindingCardinalityNode",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      identifier,
      instance,
      package: pkg,
      path,
      start,
    } = g.v(PlacedBinding, "binding");
    const { cardinality } = g.v(DeclarationName, "name");
    const { kind } = g.v(Node, "node");

    return r
      .match(PlacedBinding, {
        assembly,
        attribute,
        identifier,
        instance,
        package: pkg,
        path,
        start,
      })
      .match(DeclarationName, {
        cardinality,
        declarationKind: "qti-response-declaration",
        identifier,
        package: pkg,
        path: assembly,
      })
      .match(Node, { kind, package: pkg, path, start })
      .find({ assembly, attribute, cardinality, instance, kind, package: pkg, path, start });
  }),
);

/**
 * Each bound variable's base type beside its cardinality and its interaction's kind, by the
 * binding's place and attribute, where its response declaration has a cardinality and a base type:
 * its {@link DeclarationName}'s and {@link TypedDeclarationName}'s, the triple "BindingFit" judges
 * with the kind. A record has no base type, and its binding no row; nor has a binding to a
 * declaration with no cardinality, which no fit law judges (spec reading `binding-by-name`).
 */
const BindingBaseTypeNode = g.derived(
  "BindingBaseTypeNode",
  g.query(QtiViews).rule((r) => {
    const { attribute, identifier, package: pkg, path, start } = g.v(boundVariables, "binding");
    const { cardinality } = g.v(DeclarationName, "name");
    const { baseType } = g.v(TypedDeclarationName, "typed");
    const { kind } = g.v(Node, "node");

    return r
      .match(boundVariables, { attribute, identifier, package: pkg, path, start })
      .match(DeclarationName, {
        cardinality,
        declarationKind: "qti-response-declaration",
        identifier,
        package: pkg,
        path,
      })
      .match(TypedDeclarationName, { baseType, identifier, package: pkg, path })
      .match(Node, { kind, package: pkg, path, start })
      .find({ attribute, baseType, cardinality, kind, package: pkg, path, start });
  }),
);

/**
 * Each placed bound variable's base type beside its cardinality and its interaction's kind, by the
 * placement, the binding's place and attribute, as {@link BindingBaseTypeNode} is an item's own
 * binding's: its response declaration the assembly's item's.
 */
const PlacedBindingBaseTypeNode = g.derived(
  "PlacedBindingBaseTypeNode",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      identifier,
      instance,
      package: pkg,
      path,
      start,
    } = g.v(PlacedBinding, "binding");
    const { cardinality } = g.v(DeclarationName, "name");
    const { baseType } = g.v(TypedDeclarationName, "typed");
    const { kind } = g.v(Node, "node");

    return r
      .match(PlacedBinding, {
        assembly,
        attribute,
        identifier,
        instance,
        package: pkg,
        path,
        start,
      })
      .match(DeclarationName, {
        cardinality,
        declarationKind: "qti-response-declaration",
        identifier,
        package: pkg,
        path: assembly,
      })
      .match(TypedDeclarationName, { baseType, identifier, package: pkg, path: assembly })
      .match(Node, { kind, package: pkg, path, start })
      .find({ assembly, attribute, baseType, cardinality, instance, kind, package: pkg, start });
  }),
);

/**
 * Each gap a gap match interaction bound to a single response encloses (spec reading
 * `gap-match-cardinality`), by the binding's place: the gap's place, its own document's or that of
 * a fragment an include places in the interaction, through its {@link ChoiceInteraction}. "Binding
 * cardinality" keys these rows by the binding, so such an interaction holds at most one gap.
 */
const SingleResponseGap = g.derived(
  "SingleResponseGap",
  g.query(QtiViews).rule((r) => {
    const { identifier, package: pkg, path, start } = g.v(boundVariables, "binding");
    const { path: gapPath, start: gap } = g.v(choiceInteractions, "gap");

    return r
      .match(boundVariables, {
        attribute: "response-identifier",
        identifier,
        package: pkg,
        path,
        start,
      })
      .match(DeclarationName, {
        cardinality: "single",
        declarationKind: "qti-response-declaration",
        identifier,
        package: pkg,
        path,
      })
      .match(Node, { kind: gapMatchKind, package: pkg, path, start })
      .match(choiceInteractions, {
        interaction: start,
        interactionPath: path,
        package: pkg,
        path: gapPath,
        start: gap,
      })
      .match(Node, { kind: gapKind, package: pkg, path: gapPath, start: gap })
      .find({ gap, gapPath, package: pkg, path, start });
  }),
);

/**
 * Each gap a gap match interaction bound to a single response under a placement encloses, by the
 * placement and the binding's place, as {@link SingleResponseGap} is an item's own binding's.
 */
const PlacedSingleResponseGap = g.derived(
  "PlacedSingleResponseGap",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      identifier,
      instance,
      package: pkg,
      path,
      start,
    } = g.v(PlacedBinding, "binding");
    const { path: gapPath, start: gap } = g.v(choiceInteractions, "gap");

    return r
      .match(PlacedBinding, {
        assembly,
        attribute: "response-identifier",
        identifier,
        instance,
        package: pkg,
        path,
        start,
      })
      .match(DeclarationName, {
        cardinality: "single",
        declarationKind: "qti-response-declaration",
        identifier,
        package: pkg,
        path: assembly,
      })
      .match(Node, { kind: gapMatchKind, package: pkg, path, start })
      .match(choiceInteractions, {
        interaction: start,
        interactionPath: path,
        package: pkg,
        path: gapPath,
        start: gap,
      })
      .match(Node, { kind: gapKind, package: pkg, path: gapPath, start: gap })
      .find({ assembly, gap, gapPath, instance, package: pkg, start });
  }),
);

/**
 * Each slider's two bounds, by its place: its read `lower-bound` and `upper-bound`
 * ({@link InteractionAttribute}), each collapsed. A slider that writes only one has none, and AL3
 * refuses it.
 */
export const SliderBounds = g.derived(
  "SliderBounds",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, value: lower } = g.v(InteractionAttribute, "lower");
    const { value: upper } = g.v(InteractionAttribute, "upper");

    return r
      .match(InteractionAttribute, { name: "lower-bound", package: pkg, path, start, value: lower })
      .match(InteractionAttribute, { name: "upper-bound", package: pkg, path, start, value: upper })
      .find({ lower, package: pkg, path, start, upper });
  }),
);

/**
 * Each element that carries both ARIA range attributes, by its place: its read `aria-valuemin` and
 * `aria-valuemax` ({@link InteractionAttribute}), each collapsed.
 */
export const AriaBounds = g.derived(
  "AriaBounds",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, value: min } = g.v(InteractionAttribute, "min");
    const { value: max } = g.v(InteractionAttribute, "max");

    return r
      .match(InteractionAttribute, { name: "aria-valuemin", package: pkg, path, start, value: min })
      .match(InteractionAttribute, { name: "aria-valuemax", package: pkg, path, start, value: max })
      .find({ max, min, package: pkg, path, start });
  }),
);

/**
 * The XSD defaults of one count of the pair: each default's value, with the kinds whose count it
 * is. A kind whose count has no default is in none, so its count, left unwritten, has no value (the
 * law oracle's `countAttribute`).
 *
 * @param side - Which count of the pair.
 * @returns One entry per value, with the kinds that read it.
 */
const defaultedValues = (side: "max" | "min") =>
  [
    ...Map.groupBy(
      ChoiceBound.rows.flatMap((row) =>
        Option.toArray(countDefault(row.kind, row[side])).map((value) => ({
          kind: row.kind,
          value,
        })),
      ),
      ({ value }) => value,
    ),
  ].map(([value, rows]) => ({ kinds: rows.map(({ kind }) => kind), value }));

/**
 * The least each kind's unwritten least count reads, where the XSD gives one.
 */
const defaultedLeast = defaultedValues("min");

/**
 * The most each kind's unwritten most count reads, where the XSD gives one.
 */
const defaultedMost = defaultedValues("max");

/**
 * State that an unwritten count of a bound has an XSD default: its node's kind's.
 *
 * @param b - The bound's row.
 * @param defaulted - The count's defaults ({@link defaultedLeast} or {@link defaultedMost}).
 * @returns The predicate.
 */
const hasDefault = (b: g.RowScalars<typeof CountBoundNode>, defaulted: typeof defaultedLeast) =>
  b.or(defaulted.map(({ kinds }) => b.in(b.kind, kinds)));

/**
 * State "Choice bounds" over a least count where the law reads it alone (reading
 * `order-min-choices`): a counted bound whose least is written, of a kind `ChoiceCount` names, has
 * a least of at most its choices.
 *
 * @param l - The row.
 * @returns The predicate.
 */
const leastBounds = (l: g.RowScalars<typeof LeastChoiceBound>) =>
  l.or([
    l.ne(ChoiceBound.at("zero", l.kind), "counted"),
    l.not(l.minWritten),
    l.not(l.in(l.kind, choiceCountKinds)),
    l.le(l.leastValue, g.Type.base(l.choices)),
  ]);

/**
 * State "Choice bounds" over a most count where the law reads it alone (reading
 * `order-min-choices`): a counted bound whose least is written, of a kind `ChoiceCount` names, has
 * a most of at most its choices.
 *
 * @param m - The row.
 * @returns The predicate.
 */
const mostBounds = (m: g.RowScalars<typeof MostChoiceBound>) =>
  m.or([
    m.ne(ChoiceBound.at("zero", m.kind), "counted"),
    m.not(m.minWritten),
    m.not(m.in(m.kind, choiceCountKinds)),
    m.le(m.mostValue, g.Type.base(m.choices)),
  ]);

/**
 * State "Choice bounds" over a bound both of whose counts have a value, as the oracle reads
 * readings `order-min-choices` and `least-at-most-most`:
 *
 * - Where `ChoiceBound`'s zero is `unbounded`, a most of 0 bounds nothing, and otherwise the least is
 *   at most the most;
 * - Where it is `counted` (the order interactions, reading `order-min-choices`), the law binds only
 *   where the least is written, and then the least is at most the most.
 *
 * A bound one of whose counts has no value is judged by neither arm: an unwritten least with no
 * default is no bound, and a count written as no integer is its value domain's.
 *
 * @param r - The row.
 * @returns The predicate.
 */
const rangeBounds = (r: g.RowScalars<typeof BoundRange>) =>
  r.or([
    r.and([
      r.eq(ChoiceBound.at("zero", r.kind), "unbounded"),
      r.or([r.eq(r.mostValue, 0n), r.le(r.leastValue, r.mostValue)]),
    ]),
    r.and([
      r.eq(ChoiceBound.at("zero", r.kind), "counted"),
      r.or([r.not(r.minWritten), r.le(r.leastValue, r.mostValue)]),
    ]),
  ]);

/**
 * State the default-hotspot law of each `LastWhere` rule over `shape` (reading `default-hotspot`):
 * a hotspot of the rule's kind, under one of its parents, whose shape is the rule's value, is its
 * parent's last element child, so whitespace, comments and instructions after it do not count.
 *
 * @param h - The row.
 * @returns The predicate.
 */
const lastWhere = (h: g.RowScalars<typeof HotspotNode>) =>
  h.and(
    lastWhereRules
      .filter(({ attribute }) => attribute === "shape")
      .map(({ kind, parents, value }) =>
        h.or([
          h.ne(h.kind, kind),
          h.not(h.in(h.parentKind, parents)),
          h.ne(h.area, value),
          h.eq(h.elements, h.parentElementChildren),
        ]),
      ),
  );

/**
 * Each text entry's and extended text interaction's `pattern-mask`, by its element's place.
 */
const patternMasks = attributeValues("pattern-mask", [
  "qti-text-entry-interaction",
  extendedTextKind,
]);

/**
 * Each pattern match's `pattern`, by its element's place, whatever it spells.
 */
const matchPatterns = attributeValues("pattern", ["qti-pattern-match"]);

/**
 * Every regular expression a document writes, as written, by its element's place: a text entry's
 * or an extended text interaction's `pattern-mask` ("The regular expression language used is
 * defined in Appendix F of [XSCHEMA, 01]", information model §5.162.5 and §5.48.4), and a pattern
 * match's `pattern` where it is a literal ("The syntax for the regular expression language is as
 * defined in Appendix F of [XSCHEMA, 01]", §5.104.1). A `pattern` is a `StringOrVariableRef`: one
 * that names a variable in braces is a `VariableRef` row, judged by the variable it names (rules P8
 * and P24), never as a pattern. Each value is its attribute's as written, an `xs:string`'s
 * whiteSpace keeping it.
 */
const patternTexts = g
  .query(QtiBase)
  .rule((r) => {
    const { package: pkg, path, start, value } = g.v(patternMasks, "mask");

    return r
      .match(patternMasks, { package: pkg, path, start, value })
      .find({ package: pkg, path, start, text: value });
  })
  .rule((r) => {
    const { package: pkg, path, start, value } = g.v(matchPatterns, "pattern");

    return r
      .match(matchPatterns, { package: pkg, path, start, value })
      .where(r.not(VariableRef, { attribute: "pattern", package: pkg, path, start }))
      .find({ package: pkg, path, start, text: value });
  });

/**
 * {@link patternTexts} as a relation of `Qti`, which "Key text bound" holds within
 * `patternTextBytes`.
 */
const PatternKeyText = g.derived("PatternKeyText", patternTexts);

/**
 * Every regular expression a document writes, by its element's place ({@link patternTexts}), each a
 * `PatternKey` cast under grizzle's byte guard, whose other arm, the empty text, never stands in a
 * committed state ("Key text bound" refuses a longer one at import over {@link PatternKeyText}).
 */
export const PatternText = g.derived(
  "PatternText",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, text } = g.v(patternTexts, "written");

    return r
      .match(patternTexts, { package: pkg, path, start, text })
      .find({ package: pkg, path, pattern: keyedPattern(text), start });
  }),
);

/**
 * The interactions not inside a feedback element, by their place: each interaction whose flags, its
 * ancestry within its document with its document's context (as `ContextNode` unites them,
 * `#pantry/qti/overlay-queries/chardata.ts`), hold no `fb`. A feedback element enters `fb`
 * (`Enters`, read as a set, since grizzle's set algebra takes no set literal), and an interaction
 * enters no `fb`, so its flags hold `fb` exactly where an ancestor is feedback, in its document or
 * around the include that places it (spec reading `fragment-placement`).
 */
const OutsideFeedback = g.derived(
  "OutsideFeedback",
  g.query(QtiViews).rule((r) => {
    const { ancestry, kind, package: pkg, path, start } = g.v(ContextNode, "node");

    return r
      .match(ContextNode, { ancestry, kind, package: pkg, path, start })
      .where(r.in(kind, interactionKinds))
      .where(g.Bit.disjoint(ancestry, Enters.row(feedbackKind)))
      .find({ package: pkg, path, start });
  }),
);

/**
 * The interaction overlays' rules over their node, each named by its oracle law:
 *
 * - **"Aria value range"** (§5.2.31, reading `no-advisory-reading`) and **"Slider bounds"** (reading
 *   `schematron-intent`) over each element's two read bounds; and **"Key text bound"** over a
 *   pair's ARIA bound that is an `xs:decimal` past the bytes `Text.parseNumeric` reads
 *   (`parsedNumericBytes`), which can name a decimal PostgreSQL's numeric does not hold: a stated
 *   limit of the representation, where "Aria value range" holds by its own arm.
 * - **"Binding cardinality"** (reading `binding-and-count-sentences`): a single response bound by an
 *   interaction whose most count decides its cardinality takes a most of 1, where that most has a
 *   value; and a gap match bound to a single response encloses at most one gap (spec reading
 *   `gap-match-cardinality`), a key over its gaps.
 * - **"BindingFit"** and **"RecordBindingFit"** over each typed binding's base type, cardinality and
 *   interaction kind: a string identifier's variable is "of base-type string" (§5.48.2, §5.162.3),
 *   which a record, having no base type, is not, so its whole value is judged by its cardinality
 *   alone, and a typed variable's base type by its declaration's; and **"Max strings required"**
 *   (reading `extended-text-max-strings`) over an extended text bound to a container.
 * - **"E1 derived":** an interaction's and a choice's node is of their kinds; every interaction and
 *   choice of a kind `ChoiceBound` pairs has its {@link CountBound}, whose counts' names are its
 *   kind's, each of whose unwritten counts with an XSD default has its {@link LeastCount} or
 *   {@link MostCount}, of that default, and each of whose written counts that is an integer is its
 *   count's value, both ways; and a hottext's nearest interaction is one, or its document node.
 * - **"Choice identifier key":** a choice's identifier is distinct among its document's choices of
 *   its kind, and among its assembly's (reading `choice-identifier-scope`).
 * - **"Choice bounds"** (readings `order-min-choices` and `least-at-most-most`) over each count of an
 *   interaction whose choices bound it, beside its interaction's choices, and over each bound both
 *   of whose counts have a value.
 * - **"N8 nearest":** a choice's interaction is its node's nearest; a hottext's nearest interaction
 *   has its {@link Interaction} of that kind, and a hottext whose nearest stands in another
 *   document names its document's context.
 * - **"PCI module source"** (R10-a): a portable custom interaction names its module in some form.
 * - **"Pattern language"** (information model §5.162.5, §5.48.4 and §5.104.1): every `pattern-mask`
 *   and every literal `qti-pattern-match` `pattern` is a regular expression of XML Schema 1.0 Part
 *   2's Appendix F, `{` and `}` metacharacters (reading `pattern-mask-braces`), judged by grizzle's
 *   `Xml.isPattern` over {@link PatternText}.
 * - **the default hotspot** (reading `default-hotspot`): "Graphic gap match default hotspot" and
 *   "default hotspot last slot" over each hotspot's shape, its rank and its parent's count.
 */
export const interactionOverlayLawsByName = {
  "Adaptive feedback": declared("Adaptive feedback", [
    g.contained(
      g.on(
        g.select(BoundVariable, (r) =>
          r.and([r.eq(r.attribute, "response-identifier"), r.not(r.adaptive)]),
        ),
        "package",
        "path",
        "start",
      ),
      g.on(OutsideFeedback, "package", "path", "start"),
    ),
    g.contained(
      g.on(
        g.select(PlacedBinding, (r) =>
          r.and([r.eq(r.attribute, "response-identifier"), r.not(r.adaptive)]),
        ),
        "package",
        "path",
        "start",
      ),
      g.on(OutsideFeedback, "package", "path", "start"),
    ),
  ]),
  "Aria value range": declared("Aria value range", [
    g.check("Aria_value_range", AriaBounds, (r) =>
      r.or([
        r.not(g.Text.matches(r.min, g.numericText)),
        r.not(g.Text.matches(r.max, g.numericText)),
        r.gt(g.Text.octetLength(r.min), parsedNumericBytes),
        r.gt(g.Text.octetLength(r.max), parsedNumericBytes),
        r.le(
          g.Logic.when(
            g.Text.matches(r.min, g.numericText),
            (min) =>
              g.Logic.when(
                g.Num.within(g.Text.octetLength(min), 0, parsedNumericBytes),
                () => g.Text.parseNumeric(min),
                0n,
              ),
            0n,
          ),
          g.Logic.when(
            g.Text.matches(r.max, g.numericText),
            (max) =>
              g.Logic.when(
                g.Num.within(g.Text.octetLength(max), 0, parsedNumericBytes),
                () => g.Text.parseNumeric(max),
                0n,
              ),
            0n,
          ),
        ),
      ]),
    ),
  ]),
  "Binding cardinality": declared("Binding cardinality", [
    g.check("Binding_cardinality", SingleBindingMost, (b) => b.eq(b.mostValue, 1n)),
    g.check("Binding_cardinality", PlacedSingleBindingMost, (b) => b.eq(b.mostValue, 1n)),
    g.key(g.on(SingleResponseGap, "package", "path", "start")),
    g.key(g.on(PlacedSingleResponseGap, "package", "assembly", "instance", "start")),
  ]),
  BindingFit: declared("BindingFit", [
    g.check("BindingFit", BindingCardinalityNode, (r) =>
      r.or([r.ne(r.attribute, "string-identifier"), r.ne(r.cardinality, "record")]),
    ),
    g.check("BindingFit", BindingBaseTypeNode, (r) =>
      r.or([r.ne(r.attribute, "string-identifier"), r.eq(r.baseType, "string")]),
    ),
    g.check("BindingFit", PlacedBindingCardinalityNode, (r) =>
      r.or([r.ne(r.attribute, "string-identifier"), r.ne(r.cardinality, "record")]),
    ),
    g.check("BindingFit", PlacedBindingBaseTypeNode, (r) =>
      r.or([r.ne(r.attribute, "string-identifier"), r.eq(r.baseType, "string")]),
    ),
    g.contained(
      g.on(
        g.select(BindingBaseTypeNode, (r) =>
          r.and([
            r.eq(r.attribute, "response-identifier"),
            r.ne(r.cardinality, "record"),
            r.not(r.in(r.kind, anyTypeKinds)),
          ]),
        ),
        "baseType",
        "cardinality",
        "kind",
      ),
      g.on(BindingFit, "baseType", "cardinality", "kind"),
    ),
    g.contained(
      g.on(
        g.select(PlacedBindingBaseTypeNode, (r) =>
          r.and([
            r.eq(r.attribute, "response-identifier"),
            r.ne(r.cardinality, "record"),
            r.not(r.in(r.kind, anyTypeKinds)),
          ]),
        ),
        "baseType",
        "cardinality",
        "kind",
      ),
      g.on(BindingFit, "baseType", "cardinality", "kind"),
    ),
  ]),
  "Choice bounds": declared("Choice bounds", [
    g.check("Choice_bounds", LeastChoiceBound, leastBounds),
    g.check("Choice_bounds", MostChoiceBound, mostBounds),
    g.check("Choice_bounds", BoundRange, rangeBounds),
  ]),
  "E1 derived": declared("E1 derived", [
    g.check("E1_derived", InteractionNode, (i) => i.in(i.kind, interactionKinds)),
    g.check("E1_derived", ChoiceNode, (c) => c.in(c.kind, choiceKinds)),
    g.check("E1_derived", HottextNode, (h) =>
      h.or([
        h.and([h.eq(h.nearest, 0n), h.eq(h.nearestKind, "document")]),
        h.and([h.ne(h.nearest, 0n), h.in(h.nearestKind, interactionKinds)]),
      ]),
    ),
    g.contained(
      g.on(
        g.select(InteractionNode, (i) => i.in(i.kind, boundKinds)),
        "package",
        "path",
        "start",
      ),
      g.on(CountBound, "package", "path", "start"),
    ),
    g.contained(
      g.on(
        g.select(ChoiceNode, (c) => c.in(c.kind, boundKinds)),
        "package",
        "path",
        "start",
      ),
      g.on(CountBound, "package", "path", "start"),
    ),
    g.check("E1_derived", CountBoundNode, (b) =>
      b.and([
        b.eq(b.minName, ChoiceBound.at("min", b.kind)),
        b.eq(b.maxName, ChoiceBound.at("max", b.kind)),
      ]),
    ),
    g.contained(
      g.on(
        g.select(CountBoundNode, (b) =>
          b.and([b.not(b.minWritten), hasDefault(b, defaultedLeast)]),
        ),
        "package",
        "path",
        "start",
      ),
      g.on(LeastCount, "package", "path", "start"),
    ),
    g.mirrors(
      g.on(integerReadOf(minNames), "package", "path", "start", "name", "value"),
      g.on(
        g.select(LeastCountNode, (l) => l.minWritten),
        "package",
        "path",
        "start",
        "minName",
        "least",
      ),
    ),
    g.check("E1_derived", LeastCountNode, (l) =>
      l.or([
        l.minWritten,
        ...defaultedLeast.map(({ kinds, value }) =>
          l.and([l.in(l.kind, kinds), l.eq(l.least, value)]),
        ),
      ]),
    ),
    g.contained(
      g.on(
        g.select(CountBoundNode, (b) => b.and([b.not(b.maxWritten), hasDefault(b, defaultedMost)])),
        "package",
        "path",
        "start",
      ),
      g.on(MostCount, "package", "path", "start"),
    ),
    g.mirrors(
      g.on(integerReadOf(maxNames), "package", "path", "start", "name", "value"),
      g.on(
        g.select(MostCountNode, (m) => m.maxWritten),
        "package",
        "path",
        "start",
        "maxName",
        "most",
      ),
    ),
    g.check("E1_derived", MostCountNode, (m) =>
      m.or([
        m.maxWritten,
        ...defaultedMost.map(({ kinds, value }) =>
          m.and([m.in(m.kind, kinds), m.eq(m.most, value)]),
        ),
      ]),
    ),
  ]),
  "Graphic gap match default hotspot": declared("Graphic gap match default hotspot", [
    g.check("Graphic_gap_match_default_hotspot", HotspotNode, (h) =>
      h.or([
        h.ne(h.kind, "qti-associable-hotspot"),
        h.ne(h.parentKind, graphicGapMatch),
        h.ne(h.area, defaultArea),
      ]),
    ),
  ]),
  "Key text bound": declared("Key text bound", [
    g.check("Key_text_bound", PatternKeyText, (t) =>
      t.le(g.Text.octetLength(t.text), patternTextBytes),
    ),
    g.check("Key_text_bound", AriaBounds, (r) =>
      r.and([
        r.or([
          r.not(g.Text.matches(r.min, g.numericText)),
          r.le(g.Text.octetLength(r.min), parsedNumericBytes),
        ]),
        r.or([
          r.not(g.Text.matches(r.max, g.numericText)),
          r.le(g.Text.octetLength(r.max), parsedNumericBytes),
        ]),
      ]),
    ),
  ]),
  "Max strings required": declared("Max strings required", [
    g.contained(
      g.on(
        g.select(BindingCardinalityNode, (r) =>
          r.and([
            r.eq(r.attribute, "response-identifier"),
            r.eq(r.kind, extendedTextKind),
            r.in(r.cardinality, ["multiple", "ordered"]),
          ]),
        ),
        "package",
        "path",
        "start",
      ),
      g.on(
        g.select(CountBound, (b) => b.maxWritten),
        "package",
        "path",
        "start",
      ),
    ),
    g.contained(
      g.on(
        g.select(PlacedBindingCardinalityNode, (r) =>
          r.and([
            r.eq(r.attribute, "response-identifier"),
            r.eq(r.kind, extendedTextKind),
            r.in(r.cardinality, ["multiple", "ordered"]),
          ]),
        ),
        "package",
        "path",
        "start",
      ),
      g.on(
        g.select(CountBound, (b) => b.maxWritten),
        "package",
        "path",
        "start",
      ),
    ),
  ]),
  "N8 nearest": declared("N8 nearest", [
    g.contained(
      g.on(Choice, "package", "path", "start"),
      g.on(ChoiceInteraction, "package", "path", "start"),
    ),
    g.contained(
      g.on(
        g.select(HottextNode, (h) => h.in(h.nearestKind, interactionKinds)),
        "package",
        "nearestPath",
        "nearest",
        "nearestKind",
      ),
      g.on(InteractionNode, "package", "path", "start", "kind"),
    ),
  ]),
  "PCI module source": declared("PCI module source", [
    g.check("PCI_module_source", InteractionNode, (i) =>
      i.or([i.ne(i.kind, pciKind), i.gt(i.moduleForms, 0n)]),
    ),
  ]),
  "Pattern language": declared("Pattern language", [
    g.check("Pattern_language", PatternText, (p) => g.Xml.isPattern(p.pattern)),
  ]),
  RecordBindingFit: declared("RecordBindingFit", [
    g.contained(
      g.on(
        g.select(BindingCardinalityNode, (r) =>
          r.and([
            r.eq(r.attribute, "response-identifier"),
            r.eq(r.cardinality, "record"),
            r.not(r.in(r.kind, anyTypeKinds)),
          ]),
        ),
        "kind",
      ),
      g.on(RecordBindingFit, "kind"),
    ),
    g.contained(
      g.on(
        g.select(PlacedBindingCardinalityNode, (r) =>
          r.and([
            r.eq(r.attribute, "response-identifier"),
            r.eq(r.cardinality, "record"),
            r.not(r.in(r.kind, anyTypeKinds)),
          ]),
        ),
        "kind",
      ),
      g.on(RecordBindingFit, "kind"),
    ),
  ]),
  "Slider bounds": declared("Slider bounds", [
    g.check("Slider_bounds", SliderBounds, (b) => doublesInOrder(b.lower, b.upper)),
  ]),
  "default hotspot last slot": declared("default hotspot last slot", [
    g.check("default_hotspot_last_slot", HotspotNode, lastWhere),
  ]),
} as const;

/**
 * The queries of this module, each carrying its own name.
 */
export const interactionOverlayRelations = [
  AriaBounds,
  BindingBaseTypeNode,
  BindingCardinalityNode,
  ChoiceNode,
  BoundRange,
  ChoiceInteraction,
  CountBoundNode,
  HotspotNode,
  HottextNode,
  InteractionNode,
  LeastChoiceBound,
  LeastCountNode,
  MostChoiceBound,
  MostCountNode,
  OutsideFeedback,
  PatternKeyText,
  PatternText,
  PlacedBindingBaseTypeNode,
  PlacedBindingCardinalityNode,
  PlacedSingleBindingMost,
  PlacedSingleResponseGap,
  SingleBindingMost,
  SingleResponseGap,
  SliderBounds,
] as const;

/**
 * The rules of this module, {@link interactionOverlayLawsByName} flattened.
 */
export const interactionOverlayLaws = Object.values(interactionOverlayLawsByName).flat();
