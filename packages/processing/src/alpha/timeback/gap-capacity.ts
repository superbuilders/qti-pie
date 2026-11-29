/**
 * Dated TimeBack fallback `gap-capacity` (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`): on TimeBack's entry alone, a Gap Match's gap holds as many choices
 * as its written `match-max` says, where the interaction's key fills that gap more than once. QTI
 * 3.0.1 fills a gap with one choice (the ASI XSD's `GapDType` declares no `match-max`), and the
 * core refuses a second choice in one gap (`gapMatchGapFull`). TimeBack's store holds sorting items
 * written as gap matches whose gaps are bins (`<qti-gap identifier="g1" match-max="2"/>`, keyed `L2
 * g1`, `L3 g1`); the old service (beyond-qti-2 0f3d7b96) never read the body, so it graded their
 * keys as written, and the core refuses the key itself. Since QTI gives a gap no capacity, no
 * content rule can write one: the item is read as written, its `match-max` honoured only where the
 * key needs it, and every other gap holds one choice. It goes with the other dated fallbacks, by
 * `removeLegacyMaximumBy`.
 *
 * @module
 */
import { regex } from "arkregex";
import type { Interaction } from "#processing/compile/body.ts";
import type { CompiledItem } from "#processing/program.ts";
import type { Value } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * A count, as `xs:nonNegativeInteger` writes it.
 */
const count = regex("^\\s*\\+?(\\d+)\\s*$");

/**
 * An element's attribute in no namespace.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @returns Its value, as written.
 */
const attributeOf = (element: XmlElement, name: string): string | undefined =>
  element.attributes.find((each) => each.namespace === "" && each.local === name)?.value;

/**
 * Every element under one, in document order, not itself.
 *
 * @param element - The element.
 * @returns Its descendants.
 */
const descendantsOf = (element: XmlElement): readonly XmlElement[] =>
  element.children.flatMap((child) =>
    child.kind === "element" ? [child, ...descendantsOf(child)] : [],
  );

/**
 * How many times a key fills each gap: the targets of its directed pairs, counted.
 *
 * @param key - The response's correct value.
 * @returns Each gap's fills.
 */
const fillsOf = (key: Value): ReadonlyMap<string, number> => {
  const fills = new Map<string, number>();
  if (key.kind !== "multiple" && key.kind !== "ordered") {
    return fills;
  }

  if (key.base !== "directedPair") {
    return fills;
  }

  for (const pair of key.values) {
    fills.set(pair.target, (fills.get(pair.target) ?? 0) + 1);
  }

  return fills;
};

/**
 * Each gap's written `match-max` in the one Gap Match interaction bound to a response, by gap; none
 * where several interactions bind it.
 *
 * @param root - The item's tree.
 * @param response - The response.
 * @returns The written capacities.
 */
const writtenOf = (root: XmlElement, response: string): ReadonlyMap<string, bigint> => {
  const bound = descendantsOf(root).filter(
    (element) =>
      element.local === "qti-gap-match-interaction" &&
      attributeOf(element, "response-identifier") === response,
  );
  const [only] = bound;
  if (only === undefined || bound.length > 1) {
    return new Map();
  }

  const written = new Map<string, bigint>();
  for (const gap of descendantsOf(only).filter((element) => element.local === "qti-gap")) {
    const digits = count.exec(attributeOf(gap, "match-max") ?? "")?.[1];
    const identifier = attributeOf(gap, "identifier");
    if (digits !== undefined && identifier !== undefined) {
      written.set(identifier, BigInt(digits));
    }
  }

  return written;
};

/**
 * One interaction with each gap its key fills more than once holding its written `match-max`.
 *
 * @param root - The item's tree.
 * @param item - The compiled item.
 * @param interaction - The interaction.
 * @returns It, read so.
 */
const readInteraction = (
  root: XmlElement,
  item: CompiledItem,
  interaction: Interaction,
): Interaction => {
  if (interaction.kind !== "gap-match") {
    return interaction;
  }

  const key = item.declarations.get(interaction.response)?.correct;
  const fills = key === undefined ? new Map<string, number>() : fillsOf(key);
  if (![...fills.values()].some((times) => times > 1)) {
    return interaction;
  }

  const written = writtenOf(root, interaction.response);

  return {
    ...interaction,
    gaps: interaction.gaps.map((gap) => {
      const capacity = written.get(gap.identifier);

      return (fills.get(gap.identifier) ?? 0) > 1 && capacity !== undefined
        ? { ...gap, capacity }
        : gap;
    }),
  };
};

/**
 * A compiled item read under `gap-capacity`: each Gap Match gap its key fills more than once holds
 * its written `match-max` (0 for no bound); every other gap, and every item whose key fills no gap
 * twice, is the core's.
 *
 * @param root - The item's tree, as compiled.
 * @param item - The core's compiled item.
 * @returns The item, read so.
 */
export const timeBackGapCapacity = (root: XmlElement, item: CompiledItem): CompiledItem =>
  item.interactions.some((interaction) => interaction.kind === "gap-match")
    ? {
        ...item,
        interactions: item.interactions.map((interaction) =>
          readInteraction(root, item, interaction),
        ),
      }
    : item;
