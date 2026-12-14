/**
 * A package as design T stores it (design.md §(a), "Pantry `Qti`"): its name, the canonical text of
 * each document stored once under its digest, each document a name pointing at a text, its media
 * entries, the media its documents reference, and the manifest of a multi-document package. The
 * markup is judged by the host's admission before any row is written; the database holds the keys
 * and the references among these facts.
 *
 * @module
 */
































import { packageLawsByName } from "#qti/qti/package.schema.ts"
export * from "#qti/qti/package.schema.ts"

/**
 * Every law of this module, in one list.
 */
export const packageLaws = Object.values(packageLawsByName).flat();
