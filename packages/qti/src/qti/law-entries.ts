/**
 * Every law's catalog entry, declared where the law comes from: its name, the law as the law table
 * names it (`#qti/vocab/laws.ts`), and its source, the table's citation of the specification or the
 * design. A module files each constraint it states under its law ({@link declared}), so every
 * refusal names each law it breaks by the law its constraint is filed under
 * (`#qti/import/refusal.ts`).
 *
 * @module
 */
export * from "#qti/qti/law-entries.schema.ts"
