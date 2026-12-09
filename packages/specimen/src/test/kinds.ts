/**
 * Test support for the suites over what the kinds write: a finite generator's every value, a kind's
 * interactions under a query that fixes all but some of its dimensions, and their markup read back
 * as a tree.
 *
 * @module
 */
import { assert } from "@effect/vitest";
import { Effect, Option, Record, Result } from "effect";
import { enumerated, firstBranch } from "@bjornpagen/testing/enumerate";
import type { Branch } from "@bjornpagen/testing/enumerate";
import type { Gen } from "@bjornpagen/testing/gen";
import { recorder } from "@bjornpagen/testing/source";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Element } from "@qti-pie/crust/tree.ts";
import { queryIn } from "#specimen/dimension.ts";
import type { Dimension, Query } from "#specimen/dimension.ts";
import { roster, written } from "#specimen/kinds/index.ts";
import type { Interaction, KindName } from "#specimen/kinds/index.ts";
import { dimensions } from "#specimen/specimen.ts";

/**
 * Every value a generator enumerates, smallest first.
 *
 * @param generator The generator, of a finite space.
 * @returns Its values.
 */
export const everyOf = <A>(generator: Gen<A>): readonly A[] => {
  const recorded = recorder();
  const values: A[] = [];
  let branch: Option.Option<Branch> = Option.some(firstBranch);

  while (Option.isSome(branch)) {
    const step = enumerated(recorded, generator, branch.value);
    values.push(step.generated.value);
    branch = step.next;
  }

  return values;
};

/**
 * A kind's dimensions, by name.
 *
 * @param name The kind.
 * @returns Its dimensions.
 */
const ownedOf = (name: KindName): Readonly<Record<string, Dimension<unknown>>> =>
  roster[name].dimensions;

/**
 * Every interaction of a kind a query enumerates.
 *
 * @param name The kind.
 * @param held The query.
 * @returns Its interactions.
 */
export const interactionsOf = (name: KindName, held: Query): readonly Interaction[] =>
  everyOf<Interaction>(roster[name].arm(held));

/**
 * An interaction's markup, with no prompt.
 *
 * @param interaction The interaction.
 * @returns Its body.
 */
export const bodyOf = (interaction: Interaction): string =>
  written(interaction, { prompt: Option.none() }).body;

/**
 * What an item holds of an interaction, with no prompt: its response declarations, then its
 * markup.
 *
 * @param interaction The interaction.
 * @returns The declarations and the body, joined.
 */
export const itemPartOf = (interaction: Interaction): string => {
  const held = written(interaction, { prompt: Option.none() });

  return [...held.declarations, held.body].join("");
};

/**
 * A query fixing a kind's every dimension at its first value but those named, and those named
 * otherwise as given.
 *
 * @param name The kind.
 * @param free The dimensions left at any.
 * @param pinned The dimensions fixed at a value of their own.
 * @returns The query.
 */
export const kindQuery = (
  name: KindName,
  free: readonly string[],
  pinned: Readonly<Record<string, string>>,
): Query =>
  Result.getOrElse(
    queryIn(
      dimensions,
      Record.toEntries(ownedOf(name))
        .filter(([dimension]) => !free.includes(dimension))
        .map(([dimension, held]) => [
          `${name}.${dimension}`,
          pinned[dimension] ?? held.values[0].name,
        ]),
    ),
    (unreadable) => assert.fail(`unreadable pair ${unreadable.key}=${unreadable.text}`),
  );

/**
 * A fragment's root element.
 *
 * @param xml The fragment.
 * @returns Its root.
 */
export const rootOf = (xml: string): Element =>
  Effect.runSync(readXml(new TextEncoder().encode(xml))).root;

/**
 * An attribute's value on an element, none where it is not written.
 *
 * @param held The element.
 * @param name The attribute's name.
 * @returns Its value.
 */
export const attributeOf = (held: Element, name: string): Option.Option<string> =>
  Option.map(
    Option.fromUndefinedOr(held.attributes.find((attribute) => attribute.qname === name)),
    (attribute) => attribute.value,
  );
