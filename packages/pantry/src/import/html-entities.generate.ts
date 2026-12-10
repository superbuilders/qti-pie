/**
 * Writes `#pantry/import/html-entities.generated.ts`: the WHATWG HTML named character references
 * that end in `;`, each name with the code points it stands for, read from the list's JSON form
 * (https://html.spec.whatwg.org/entities.json), which `pnpm` never fetches: the operator downloads
 * it once into `~/.cache/qti-pie/html-entities/entities.json`, and the generated module states the
 * file's SHA-256, so a regenerated table names the list it came from. Run with
 * `node src/import/html-entities.generate.ts` from pantry's directory.
 *
 * @module
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { Schema } from "effect";

/**
 * The list's source.
 */
const sourceUrl = "https://html.spec.whatwg.org/entities.json";

/**
 * Where the operator keeps the downloaded list.
 */
const input = path.join(homedir(), ".cache/qti-pie/html-entities/entities.json");

/**
 * The file the generator writes.
 */
const generatedFile = new URL("html-entities.generated.ts", import.meta.url);

/**
 * The list: each reference by its spelling, with the code points it stands for (and their
 * characters, unread).
 */
const EntityList = Schema.Record(
  Schema.String,
  Schema.Struct({ codepoints: Schema.Array(Schema.Number) }),
);

/**
 * Spell the module: one record from each name (no `&`, no `;`) to the code points it stands for,
 * sorted by name.
 *
 * @param bytes - The list's JSON bytes.
 * @returns The module's text.
 */
const moduleText = (bytes: Buffer): string => {
  const list = Schema.decodeUnknownSync(Schema.fromJsonString(EntityList))(bytes.toString("utf8"));
  const rows = Object.entries(list)
    .filter(([reference]) => reference.startsWith("&") && reference.endsWith(";"))
    .map(([reference, { codepoints }]) => [reference.slice(1, -1), codepoints] as const)
    .toSorted(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
    .map(([name, codepoints]) => `  ${JSON.stringify(name)}: [${codepoints.join(", ")}],`);
  const digest = createHash("sha256").update(bytes).digest("hex");

  return `/**
 * The HTML named character references that end in \`;\` (WHATWG HTML, "Named character
 * references"), each name, without its \`&\` and \`;\`, with the code points it stands for. Generated
 * by \`#pantry/import/html-entities.generate.ts\` from ${sourceUrl}, SHA-256
 * ${digest}; never edited by hand.
 *
 * @module
 */

/**
 * Each named reference's code points, by name.
 */
export const htmlEntityCodePoints: Readonly<Record<string, readonly number[]>> = {
${rows.join("\n")}
};
`;
};

if (import.meta.main) {
  writeFileSync(generatedFile, moduleText(readFileSync(input)));
}
