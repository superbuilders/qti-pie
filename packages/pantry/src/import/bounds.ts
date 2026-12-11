/**
 * The byte bounds of the schema's text fields judged in the host (design T, QTI-service's e01-8):
 * every text a package's rows state is held to the bound its field's declaration states
 * (`boundedText` of `#pantry/qti/limits.ts`), before any SQL, so a text past one is refused at
 * admission under `key-text-bound`, naming its relation, field and bound, and a census that admits
 * without a database sees it as the write would.
 *
 * @module
 */
import { Option } from "effect";
import type { Insert } from "#pantry/import/extract.ts";
import { writtenRelations } from "#pantry/import/extract.ts";
import { textBoundOf } from "#pantry/qti/limits.ts";
import { Qti } from "#pantry/qti/schema.ts";

/**
 * A text past its field's bound: the relation and field, the row's document where the row names one
 * (`path`), the bound and the text's UTF-8 bytes.
 */
export interface BoundBreach {
  readonly bound: number;
  readonly bytes: number;
  readonly field: string;
  readonly path: Option.Option<string>;
  readonly relation: string;
}

/**
 * Each written relation's bounded fields with their bounds, read once from the declarations.
 */
const boundedFields: ReadonlyMap<string, readonly (readonly [string, number])[]> = new Map(
  writtenRelations.map((name) => [
    name,
    Object.entries<object>(Qti.relations[name].fields).flatMap(([field, descriptor]) =>
      Option.toArray(Option.map(textBoundOf(descriptor), (bound) => [field, bound] as const)),
    ),
  ]),
);

/**
 * The UTF-8 encoder a text's bytes are counted by, as PostgreSQL's `octet_length` counts them.
 */
const utf8 = new TextEncoder();

/**
 * Every text of a package's rows past its field's declared bound, in the rows' order. A text of
 * at most `bound / 3` UTF-16 code units is within it unread: no code unit takes more than three
 * UTF-8 bytes.
 *
 * @param insert - The package's rows.
 * @returns The breaches, none where every text is within its bound.
 */
export const boundBreachesOf = (insert: Insert): readonly BoundBreach[] => {
  const breaches: BoundBreach[] = [];
  for (const relation of writtenRelations) {
    const fields = boundedFields.get(relation) ?? [];
    if (fields.length === 0) {
      continue;
    }

    const rows: readonly Readonly<Record<string, unknown>>[] = insert[relation];
    for (const row of rows) {
      for (const [field, bound] of fields) {
        const value = row[field];
        if (typeof value !== "string" || value.length * 3 <= bound) {
          continue;
        }

        const bytes = utf8.encode(value).length;
        if (bytes > bound) {
          const path = row["path"];
          breaches.push({
            bound,
            bytes,
            field,
            path: typeof path === "string" ? Option.some(path) : Option.none(),
            relation,
          });
        }
      }
    }
  }

  return breaches;
};
