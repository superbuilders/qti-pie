/**
 * Generated shards of TimeBack's feedback table for the history load's tests: rows over every
 * shape the table's columns admit (never a real one: they are PII), written as the dump writes its
 * shards, `row_to_json` a line, gzipped.
 *
 * @module
 */
import { gzipSync } from "node:zlib";
import type { TimebackFeedbackRow } from "#qti-history/feedback.ts";

/**
 * A time as PostgreSQL's `row_to_json` prints a `timestamptz(3)` in UTC: its fraction cut to its
 * significant digits, none where it is whole.
 *
 * @param micros - Microseconds since the Unix epoch, a whole millisecond.
 * @returns The text.
 */
const pgTimeOf = (micros: bigint) => {
  const millis = Number(micros / 1000n);
  const iso = new Date(millis).toISOString();
  const padded = String(millis % 1000).padStart(3, "0");
  const fraction = padded.endsWith("00")
    ? padded.slice(0, 1).replace("0", "")
    : padded.endsWith("0")
      ? padded.slice(0, 2)
      : padded;

  return `${iso.slice(0, 19)}${fraction === "" ? "" : `.${fraction}`}+00:00`;
};

/**
 * A small generator of one stream, so every run draws the same rows.
 *
 * @param seed - The stream's seed.
 * @returns A function drawing an integer below its bound.
 */
const streamOf = (seed: number) => {
  let state = seed >>> 0;

  return (bound: number) => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;

    return state % bound;
  };
};

/**
 * Generated rows of TimeBack's table: with and without a question, live and soft-deleted, each
 * type, the empty id, texts no NFC form keeps and texts with every JSON escape, times on and off
 * whole seconds, tenths and hundredths.
 *
 * @param count - How many.
 * @returns The rows, ordered by identifier as the dump orders them.
 */
export const generatedRows = (count: number): readonly TimebackFeedbackRow[] => {
  const draw = streamOf(0x0fee_dbac);
  const texts = ["café", '\u{1D465}\r\n\t"\\/', "", "Å", "line next", "ok"];
  const millis = (base: bigint) =>
    (base + BigInt(draw(1_000_000)) * 1_000_000n + BigInt([0, 100, 120, 123][draw(4)] ?? 0)) *
    1000n;

  return Array.from({ length: count }, (_, k): TimebackFeedbackRow => {
    const deleted = draw(5) === 0;

    return {
      createdAt: millis(1_600_000_000_000n),
      deletedAt: deleted ? millis(1_700_000_000_000n) : null,
      feedback: texts[draw(texts.length)] ?? "",
      id: BigInt(k + 1),
      identifier: `00000000-0000-4000-8000-${String(k).padStart(12, "0")}`,
      lessonId: draw(7) === 0 ? "" : `lesson-${String(draw(9))}`,
      questionId: draw(6) === 0 ? null : `q-${String(draw(11))}`,
      type: draw(4) === 0 ? "LESSON" : "QUESTION",
      updatedAt: millis(1_650_000_000_000n),
      userId: `user-${String(draw(13))}`,
      version: BigInt(draw(3)),
    };
  });
};

/**
 * A shard of the rows as the dump writes one.
 *
 * @param rows - The rows.
 * @returns Its gzipped bytes.
 */
export const shardOf = (rows: ReadonlyArray<TimebackFeedbackRow>) =>
  gzipSync(
    rows
      .map((row) =>
        JSON.stringify({
          created_at: pgTimeOf(row.createdAt),
          deleted_at: row.deletedAt === null ? null : pgTimeOf(row.deletedAt),
          feedback: row.feedback,
          id: Number(row.id),
          identifier: row.identifier,
          legacy_id: null,
          lesson_id: row.lessonId,
          question_id: row.questionId,
          type: row.type,
          updated_at: pgTimeOf(row.updatedAt),
          user_id: row.userId,
          version: Number(row.version),
        }),
      )
      .map((line) => `${line}\n`)
      .join(""),
  );
