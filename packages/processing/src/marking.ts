/**
 * How an item's SCORE credits each response, the one reading its marks are made by (METIS-CARRY's
 * G60): a mark comes from the evaluation SCORE's value comes from, never from a rule of its own and
 * never from a rule that sets some other outcome (reading `score-read-mappings`). The compiler
 * fixes it once (`CompiledItem.marking`), from SCORE's own reads (`scoreReadsOf`), the derivation
 * the scoring law bounds a mapping by, so a feedback bitmask, a mapping only a feedback outcome
 * reads, cannot be the reading a response is marked by:
 *
 * - `area`: SCORE reads it by `qti-map-response-point` against its area mapping;
 * - `mapped`: SCORE reads it by `qti-map-response` against its mapping;
 * - `matched`: SCORE compares it with its correct response (`qti-correct`), as `qti-match` and the
 *   published match templates do;
 * - `none`: SCORE reads it some other way (a custom operator, a test of the value alone) or not at
 *   all, so no value of it is marked: only the item's credit says how it did.
 *
 * Where SCORE reads a response more than one way, the first of these that holds is its reading.
 *
 * @module
 */
import { scoreReadsOf } from "#processing/compile/score-reads.ts";
import type { Declaration, MarkReading } from "#processing/program.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * Each response's marking reading, by identifier, from SCORE's reads of it.
 *
 * @param rules - The response processing's rules, as written or as its published template writes
 *   them.
 * @param declarations - The item's declarations.
 * @returns The readings.
 */
export const markingOf = (
  rules: readonly XmlElement[],
  declarations: ReadonlyMap<string, Declaration>,
): ReadonlyMap<string, MarkReading> => {
  const reads = scoreReadsOf(rules);

  return new Map(
    [...declarations.values()]
      .filter((declaration) => declaration.role === "response")
      .map((declaration): readonly [string, MarkReading] => {
        const { areaMapping, identifier, mapping } = declaration;
        if (areaMapping !== undefined && reads.area.has(identifier)) {
          return [identifier, { kind: "area", mapping: areaMapping }];
        }

        if (mapping !== undefined && reads.mapped.has(identifier)) {
          return [identifier, { kind: "mapped", mapping }];
        }

        return [identifier, { kind: reads.correct.has(identifier) ? "matched" : "none" }];
      }),
  );
};
