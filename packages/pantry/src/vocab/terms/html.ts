/**
 * The terms of HTML content the schema's views read (`#pantry/qti/names.ts`). Loading this module
 * builds no relation of the schema.
 */
import type { Kind } from "#pantry/grammar/compose.ts";

/**
 * The kinds of the table cells, whose `headers` reading `cell-headers` reads.
 */
export const cellKinds = ["td", "th"] as const satisfies readonly Kind[];
