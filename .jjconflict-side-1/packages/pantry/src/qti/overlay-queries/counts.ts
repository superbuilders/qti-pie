/**
 * The counts of the bounds `ChoiceBound` pairs as the database derives them (reading
 * `count-range`): each element of a bounded kind, what it writes of its two counts
 * ({@link CountBound}), and each count's value where it has one ({@link LeastCount},
 * {@link MostCount}): the count written, collapsed, where it is an `xs:nonNegativeInteger` within
 * the signed 64-bit range ({@link countSign}, {@link bigintForm}), else, unwritten, its XSD
 * default ({@link CountDefault}). A count written as no such form has none, and its value domain
 * refuses it alone; an unwritten one with no default has none, and no law reads it.
 *
 * Each is a query any rule over `QtiBase` or `QtiViews` reads and, beside it, the same rows as a
 * relation of `Qti`.
 */
import * as g from "@bjornpagen/grizzle";
import { ChoiceBound, anyText } from "#pantry/grammar/install.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import {
  bigintForm,
  countSign,
  CountDefault,
  InteractionAttribute,
} from "#pantry/qti/interactions.ts";
import { Node } from "#pantry/qti/node.ts";

/**
 * The count attributes each bounded element writes, by its place and the attribute: its least's
 * and its most's names, as `ChoiceBound` names them for its kind.
 */
const writtenCounts = g
  .query(QtiBase)
  .rule((r) => {
    const { kind, name, package: pkg, path, start } = g.v(InteractionAttribute, "count");
    const { max } = g.v(ChoiceBound, "bound");

    return r
      .match(ChoiceBound, { kind, max, min: name })
      .match(InteractionAttribute, { kind, name, package: pkg, path, start })
      .find({ name, package: pkg, path, start });
  })
  .rule((r) => {
    const { kind, name, package: pkg, path, start } = g.v(InteractionAttribute, "count");
    const { min } = g.v(ChoiceBound, "bound");

    return r
      .match(ChoiceBound, { kind, max: name, min })
      .match(InteractionAttribute, { kind, name, package: pkg, path, start })
      .find({ name, package: pkg, path, start });
  });

/**
 * Each bounded element, by its place: `minName` and `maxName`, the attributes `ChoiceBound` names
 * for its kind, and `minWritten` and `maxWritten`, whether it writes each.
 */
export const countBounds = g
  .query(QtiBase)
  .rule((r) => {
    const { kind, package: pkg, path, start } = g.v(Node, "bound");
    const { max, min } = g.v(ChoiceBound, "pair");

    return r
      .match(Node, { kind, package: pkg, path, start })
      .match(ChoiceBound, { kind, max, min })
      .match(writtenCounts, { name: min, package: pkg, path, start })
      .match(writtenCounts, { name: max, package: pkg, path, start })
      .find({
        maxName: max,
        maxWritten: g.Type.literal(g.bool, true),
        minName: min,
        minWritten: g.Type.literal(g.bool, true),
        package: pkg,
        path,
        start,
      });
  })
  .rule((r) => {
    const { kind, package: pkg, path, start } = g.v(Node, "bound");
    const { max, min } = g.v(ChoiceBound, "pair");

    return r
      .match(Node, { kind, package: pkg, path, start })
      .match(ChoiceBound, { kind, max, min })
      .match(writtenCounts, { name: min, package: pkg, path, start })
      .where(r.not(writtenCounts, { name: max, package: pkg, path, start }))
      .find({
        maxName: max,
        maxWritten: g.Type.literal(g.bool, false),
        minName: min,
        minWritten: g.Type.literal(g.bool, true),
        package: pkg,
        path,
        start,
      });
  })
  .rule((r) => {
    const { kind, package: pkg, path, start } = g.v(Node, "bound");
    const { max, min } = g.v(ChoiceBound, "pair");

    return r
      .match(Node, { kind, package: pkg, path, start })
      .match(ChoiceBound, { kind, max, min })
      .where(r.not(writtenCounts, { name: min, package: pkg, path, start }))
      .match(writtenCounts, { name: max, package: pkg, path, start })
      .find({
        maxName: max,
        maxWritten: g.Type.literal(g.bool, true),
        minName: min,
        minWritten: g.Type.literal(g.bool, false),
        package: pkg,
        path,
        start,
      });
  })
  .rule((r) => {
    const { kind, package: pkg, path, start } = g.v(Node, "bound");
    const { max, min } = g.v(ChoiceBound, "pair");

    return r
      .match(Node, { kind, package: pkg, path, start })
      .match(ChoiceBound, { kind, max, min })
      .where(r.not(writtenCounts, { name: min, package: pkg, path, start }))
      .where(r.not(writtenCounts, { name: max, package: pkg, path, start }))
      .find({
        maxName: max,
        maxWritten: g.Type.literal(g.bool, false),
        minName: min,
        minWritten: g.Type.literal(g.bool, false),
        package: pkg,
        path,
        start,
      });
  });

