/**
 * The stored level of `Qti`, design T (design.md §(a)): every roster and closed relation
 * (`#qti/qti/rosters.ts`), a package's stored texts, documents and media
 * (`#qti/qti/package.ts`), and the facts other parts of the system read, each keyed by its
 * document and its element's position, with the keys and containments among them. No relation of it
 * is derived; the level over it (`#qti/qti/schema.ts`) holds the item-trait laws, the only rules
 * over queries.
 *
 * No relation is `mutable`: a package is published whole in one transaction and never changed or
 * removed, so its name is one revision forever. An application that adds laws or relations of its
 * own stacks its level over `Qti` with grizzle's `schema.extend`.
 *
 * @module
 */


















export * from "#qti/qti/stored.schema.ts"
