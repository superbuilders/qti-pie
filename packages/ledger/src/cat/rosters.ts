/**
 * CAT 1.0's rosters in the ledger (docs/cat/resources.md, "ledger: rosters"): closed relations,
 * each term spelled as its source spells it. `View`, `BaseType` and `Cardinality` are pantry's, the
 * IM's vocabularies being QTI's (IM §7.3.1, §7.3.2, §7.3.7).
 *
 * @module
 */








import { catSessionEndByTerms, catSectionEndByTerms, catOutcomeIgnoreCauseTerms } from "#ledger/cat/rosters.schema.ts"
export * from "#ledger/cat/rosters.schema.ts"













/**
 * A `CatSectionEndBy` term.
 */
export type CatSectionEndByTerm = (typeof catSectionEndByTerms)[number];





/**
 * A `CatSessionEndBy` term.
 */
export type CatSessionEndByTerm = (typeof catSessionEndByTerms)[number];





/**
 * A `CatOutcomeIgnoreCause` term.
 */
export type CatOutcomeIgnoreCauseTerm = (typeof catOutcomeIgnoreCauseTerms)[number];




