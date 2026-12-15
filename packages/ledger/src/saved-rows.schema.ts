/**
 * The latest save of each item session of a sitting, with every value it holds, by its shape
 * (`#ledger/value-cells.ts` `ValueRows`): what a reopened item restores, QTI's suspended state
 * (§2.2.1), "the candidate's responses are restored correctly" (conformance T-14),
 * `#ledger/served-item.ts` `savedResponsesOf` reading it into the responses
 * `#ledger/served-item.ts` `resumedOf` starts the item from. An application nests it under its
 * own read of the sitting, so every member's save is part of that read's one statement.
 *
 * The latest save is the derivation of `#ledger/sitting-queries.schema.ts` `latestSavesOf`, the
 * close's, read at the sitting's key (`latestSavesAtOf`), since a nested read binds a query's
 * scalar parameters alone. Each shape is one read of its relation at the save's key, each value a
 * cell (`QtiValue`).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { declaring, perLevel } from "#ledger/declaring.schema.ts";
import type { Instant } from "#ledger/ledger.schema.ts";
import type { DeliveryLevel, DeliveryRead, OuterTerm } from "#ledger/sitting-programs.schema.ts";
import { latestSavesAtOf } from "#ledger/sitting-queries.schema.ts";
import type { SittingKey } from "#ledger/keys.schema.ts";
import type { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.schema.ts";

/**
 * A sitting's key as a parent row carries it: its child and its stage.
 */
export type SittingTerms = Readonly<{
  child: OuterTerm<DeliveryLevel["learner"]["type"]>;
  stage: OuterTerm<typeof SittingKey>;
}>;

/**
 * A save's key as a parent row carries it: its item session's and its instant.
 */
type SaveKey = Readonly<{
  at: OuterTerm<typeof Instant>;
  child: OuterTerm<DeliveryLevel["learner"]["type"]>;
  package: OuterTerm<typeof PackageName>;
  path: OuterTerm<typeof EntryPath>;
  stage: OuterTerm<typeof SittingKey>;
}>;

/**
 * A save's key alone, out of a row that carries it.
 *
 * @param key The row.
 * @returns Its child, sitting, item and instant.
 */
const keyOf = (key: SaveKey) => ({
  at: key.at,
  child: key.child,
  package: key.package,
  path: key.path,
  stage: key.stage,
});

/**
 * Give the latest saves of a sitting's item sessions, as a read to nest under an application's
 * read of the sitting, by the sitting's key its parent row carries: each item session of it that
 * has a save, by its key, with its latest save's instant and every value that save holds.
 *
 * @param delivery The Delivery level.
 * @returns The sitting's saves as a child read (`.nest({ saved }, g.many)`), each row's `single`,
 *   `multiple`, `ordered` and `record` its value rows, each nested `g.many`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const savedRowsOf = perLevel((delivery: DeliveryLevel) => {
  const { SnapshotMultiple, SnapshotOrdered, SnapshotRecord, SnapshotSingle } = delivery.relations;
  const saves = latestSavesAtOf("savesAt", delivery);

  const singlesOf = (c: DeliveryRead, save: SaveKey) =>
    c.rule((r) => {
      const { value, variable } = r.vars({ value: SnapshotSingle }).value;

      return r
        .atom(SnapshotSingle, { ...keyOf(save), value, variable })
        .project({ value, variable });
    });

  const multiplesOf = (c: DeliveryRead, save: SaveKey) =>
    c.rule((r) => {
      const { count, value, variable } = r.vars({ value: SnapshotMultiple }).value;

      return r
        .atom(SnapshotMultiple, { ...keyOf(save), count, value, variable })
        .project({ count, value, variable });
    });

  const orderedsOf = (c: DeliveryRead, save: SaveKey) =>
    c.rule((r) => {
      const { place, value, variable } = r.vars({ value: SnapshotOrdered }).value;

      return r
        .atom(SnapshotOrdered, { ...keyOf(save), place, value, variable })
        .project({ place, value, variable });
    });

  const recordsOf = (c: DeliveryRead, save: SaveKey) =>
    c.rule((r) => {
      const { field, value, variable } = r.vars({ value: SnapshotRecord }).value;

      return r
        .atom(SnapshotRecord, { ...keyOf(save), field, value, variable })
        .project({ field, value, variable });
    });

  const built = (c: DeliveryRead, sitting: SittingTerms) =>
    c
      .rule((r) => {
        const savesAt = saves.bind({ stage: sitting.stage });
        const { at, package: pkg, path, stage } = r.vars({ saved: savesAt }).saved;

        return r
          .atom(savesAt, { at, package: pkg, path, stage })
          .project({ at, child: sitting.child, package: pkg, path, stage });
      })
      .nest(
        { multiple: multiplesOf, ordered: orderedsOf, record: recordsOf, single: singlesOf },
        g.many,
      );

  return declaring(built, [saves]);
});