/**
 * One count of each bounded element that has a value, by the element's place and the count's
 * attribute: the count written, collapsed, where it is an `xs:nonNegativeInteger` within the
 * signed 64-bit range, with its integer; else, unwritten, its XSD default.
 */
const countValues = g
  .query(QtiBase)
  .rule((r) => {
    const { kind, name, package: pkg, path, start, value } = g.v(InteractionAttribute, "count");
    const { max } = g.v(ChoiceBound, "pair");

    return r
      .match(ChoiceBound, { kind, max, min: name })
      .match(InteractionAttribute, { kind, name, package: pkg, path, start, value })
      .where(g.Text.matches(value, countSign))
      .where(g.Text.matches(value, bigintForm))
      .find({
        form: g.Type.cast(value, anyText),
        integer: g.Logic.when(
          g.Text.matches(value, bigintForm),
          (count) => g.Type.cast(count, g.int8),
          0n,
        ),
        name,
        package: pkg,
        path,
        start,
      });
  })
  .rule((r) => {
    const { kind, name, package: pkg, path, start, value } = g.v(InteractionAttribute, "count");
    const { min } = g.v(ChoiceBound, "pair");

    return r
      .match(ChoiceBound, { kind, max: name, min })
      .match(InteractionAttribute, { kind, name, package: pkg, path, start, value })
      .where(g.Text.matches(value, countSign))
      .where(g.Text.matches(value, bigintForm))
      .find({
        form: g.Type.cast(value, anyText),
        integer: g.Logic.when(
          g.Text.matches(value, bigintForm),
          (count) => g.Type.cast(count, g.int8),
          0n,
        ),
        name,
        package: pkg,
        path,
        start,
      });
  })
  .rule((r) => {
    const { kind, package: pkg, path, start } = g.v(Node, "bound");
    const { form, name, value } = g.v(CountDefault, "default");

    return r
      .match(Node, { kind, package: pkg, path, start })
      .match(CountDefault, { form, kind, name, value })
      .where(r.not(writtenCounts, { name, package: pkg, path, start }))
      .find({ form, integer: value, name, package: pkg, path, start });
  });

/**
 * Each bound's least count, where it has a value, by its place: `least`, its form, and
 * `leastValue`, its integer.
 */
export const leastCounts = g.query(QtiBase).rule((r) => {
  const { form, integer, package: pkg, path, start } = g.v(countValues, "count");
  const { minName } = g.v(countBounds, "bound");

  return r
    .match(countBounds, { minName, package: pkg, path, start })
    .match(countValues, { form, integer, name: minName, package: pkg, path, start })
    .find({ least: form, leastValue: integer, package: pkg, path, start });
});

/**
 * Each bound's most count, where it has a value, by its place, as {@link leastCounts} is the
 * least's.
 */
export const mostCounts = g.query(QtiBase).rule((r) => {
  const { form, integer, package: pkg, path, start } = g.v(countValues, "count");
  const { maxName } = g.v(countBounds, "bound");

  return r
    .match(countBounds, { maxName, package: pkg, path, start })
    .match(countValues, { form, integer, name: maxName, package: pkg, path, start })
    .find({ most: form, mostValue: integer, package: pkg, path, start });
});

/**
 * {@link countBounds} as a relation of `Qti`.
 */
export const CountBound = g.derived("CountBound", countBounds);

/**
 * {@link leastCounts} as a relation of `Qti`.
 */
export const LeastCount = g.derived("LeastCount", leastCounts);

/**
 * {@link mostCounts} as a relation of `Qti`.
 */
export const MostCount = g.derived("MostCount", mostCounts);

/**
 * The derived relations of the counts, each carrying its own name.
 */
export const countRelations = [CountBound, LeastCount, MostCount] as const;
