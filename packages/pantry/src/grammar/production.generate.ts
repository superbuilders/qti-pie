/**
 * Writes `#pantry/grammar/production.generated.json`: production's composition,
 * `composeFacts(vocabularies)`, as its stored text (`#pantry/grammar/stored.ts`), which
 * `#pantry/grammar/production.ts` reads so no process composes it.
 * `#pantry/grammar/production.test.ts` holds the committed file to the composition; after an edit
 * to a vocabulary or a generator, run `pnpm --filter @qti-pie/pantry run generate:grammar`.
 *
 * @module
 */
import { writeFileSync } from "node:fs";
import { Effect, Result } from "effect";
import { composeFacts, vocabularies } from "#pantry/grammar/compose.ts";
import { encodeStored } from "#pantry/grammar/stored.ts";

/**
 * The file the generator writes.
 */
export const generatedFile = new URL("production.generated.json", import.meta.url);

/**
 * Compose production's vocabularies and spell their data as the stored text.
 *
 * @returns The text, or the first generator's refusal.
 */
export const storedText = () => Result.map(composeFacts(vocabularies), encodeStored);

const program = Effect.gen(function* generate() {
  const text = yield* Effect.fromResult(storedText());
  writeFileSync(generatedFile, text);
});

if (import.meta.main) {
  await Effect.runPromise(program);
}
