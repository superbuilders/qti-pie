/**
 * A test outcome run's writes (the call `#ledger/test-run-call.ts`): the run header and each
 * cardinality's rows from the flat test entry's result, one insert a cardinality. A result row is
 * the test's outcome after the run, held `value`, of kind `outcome`, each single a cell
 * (`QtiValue`) at its place: a single is its one row at place 0; a multiple's rows are its singles,
 * whose distinct values with their counts are its bag, distinct as the cell's identity tells them
 * apart (-0 and 0 two values, as plate's multiple holds them); an ordered's are at their places; a
 * record's at its fields. No row is NULL.
 */
import * as g from "@bjornpagen/grizzle";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { sittingHeading } from "#ledger/sitting-queries.ts";
import { dueOf, runOf } from "#ledger/test-run-call.ts";

/**
 * The relations a run writes, by name and by the mode a role writes each by: a writer that composes
 * the run grants them all, each closed, so its insert list names it.
 */
export const testOutcomeRunWrites = {
  insert: [
    "TestOutcomeRun",
    "TestOutcomeSingle",
    "TestOutcomeMultiple",
    "TestOutcomeOrdered",
    "TestOutcomeRecord",
  ],
  write: [],
} as const;

/**
 * The relations settling a sitting writes, by name and by the mode a role writes each by: its test
 * outcome run's, and the fact that its outcomes are final (`SittingFinal`), each closed, so a
 * role's insert list names it.
 */
export const settleWrites = {
  insert: [...testOutcomeRunWrites.insert, "SittingFinal"],
  write: testOutcomeRunWrites.write,
} as const;

/**
 * The writes of one run of the outcome processing of each of the call's sittings, the `sittings`
 * relation parameter, where one is due ({@link dueOf}), at the instant the database stamps the run
 * with. Compose it after every write whose stratum changes an outcome the run reads, in a later
 * stratum (`ChangeSet.sequence`).
 */
export const testRunWritesOf = (delivery: DeliveryLevel) => {
  const sitting = dueOf(delivery);
  const runAt = runOf(delivery, sitting);
  const {
    TestOutcomeMultiple,
    TestOutcomeOrdered,
    TestOutcomeRecord,
    TestOutcomeRun,
    TestOutcomeSingle,
  } = delivery.relations;
  const header = g.ChangeSet.empty(delivery).insert(
    TestOutcomeRun,
    g.query(delivery).rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const sittingAt = sitting.bind({ sittings });
      const { child, stage } = g.v(sittingAt, "runSitting");

      return r.match(sittingAt, { child, stage }).find({ child, stage });
    }),
  );
  /**
   * Each multiple outcome's singles, each a copy at its own place, which its insert counts by
   * value.
   */
  const bag = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const sittingAt = sitting.bind({ sittings });
    const run = runAt(r);
    const { child, stage } = g.v(sittingAt, "bagSitting");
    const { identifier } = g.v(run.vars, "multipleVar");
    const { place, value } = g.v(run.values, "multipleValue");

    return r
      .match(sittingAt, { child, stage })
      .match(run.vars, {
        card: "multiple",
        child,
        holds: "value",
        identifier,
        kind: "outcome",
        stage,
      })
      .match(run.values, { child, identifier, place, stage, value })
      .find({ child, identifier, place, stage, value });
  });
  const values = g.ChangeSet.empty(delivery)
    .insert(
      TestOutcomeSingle,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const sittingAt = sitting.bind({ sittings });
        const run = runAt(r);
        const { child, stage } = g.v(sittingAt, "singleSitting");
        const { identifier } = g.v(run.vars, "singleVar");
        const { place, value } = g.v(run.values, "singleValue");

        return r
          .match(sittingAt, { child, stage })
          .match(run.vars, {
            card: "single",
            child,
            holds: "value",
            identifier,
            kind: "outcome",
            stage,
          })
          .match(run.values, { child, identifier, place, stage, value })
          .where(r.eq(place, 0n))
          .find({ child, stage, value, variable: identifier });
      }),
    )
    .insert(
      TestOutcomeMultiple,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const bagAt = bag.bind({ sittings });
        const { child, stage, identifier, place, value } = g.v(bagAt, "multiple");

        return r
          .match(bagAt, { child, identifier, place, stage, value })
          .find({ child, count: r.count(), stage, value, variable: identifier });
      }),
    )
    .insert(
      TestOutcomeOrdered,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const sittingAt = sitting.bind({ sittings });
        const run = runAt(r);
        const { child, stage } = g.v(sittingAt, "orderedSitting");
        const { identifier } = g.v(run.vars, "orderedVar");
        const { place, value } = g.v(run.values, "orderedValue");

        return r
          .match(sittingAt, { child, stage })
          .match(run.vars, {
            card: "ordered",
            child,
            holds: "value",
            identifier,
            kind: "outcome",
            stage,
          })
          .match(run.values, { child, identifier, place, stage, value })
          .find({ child, place, stage, value, variable: identifier });
      }),
    )
    .insert(
      TestOutcomeRecord,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const sittingAt = sitting.bind({ sittings });
        const run = runAt(r);
        const { child, stage } = g.v(sittingAt, "recordSitting");
        const { identifier } = g.v(run.vars, "recordVar");
        const { field, value } = g.v(run.fields, "recordValue");

        return r
          .match(sittingAt, { child, stage })
          .match(run.vars, {
            card: "record",
            child,
            holds: "value",
            identifier,
            kind: "outcome",
            stage,
          })
          .match(run.fields, { child, field, identifier, stage, value })
          .find({ child, field, stage, value, variable: identifier });
      }),
    );

  return g.ChangeSet.union(header, values);
};
