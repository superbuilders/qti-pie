/**
 * The stored laws admission judges a package's own facts by, derived from the one list the database
 * installs and refuses by: grizzle's `lawsOf(QtiStored)`, every law the schema states with the
 * identity a refusal names it by. Every relation's primary key, every key statement and every
 * containment whose sides are written relations projected onto plain fields, and whose containment
 * keeps a row's package, is one. `#pantry/import/fact-laws.generate.ts` writes them into
 * `#pantry/import/fact-laws.generated.ts`, which admission reads, so no process that admits a
 * package loads grizzle's compiler; `fact-laws.test.ts` holds the committed table to this
 * derivation, so a law the schema gains or loses fails the free suite until the table is written
 * again.
 *
 * A law is judged only where a package's own rows decide it: a key whose fields hold `package`, and
 * a containment whose source's `package` is its target's `package`, each over sides that select
 * nothing and read no predecessor term (`pred`). A law that reads another package's rows (a test
 * member's item, a foreign read's declaration), a stored text's digest, a selection, a predecessor
 * term, a closed relation, a row check, a field's domain, pattern or variant, a family, a tree, a
 * fold, a seal or a transition is the database's alone.
 *
 * @module
 */
import * as gCompile from "@bjornpagen/grizzle/compile";
import type * as g from "@bjornpagen/grizzle";
import { writtenRelations } from "#pantry/import/extract.ts";
import type { WrittenRelation } from "#pantry/import/extract.ts";
import { QtiStored } from "#pantry/qti/stored.ts";

/**
 * A law side as admission judges it: a written relation's rows projected onto fields.
 */
export interface FactSide {
  readonly relation: WrittenRelation;
  readonly terms: readonly string[];
}

/**
 * A law admission judges: its identity in the installation, the identity a refusal names it by;
 * its name, its catalog entry's (the law table's, `#pantry/vocab/laws.ts`); and what it states, a
 * key over one side, a primary key's among them, or a containment of one side in another.
 */
export type FactLaw =
  | { readonly id: string; readonly kind: "key"; readonly law: string; readonly side: FactSide }
  | {
      readonly id: string;
      readonly kind: "contained";
      readonly law: string;
      readonly left: FactSide;
      readonly right: FactSide;
    };

/**
 * Whether a name is a written relation's.
 *
 * @param name - The name.
 * @returns Whether admission writes rows of it.
 */
const isWritten = (name: string): name is WrittenRelation =>
  writtenRelations.some((written) => written === name);

/**
 * A written relation's rows projected onto plain fields, none for a relation admission does not
 * write.
 *
 * @param relation - The relation.
 * @param terms - The fields.
 * @returns The side, or none.
 */
const sideOver = (relation: string, terms: readonly string[]): FactSide | undefined =>
  isWritten(relation) ? { relation, terms } : undefined;

/**
 * A law side as a written relation's rows projected onto plain fields: none for a side that
 * selects rows, reads a predecessor term or reads a relation admission does not write.
 *
 * @param side - The side, as `lawsOf` states it.
 * @returns The side, or none.
 */
const sideOf = (side: g.LawSide): FactSide | undefined => {
  if (side.selection.conjuncts.length > 0) {
    return undefined;
  }

  const terms = side.terms.flatMap((term) => (term.kind === "field" ? [term.field] : []));

  return terms.length === side.terms.length ? sideOver(side.relation, terms) : undefined;
};

/**
 * A key over a side, judged where its fields hold `package`.
 *
 * @param stated - The law.
 * @param side - Its side, or none.
 * @returns The judged law, or none.
 */
const keyOver = (
  stated: g.IdentifiedLaw<g.OwnLaw>,
  side: FactSide | undefined,
): FactLaw | undefined =>
  side?.terms.includes("package") === true
    ? { id: stated.id, kind: "key", law: stated.law.entry.name, side }
    : undefined;

/**
 * Read a law of `lawsOf` as one admission judges, none for one a package's own rows cannot decide.
 * The switch names every kind of law grizzle states, so a kind it gains fails to compile here until
 * it is judged or given to the database.
 *
 * @param stated - The law, with its identity.
 * @returns The judged law, or none.
 */
const factLawOf = (stated: g.IdentifiedLaw<g.OwnLaw>): FactLaw | undefined => {
  const { law } = stated;
  switch (law.kind) {
    case "primaryKey": {
      return keyOver(stated, sideOver(law.relation, law.fields));
    }
    case "key": {
      return keyOver(stated, sideOf(law.side));
    }
    case "contained": {
      const left = sideOf(law.from);
      const right = sideOf(law.to);
      if (left === undefined || right === undefined) {
        return undefined;
      }

      const at = left.terms.indexOf("package");

      return at >= 0 && right.terms[at] === "package"
        ? { id: stated.id, kind: "contained", law: law.entry.name, left, right }
        : undefined;
    }
    case "check":
    case "coverage":
    case "domain":
    case "family":
    case "fold":
    case "pattern":
    case "sealed":
    case "transition":
    case "tree":
    case "variant": {
      return undefined;
    }
  }
};

/**
 * Derive the laws admission judges from `lawsOf(QtiStored)`, which compiles the schema.
 *
 * @returns Each judged law, in `lawsOf`'s order.
 */
export const derivedFactLaws = (): readonly FactLaw[] =>
  gCompile.lawsOf(QtiStored).flatMap((stated) => {
    const judged = factLawOf(stated);

    return judged === undefined ? [] : [judged];
  });
