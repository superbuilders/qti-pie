/**
 * Admission's judgement of a package's own facts by the stored level's laws: every law of
 * `#pantry/import/fact-laws.generated.ts`, the laws grizzle's `lawsOf(QtiStored)` lists that a
 * package's own rows decide (`#pantry/import/fact-laws.derive.ts` says which), each relation's
 * primary key, each key statement and each containment that keeps a row's package among them, is
 * judged over the facts admission extracted. Admission so refuses a package these laws refuse,
 * under the law the database would name and by its identity there, and the database never meets
 * one. The table is derived from the one list the database installs, never listed by hand, and
 * read as data, so no process that admits a package, no admission worker among them, loads
 * grizzle's compiler.
 *
 * The rows the write adds after admission, the `ItemRefTrait` rows of the package's foreign item
 * refs, are the database's alone: the traits level's laws judge them at COMMIT.
 *
 * A batch's write unions its packages' facts, each judged here alone: every key judged holds
 * `package`, so no two packages' facts collide under one, and the keys of none (a text's `Content`,
 * by its digest) meet only facts equal value for value, which a write reads as one fact.
 *
 * @module
 */
import { tupleKey } from "#pantry/grammar/closed.ts";
import type { FactLaw } from "#pantry/import/fact-laws.derive.ts";
import { factLaws } from "#pantry/import/fact-laws.generated.ts";
import type { Insert, WrittenRelation } from "#pantry/import/extract.ts";

/**
 * One law a package's facts break: the law's name, as the database's refusal names it (its catalog
 * entry's, the law table's name, `#pantry/vocab/laws.ts`), and its identity there; the relation and
 * document of the row that breaks it, the row's fields on the law's side and their values' texts;
 * and what the law asks that the facts lack.
 */
export interface LawBreach {
  readonly id: string;
  readonly law: string;
  readonly missing: string;
  readonly path: string;
  readonly relation: WrittenRelation;
  readonly terms: readonly string[];
  readonly values: readonly string[];
}

/**
 * Spell a field's value as the text a projection's key is made of: a text as itself, a natural as
 * its digits, a digest (a package's name, grizzle's `Sha256`, its bytes) as its hex, a truth value
 * as its word, a double as JavaScript's shortest round-trip spelling (`0` for both zeros and `NaN`
 * for every NaN, which PostgreSQL's `float8` equality holds equal). A written row holds host
 * values, a closed id its handle, a text, and every field of a written relation is of one of these
 * carriers, so two values the database holds equal spell alike and two it holds unequal spell
 * apart; `tupleKey` joins them injectively.
 *
 * @param relation - The value's relation, for the defect's message.
 * @param term - The value's field, for the defect's message.
 * @param value - The value.
 * @returns Its text.
 * @throws {Error} A value of another carrier: a field this module cannot compare, a defect of its
 *   spelling, never a verdict.
 */
const valueText = (relation: string, term: string, value: unknown): string => {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "bigint" || typeof value === "boolean" || typeof value === "number") {
    return String(value);
  }

  if (value instanceof Uint8Array) {
    return value.toHex();
  }

  throw new Error(
    `admission judges a stored law over ${relation}.${term}, which holds ${typeof value}, neither a text, a natural, a digest, a truth value nor a double: spell its carrier in valueText`,
  );
};

/**
 * A row's values on fields, each spelled by {@link valueText}.
 *
 * @param relation - The row's relation.
 * @param row - The row.
 * @param terms - The fields.
 * @returns The texts, in the fields' order.
 */
const valuesOf = (relation: string, row: object, terms: readonly string[]): readonly string[] =>
  terms.map((term) =>
    valueText(relation, term, Object.hasOwn(row, term) ? Reflect.get(row, term) : undefined),
  );

/**
 * The texts of every field of a row, by field name: the row's identity, two rows one fact exactly
 * when theirs are one.
 *
 * @param relation - The row's relation.
 * @param row - The row.
 * @returns Its identity.
 */
const factOf = (relation: string, row: object): string => {
  const fields = Object.keys(row).toSorted();

  return tupleKey([...fields, ...valuesOf(relation, row, fields)]);
};

/**
 * A row's document path, where it has one.
 *
 * @param row - The row.
 * @returns Its path, or the empty text.
 */
const pathOf = (row: object): string => {
  const path: unknown = Object.hasOwn(row, "path") ? Reflect.get(row, "path") : undefined;

  return typeof path === "string" ? path : "";
};

/**
 * Judge one law over a batch's facts. A key is broken by two facts at one key that differ in some
 * field: a write reads its rows as a set of facts, so a row repeated value for value is one fact
 * and breaks no key.
 *
 * @param insert - The facts.
 * @param judged - The law.
 * @returns Each row that breaks it.
 */
const breachesOf = (insert: Insert, judged: FactLaw): readonly LawBreach[] => {
  const { id, law } = judged;
  if (judged.kind === "key") {
    const { relation, terms } = judged.side;
    const seen = new Map<string, object>();

    return insert[relation].flatMap((row) => {
      const values = valuesOf(relation, row, terms);
      const key = tupleKey(values);
      const first = seen.get(key);
      if (first === undefined) {
        seen.set(key, row);

        return [];
      }

      return factOf(relation, first) === factOf(relation, row)
        ? []
        : [
            {
              id,
              law,
              missing: `no two ${relation} facts at (${terms.join(", ")}) = (${values.join(", ")}), where this one repeats another`,
              path: pathOf(row),
              relation,
              terms,
              values,
            },
          ];
    });
  }

  const { left, right } = judged;
  const held = new Set(
    insert[right.relation].map((row) => tupleKey(valuesOf(right.relation, row, right.terms))),
  );

  return insert[left.relation].flatMap((row) => {
    const values = valuesOf(left.relation, row, left.terms);

    return held.has(tupleKey(values))
      ? []
      : [
          {
            id,
            law,
            missing: `a ${right.relation} at (${right.terms.join(", ")}) = (${values.join(", ")})`,
            path: pathOf(row),
            relation: left.relation,
            terms: left.terms,
            values,
          },
        ];
  });
};

/**
 * Judge a batch's facts by every stored law a package's own rows decide.
 *
 * @param insert - The facts admission extracted.
 * @returns Each row that breaks a law, by law in `lawsOf`'s order; none for facts every such law
 *   holds of.
 */
export const lawBreachesOf = (insert: Insert): readonly LawBreach[] =>
  factLaws.flatMap((judged) => breachesOf(insert, judged));
