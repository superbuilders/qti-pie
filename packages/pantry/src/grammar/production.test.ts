/**
 * Production's stored composition (`#pantry/grammar/production.generated.json`) is
 * `composeFacts(vocabularies)` (`#pantry/grammar/compose.ts`), the generators run afresh over the
 * vocabulary inventory: the committed text is the encoding of a fresh composition byte for byte,
 * the decoder gives back data that encodes to that text, and the stored grammar's views answer as a
 * fresh composition's do on every admitted child. A failure here after an edit to a vocabulary or a
 * generator is a stale file: run `pnpm --filter @qti-pie/pantry run generate:grammar`.
 */
import { readFileSync } from "node:fs";
import { assert, describe, it } from "@effect/vitest";
import { Option, Result } from "effect";
import { compose, vocabularies } from "#pantry/grammar/compose.ts";
import { generatedFile, storedText } from "#pantry/grammar/production.generate.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { decodeStored, encodeStored } from "#pantry/grammar/stored.ts";

/**
 * The committed stored text.
 */
const committed = readFileSync(generatedFile, "utf8");

/**
 * The repair a stale file's failure names.
 */
const regenerate =
  "The stored composition is stale: run pnpm --filter @qti-pie/pantry run generate:grammar and commit src/grammar/production.generated.json.";

describe("production's stored composition", () => {
  it("is the encoding of a fresh composition of the vocabularies, byte for byte", () => {
    const fresh = Result.getOrThrow(storedText());

    assert.isTrue(fresh === committed, regenerate);
  });

  it("decodes to data that encodes back to the committed text", () => {
    const decoded: unknown = JSON.parse(committed);

    assert.isTrue(encodeStored(decodeStored(decoded)) === committed, regenerate);
  });

  it("answers admission, its sources, name resolution and the declared types as a fresh composition does", () => {
    const fresh = Result.getOrThrow(compose(vocabularies));
    const spelled = (value: unknown) => JSON.stringify(value);
    const differing: string[] = [];
    const compare = (what: string, stored: unknown, composed: unknown) => {
      if (spelled(stored) !== spelled(composed)) {
        differing.push(`${what}: stored ${spelled(stored)}, composed ${spelled(composed)}`);
      }
    };
    const families = Map.groupBy(fresh.content.contentModelOf.rows, ({ admission }) => admission);
    let checked = 0;
    for (const { child, map, position } of fresh.content.admissionIn.rows) {
      for (const { parent } of families.get(map) ?? []) {
        const key = { child, parent };
        compare(
          `admission ${spelled(key)}`,
          grammar.admission.lookup(key),
          fresh.admission.lookup(key),
        );
        compare(
          `source ${spelled(key)}`,
          grammar.admission.sourceOf(key),
          fresh.admission.sourceOf(key),
        );
        compare(
          `position source ${parent} ${position}`,
          grammar.content.sourceOf({ parent, position }),
          fresh.content.sourceOf({ parent, position }),
        );
        compare(
          `shared positions ${spelled(key)}`,
          grammar.content.sharedPositions({ kind: child, parent }),
          fresh.content.sharedPositions({ kind: child, parent }),
        );
        for (const { local, namespace } of Option.toArray(
          fresh.kinds.elementName.lookup({ kind: child }),
        )) {
          compare(
            `resolve ${namespace} ${local} under ${parent}`,
            grammar.kinds.resolve(namespace, local, parent),
            fresh.kinds.resolve(namespace, local, parent),
          );
        }
        checked += 1;
      }
    }
    for (const kind of fresh.kinds.nodeKind.handles) {
      compare(
        `declared type of ${kind}`,
        grammar.xsi.declaredType(kind),
        fresh.xsi.declaredType(kind),
      );
    }

    assert.isAbove(checked, 0, "the composition admits no child, so nothing was compared");
    assert.deepStrictEqual(differing.slice(0, 20), []);
  });
});
