/**
 * The reference facts (design.md §(a), "References", Neon r2 A-1 and B-1): each stimulus and item
 * reference of a document with its kind and where its href resolves, and each packaged one, which
 * names a document of its own package. A TimeBack document is a one-document package, so its
 * references are external, and Timeback's `ReferenceTarget` resolves them by stored key.
 *
 * @module
 */















export * from "#qti/qti/references.schema.ts"
