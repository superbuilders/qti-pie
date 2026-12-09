/**
 * A stage's arithmetic (docs/cat/qti-bridge.md): which of a stage's items qti-pie presents, and how
 * many before it submits. Pure functions of a stage an answer carried, already valid
 * (`#ledger/cat/validate.ts`), and the items its session has presented.
 *
 * @module
 */
import type { NextItemSet } from "#ledger/cat/seam.ts";

/**
 * A stage's effective items (CAT reading `cat-repeats`): its items in its order, less every item
 * the session has presented and every later listing of an item listed earlier in the stage. An item
 * staged before and never presented is effective again.
 *
 * @param listed - The stage's item identifiers, in its order.
 * @param presented - The items the session has presented.
 * @returns The effective items, in the stage's order.
 */
export const effectiveStage = (
  listed: ReadonlyArray<string>,
  presented: ReadonlySet<string>,
): ReadonlyArray<string> => {
  const seen = new Set<string>();
  const effective: Array<string> = [];
  for (const item of listed) {
    if (!presented.has(item) && !seen.has(item)) {
      effective.push(item);
    }

    seen.add(item);
  }

  return effective;
};

/**
 * How many of a stage's effective items qti-pie presents before it submits (CAT reading
 * `cat-stage-length`): `stageLength` where it is at least 1, but no more than the effective stage
 * holds; the whole effective stage where `stageLength` is absent or 0.
 *
 * @param effective - How many effective items the stage has.
 * @param stageLength - The stage's `stageLength`, or `undefined` where it has none.
 * @returns The number of items to present, the first that many of the effective stage.
 */
export const stageCount = (effective: number, stageLength: number | undefined): number =>
  stageLength === undefined || stageLength < 1 ? effective : Math.min(stageLength, effective);

/**
 * Whether a `submitResults` answer's `nextItems` ends the session (CAT reading `cat-session-end`):
 * absent, or listing no item. A valid answer's end form has no `stageLength` above 0
 * (`stageLength`, `#ledger/cat/validate.ts`), and a validated answer carries an end as an absent
 * `nextItems`.
 *
 * @param nextItems - The answer's `nextItems`, or `undefined` where it has none.
 * @returns Whether the session has ended.
 */
export const isSessionEnd = (nextItems: NextItemSet | undefined): boolean =>
  nextItems === undefined || nextItems.itemIdentifiers.length === 0;
