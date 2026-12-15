/**
 * A write's outcome is read off the read-back its transition proves it by
 * (`#ledger/grading/shell.ts` committedOf, endsCommittedOf; `#ledger/sitting-moves.ts`): a row is
 * a committed answer, save, presentation, show, entry, start, suspension or beacon carrying exactly
 * that row, an end's rows a committed end carrying every one, and none is closed, since every row
 * such a write adds is gated on the state it acts on, so a write that commits and adds nothing met
 * that state gone (review of the item-stage answer, 2026-12-15: a loser on a stage its winner
 * closed committed a 0-row write the driver answered as committed; lane LA2: an end, a
 * presentation, a show, an entry, a suspension and a beacon that lost likewise). A beacon with no
 * window is reached where its sitting's candidate session is open, and closed where it is not. The
 * oracle is that rule on read-backs of known size; the type cases hold that no application builds
 * a committed arm itself, from an empty read-back or any other, that a read-back of two rows where
 * a transition adds one is a defect, and that every driver refuses a write whose outcome drops its
 * read-back.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Exit } from "effect";
import type { Programs, SubmitRows } from "#ledger/grading/sitting-input.ts";
import { answerItem, answerStageItem } from "#ledger/grading/answer.ts";
import { catEndPart, catOpen, catStart } from "#ledger/cat-step.ts";
import type { CatEnv, CatRows } from "#ledger/cat-step.ts";
import { endPartGraded, presentGraded, showGraded } from "#ledger/grading/end.ts";
import { saveSitting } from "#ledger/grading/save.ts";
import { closed, committedOf, endsCommittedOf } from "#ledger/grading/shell.ts";
import type { Committed, Found, WrittenSnapshot } from "#ledger/grading/shell.ts";
import { beaconTest, enterTest, suspendTest } from "#ledger/sitting-moves.ts";
import { SittingStanding } from "#ledger/sittings.schema.ts";

/**
 * The read-back row of an attempt a write added.
 */
const row = { at: 1_797_480_000_000_001n, path: "items/one.xml", stage: 7n } as const;

/**
 * An application's outcome beside its read-back, as a served write answers it.
 */
const outcomeOf = (attempt: readonly WrittenSnapshot[]) => ({ attempt, standing: [] });

describe("a snapshot write's outcome by its read-back", () => {
  it.effect("one row added is committed, carrying exactly that row and the outcome", () =>
    Effect.gen(function* oneRow() {
      const outcome = outcomeOf([row]);
      const written = yield* committedOf(outcome, outcome.attempt);
      assert.strictEqual(written._tag, "committed");
      if (written._tag === "committed") {
        assert.strictEqual(written.written, row);
        assert.strictEqual(written.outcome, outcome);
      }
    }),
  );

  it.effect("no row added is closed, carrying nothing", () =>
    Effect.gen(function* noRow() {
      const outcome = outcomeOf([]);
      assert.deepStrictEqual(yield* committedOf(outcome, outcome.attempt), closed);
    }),
  );

  it.effect("two rows added of one item session are a defect, never one of them committed", () =>
    Effect.gen(function* twoRows() {
      const outcome = outcomeOf([row, { ...row, at: 1_797_480_000_001_001n }]);
      const exit = yield* Effect.exit(committedOf(outcome, outcome.attempt));
      assert.isTrue(Exit.hasDies(exit));
    }),
  );

  it("no application builds a committed arm itself", () => {
    const empty = outcomeOf([]);
    const accept = (arm: Committed<WrittenSnapshot, typeof empty>) => arm;
    const fromList = { _tag: "committed", outcome: empty, snapshot: empty.attempt } as const;
    const fromFirst = { _tag: "committed", outcome: empty, snapshot: empty.attempt[0] } as const;
    const fromRow = { _tag: "committed", outcome: empty, snapshot: row } as const;
    const built = () => [
      // @ts-expect-error a committed arm carries one row, never the read-back's list
      accept(fromList),
      // @ts-expect-error the empty read-back's first row may be absent
      accept(fromFirst),
      // @ts-expect-error even a row is no committed arm without committedOf's mark
      accept(fromRow),
    ];
    assert.isFunction(built);
  });

  it("a driver refuses a write whose outcome drops its read-back", () => {
    const read = Effect.succeed({ kind: "absent" } as const);
    const built = (programs: Programs<never, never>) =>
      answerStageItem(
        // @ts-expect-error the item-stage write must answer its read-back `attempt`
        { read, write: () => Effect.succeed({ standing: [] }) },
        { kind: "default" },
        programs,
      );
    assert.isFunction(built);
  });
});

