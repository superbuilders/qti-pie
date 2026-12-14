/**
 * An Upload's binding (`#plate/interactions/upload.ts`, `uploadBinding`): "It must be bound to a
 * response variable with base-type file and single cardinality" (QTI 3.0.1 information model
 * §5.165). Over every declaration a response can have, each of the eleven base types (§8.14) under
 * `single`, `multiple` and `ordered`, and a `record`, the binding takes exactly the single file,
 * and gives every other the feature key of the first part it breaks, its cardinality before its
 * base type, as the body walk's notice keys it.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element, oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Result } from "effect";
import { baseTypes } from "@qti-pie/processing/value.ts";
import type { BoundDeclaration } from "#plate/interactions/contract.ts";
import { uploadBinding } from "#plate/interactions/upload.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * How long one case may run before it is stopped and reported: a hang guard, never a budget.
 */
const caseHang = Duration.seconds(30);

/**
 * Draw a declaration: a base type under `single`, `multiple` or `ordered`, or a `record`.
 */
const declarations: Gen<BoundDeclaration> = oneOf<BoundDeclaration>([
  (source) => ({
    baseType: source.draw(element(baseTypes)),
    cardinality: source.draw(element(["single", "multiple", "ordered"] as const)),
    identifier: "RESPONSE",
  }),
  () => ({ cardinality: "record", identifier: "RESPONSE" }),
]);

/**
 * How many declarations the box holds: 11 base types by 3 cardinalities, and a record.
 */
const DECLARATIONS = 11 * 3 + 1;

/**
 * The feature key §5.165 gives a declaration: none for a single file, else the cardinality where it
 * is not `single`, then the base type, as the declaration writes each.
 *
 * @param declaration The declaration.
 * @returns The key, or undefined for the one binding §5.165 admits.
 */
const brokenOf = (declaration: BoundDeclaration): string | undefined => {
  if (declaration.cardinality !== "single") {
    return `cardinality="${declaration.cardinality}"`;
  }

  return declaration.baseType === "file" ? undefined : `base-type="${declaration.baseType}"`;
};

describe("an Upload's binding", () => {
  it.effect(
    `takes a single file response and no other: ${String(DECLARATIONS)} declarations`,
    (ctx) =>
      Effect.andThen(
        boxHolds(declarations, DECLARATIONS),
        searched(
          ctx,
          exhaust(
            {
              box: "every response declaration: each of the eleven base types under single, multiple and ordered, and a record",
              caseHang,
              coverage: requiredInSpace<"bound" | "notice">(["bound", "notice"]),
              generator: declarations,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "QTI 3.0.1 information model §5.165: an Upload 'must be bound to a response variable with base-type file and single cardinality'",
              },
              suite: "plate/interactions/upload-binding",
            },
            (declaration, c) =>
              Effect.sync(() => {
                const broken = brokenOf(declaration);
                const bound = uploadBinding(declaration);

                c.note(broken === undefined ? "bound" : "notice");
                assert.deepStrictEqual(
                  bound,
                  broken === undefined
                    ? Result.succeed({
                        baseType: "file",
                        cardinality: "single",
                        identifier: "RESPONSE",
                      })
                    : Result.fail(broken),
                );
              }),
          ),
        ),
      ),
  );
});
