/**
 * A press is aimed only from a settled layout, held by the compiler: `pressInto` and
 * `pressHeldInto` take the {@link Settled} value `settledFor` alone mints
 * (`#specimen/alpha/delivered.ts`), so a press aimed from a place read without a settle, a box of
 * the same shape among them, does not compile, and one aimed from the settled value does.
 *
 * @module
 */
import path from "node:path";
import { assert, it } from "@effect/vitest";
import { refusedCallsUnder } from "@qti-pie/plate/test/refusals";
import { Effect } from "effect";

/**
 * The alpha harnesses' refused calls: a module beside `delivered.ts`, compiled under the alpha
 * suites' `tsconfig.json`.
 */
const refusedCalls = refusedCallsUnder({
  modulePath: path.join(import.meta.dirname, "refused-calls.ts"),
  root: path.resolve(import.meta.dirname, "..", ".."),
  tsconfig: path.join(import.meta.dirname, "tsconfig.json"),
});

/**
 * The refused calls' imports and declarations: a frame, the harness's run of a promise, a settled
 * place, a box of a place's shape read without a settle, a target and a press.
 */
const head: readonly string[] = [
  'import type { Frame } from "playwright-core";',
  'import { Effect } from "effect";',
  'import { anchoredAt, meantFor, pressHeldInto, pressInto } from "#specimen/alpha/delivered.ts";',
  'import type { Settled } from "#specimen/alpha/delivered.ts";',
  "declare const frame: Frame;",
  "declare const attempt: <A>(step: string, run: () => Promise<A>) => Effect.Effect<A, never>;",
  "declare const settled: Settled;",
  "const box = { corner: { x: 0, y: 0 }, drawn: { height: 100, width: 100 } };",
  'const target = { anchor: anchoredAt(0.5, 0.5, 0, 0), meant: meantFor("button", 0) };',
  "const press = () => Effect.void;",
];

it.effect(
  "a press aimed from a box read without a settle does not compile, and one aimed from the settled place does",
  () =>
    Effect.gen(function* refused() {
      const unsettled = 'pressInto(frame, attempt, "tap", box, target, press, press);';
      const heldUnsettled = 'pressHeldInto(frame, attempt, "tap", box, target, press);';

      assert.deepStrictEqual(
        yield* refusedCalls(head, [
          unsettled,
          heldUnsettled,
          'pressInto(frame, attempt, "tap", settled, target, press, press);',
          'pressHeldInto(frame, attempt, "tap", settled, target, press);',
        ]),
        [
          { code: 2345, line: unsettled },
          { code: 2345, line: heldUnsettled },
        ],
        "only the settled place aims a press",
      );
    }),
);