describe("an end's outcome by its read-back of the parts it ended", () => {
  const part = { k: 0n, part: 1n, stage: 7n } as const;

  it.effect("the parts it ended are committed, every one of them, beside the outcome", () =>
    Effect.gen(function* endedParts() {
      const outcome = { ended: [part, { ...part, part: 2n }], standing: [] };
      const written = yield* endsCommittedOf(outcome, outcome.ended);
      assert.strictEqual(written._tag, "committed");
      if (written._tag === "committed") {
        assert.deepStrictEqual([...written.written], [...outcome.ended]);
        assert.strictEqual(written.outcome, outcome);
      }
    }),
  );

  it.effect("no part ended is closed: a concurrent end or move ended them first", () =>
    Effect.gen(function* noPart() {
      const outcome = { ended: [], standing: [] };
      assert.deepStrictEqual(yield* endsCommittedOf(outcome, outcome.ended), closed);
    }),
  );
});

describe("a move no grade precedes, by its read-back", () => {
  const moment = { at: 1_797_480_000_000_001n, stage: 7n } as const;
  const visit = { k: 0n, stage: 7n } as const;
  const window = { end: 1_797_480_000_000_002n, stage: 7n, start: 1_797_480_000_000_001n } as const;

  it.effect(
    "an entry that added its moment is committed with it, and one that added none closed",
    () =>
      Effect.gen(function* entries() {
        const entered = yield* enterTest(Effect.succeed({ moved: [moment], standing: [] }));
        assert.strictEqual(entered._tag, "committed");
        if (entered._tag === "committed") {
          assert.strictEqual(entered.written, moment);
        }
        assert.deepStrictEqual(
          yield* enterTest(Effect.succeed({ moved: [], standing: [] })),
          closed,
        );
      }),
  );

  it.effect(
    "a suspension that suspended a session is committed, and one that suspended none closed",
    () =>
      Effect.gen(function* suspensions() {
        const suspended = yield* suspendTest(Effect.succeed({ standing: [], suspended: [visit] }));
        assert.strictEqual(suspended._tag, "committed");
        assert.deepStrictEqual(
          yield* suspendTest(Effect.succeed({ standing: [], suspended: [] })),
          closed,
        );
      }),
  );

  it.effect("a beacon's window is committed, whatever its sitting's standing reads", () =>
    Effect.gen(function* signed() {
      const committed = yield* beaconTest(
        Effect.succeed({ presence: [window], standing: [{ stage: 7n, standing: "open" }] }),
      );
      assert.strictEqual(committed._tag, "committed");
      if (committed._tag === "committed") {
        assert.strictEqual(committed.written, window);
      }
    }),
  );

  it.effect(
    "a beacon with no window is reached exactly where its sitting's session is open",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every standing of a sitting (SittingStanding) a beacon with no window reads back",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<"open" | "not open">(["open", "not open"]),
            generator: element(SittingStanding.values),
            literal: (standing) => standing,
            oracle: {
              kind: "specification",
              name: "a sign of presence is of an open candidate session (QTI 3.0.1 §2.8.5; sitting-programs presenceAt)",
            },
            suite: "ledger/committed",
          },
          (standing, c) =>
            Effect.gen(function* reachedOrClosed() {
              c.note(standing === "open" ? "open" : "not open");
              const answered = yield* beaconTest(
                Effect.succeed({ presence: [], standing: [{ stage: 7n, standing }] }),
              );
              assert.deepStrictEqual(answered, standing === "open" ? { _tag: "reached" } : closed);
            }),
        ),
      ),
  );

  it.effect("two moments of one call's sitting are a defect, never one of them committed", () =>
    Effect.gen(function* twoMoments() {
      const exit = yield* Effect.exit(
        enterTest(Effect.succeed({ moved: [moment, { ...moment, at: moment.at + 1n }] })),
      );
      assert.isTrue(Exit.hasDies(exit));
    }),
  );
});

