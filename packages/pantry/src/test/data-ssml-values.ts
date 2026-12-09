/**
 * The `data-ssml` values `qti/data-ssml.db.test.ts` imports, with PostgreSQL as the judge.
 */

/**
 * Each case's `data-ssml` value as the attribute writes it, a `sub` whose `alias` decodes to a
 * string the store cannot hold.
 */
export const unholdableDataSsml = [
  ["U+0000", String.raw`{"sub":{"alias":"\u0000"}}`],
  ["a lone high surrogate", String.raw`{"sub":{"alias":"\uD800"}}`],
] as const;
