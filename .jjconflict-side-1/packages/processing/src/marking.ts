/**
 * How an item's own response processing credits each response, the one reading its marks are made
 * by (METIS-CARRY's G60): a mark comes from the same evaluation as the credit, never from a rule of
 * its own.
 *
 * - `area`: read by `qti-map-response-point` against its area mapping;
 * - `mapped`: read by `qti-map-response` against its mapping;
 * - `matched`: compared with its correct response (`qti-correct`), as `qti-match` and the published
 *   match templates do;
 * - `none`: read some other way (a custom operator, a test of the value alone) or not at all, so no
 *   value of it is marked: only the item's credit says how it did.
 *
 * Where rules read a response more than one way, the first of these that holds is its reading.
 *
 * @module
 */
import type { AreaMapping, Expression, Mapping, VariableRef } from "#processing/ir.ts";
import type { CompiledItem, ResponseRule } from "#processing/program.ts";

/**
 * A response's marking reading.
 */
export type MarkReading =
  | { readonly kind: "area"; readonly mapping: AreaMapping }
  | { readonly kind: "mapped"; readonly mapping: Mapping }
  | { readonly kind: "matched" }
  | { readonly kind: "none" };

/**
 * How each response is read: by area, by mapping, against its correct response.
 */
interface Reads {
  readonly area: Set<string>;
  readonly correct: Set<string>;
  readonly mapped: Set<string>;
}

/**
 * The item's own response a reference names, none for a test's reference into a member.
 *
 * @param ref - The reference.
 * @returns The identifier, or `undefined`.
 */
const ownResponse = (ref: VariableRef): string | undefined =>
  ref.scope === "own" ? ref.identifier : undefined;

/**
 * Note one read.
 *
 * @param into - The reads of one kind.
 * @param ref - The reference read.
 */
const note = (into: Set<string>, ref: VariableRef): void => {
  const identifier = ownResponse(ref);
  if (identifier !== undefined) {
    into.add(identifier);
  }
};

/**
 * Note how an expression and every operand under it read responses.
 *
 * @param expression - The expression.
 * @param reads - The reads so far, added to.
 */
const readsOfExpression = (expression: Expression, reads: Reads): void => {
  if (expression.kind === "map-response") {
    note(reads.mapped, expression.response);
  } else if (expression.kind === "map-response-point") {
    note(reads.area, expression.response);
  } else if (expression.kind === "correct") {
    note(reads.correct, expression.variable);
  }

  for (const operand of expression.operands) {
    readsOfExpression(operand, reads);
  }
};

/**
 * Note how rules read responses.
 *
 * @param rules - The rules.
 * @param reads - The reads so far, added to.
 */
const readsOfRules = (rules: readonly ResponseRule[], reads: Reads): void => {
  for (const rule of rules) {
    switch (rule.kind) {
      case "condition": {
        for (const branch of rule.branches) {
          readsOfExpression(branch.when, reads);
          readsOfRules(branch.rules, reads);
        }

        readsOfRules(rule.otherwise, reads);
        break;
      }
      case "lookup-outcome":
      case "set-outcome": {
        readsOfExpression(rule.expression, reads);
        break;
      }
      case "exit-response": {
        break;
      }
    }
  }
};

/**
 * Each response's marking reading, by identifier.
 *
 * @param item - The item.
 * @returns The readings.
 */
export const markingOf = (item: CompiledItem): ReadonlyMap<string, MarkReading> => {
  const reads: Reads = { area: new Set(), correct: new Set(), mapped: new Set() };
  readsOfRules(item.responseProcessing, reads);

  return new Map(
    [...item.declarations.values()]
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