describe("every driver requires the read-back that proves its write", () => {
  const absentRows: Found<never> = { kind: "absent" };
  const read = Effect.succeed(absentRows);
  const dropped = () => Effect.succeed({ standing: [] });

  it("the graded writes", () => {
    const built = (programs: Programs<never, never>) => [
      endPartGraded(
        // @ts-expect-error an end must answer its read-back `ended`
        { read: Effect.succeed<Found<SubmitRows>>(absentRows), write: dropped },
        programs,
      ),
      presentGraded(
        // @ts-expect-error a presentation must answer its read-back `presented`
        { read: Effect.succeed<Found<SubmitRows>>(absentRows), write: dropped },
        programs,
      ),
      // @ts-expect-error a show must answer its read-back `moved`
      showGraded({ read: Effect.succeed<Found<SubmitRows>>(absentRows), write: dropped }, programs),
      // @ts-expect-error a save must answer its read-back `snapshot`
      saveSitting({ read, write: dropped }, new Map(), programs),
    ];
    const answered = (env: CatEnv<never, never>) =>
      answerItem(
        {
          cat: Effect.succeed<Found<CatRows>>(absentRows),
          // @ts-expect-error a CAT answer must answer its read-back `snapshot`
          catWrite: dropped,
          move: () => Effect.succeed<Found<SubmitRows>>(absentRows),
          next: { kind: "last" },
          read,
          // @ts-expect-error an answer must answer its read-back `snapshot`
          write: dropped,
        },
        { kind: "default" },
        env,
      );
    assert.isFunction(built);
    assert.isFunction(answered);
  });

  it("the CAT 1.0 writes", () => {
    const built = (env: CatEnv<never, never>) => [
      catEndPart(
        {
          by: "candidate",
          cat: Effect.succeed<Found<CatRows>>(absentRows),
          // @ts-expect-error a CAT end with its step's strata must answer its read-back `ended`
          catWrite: dropped,
          read: Effect.succeed<Found<SubmitRows>>(absentRows),
          // @ts-expect-error a CAT end must answer its read-back `ended`
          write: dropped,
        },
        env,
      ),
      // @ts-expect-error a CAT start must answer its read-back `entered`
      catStart({ read: Effect.succeed<Found<CatRows>>(absentRows), write: dropped }, env),
      // @ts-expect-error a CAT open must answer its read-back `entered`
      catOpen({ read: Effect.succeed<Found<CatRows>>(absentRows), write: dropped }, env),
    ];
    assert.isFunction(built);
  });

  it("the moves no grade precedes", () => {
    const built = () => [
      // @ts-expect-error an entry must answer its read-back `moved`
      enterTest(dropped()),
      // @ts-expect-error a suspension must answer its read-back `suspended`
      suspendTest(dropped()),
      // @ts-expect-error a beacon must answer its read-back `presence`
      beaconTest(Effect.succeed({ standing: [{ standing: "open" }] })),
      // @ts-expect-error a beacon must answer its read-back `standing`
      beaconTest(Effect.succeed({ presence: [] })),
    ];
    assert.isFunction(built);
  });
});

describe("an end whose read found nothing to end", () => {
  /**
   * Programs no end that ends nothing reads: each call dies, so a test that reaches one fails.
   */
  const unread: Programs<never, never> = {
    accepted: () => Effect.die("an end that ends nothing read a program"),
    item: () => Effect.die("an end that ends nothing read a program"),
    test: () => Effect.die("an end that ends nothing read a program"),
  };
  const unwritten = () => Effect.die("an end that ends nothing wrote");

  it.effect("is closed at its read and never writes, though the sitting reopened since", () =>
    Effect.gen(function* absentRead() {
      const ended = yield* endPartGraded(
        {
          read: Effect.succeed<Found<SubmitRows>>({ kind: "absent" }),
          write: (params) =>
            Effect.flatMap(unwritten(), () => Effect.succeed({ ended: [], params })),
        },
        unread,
      );
      assert.deepStrictEqual(ended, closed);
    }),
  );
});
