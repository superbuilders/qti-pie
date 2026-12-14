/**
 * The bytes a schema's stored rows hold, relation by relation, as PostgreSQL sizes each row's
 * datum (`pg_column_size`): a table's live rows, whole (`pg_column_size(t.*)`, header, null bitmap
 * and every column as stored, a value TOAST moved out of line counted where its row is, at its
 * compressed size), and each index's entries, one per live row its predicate admits, as the row of
 * its key and included columns (`pg_column_size(ROW(…))`). The measure is a function of the rows
 * alone, so the same rows give the same bytes in every run.
 *
 * A relation's pages (`pg_relation_size`, `pg_total_relation_size`) are refused as the measure:
 * they hold what the rows' arrival made of them, the fill of each heap page and each B-tree leaf
 * after the splits of one insertion order, dead rows a vacuum has not yet reclaimed, the free-space
 * and visibility maps autovacuum makes, and a TOAST table's chunks as and when each value was moved
 * there. Measured so, one commit's marginal bytes an item were 4,183 B in one run and 4,125 B in
 * the next, and its item's bytes 4,357 B against a budget of 4,303 B another run met.
 *
 * @module
 * @see {@link https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADMIN-DBSIZE | PostgreSQL, Database Object Size Functions}
 */
import { Effect } from "effect";

/**
 * One relation's stored bytes: a table's rows, or an index's entries.
 */
export interface RelationBytes {
  /**
   * The relation's bytes: its rows' datums, or its entries' key rows, summed.
   */
  readonly bytes: number;
  /**
   * The table or index.
   */
  readonly relation: string;
  /**
   * The table it is, or the table it indexes.
   */
  readonly table: string;
}

/**
 * A statement of the catalog's that writes the statement measuring every table and index of a
 * schema: one `SELECT` a relation, joined by `UNION ALL`, each answering `relation`, `table` and
 * `bytes`. An index's columns are its definition's own (`pg_get_indexdef` of each column, an
 * expression as written), and its predicate its own (`pg_get_expr(indpred)`).
 *
 * @param schema - The schema.
 * @returns The catalog's statement, answering one row whose `statement` is the measure's.
 */
const measureStatementOf = (schema: string) => `
SELECT string_agg(part, ' UNION ALL ' ORDER BY relation) AS statement FROM (
  SELECT c.relname AS relation,
         format('SELECT %L AS relation, %L AS "table", coalesce(sum(pg_column_size(t.*)), 0)::text AS bytes FROM %I.%I t',
                c.relname, c.relname, n.nspname, c.relname) AS part
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = ${quoted(schema)} AND c.relkind = 'r'
  UNION ALL
  SELECT ic.relname,
         format('SELECT %L AS relation, %L AS "table", coalesce(sum(pg_column_size(ROW(%s))), 0)::text AS bytes FROM %I.%I%s',
                ic.relname, tc.relname,
                (SELECT string_agg(pg_get_indexdef(x.indexrelid, k, false), ', ' ORDER BY k)
                   FROM generate_series(1, x.indnatts) k),
                n.nspname, tc.relname,
                CASE WHEN x.indpred IS NULL THEN '' ELSE ' WHERE ' || pg_get_expr(x.indpred, x.indrelid) END)
    FROM pg_index x
    JOIN pg_class ic ON ic.oid = x.indexrelid
    JOIN pg_class tc ON tc.oid = x.indrelid
    JOIN pg_namespace n ON n.oid = tc.relnamespace
   WHERE n.nspname = ${quoted(schema)}
) parts`;

/**
 * A string literal of SQL.
 *
 * @param text - The text.
 * @returns The literal.
 */
const quoted = (text: string): string => `'${text.replaceAll("'", "''")}'`;

/**
 * Measure every table and index of a schema by its stored rows (this module's measure).
 *
 * @param query - Runs a statement as a role that reads the schema's every table, answering its
 *   rows.
 * @param schema - The schema.
 * @returns Each relation's bytes, by the relation's name.
 */
export const storedBytesOf = <E, R>(
  query: <Row extends object>(statement: string) => Effect.Effect<readonly Row[], E, R>,
  schema: string,
) =>
  Effect.gen(function* storedBytes() {
    const [measure] = yield* query<{ readonly statement: string | null }>(
      measureStatementOf(schema),
    );
    const statement = measure?.statement ?? null;
    const rows =
      statement === null
        ? []
        : yield* query<{
            readonly bytes: string;
            readonly relation: string;
            readonly table: string;
          }>(statement);

    return new Map(
      rows.map(({ bytes, relation, table }): readonly [string, RelationBytes] => [
        relation,
        { bytes: Number(bytes), relation, table },
      ]),
    );
  });

/**
 * The bytes one measure holds more than another, relation by relation, the relations that grew
 * alone, largest first.
 *
 * @param before - The earlier measure.
 * @param after - The later measure.
 * @returns Each grown relation's added bytes.
 */
export const grownBy = (
  before: ReadonlyMap<string, RelationBytes>,
  after: ReadonlyMap<string, RelationBytes>,
): readonly RelationBytes[] =>
  [...after.values()]
    .map((now) => ({ ...now, bytes: now.bytes - (before.get(now.relation)?.bytes ?? 0) }))
    .filter(({ bytes }) => bytes !== 0)
    .toSorted(
      (left, right) => right.bytes - left.bytes || (left.relation < right.relation ? -1 : 1),
    );
