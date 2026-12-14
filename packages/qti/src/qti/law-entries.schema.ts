import type { lawTable } from "#qti/vocab/laws.ts"
import type { LawStatement, Filed } from "./law-entries.ts"

/**
 * The statements a module files under one law, each declaring that law's entry.
 *
 * @param name - The law's name, its row of the law table.
 * @param statements - The statements that state it, each one a law states ({@link LawStatement}).
 * @returns The statements, each with the law's entry.
 */
export const declared = <S extends LawStatement>(
  name: keyof typeof lawTable,
  statements: readonly Filed<S>[],
): readonly S[] => statements.map((statement) => statement);
