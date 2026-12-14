/**
 * The draw of a shuffling section's order (QTI 3.0.1 §5.98.1, `qti-ordering shuffle="true"`):
 * each member's rank, the HMAC-SHA256 of its item ref's identifier under its sitting's decision
 * seed, keyed as plate's digests are, so a sitting presents each section in an order of its own and
 * the same at every read of it. Test delivery's, not response processing's: the grader draws in
 * TypeScript (`@qti-pie/processing` processingSeed), and no grade reads a rank.
 *
 * @module
 */







export * from "#ledger/ordering.schema.ts"
