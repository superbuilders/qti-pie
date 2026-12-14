/**
 * The latest save of each item session of a sitting, with every value it holds, by its shape
 * (`#ledger/value-cells.ts` `ValueRows`): what a reopened item restores, QTI's suspended state
 * (§2.2.1), "the candidate's responses are restored correctly" (conformance T-14),
 * `#ledger/served-item.ts` `savedResponsesOf` reading it into the responses
 * `#ledger/served-item.ts` `resumedOf` starts the item from. An application attaches it under its
 * own read of the sitting, so every member's save is part of that read's one statement.
 *
 * The latest save is the one derivation every reader of it shares, `#ledger/sitting-queries.ts`
 * `latestSavesOf`, the close's among them. Each shape is one read of its relation at the save's
 * key, each value a cell (`QtiValue`).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { latestSavesOf } from "#ledger/sitting-queries.ts";
import { LearnerId, SittingKey } from "#ledger/keys.ts";
import type { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.ts";

/**
 * A sitting's key as a parent row carries it: its child and its stage.
 */
export type SittingTerms = Readonly<{
  child: g.TermOf<typeof LearnerId, unknown, g.InputOrigin>;
  stage: g.TermOf<typeof SittingKey, unknown, g.InputOrigin>;
}>;

/**
 * A save's key as a parent row carries it: its item session's and its instant.
 */
type SaveKey = Readonly<{
  at: g.TermOf<typeof g.instant, unknown, g.InputOrigin>;
  child: g.TermOf<typeof LearnerId, unknown, g.InputOrigin>;
  package: g.TermOf<typeof PackageName, unknown, g.InputOrigin>;
  path: g.TermOf<typeof EntryPath, unknown, g.InputOrigin>;
  stage: g.TermOf<typeof SittingKey, unknown, g.InputOrigin>;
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
 * Give the latest saves of a sitting's item sessions, as a read to attach under an application's
 * read of the sitting, by the sitting's key its parent row carries: each item session of it that
 * has a save, by its key, with its latest save's instant and every value that save holds.
 *
 * @param delivery The Delivery level.
 * @returns The sitting's saves, an `"array"` attachment, each row's `single`, `multiple`,
 *   `ordered` and `record` its value rows.
 */
export const savedRowsOf = (delivery: DeliveryLevel) => {
  const { SnapshotMultiple, SnapshotOrdered, SnapshotRecord, SnapshotSingle } = delivery.relations;
  const saves = latestSavesOf("saves", delivery);

  const singlesOf = (save: SaveKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { value, variable } = r.vars({ value: SnapshotSingle }).value;

      return r.atom(SnapshotSingle, { ...keyOf(save), value, variable }).project({ value, variable });
    });

  const multiplesOf = (save: SaveKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { count, value, variable } = r.vars({ value: SnapshotMultiple }).value;

      return r
        .atom(SnapshotMultiple, { ...keyOf(save), count, value, variable })
        .project({ count, value, variable });
    });

  const orderedsOf = (save: SaveKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { place, value, variable } = r.vars({ value: SnapshotOrdered }).value;

      return r
        .atom(SnapshotOrdered, { ...keyOf(save), place, value, variable })
        .project({ place, value, variable });
    });

  const recordsOf = (save: SaveKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { field, value, variable } = r.vars({ value: SnapshotRecord }).value;

      return r
        .atom(SnapshotRecord, { ...keyOf(save), field, value, variable })
        .project({ field, value, variable });
    });

  const sittingAt = g
    .query("sittingAt", delivery).params({ child: LearnerId, stage: SittingKey })
    .rule((r, p) =>
      r.project({ child: p.child, stage: p.stage }),
    );

  return (sitting: SittingTerms) =>
    __v1_query_attach__awaits_nest_child_read(/* v1: g
      .query(delivery)
      .rule((r) => {
        const savesAt = saves.bind({
          sittings: sittingAt.bind({ child: sitting.child, stage: sitting.stage }),
        });
        const { at, child, package: pkg, path, stage } = g.v(savesAt, "saved");

        return r
          .match(savesAt, { at, child, package: pkg, path, stage })
          .find({ at, child, package: pkg, path, stage });
      })
      .attach("single", singlesOf, "array")
      .attach("multiple", multiplesOf, "array")
      .attach("ordered", orderedsOf, "array")
      .attach("record", recordsOf, "array") */);
};
