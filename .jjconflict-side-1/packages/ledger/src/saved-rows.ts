/**
 * The latest save of each item session of a sitting, with every value it holds, by its shape
 * (`#ledger/served-values.ts` `ValueRows`): what a reopened item restores, QTI's suspended state
 * (§2.2.1), "the candidate's responses are restored correctly" (conformance T-14),
 * `#ledger/served-values.ts` `responsesOfRows` reading it into the responses
 * `#ledger/served-item.ts` `resumedOf` starts the item from. An application attaches it under its
 * own read of the sitting, so every member's save is part of that read's one statement.
 *
 * The latest save is the one derivation every reader of it shares, `#ledger/sitting-queries.ts`
 * `latestSavesOf`, the close's among them. Each shape is one read of its relation at the save's
 * key, each value a cell (`QtiValue`).
 *
 * @module
 */
import type { DomainOf, Facts, InstantDomain, NaturalDomain, Term } from "@bjornpagen/grizzle";
import { query, v } from "@bjornpagen/grizzle";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { latestSavesOf } from "#ledger/sitting-queries.ts";
import type { SittingKey } from "#ledger/keys.ts";

/**
 * A text field as a parent row carries it to the reads attached to it.
 */
type TextTerm = Term<string, unknown, unknown, "text", unknown, Facts, unknown>;

/**
 * A sitting's stage as a parent row carries it.
 */
type SittingKeyTerm = Term<
  DomainOf<typeof SittingKey>,
  unknown,
  unknown,
  "bigint",
  unknown,
  Facts,
  unknown
>;

/**
 * An item session's place as a parent row carries it.
 */
type NaturalTerm = Term<NaturalDomain, unknown, unknown, "bigint", unknown, Facts, unknown>;

/**
 * An instant as a parent row carries it.
 */
type InstantTerm = Term<InstantDomain, unknown, unknown, "bigint", unknown, Facts, unknown>;

/**
 * A sitting's key as a parent row carries it: its child and its stage.
 */
export type SittingTerms = Readonly<{ child: TextTerm; stage: SittingKeyTerm }>;

/**
 * A save's key as a parent row carries it: its item session's and its instant.
 */
type SaveKey = Readonly<{
  at: InstantTerm;
  child: TextTerm;
  n: NaturalTerm;
  package: TextTerm;
  path: TextTerm;
}>;

/**
 * A save's key alone, out of a row that carries it.
 *
 * @param key The row.
 * @returns Its child, item, place and instant.
 */
const keyOf = (key: SaveKey) => ({
  at: key.at,
  child: key.child,
  n: key.n,
  package: key.package,
  path: key.path,
});

/**
 * Give the latest saves of a sitting's item sessions, as a read to attach under an application's
 * read of the sitting, by the sitting's key its parent row carries: each item session of it that
 * has a save, by its key, with its latest save's instant and every value that save holds.
 *
 * @param delivery The Delivery level.
 * @returns The sitting's saves, an `"array"` attachment, each row's `single`, `multiple`,
 *   `ordered` and `record` its value rows.
 */
export const savedRowsOf = (delivery: DeliveryLevel) => {
  const { ItemSession, SnapshotMultiple, SnapshotOrdered, SnapshotRecord, SnapshotSingle } =
    delivery.relations;
  const saves = latestSavesOf(delivery);

  const singlesOf = (save: SaveKey) =>
    query(delivery).rule((r) => {
      const { value, variable } = v(SnapshotSingle, "value");

      return r.match(SnapshotSingle, { ...keyOf(save), value, variable }).find({ value, variable });
    });

  const multiplesOf = (save: SaveKey) =>
    query(delivery).rule((r) => {
      const { count, value, variable } = v(SnapshotMultiple, "value");

      return r
        .match(SnapshotMultiple, { ...keyOf(save), count, value, variable })
        .find({ count, value, variable });
    });

  const orderedsOf = (save: SaveKey) =>
    query(delivery).rule((r) => {
      const { place, value, variable } = v(SnapshotOrdered, "value");

      return r
        .match(SnapshotOrdered, { ...keyOf(save), place, value, variable })
        .find({ place, value, variable });
    });

  const recordsOf = (save: SaveKey) =>
    query(delivery).rule((r) => {
      const { field, value, variable } = v(SnapshotRecord, "value");

      return r
        .match(SnapshotRecord, { ...keyOf(save), field, value, variable })
        .find({ field, value, variable });
    });

  const sittingAt = query(delivery).rule((r) => {
    const child = r.param("child", ItemSession.fields.child);
    const stage = r.param("stage", ItemSession.fields.stage);

    return r.match(ItemSession, { child, stage }).find({ child, stage });
  });

  return (sitting: SittingTerms) =>
    query(delivery)
      .rule((r) => {
        const savesAt = saves.bind({
          sittings: sittingAt.bind({ child: sitting.child, stage: sitting.stage }),
        });
        const { at, child, n, package: pkg, path } = v(savesAt, "saved");

        return r
          .match(savesAt, { at, child, n, package: pkg, path })
          .find({ at, child, n, package: pkg, path });
      })
      .attach("single", singlesOf, "array")
      .attach("multiple", multiplesOf, "array")
      .attach("ordered", orderedsOf, "array")
      .attach("record", recordsOf, "array");
};
