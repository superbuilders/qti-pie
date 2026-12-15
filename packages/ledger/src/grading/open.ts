/**
 * A sitting's member opened as its grade takes it: the item served under the sitting's decision
 * seed, with the record its first attempt starts from, its take under the very context values and
 * template defaults the grade's take reads (`#ledger/grading/sitting-input.ts` takeOf), each
 * derived once: the sitting's context by `contextOf` from its rows, the member's defaults by
 * `memberDefaultsOf` under `processingSeed` of the sitting's seed, its item's package and its item
 * ref, as the grade draws it. So
 * an application's begun record and the grade cannot disagree, by construction.
 *
 * An application reads the sitting's rows with the attachments the grade's reads use
 * (`#ledger/grading/reads.schema.ts` sittingReadsOf: `membersOf`, `contextsOf`), and the item's rows as
 * `itemRowsOf` reads them.
 *
 * @module
 */
import { nameHexOf } from "@qti-pie/qti/qti/limits.ts";
import { processingSeed } from "@qti-pie/processing";
import { Effect } from "effect";
import { contextOf, memberDefaultsOf, sittingProgramsFor } from "#ledger/grading/sitting-input.ts";
import type { Programs, SubmitRows } from "#ledger/grading/sitting-input.ts";
import { openSessionItem } from "#ledger/served-item.ts";
import type { Host, ItemRows, SessionRow } from "#ledger/served-item.ts";

/**
 * The sitting's rows an opening reads: its test's members, its package and test, its context rows
 * and its decision's seed.
 */
export type SittingOpenRows = Pick<
  SubmitRows,
  "contexts" | "members" | "package" | "seed" | "test"
>;

/**
 * Open a sitting's member as its grade takes it.
 *
 * @param rows - The member's item's read (`itemRowsOf`'s row).
 * @param sitting - The sitting's rows.
 * @param member - The member's item session's control rows and whether it reads aloud.
 * @param programs - The compiled programs.
 * @param host - The application's addresses.
 * @returns The served item, its program and the record its first attempt starts from, as
 *   `openSessionItem` gives them.
 */
export const openSittingItem = Effect.fnUntraced(function* openSittingItem<E, R>(
  rows: ItemRows,
  sitting: SittingOpenRows,
  member: { readonly control: readonly SessionRow[]; readonly readAloud: boolean },
  programs: Programs<E, R>,
  host: Host,
) {
  const { test } = yield* sittingProgramsFor(sitting, programs);
  const context = yield* contextOf(test, sitting.contexts);
  const defaults = yield* memberDefaultsOf(
    test,
    rows.identifier,
    context,
    processingSeed(sitting.seed, nameHexOf(rows.package), rows.identifier),
  );

  return yield* openSessionItem(
    rows,
    { context, control: member.control, defaults, readAloud: member.readAloud, seed: sitting.seed },
    host,
  );
});
