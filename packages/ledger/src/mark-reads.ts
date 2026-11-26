/**
 * The marks a review draws, read from the database (`markReadsOf`): each mark of the attempt a
 * sitting's review shows, on each part of its responses, derived in the statement that reads it and
 * never stored. One read over one evaluation of the declared function `attemptMarksOf`
 * (`#grading.ts`, `machine/marks.sql`), which a statement that reads it shares (FNNEST: a call over
 * parameters and queries bound to them is one evaluation of its statement), bound to its rule's
 * `sittings`, which the application binds once to its own query.
 *
 * - **The attempts**: each item session of the call's sittings (the `sittings` relation parameter,
 *   `#ledger/sitting-queries.ts` sittingHeading) at its latest attempt, the one its review shows.
 * - **Each mark**, by the attempt's key `(child, stage, package, path, at)`, read from the evaluation
 *   by its run's key `(child, package, path, stage)`, so two sittings' marks on one item stay
 *   apart, and the part it marks: the response (`variable`), the value's place (an ordered
 *   response's place from 0, else 0, an unordered container's members having none), the value, a
 *   cell (`QtiValue`), its mark (`right` on a value the attempt gave that the correct response in
 *   force holds, `wrong` on one it does not hold, `missed` on a value of the correct response no
 *   given value took) and how many copies of the value the mark covers.
 *
 * The marks are `attemptMarksOf`'s over the arguments the grading statement's own table builds
 * (`#grade.ts` `attemptArgumentsOf`): the items' declarations and area mappings, and the attempts'
 * values (held `value`) with the correct responses in force, the declarations' overridden by those
 * the session's template processing set (held `correct`), read by the grader's own readers. So a
 * mark agrees with `qti-match` by construction: a multiple and a single as a bag, an ordered value
 * as a bag of places, compared by the machine's `same`; and a point response a Select Point or a
 * Position Object binds whose declaration holds an area mapping by area, as
 * `qti-map-response-point` counts it (proposal 2026-11-18-grading-in-sql, Decision 6). A record,
 * and a response whose correct response in force is none or NULL, has no marks but by area.
 *
 * This is a read, not the Delivery level's derived relation the proposal names (`AttemptMark`): a
 * relation over every attempt would bind the grading statement's argument builders to each attempt
 * its rule matches, which takes builders generic over their input query (grizzle W4), not in the
 * pin; a read keyed by the sitting takes the builders as they stand, from the same table. It
 * becomes the derived relation when W4 lands.
 *
 * A review that shows the solution draws every mark; one that shows the candidate's own answers
 * alone draws the `right` and `wrong` ones, and never reveals a correct response they did not give
 * (Bjorn, 2026-11-18, plate's UI suite's M2): plate draws what it is handed, by its `reveals`.
 */
import { Fn, query, v } from "@bjornpagen/grizzle";
import { attemptArgumentsOf } from "#ledger/grade.ts";
import { attemptMarksOf } from "#ledger/grading.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { sittingHeading } from "#ledger/sitting-queries.ts";

/**
 * The interactions whose review marks a point response by area (QTI 3.0.1 information model 5.88,
 * 5.79).
 */
const areaInteractions = [
  "qti-select-point-interaction",
  "qti-position-object-interaction",
] as const;

/**
 * Each mark: the attempt its review shows (`gradable`, each session's latest attempt) beside the
 * marks one evaluation of `attemptMarksOf` over the rule's `sittings` gives its item.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over its `sittings`.
 */
export const markReadsOf = (delivery: DeliveryLevel) => {
  const { BoundVariable, ItemSession, Node } = delivery.relations;
  const args = attemptArgumentsOf(delivery);

  /**
   * The responses the sitting's items bind to a Select Point or a Position Object, by the item:
   * pantry's binding of a response by an interaction's `response-identifier` (`BoundVariable`),
   * beside its node's kind.
   */
  const areaBound = query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = v(sittings, "areaSitting");
    const { package: pkg, path } = v(ItemSession, "areaSession");
    const { identifier, start } = v(BoundVariable, "areaBinding");
    const { kind } = v(Node, "areaInteraction");

    return r
      .match(sittings, { child, stage })
      .match(ItemSession, { child, package: pkg, path, stage })
      .match(BoundVariable, {
        attribute: "response-identifier",
        identifier,
        package: pkg,
        path,
        start,
      })
      .match(Node, { kind, package: pkg, path, start })
      .where(r.in(kind, areaInteractions))
      .find({ identifier, package: pkg, path });
  });

  return query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const latest = args.gradable.bind({ sittings });
    const { child, package: pkg, path, stage, at } = v(latest, "marked");
    const { marks } = Fn.row(attemptMarksOf, {
      area_bound: areaBound.bind({ sittings }),
      area_coords: args.area_coords.bind({ sittings }),
      area_entries: args.area_entries.bind({ sittings }),
      area_mappings: args.area_mappings.bind({ sittings }),
      declaration_attributes: args.declaration_attributes.bind({ sittings }),
      declaration_texts: args.declaration_texts.bind({ sittings }),
      declarations: args.declarations.bind({ sittings }),
      multiples: args.multiples.bind({ sittings }),
      ordereds: args.ordereds.bind({ sittings }),
      runs: args.runs.bind({ sittings }),
      singles: args.singles.bind({ sittings }),
      vars: args.vars.bind({ sittings }),
    });
    const { identifier, place, value, mark, copies } = v(marks, "mark");

    return r
      .match(latest, { at, child, package: pkg, path, stage })
      .match(marks, { child, copies, identifier, mark, package: pkg, path, place, stage, value })
      .find({
        at,
        child,
        copies,
        mark,
        package: pkg,
        path,
        place,
        stage,
        value,
        variable: identifier,
      });
  });
};
