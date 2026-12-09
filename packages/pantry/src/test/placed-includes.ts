/**
 * The include law the host judge leaves to the database, restated over the import's rows: the query
 * `PlacedIncludePath`, whose containment into `SiteTarget` is "Include target" for an href naming
 * an entry (`#pantry/qti/overlay-queries/tests.ts`). A rule over a query is PostgreSQL's alone
 * (`#pantry/test/host-judge.ts`), so a test of the import's rows reads these, as
 * `catalog-assembly.test.ts` restates "Catalog reference".
 */
import type * as g from "@bjornpagen/grizzle";
import { assert } from "@effect/vitest";
import { Predicate } from "effect";
import { collapse } from "#pantry/grammar/domains.ts";
import { fallbackKind, includeKind } from "#pantry/grammar/include.ts";
import { includeParentKinds } from "#pantry/grammar/install.ts";
import { keyTextOf } from "#pantry/import/key-text.ts";
import type { Qti } from "#pantry/qti/schema.ts";
import type { HeldRow } from "#pantry/test/host-judge.ts";

/**
 * Read a row's field that holds a text, a position or a flag.
 *
 * @param row - The row.
 * @param field - The field.
 * @returns Its value.
 */
const at = (row: HeldRow, field: string): bigint | boolean | string => {
  const value = row[field];

  return Predicate.isString(value) || Predicate.isBigInt(value) || Predicate.isBoolean(value)
    ? value
    : assert.fail(`the row holds no text, position or flag in ${field}: ${String(value)}`);
};

/**
 * The rows the restatements read, by relation, and an element's place as one text.
 *
 * @param rows - The import's rows as the database holds them.
 * @returns The rows of a relation, and a row's place, read at its own `start` or another field.
 */
const readerOf = (rows: g.PreviewRows<typeof Qti>) => {
  const view: ReadonlyMap<string, readonly HeldRow[]> = new Map(Object.entries(rows));

  return {
    placeOf: (row: HeldRow, start: string): string =>
      keyTextOf(String(at(row, "package")), String(at(row, "path")), String(at(row, start))),
    rowsOf: (relation: string): readonly HeldRow[] => view.get(relation) ?? [],
  };
};

/**
 * Each include an `xi:fallback` node's parent is, and each `SiteTarget`, by place.
 *
 * @param rows - The import's rows.
 * @returns The places.
 */
const placesOf = (rows: g.PreviewRows<typeof Qti>) => {
  const { placeOf, rowsOf } = readerOf(rows);

  return {
    fallbacks: new Set(
      rowsOf("Node")
        .filter((row) => at(row, "kind") === fallbackKind)
        .map((row) => placeOf(row, "parent")),
    ),
    targets: new Set(rowsOf("SiteTarget").map((row) => placeOf(row, "start"))),
  };
};

/**
 * Whether an include is one pantry reads, a site (`sites`, `#pantry/qti/overlay-queries/sites.ts`):
 * under a parent whose content model holds an explicit include particle, writing no `xpointer` and
 * no `parse` of `text`.
 *
 * @param rows - The import's rows.
 * @returns Whether the include at a place is read.
 */
const readIncludesOf = (rows: g.PreviewRows<typeof Qti>): ((place: string) => boolean) => {
  const { placeOf, rowsOf } = readerOf(rows);
  const parents: ReadonlySet<string> = new Set(includeParentKinds);
  const unread = new Set(
    rowsOf("Attribute")
      .filter(
        (row) =>
          at(row, "kind") === includeKind &&
          (at(row, "name") === "xpointer" ||
            (at(row, "name") === "parse" && collapse(String(at(row, "lexical"))) === "text")),
      )
      .map((row) => placeOf(row, "start")),
  );
  const read = new Set(
    rowsOf("Node")
      .filter(
        (row) => at(row, "kind") === includeKind && parents.has(String(at(row, "parentKind"))),
      )
      .map((row) => placeOf(row, "start"))
      .filter((place) => !unread.has(place)),
  );

  return (place) => read.has(place);
};

/**
 * Each site include's href path naming an entry, as the database derives its `SitePath` (its
 * `href` `ReferencePath` to a path an `Entry` holds), with whether it holds an `xi:fallback` and
 * whether a `SiteTarget` stands at its place.
 *
 * @param rows - The import's rows.
 * @returns The rows, with their fallbacks and targets.
 */
const entryIncludesOf = (rows: g.PreviewRows<typeof Qti>) => {
  const { placeOf, rowsOf } = readerOf(rows);
  const { fallbacks, targets } = placesOf(rows);
  const read = readIncludesOf(rows);
  const entries = new Set(
    rowsOf("Entry").map((row) => keyTextOf(String(at(row, "package")), String(at(row, "path")))),
  );

  return rowsOf("ReferencePath")
    .filter(
      (row) =>
        at(row, "name") === "href" &&
        at(row, "kind") === includeKind &&
        read(placeOf(row, "start")) &&
        entries.has(keyTextOf(String(at(row, "package")), String(at(row, "target")))),
    )
    .map((row) => ({
      fallback: fallbacks.has(placeOf(row, "start")),
      row,
      targeted: targets.has(placeOf(row, "start")),
    }));
};

/**
 * Restate "Include target"'s containment of `PlacedIncludePath` into `SiteTarget`: each include
 * naming an entry, holding no `xi:fallback`, that names no document, by its href's `ReferencePath`
 * row.
 *
 * @param rows - The import's rows.
 * @returns The rows that break the containment.
 */
export const includeTargetBreachesOf = (rows: g.PreviewRows<typeof Qti>): readonly HeldRow[] =>
  entryIncludesOf(rows).flatMap(({ fallback, row, targeted }) =>
    fallback || targeted ? [] : [row],
  );

/**
 * Restate "Include target" for a package: whether any include breaks it
 * ({@link includeTargetBreachesOf}).
 *
 * @param rows - The import's rows.
 * @returns Whether the containment breaks.
 */
export const breaksIncludeTarget = (rows: g.PreviewRows<typeof Qti>): boolean =>
  includeTargetBreachesOf(rows).length > 0;
