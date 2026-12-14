/**
 * Timeback's schema as its host code reads it: the relations, their attribute types and the laws
 * (`#qti-history/relations.schema.ts`, `#qti-history/laws.schema.ts`), the levels and their derived
 * relations (`#qti-history/schema.schema.ts`), and the bounds they share
 * (`#qti-history/bounds.schema.ts`). A schema module imports the schema modules themselves
 * (grizzle's GZ0010); host code reads them here.
 *
 * @module
 */
export * from "#qti-history/bounds.schema.ts";
export * from "#qti-history/laws.schema.ts";
export * from "#qti-history/relations.schema.ts";
export * from "#qti-history/schema.schema.ts";
