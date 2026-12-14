import type * as g from "@bjornpagen/grizzle/schema"
import type { lawTable } from "#qti/vocab/laws.ts"

/**
 * A statement that states a law of its own: a constraint of the schema. Next files no entry on a
 * statement (v1's `g.law(entry, statement)` has no Next form), so the law a constraint states is
 * recorded here instead, by the constraint's name ({@link lawOfConstraint}).
 */
export type LawStatement = g.Constraint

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
