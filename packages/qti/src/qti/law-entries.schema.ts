/**
 * Every law's catalog entry, declared where the law comes from: its name, the law as the law table
 * names it (`#qti/vocab/laws.ts`), and its source, the table's citation of the specification or the
 * design. A module files each constraint it states under its law ({@link declared}), so every
 * refusal names each law it breaks by the law its constraint is filed under
 * (`#qti/import/refusal.ts`).
 *
 * @module
 */
import type * as gSchema from "@bjornpagen/grizzle/schema";
import type { lawTable } from "#qti/vocab/laws.ts"

/**
 * A statement that states a law of its own: a constraint of the schema. Next files no entry on a
 * statement (v1's `g.law(entry, statement)` has no Next form), so the law a constraint states is
 * recorded here instead, by the constraint's name ({@link lawOfConstraint}).
 *
 * A constraint's name is its physical name in PostgreSQL, which keeps 63 bytes of a name, and
 * grizzle hashes, cuts or derives none (GZ0106 refuses a longer name). Every name of qti's and the
 * ledger chain's constraints follows grizzle's codemod rule (`scripts/codemod/law-names.ts` in
 * grizzle's N-CODEMOD workspace, which metis's ports follow too). The name is read off the
 * constraint, `From_a_b_in_To_c_d` for an inclusion and `R_a_b_key` for a key. Where it does not fit,
 * the target's attributes are dropped (`From_a_b_in_To`), then the source's (`From_in_To`, `R_key`),
 * then every word of its relations is cut to the most letters that fit (`OperanLitera_in_CustomOperatOperan`).
 * A repeated name is numbered `_2`, `_3`. The renames of the v1 names past 63 bytes are grizzle's list,
 * `law-renames-LEDGER-NEXT.tsv` in that workspace's `out/`.
 *
 * "Fits" means every name grizzle derives from the constraint's name fits, as well as the name itself:
 * - a key names its UNIQUE index `<Relation>__<name>__key` (GZ0112);
 * - an inclusion between plain sides of insert-only relations names its parent's UNIQUE
 *   `<Parent>__<name>__key` when its target holds a key without being one.
 *
 * So a name is held to 56 bytes less its relation's name wherever one of these applies. `#ledger/law-names.test.ts`
 * checks every name of both installations against all three bounds, and that no name is used twice
 * in one installation.
 */
export type LawStatement = gSchema.Constraint

/**
 * The law of the law table (`#qti/vocab/laws.ts`) each constraint a module files through
 * {@link declared} states, by the constraint's name, its id in a refusal grizzle reports: what a
 * refusal's reader names the broken law by (`#qti/import/refusal.ts`).
 */
export const lawOfConstraint = new Map<string, keyof typeof lawTable>()

/**
 * The statements a module files under one law, each recorded as stating that law
 * ({@link lawOfConstraint}).
 *
 * @param name - The law's name, its row of the law table.
 * @param statements - The statements that state it, each a constraint ({@link LawStatement}).
 * @returns The statements, as given.
 */
export const declared = <S extends LawStatement>(
  name: keyof typeof lawTable,
  statements: readonly S[],
): readonly S[] => {
  for (const statement of statements) {
    lawOfConstraint.set(statement.decl.name, name)
  }

  return statements
}
