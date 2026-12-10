/**
 * Every law's catalog entry, declared where the law comes from (grizzle's `law`): its name, the
 * law as the law table names it (`#pantry/vocab/laws.ts`), and its source, the table's citation of
 * the specification or the design. A statement declares the entry of every law it states, a
 * relation its primary key's, a generated field its own law's, a text type its pattern law's, and
 * the contract `natural` its own law's (`#pantry/grammar/install.ts` `natural`), each by its entry
 * (`#pantry/vocab/laws.ts` `entryOf`), so every refusal names each law it breaks by the entry the
 * law carries (`#pantry/import/refusal.ts`).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { entryOf } from "#pantry/vocab/laws.ts";
import type { lawTable } from "#pantry/vocab/laws.ts";

/**
 * A statement that states a law of its own, which `g.law` files under an entry: any statement but a
 * `mutable`, a `race` and a unit, whose law is its seal's (`g.law(entry, g.unit.sealed(...))`).
 */
type LawStatement = Exclude<
  g.Statement,
  g.Mutable<unknown> | g.Race<unknown> | g.Unit<string, unknown, boolean>
>;

/**
 * A statement `S` as `g.law` takes it, which it holds to state a law of its own, read off `g.law`'s
 * own parameter so a module's statements keep their own types through {@link declared}.
 */
type Filed<S extends LawStatement> = Parameters<typeof g.law<string, S>>[1];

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
): readonly S[] => statements.map((statement) => g.law<string, S>(entryOf(name), statement));
