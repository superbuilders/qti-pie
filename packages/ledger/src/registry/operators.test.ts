/**
 * The ledger's roster of custom operators against `@qti-pie/processing`'s registry, the one place
 * each operator's meaning lives: every class the ledger registers is an operator processing lists
 * by the same definition URI, with the same value source (inline or recorded), the same operands by
 * name in order, each a literal exactly where processing's is (a `literal` operand, or a `rubric`
 * one, a `qti-base-value` naming its block), and the same result type, so the contract
 * `OutsideProfile` judges content by and the grade that runs it cannot drift apart.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { customOperators as processingOperators } from "@qti-pie/processing";
import { customOperators } from "#ledger/registry/operators.ts";

describe("the ledger's operator roster", () => {
  it("states each operator as processing's registry defines it", () => {
    for (const operator of customOperators) {
      const entry = processingOperators.find(
        ({ key }) => key.kind === "uri" && key.definition === operator.definition,
      );
      assert.isDefined(entry, `${operator.class}: processing lists ${operator.definition}`);
      assert.strictEqual(entry.kind, operator.source, `${operator.class}: its value source`);
      assert.deepStrictEqual(
        entry.operands.map(({ form, name }) => [name, form === "literal"]),
        operator.operands.map(({ form, name }) => [name, form === "literal" || form === "rubric"]),
        `${operator.class}: its operands by name, and which are literals`,
      );
      const result = entry.result;
      assert.deepStrictEqual(
        typeof result === "string"
          ? { target: result }
          : "operand" in result
            ? { operand: entry.operands[result.operand]?.name }
            : result.cardinality === "record"
              ? { cardinality: "record" }
              : { baseType: result.base, cardinality: result.cardinality },
        operator.result.cardinality === "operand"
          ? { operand: operator.result.operand }
          : operator.result.cardinality === "record"
            ? { cardinality: "record" }
            : { baseType: operator.result.baseType, cardinality: operator.result.cardinality },
        `${operator.class}: its result`,
      );
    }
  });
});
