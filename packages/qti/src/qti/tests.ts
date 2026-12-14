/**
 * The test facts (design.md §(a), "Test facts"): a test's root, every scope-owning element with
 * its one role, its parts ordered from 0, its sections and their nesting, its packaged members in
 * delivery order from 0, its time limits, attempts, late submission and item session controls, and
 * the test-local rules it breaks where the runtime does not deliver it.
 *
 * @module
 */





























































import { testLawsByName } from "#qti/qti/tests.schema.ts"
export * from "#qti/qti/tests.schema.ts"

/**
 * Every law of this module, in one list.
 */
export const testLaws = Object.values(testLawsByName).flat();
