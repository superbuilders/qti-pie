/**
 * A test's declared outcomes, as a host reports a sitting's: each outcome the test declares, in
 * document order, with who it is intended for, its label and its normal range, so a host shows
 * exactly the outcomes whose views hold its reader's audience, labelled by their interpretation,
 * and reads no outcome by a fixed name. "Systems may exclude outcomes from result reports on the
 * basis of their declared view if appropriate" (QTI 3.0.1 §4.5.4); a declaration that writes no
 * view "is treated as relevant to all views", so it holds every view here and a host applies no
 * rule of its own.
 *
 * @module
 */
import type { CompiledTest, View } from "#processing/program.ts";
import type { ValueType } from "#processing/value.ts";

/**
 * One declared test outcome.
 *
 * - `views`: its `view`, every view where it writes none (§4.5.4).
 * - `interpretation`: its `interpretation`, "a human interpretation of the variable's value"
 *   (§4.5.5), none where it writes none.
 * - `normalMinimum`, `normalMaximum`: its `normal-minimum` and `normal-maximum` (§4.5.8, §4.5.7),
 *   none where it writes none.
 */
export interface DeclaredOutcome {
  readonly identifier: string;
  readonly interpretation: string | undefined;
  readonly normalMaximum: number | undefined;
  readonly normalMinimum: number | undefined;
  readonly type: ValueType;
  readonly views: readonly View[];
}

/**
 * Every outcome a test declares, in document order; the built-in `duration` is none of them. A
 * sitting's values are its grade's (`SittingGrade`'s `test`) or its host's stored copies of them,
 * by the same identifiers.
 *
 * @param test - The sitting's test.
 * @returns Its declared outcomes.
 */
export const declaredOutcomes = (test: CompiledTest): readonly DeclaredOutcome[] =>
  [...test.declarations.values()].flatMap((declaration) =>
    declaration.role === "outcome"
      ? [
          {
            identifier: declaration.identifier,
            interpretation: declaration.interpretation,
            normalMaximum: declaration.normalMaximum,
            normalMinimum: declaration.normalMinimum,
            type: declaration.type,
            views: declaration.views,
          },
        ]
      : [],
  );
