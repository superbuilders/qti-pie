/**
 * The record an item session begins with, read from the database (`sessionStartOf`): its variables
 * before its first attempt, before any response processing runs, which its page shows before that
 * attempt and a review shows where it hides feedback, and what its template processing set.
 * Computed once, where its inputs become known, at the take, by the SQL grader, and read here by
 * key; nothing in TypeScript computes a value of it (Bjorn, 2026-11-18: "ZERO GRADING IN TS
 * ALLOWED").
 *
 * - **The start** (`single`, `multiple`, `ordered`, `record`): what the take stored of it once
 *   (`#ledger/grade.ts` `takeValuesOf`'s start, COMPILE-AT-PUBLISH S), the Start family by the
 *   session's key, its stage: the machine's flat entry run over the session's item with no program,
 *   so its state is the one `response_state` gives unrun, "No program, no run: the values stand as
 *   they start", `start_of`'s variables. Each declared outcome at its default in force (the
 *   session's template-set default, else the declared one), a numeric single with none at 0 (QTI
 *   3.0.1 Table 4.5), `completionStatus` at `unknown` (information model §2.2.2.3: its value "at
 *   the start of the first attempt"), each template variable at the value the session's template
 *   processing set, else its declared default, and each response NULL, no row: no attempt has
 *   begun, and a session never attempted keeps its responses NULL, "the default value is never
 *   used" (QTI 3.0.1 Table 5.115). The record at the start of the first attempt, its responses at
 *   their defaults in force, is another read (`numAttempts` 1), not this one. Every value of a
 *   variable that is no context, by its shape, as an attempt's value rows are read
 *   (`#ledger/served-values.ts` `ValueRows`): a single's row, a multiple's distinct values each
 *   with its `count`, an ordered's at its `place` and a record's fields by `field`, each a cell
 *   (`QtiValue`).
 * - **What template processing set** (`set`): the session's stored values (`ItemSessionValue` and its
 *   values), each by the rule that set it (`kind`: `template`, `correct` or `default`), its header
 *   (`variables`) beside its value rows, so a value set to NULL has its header and no row: the
 *   record's `templates`, `correct` and `defaults` (plate's `ItemRecord`), read as stored.
 *
 * Every read is keyed by the session its parent row carries (`StartedKey`: child, package, path,
 * place), bound to that row's terms, and adds no parameter to the reading statement: the record is
 * that session's own, a fact keyed by its owner, never "the child's latest session of the item".
 * `sessionStartOf` attaches it under a read of one item session (edullm's `servedItem`, its
 * decideStage's read-back of the sessions it took, and `sittingItem`).
 *
 * @module
 */
import type { DomainOf, Facts, NaturalDomain, Term } from "@bjornpagen/grizzle";
import { query, v } from "@bjornpagen/grizzle";
import type { deliveryOf } from "#ledger/delivery.ts";
import type { SittingKey } from "#ledger/keys.ts";

/**
 * The Delivery level, whose relations the start reads.
 */
type DeliveryLevel = ReturnType<typeof deliveryOf>;

/**
 * A text field as a parent row carries it to the reads attached to it.
 */
type TextTerm = Term<string, unknown, unknown, "text", unknown, Facts, unknown>;

/**
 * An item session's place as a parent row carries it.
 */
type NaturalTerm = Term<NaturalDomain, unknown, unknown, "bigint", unknown, Facts, unknown>;

/**
 * A stage's key as a parent row carries it.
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
 * An item session's key as a parent row carries it: its child, its item, its place and its stage.
 */
export type StartedKey = Readonly<{
  child: TextTerm;
  n: NaturalTerm;
  package: TextTerm;
  path: TextTerm;
  stage: SittingKeyTerm;
}>;

/**
 * An item session's key alone, out of a row that carries it.
 *
 * @param key The row.
 * @returns Its child, item, place and stage.
 */
const keyOf = (key: StartedKey) => ({
  child: key.child,
  n: key.n,
  package: key.package,
  path: key.path,
  stage: key.stage,
});

/**
 * The session's key by its stage, as the take stored its start and its values: its child, its
 * item and its stage.
 *
 * @param key The row.
 * @returns Its child, item and stage.
 */
const stagedOf = (key: StartedKey) => ({
  child: key.child,
  package: key.package,
  path: key.path,
  stage: key.stage,
});

/**
 * Give the reads of the record one item session begins with, over the Delivery level, each to
 * attach under a parent row that carries the session's key ({@link StartedKey}): the session's own
 * record, whatever else its child holds, and no parameter of the reading statement's.
 *
 * @param delivery The Delivery level.
 * @returns The session's `single`, `multiple`, `ordered` and `record` value rows and `set`, what
 *   its template processing set, each a read of the parent row's session.
 */
