/**
 * A created row's place in TimeBack's insert order, which a list breaks its ties by: the one query
 * every create of an ordered row reads its ordinal from, a key's (`#timeback/logins.ts`'s
 * `createWrite`) and a feedback row's alike. It imports only the schema, so every program module
 * may import it.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { DocumentTime, RevisionFloor, Timeback } from "#timeback/schema.ts";

/**
 * The greatest `natural`, PostgreSQL's greatest bigint.
 */
const naturalTop = 9_223_372_036_854_775_807n;

/**
 * A created row's ordinal, its place in TimeBack's insert order, with the floor it was created
 * over: one past the freeze's greatest loaded identity, plus the database's clock (`now`,
 * microseconds), so it sorts after every loaded row ("Created after the load") and after every
 * row created before it, whatever the loaded identities are (Neon lists-landing e: a clock read
 * below the floor would tie every create at the floor). Where the sum passes the greatest bigint it
 * is the floor itself, which the law refuses. Every
 * create of an ordered row matches it over the floor field of its identity sequence, a key's
 * `ordinal`, a feedback row's `feedbackOrdinal`.
 *
 * @param field - The floor's field: the greatest loaded identity of the row's sequence.
 * @returns The query of the created ordinal and its floor.
 */
export const createdOrdinalOf = (field: "feedbackOrdinal" | "ordinal") =>
  g.query(Timeback).rule((r) => {
    const freeze = g.v(RevisionFloor, "createdFloor");
    const loaded = g.Logic.cond(
      g.Type.literal(g.bool, field === "ordinal"),
      freeze.ordinal,
      freeze.feedbackOrdinal,
    );

    return r
      .match(RevisionFloor, {
        feedbackOrdinal: freeze.feedbackOrdinal,
        floor: freeze.floor,
        ordinal: freeze.ordinal,
        source: "store",
      })
      .find({
        ordinal: g.Logic.when(
          g.Num.within(
            g.Num.add(
              g.Num.add(g.Type.base(loaded), 1n),
              g.Type.base(g.param("now", DocumentTime)),
            ),
            0n,
            naturalTop,
          ),
          (y) => g.Type.cast(y, g.natural),
          loaded,
        ),
        ordinalFloor: loaded,
      });
  });
