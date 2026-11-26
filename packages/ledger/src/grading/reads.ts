/**
 * What a TypeScript grade of a sitting reads (G5 §3, step 1): one served statement, keyed by the
 * call's `sittings` (`#ledger/sitting-queries.ts` sittingHeading), which an application binds to
 * its own guard and serves clocked (`clocked(submitInputs, { readAt: "micros" })`), so the read's
 * instant is the database's and the grade's `duration` is graded against it (D4).
 *
 * The sitting's row: its key, its test, its decision's seed, the instant its first candidate
 * session began and the read's instant. Attached to it, each keyed by the sitting:
 *
 * - `members`: its test's members, each by its item document, its item ref's identifier and place;
 * - `closing`: the members its end would submit now (`#ledger/sitting-queries.ts` closeReadsOf, the
 *   close rule the write holds its attempts to), by item document;
 * - `saves`: each item session's latest save with its values (`#ledger/saved-rows.ts`);
 * - `attempts`: each item session's latest attempt as it stands, processed or not, with its values
 *   (`#ledger/attempt-rows.ts`): a member's prior, and a carried member's outcomes;
 * - `counts`: each item session's attempts `numAttempts` counts;
 * - `durations`: each item session's presented time;
 * - `seeds`: each item session's seed;
 * - `contexts`: the sitting's context values.
 *
 * A delivered test holds no templated item ("Delivered shape"), so no member's take set a value,
 * and the read reads none.
 *
 * @module
 */
import { pg, query, v } from "@bjornpagen/grizzle";
import { attemptRowsOf } from "#ledger/attempt-rows.ts";
import { savedRowsOf } from "#ledger/saved-rows.ts";
import type { SittingKey } from "#ledger/saved-rows.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { closeReadsOf, sittingHeading } from "#ledger/sitting-queries.ts";

/**
 * The submit read over a Delivery level.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `sittings` and its `readAt`.
 */
export const submitInputsOf = (delivery: DeliveryLevel) => {
  const {
    CountedAttempt,
    ItemDuration,
    SessionContextBoolean,
    SessionContextFloat,
    SessionContextInteger,
    SessionSeed,
    TestMember,
    TestSession,
    TestVisit,
  } = delivery.relations;
  const saved = savedRowsOf(delivery);
  const attempts = attemptRowsOf(delivery);
  const { closing } = closeReadsOf(delivery);

  const membersOf = (sitting: SittingKey) =>
    query(delivery).rule((r) => {
      const { package: pkg, path: test } = v(TestSession, "memberTest");
      const { document, item, start } = v(TestMember, "member");

      return r
        .match(TestSession, {
          child: sitting.child,
          package: pkg,
          path: test,
          stage: sitting.stage,
        })
        .match(TestMember, { document, item, package: pkg, path: test, start })
        .find({ item, path: document, start });
    });

  const sittingAt = query(delivery).rule((r) =>
    r.find({
      child: r.param("child", TestSession.fields.child),
      stage: r.param("stage", TestSession.fields.stage),
    }),
  );

  const closingOf = (sitting: SittingKey) =>
    query(delivery).rule((r) => {
      const now = closing.bind({
        sittings: sittingAt.bind({ child: sitting.child, stage: sitting.stage }),
      });
      const { path } = v(now, "closing");

      return r.match(now, { child: sitting.child, path, stage: sitting.stage }).find({ path });
    });

  const countsOf = (sitting: SittingKey) =>
    query(delivery).rule((r) => {
      const { package: pkg, path, at } = v(CountedAttempt, "counted");

      return r
        .match(CountedAttempt, {
          at,
          child: sitting.child,
          package: pkg,
          path,
          stage: sitting.stage,
        })
        .find({ count: r.count(), path });
    });

  const durationsOf = (sitting: SittingKey) =>
    query(delivery).rule((r) => {
      const { package: pkg, path, micros } = v(ItemDuration, "duration");

      return r
        .match(ItemDuration, {
          child: sitting.child,
          micros,
          package: pkg,
          path,
          stage: sitting.stage,
        })
        .find({ micros, path });
    });

  const seedsOf = (sitting: SittingKey) =>
    query(delivery).rule((r) => {
      const { package: pkg, path, seed } = v(SessionSeed, "seed");

      return r
        .match(SessionSeed, {
          child: sitting.child,
          package: pkg,
          path,
          seed,
          stage: sitting.stage,
        })
        .find({ path, seed });
    });

  const contextsOf = (sitting: SittingKey) => ({
    booleans: query(delivery).rule((r) => {
      const { identifier, value } = v(SessionContextBoolean, "context");

      return r
        .match(SessionContextBoolean, {
          child: sitting.child,
          identifier,
          stage: sitting.stage,
          value,
        })
        .find({ identifier, value });
    }),
    floats: query(delivery).rule((r) => {
      const { identifier, value } = v(SessionContextFloat, "context");

      return r
        .match(SessionContextFloat, {
          child: sitting.child,
          identifier,
          stage: sitting.stage,
          value,
        })
        .find({ identifier, value });
    }),
    integers: query(delivery).rule((r) => {
      const { identifier, value } = v(SessionContextInteger, "context");

      return r
        .match(SessionContextInteger, {
          child: sitting.child,
          identifier,
          stage: sitting.stage,
          value,
        })
        .find({ identifier, value });
    }),
  });

  return query(delivery)
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child, stage } = v(sittings, "submitSitting");
      const { package: pkg, path: test, seed } = v(TestSession, "submitTest");
      const { at: started } = v(TestVisit, "firstVisit");

      return r
        .match(sittings, { child, stage })
        .match(TestSession, { child, package: pkg, path: test, seed, stage })
        .match(TestVisit, { at: started, child, k: 0n, stage })
        .find({
          child,
          package: pkg,
          readAt: r.param("readAt", pg.bigint),
          seed,
          stage,
          started,
          test,
        });
    })
    .attach("members", membersOf, "array")
    .attach("closing", closingOf, "array")
    .attach("saves", saved, "array")
    .attach("attempts", attempts.sitting, "array")
    .attach("counts", countsOf, "array")
    .attach("durations", durationsOf, "array")
    .attach("seeds", seedsOf, "array")
    .attach("contextBooleans", (s: SittingKey) => contextsOf(s).booleans, "array")
    .attach("contextFloats", (s: SittingKey) => contextsOf(s).floats, "array")
    .attach("contextIntegers", (s: SittingKey) => contextsOf(s).integers, "array");
};
