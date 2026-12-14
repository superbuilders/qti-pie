/**
 * A stored answer as the converted item reads it: the service's one entry point for every grader of
 * a TimeBack item, over what a grading read answers (`gradingReadOf` and `gradingReadAt` of
 * `#qti-history/reads-keys.schema.ts`). It translates nothing itself: it hands the version's stored
 * renames and shifts to processing's `convertedAnswers`, which applies the converter's answer
 * translators in the one order they are stated in (responses bound apart, values shifted, repeated
 * gaps placed, choices renamed; the coordinator's ruling, 2026-12-11), each stored relation the
 * very record its translator reads: `ResponseRename` the responses bound apart (`ResponseApart`,
 * each source response's copies in their order), `ResponseValueShift` the shifts, `GapRename` the
 * repeated gaps (`GapRenames`, each identifier's gaps by place) and `ChoiceRename` the choices'
 * renames (`ResponseRenames`, each response's forward renames by set).
 *
 * @module
 */
import { convertedAnswers } from "@qti-pie/processing/alpha/timeback-repairs.ts";
import type {
  AnswerTranslation,
  ResponseApart,
} from "@qti-pie/processing/alpha/timeback-repairs.ts";

/**
 * A stored answer's value: one text, or a list of them.
 */
export type AnswerValue = string | readonly string[];

/**
 * What a grading read answers of a version's renames and shifts (its `choiceRenames`,
 * `gapRenames`, `responseRenames` and `responseShifts` attachments).
 */
export interface GradingRenames {
  readonly choiceRenames: readonly {
    readonly forward: boolean;
    readonly fresh: string;
    readonly old: string;
    readonly response: string;
    readonly set: "first" | "only" | "second";
    readonly shape: "identifier" | "pair";
  }[];
  readonly gapRenames: readonly {
    readonly copy: string;
    readonly gap: string;
    readonly place: bigint;
    readonly response: string;
  }[];
  readonly responseRenames: readonly {
    readonly copy: bigint;
    readonly fresh: string;
    readonly old: string;
    readonly renameKind: "renamed" | "split" | "unscored-text";
  }[];
  readonly responseShifts: readonly {
    readonly offset: { readonly toString: () => string };
    readonly response: string;
  }[];
}

/**
 * Order two stored ordinals.
 *
 * @param left - One.
 * @param right - Another.
 * @returns Negative, zero or positive.
 */
const byOrdinal = (left: bigint, right: bigint) => (left < right ? -1 : left > right ? 1 : 0);

/**
 * Group rows by a key, in their first appearance's order.
 *
 * @param rows - The rows.
 * @param keyOf - Each row's key.
 * @returns Each key's rows.
 */
const groupedBy = <R>(rows: readonly R[], keyOf: (row: R) => string) =>
  rows.reduce((groups, row) => {
    const key = keyOf(row);
    groups.set(key, [...(groups.get(key) ?? []), row]);

    return groups;
  }, new Map<string, readonly R[]>());

/**
 * The translation processing reads, from a version's stored renames and shifts.
 *
 * @param renames - The version's renames and shifts, as a grading read answers them.
 * @returns The translation.
 */
const translationOf = (renames: GradingRenames): AnswerTranslation => ({
  choiceRenames: [
    ...groupedBy(
      renames.choiceRenames.filter((rename) => rename.forward),
      (rename) => rename.response,
    ).entries(),
  ].map(([response, rows]) => {
    const rowsOf = (set: "first" | "only" | "second") =>
      rows.filter((row) => row.set === set).map((row) => ({ from: row.old, to: row.fresh }));

    return rows.some((row) => row.set !== "only")
      ? { response, shape: "directed-pair", source: rowsOf("first"), target: rowsOf("second") }
      : { pool: rowsOf("only"), response, shape: rows[0]?.shape ?? "identifier" };
  }),
  gapRenames: [
    ...groupedBy(renames.gapRenames, (rename) => `${rename.response} ${rename.gap}`).values(),
  ].flatMap((rows) => {
    const [first, ...rest] = rows
      .toSorted((left, right) => byOrdinal(left.place, right.place))
      .map((row) => row.copy);
    const head = rows[0];

    return first === undefined || head === undefined
      ? []
      : [
          {
            display: "document-order" as const,
            gaps: [first, ...rest] as const,
            identifier: head.gap,
            response: head.response,
          },
        ];
  }),
  responsesApart: [...groupedBy(renames.responseRenames, (rename) => rename.old).entries()].flatMap(
    ([response, rows]): ResponseApart[] => {
      const [first, ...rest] = rows
        .toSorted((left, right) => byOrdinal(left.copy, right.copy))
        .map((row) => row.fresh);
      const kind = rows[0]?.renameKind;

      return first === undefined || kind === undefined
        ? []
        : kind === "renamed"
          ? [{ kind, response, to: [first] }]
          : [{ kind, response, to: [first, ...rest] }];
    },
  ),
  shifts: renames.responseShifts.map((shift) => ({
    offset: shift.offset.toString(),
    response: shift.response,
  })),
});

/**
 * A stored answer as the converted item reads it, through processing's one order of the
 * converter's translators.
 *
 * @param renames - The version's renames and shifts, as a grading read answers them.
 * @param stored - The stored answer, keyed by the source's response identifiers.
 * @returns The answer, keyed by the converted item's responses.
 */
export const answersOf = (
  renames: GradingRenames,
  stored: Readonly<Record<string, AnswerValue>>,
): Readonly<Record<string, AnswerValue>> => convertedAnswers(translationOf(renames), stored);
