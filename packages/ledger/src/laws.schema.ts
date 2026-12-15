import type { LedgerLawName, Filed } from "#ledger/laws.ts";

/**
 * A declaration with its law's catalog entry, grizzle's `law` of the name and its source: a
 * statement, a relation (its primary key's law), a sealed unit, a domain or a text type (its
 * pattern's). A constraint's own name follows the one naming rule stated at
 * `@qti-pie/qti/qti/law-entries.schema.ts`, held by `#ledger/law-names.test.ts`.
 *
 * @param _name The law's name in {@link ledgerLaws}, which only the types read.
 * @param declaration The declaration the law comes from.
 * @returns The declaration's copy, carrying the entry (its source `ledgerLaws[name].source`), which the level declares
 *   and reads.
 */
export const named = <const S>(
  _name: LedgerLawName,
  declaration: Filed<S>,
): S => declaration;
