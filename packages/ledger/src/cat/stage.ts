/**
 * A stage's arithmetic (docs/cat/qti-bridge.md): which of a stage's items qti-pie presents, and how
 * many before it submits. Pure functions of a stage an answer carried, already valid
 * (`#ledger/cat/validate.ts`), and the items its session has presented.
 *
 * @module
 */
import type { ValidStage } from "#ledger/cat/validate.ts";

/**
 * A stage's effective items (reading `cat-repeats`): its items in its order, less every item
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
 * How many of a stage's effective items qti-pie presents before it submits (reading
 * `cat-stage-length`): the stage's `stageLength`, but no more than the effective stage holds; the
 * whole effective stage where it has none. A valid stage carries no `stageLength` of 0, which names
 * the whole stage as an absent one does ({@link ValidStage}).
 *
 * @param effective - How many effective items the stage has.
 * @param stage - The stage.
 * @returns The number of items to present, the first that many of the effective stage.
 */
export const stageCount = (effective: number, stage: ValidStage): number =>
  stage.stageLength === undefined ? effective : Math.min(stage.stageLength, effective);
