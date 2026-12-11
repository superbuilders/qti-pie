/**
 * The list facts' host functions (`#timeback/list-facts.ts`, lane TIMEBACK-PERF, L1b) against
 * beyond-qti-2 9d08345's own expressions, copied as written: a test's subject and grade
 * (`derivedTestColumns`, `db/document-store.ts`) over every pair of tag values a metadata may hold,
 * and its parts' modes against jsonb containment, `body @> {"qti-test-part": [{"navigationMode":
 * v}]}` (`db/list-predicates.ts`), over bodies of every part shape at each value.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import type { Json } from "#timeback/list-facts.ts";
import { metadataFacetsOf, testModesOf } from "#timeback/list-facts.ts";

/**
 * The values a metadata tag may hold, absence among them.
 */
const tagValues = [
  "absent",
  null,
  "",
  "Math",
  0,
  5,
  false,
  true,
  ["Math"],
  { name: "Math" },
] as const;

/**
 * Whether a value is a string, a number or a boolean (beyond-qti-2 `json.ts` `isPrimitive`).
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isPrimitive = (value: unknown): value is string | number | boolean =>
  typeof value === "string" || typeof value === "number" || typeof value === "boolean";

/**
 * Upstream's derived columns, its two lines as written.
 *
 * @param subject - `metadata.subject`.
 * @param grade - `metadata.grade`.
 * @returns The two columns.
 */
const upstreamColumns = (subject: unknown, grade: unknown) => ({
  grade: grade != null && isPrimitive(grade) ? String(grade) : null,
  subject: subject && isPrimitive(subject) ? String(subject) : null,
});

/**
 * Whether a JSON value is an object, not an array.
 *
 * @param value - The value.
 * @returns Whether it is an object.
 */
const isRecord = (value: Json): value is { readonly [key: string]: Json } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Whether jsonb `a @> b` (PostgreSQL's containment: an object contains each pair of the other with
 * a contained value; an array contains each element of the other in some element of its own; a
 * scalar is equal).
 *
 * @param a - The container.
 * @param b - The contained.
 * @returns Whether it contains it.
 */
const contains = (a: Json, b: Json): boolean => {
  if (Array.isArray(b)) {
    return Array.isArray(a) && b.every((x: Json) => a.some((y: Json) => contains(y, x)));
  }
  if (isRecord(b)) {
    return (
      isRecord(a) && Object.entries(b).every(([k, v]) => a[k] !== undefined && contains(a[k], v))
    );
  }

  return a === b;
};

/**
 * The part shapes a body's `qti-test-part` may hold, and the mode values.
 */
const partShapes = [
  "none",
  "not an array",
  "a string",
  "an object",
  "two objects",
  "an object of an array",
] as const;
const modeValues = ["linear", "nonlinear", 1] as const;

/**
 * A body of a part shape whose parts hold `value`.
 *
 * @param shape - The shape.
 * @param value - The value.
 * @returns The body.
 */
const bodyOf = (shape: (typeof partShapes)[number], value: Json): Json => {
  switch (shape) {
    case "none":
      return {};
    case "not an array":
      return { "qti-test-part": { navigationMode: value } };
    case "a string":
      return { "qti-test-part": ["linear"] };
    case "an object":
      return { "qti-test-part": [{ navigationMode: value, submissionMode: "individual" }] };
    case "two objects":
      return { "qti-test-part": [{ navigationMode: value }, { navigationMode: "linear" }] };
    case "an object of an array":
      return { "qti-test-part": [{ navigationMode: [value] }] };
  }
};

describe("the list facts", () => {
  it.effect("derive a test's subject and grade as upstream's columns do", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every pair of a metadata's subject and grade among the values a tag may hold",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace<"kept" | "dropped">(["kept", "dropped"]),
          generator: (source) => ({
            grade: source.draw(element(tagValues)),
            subject: source.draw(element(tagValues)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "second-implementation",
            name: "beyond-qti-2's derivedTestColumns, its two lines as written",
          },
          suite: "timeback/list-facts/facets",
        },
        ({ grade, subject }, c) =>
          Effect.sync(() => {
            const metadata: Json = {
              ...(subject === "absent" ? {} : { subject }),
              ...(grade === "absent" ? {} : { grade }),
            };
            const columns = upstreamColumns(
              subject === "absent" ? undefined : subject,
              grade === "absent" ? undefined : grade,
            );
            const facets = metadataFacetsOf(metadata);
            c.note(facets.length === 2 ? "kept" : "dropped");
            assert.deepStrictEqual(
              {
                grade: facets.find((facet) => facet.facet === "grade")?.value ?? null,
                subject: facets.find((facet) => facet.facet === "subject")?.value ?? null,
              },
              columns,
              `${Formatter.format(metadata)}: the columns`,
            );
          }),
      ),
    ),
  );

  it.effect("hold each mode value a body's parts contain, as jsonb containment finds it", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every part shape of a body at each mode value, asked of each value",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace<"held" | "not held">(["held", "not held"]),
          generator: (source) => ({
            asked: source.draw(element(["linear", "nonlinear"] as const)),
            shape: source.draw(element(partShapes)),
            value: source.draw(element(modeValues)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "PostgreSQL's jsonb containment, body @> {qti-test-part: [{navigationMode: v}]}",
          },
          suite: "timeback/list-facts/modes",
        },
        ({ asked, shape, value }, c) =>
          Effect.sync(() => {
            const body = bodyOf(shape, value);
            const expected = contains(body, { "qti-test-part": [{ navigationMode: asked }] });
            c.note(expected ? "held" : "not held");
            assert.strictEqual(
              testModesOf(body).some((mode) => mode.mode === "navigation" && mode.value === asked),
              expected,
              `${Formatter.format(body)}: navigationMode=${asked}`,
            );
          }),
      ),
    ),
  );
});
