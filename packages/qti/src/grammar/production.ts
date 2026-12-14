/**
 * Production's grammar: the composition of `vocabularies` (`#qti/grammar/compose.ts`), read from
 * its stored data (`#qti/grammar/production.generated.json`, `#qti/grammar/stored.ts`) with
 * its views (`grammarOf` of `#qti/grammar/views.ts`), so loading it composes nothing and loads
 * no generator and no vocabulary. `#qti/grammar/production.test.ts` holds the stored data to
 * `composeFacts(vocabularies)`, and `#qti/grammar/production.load.test.ts` holds its load to its
 * budget.
 *
 * @module
 */
import stored from "#qti/grammar/production.generated.json" with { type: "json" };
import type { ComposedGrammar } from "#qti/grammar/compose.ts";
import { decodeStored } from "#qti/grammar/stored.ts";
import { grammarOf } from "#qti/grammar/views.ts";

/**
 * The composed grammar of production, every relation `install.ts` declares read from it.
 */
export const grammar: ComposedGrammar = grammarOf(decodeStored(stored));
