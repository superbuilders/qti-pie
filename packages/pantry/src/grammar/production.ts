/**
 * Production's grammar: the composition of `vocabularies` (`#pantry/grammar/compose.ts`), read from
 * its stored data (`#pantry/grammar/production.generated.json`, `#pantry/grammar/stored.ts`) with
 * its views (`grammarOf` of `#pantry/grammar/views.ts`), so loading it composes nothing and loads
 * no generator and no vocabulary. `#pantry/grammar/production.test.ts` holds the stored data to
 * `composeFacts(vocabularies)`, and `#pantry/grammar/production.load.test.ts` holds its load to its
 * budget.
 *
 * @module
 */
import stored from "#pantry/grammar/production.generated.json" with { type: "json" };
import type { ComposedGrammar } from "#pantry/grammar/compose.ts";
import { decodeStored } from "#pantry/grammar/stored.ts";
import { grammarOf } from "#pantry/grammar/views.ts";

/**
 * The composed grammar of production, every relation `install.ts` declares read from it.
 */
export const grammar: ComposedGrammar = grammarOf(decodeStored(stored));
