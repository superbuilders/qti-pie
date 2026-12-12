/**
 * Admission's judgement of a package's own facts by the stored level's laws (`storedLawsByName` of
 * `#pantry/qti/stored.ts`), the one list the schema states: every key and every containment whose
 * sides are written relations projected onto fields, and whose containment keeps a row's package,
 * is judged over the facts admission extracted, so admission refuses a package these laws refuse
 * and the database never meets one.
 *
 * A law is judged here only where a package's own rows decide it: a key whose fields hold
 * `package`, and a containment whose source's `package` is its target's `package`. A law that
 * reads another package's rows (a test member's item, a foreign read's declaration), a stored
 * text's digest, a selection, a predecessor term (`pred`), a derived or closed relation, or a row
 * check is the database's alone: a package's rows cannot decide it. So are the rows the write adds
 * after admission, the `ItemRefTrait` rows of the package's foreign item refs, which the traits
 * level's laws judge at COMMIT.
 *
 * @module
 */
import { Array as Arr, Option, Predicate } from "effect";
import { tupleKey } from "#pantry/grammar/closed.ts";
import { writtenRelations } from "#pantry/import/extract.ts";
import type { Insert, WrittenRelation } from "#pantry/import/extract.ts";
import { storedLawsByName } from "#pantry/qti/stored.ts";

/**
 * A law side as admission judges it: a written relation's rows projected onto fields.
 */
interface Projection {
  readonly relation: WrittenRelation;
  readonly terms: readonly string[];
}

/**
 * A law admission judges: a key over one projection, or a containment of one in another.
 */
type Judged =
  | { readonly kind: "key"; readonly law: string; readonly side: Projection }
  | {
      readonly kind: "contained";
      readonly law: string;
      readonly left: Projection;
      readonly right: Projection;
    };

/**
 * One law a package's facts break: the law's name in the law table (`#pantry/vocab/laws.ts`), the
 * relation and document of the row that breaks it, the row's fields on the law's side, and what the
 * law asks that the facts lack.
 */
export interface LawBreach {
  readonly law: string;
  readonly missing: string;
  readonly path: string;
  readonly relation: WrittenRelation;
  readonly terms: readonly string[];
  readonly values: readonly string[];
}

/**
 * Whether a name is a written relation's.
 *
 * @param name - The name.
 * @returns Whether admission writes rows of it.
 */
const isWritten = (name: string): name is WrittenRelation =>
  writtenRelations.some((written) => written === name);

/**
 * Read a law side as a projection of a written relation onto plain fields, none for any other side.
 *
 * @param side - The side, as the statement holds it.
 * @returns The projection, or none.
 */
const projectionOf = (side: unknown): Option.Option<Projection> => {
  if (!Predicate.hasProperty(side, "source") || !Predicate.hasProperty(side, "terms")) {
    return Option.none();
  }

  const { source, terms } = side;
  if (
    !Predicate.hasProperty(source, "name") ||
    !Predicate.isString(source.name) ||
    !isWritten(source.name) ||
    !Arr.isArray(terms) ||
    !terms.every(Predicate.isString)
  ) {
    return Option.none();
  }

  return Option.some({ relation: source.name, terms });
};

/**
 * Read a stored law as one admission judges, none for one a package's own rows cannot decide.
 *
 * @param law - The name the law is stated under.
 * @param statement - The law, as `storedLawsByName` states it.
 * @returns The judged law, or none.
 */
const judgedOf = (law: string, statement: unknown): Option.Option<Judged> => {
  if (!Predicate.hasProperty(statement, "kind")) {
    return Option.none();
  }

  if (statement.kind === "key" && Predicate.hasProperty(statement, "side")) {
    return Option.flatMap(projectionOf(statement.side), (side) =>
      side.terms.includes("package")
        ? Option.some<Judged>({ kind: "key", law, side })
        : Option.none(),
    );
  }

  if (
    statement.kind === "contained" &&
    Predicate.hasProperty(statement, "left") &&
    Predicate.hasProperty(statement, "right")
  ) {
    return Option.flatMap(
      Option.all({ left: projectionOf(statement.left), right: projectionOf(statement.right) }),
      ({ left, right }) => {
        const at = left.terms.indexOf("package");

        return at >= 0 && right.terms[at] === "package"
          ? Option.some<Judged>({ kind: "contained", law, left, right })
          : Option.none();
      },
    );
  }

  return Option.none();
};

/**
 * The laws admission judges, read once from `storedLawsByName`.
 */
const judgedLaws: readonly Judged[] = Object.entries(storedLawsByName).flatMap(
  ([law, statements]: readonly [string, readonly unknown[]]) =>
    statements.flatMap((statement) => Option.toArray(judgedOf(law, statement))),
);

/**
 * Spell a field's value as the text a projection's key is made of: a text as itself, a natural as
 * its digits, a digest (a package's name, grizzle's `Sha256`, its bytes) as its hex. grizzle holds
 * a law's sides to one carrier per field, and every field a judged law reads is one of these three,
 * so two values the database holds equal spell alike and two it holds unequal spell apart;
 * `tupleKey` joins them injectively.
 *
 * @param relation - The value's relation, for the defect's message.
 * @param term - The value's field, for the defect's message.
 * @param value - The value.
 * @returns Its text.
 * @throws {Error} A field of another carrier, or one the row lacks: a judged law this module cannot
 *   compare, a defect of its selection, never a verdict.
 */
const valueText = (relation: string, term: string, value: unknown): string => {
  if (Predicate.isString(value)) {
    return value;
  }

  if (Predicate.isBigInt(value)) {
    return value.toString();
  }

  if (value instanceof Uint8Array) {
    return value.toHex();
  }

  throw new Error(
    `admission judges a stored law over ${relation}.${term}, which holds ${typeof value}, neither a text, a natural nor a digest: exclude the law in judgedOf or compare its carrier`,
  );
};

/**
 * A row's values on a projection's fields.
 *
 * @param relation - The row's relation.
 * @param row - The row.
 * @param terms - The fields.
 * @returns The values' texts, in the fields' order.
 */
const valuesOf = (relation: string, row: object, terms: readonly string[]): readonly string[] =>
  terms.map((term) =>
    valueText(relation, term, Object.hasOwn(row, term) ? Reflect.get(row, term) : undefined),
  );

/**
 * A row's document path, where it has one.
 *
 * @param row - The row.
 * @returns Its path, or the empty text.
 */
const pathOf = (row: object): string =>
  Predicate.hasProperty(row, "path") && Predicate.isString(row.path) ? row.path : "";

/**
 * Judge one law over a batch's facts.
 *
 * @param insert - The facts.
 * @param judged - The law.
 * @returns Each row that breaks it.
 */
const breachesOf = (insert: Insert, judged: Judged): readonly LawBreach[] => {
  if (judged.kind === "key") {
    const { relation, terms } = judged.side;
    const seen = new Set<string>();

    return insert[relation].flatMap((row) => {
      const values = valuesOf(relation, row, terms);
      const key = tupleKey(values);
      if (!seen.has(key)) {
        seen.add(key);

        return [];
      }

      return [
        {
          law: judged.law,
          missing: `no two ${relation} facts of a document at (${terms.join(", ")}), where this one repeats another`,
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
            law: judged.law,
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
 * @returns Each row that breaks a law, by law in `storedLaws`' order; none for facts every such law
 *   holds of.
 */
export const lawBreachesOf = (insert: Insert): readonly LawBreach[] =>
  judgedLaws.flatMap((judged) => breachesOf(insert, judged));