const startReadsOf = (delivery: DeliveryLevel) => {
  const {
    ItemSession,
    ItemSessionValue,
    ItemSessionValueMultiple,
    ItemSessionValueOrdered,
    ItemSessionValueSingle,
    StartMultiple,
    StartOrdered,
    StartRecord,
    StartSingle,
  } = delivery.relations;

  /**
   * The start's singles.
   */
  const startSingles = (key: StartedKey) =>
    query(delivery).rule((r) => {
      const { value, variable } = v(StartSingle, "startValue");

      return r.match(StartSingle, { ...stagedOf(key), value, variable }).find({ value, variable });
    });

  /**
   * The start's multiples' distinct values, each with its count.
   */
  const startMultiples = (key: StartedKey) =>
    query(delivery).rule((r) => {
      const { count, value, variable } = v(StartMultiple, "startValue");

      return r
        .match(StartMultiple, { ...stagedOf(key), count, value, variable })
        .find({ count, value, variable });
    });

  /**
   * The start's ordereds' values, each at its place.
   */
  const startOrdereds = (key: StartedKey) =>
    query(delivery).rule((r) => {
      const { place, value, variable } = v(StartOrdered, "startValue");

      return r
        .match(StartOrdered, { ...stagedOf(key), place, value, variable })
        .find({ place, value, variable });
    });

  /**
   * The start's records' fields, each by its field.
   */
  const startRecords = (key: StartedKey) =>
    query(delivery).rule((r) => {
      const { field, value, variable } = v(StartRecord, "startValue");

      return r
        .match(StartRecord, { ...stagedOf(key), field, value, variable })
        .find({ field, value, variable });
    });

  /**
   * What the session's template processing set of its singles, each by the rule that set it.
   */
  const setSingles = (key: StartedKey) =>
    query(delivery).rule((r) => {
      const { kind, value, variable } = v(ItemSessionValueSingle, "setValue");

      return r
        .match(ItemSessionValueSingle, { ...stagedOf(key), kind, value, variable })
        .find({ kind, value, variable });
    });

  /**
   * What the session's template processing set of its multiples, each distinct value with its
   * count, by the rule that set it.
   */
  const setMultiples = (key: StartedKey) =>
    query(delivery).rule((r) => {
      const { count, kind, value, variable } = v(ItemSessionValueMultiple, "setValue");

      return r
        .match(ItemSessionValueMultiple, { ...stagedOf(key), count, kind, value, variable })
        .find({ count, kind, value, variable });
    });

  /**
   * What the session's template processing set of its ordereds, each value at its place, by the
   * rule that set it.
   */
  const setOrdereds = (key: StartedKey) =>
    query(delivery).rule((r) => {
      const { kind, place, value, variable } = v(ItemSessionValueOrdered, "setValue");

      return r
        .match(ItemSessionValueOrdered, { ...stagedOf(key), kind, place, value, variable })
        .find({ kind, place, value, variable });
    });

  /**
   * Each variable the session's template processing set, by the rule that set it: the headers of
   * its values, a NULL one's among them, which has no value row.
   */
  const setVariables = (key: StartedKey) =>
    query(delivery).rule((r) => {
      const { kind, variable } = v(ItemSessionValue, "setHeader");

      return r
        .match(ItemSessionValue, { ...stagedOf(key), kind, variable })
        .find({ kind, variable });
    });

  /**
   * What the session's template processing set: its headers and its value rows, by shape.
   */
  const setOf = (session: StartedKey) =>
    query(delivery)
      .rule((r) => r.match(ItemSession, keyOf(session)).find(keyOf(session)))
      .attach("variables", setVariables, "array")
      .attach("single", setSingles, "array")
      .attach("multiple", setMultiples, "array")
      .attach("ordered", setOrdereds, "array");

  return {
    multiple: startMultiples,
    ordered: startOrdereds,
    record: startRecords,
    set: setOf,
    single: startSingles,
  } as const;
};

/**
 * Give the record an item session begins with, as a read to attach under an application's read of
 * one item session, by the session's key its parent row carries (edullm's `servedItem`,
 * decideStage's read-back and `sittingItem`): the session's own, never another of its child's,
 * and no parameter of the reading statement's.
 *
 * @param delivery The Delivery level.
 * @returns The session's start, an `"array"` attachment of one row: its `single`, `multiple`,
 *   `ordered` and `record` value rows, and `set`, what its template processing set.
 */
export const sessionStartOf = (delivery: DeliveryLevel) => {
  const { ItemSession } = delivery.relations;
  const reads = startReadsOf(delivery);

  return (session: StartedKey) =>
    query(delivery)
      .rule((r) => r.match(ItemSession, keyOf(session)).find(keyOf(session)))
      .attach("single", reads.single, "array")
      .attach("multiple", reads.multiple, "array")
      .attach("ordered", reads.ordered, "array")
      .attach("record", reads.record, "array")
      .attach("set", reads.set, "array");
};
