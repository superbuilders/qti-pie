/**
 * The history load of TimeBack's feedback rows: the shards of its `feedback` table as the dump
 * writes them (`dump-1211/feedback/feedback-NNNNNN.jsonl.gz`: gzipped, one `row_to_json` object a
 * line, its keys the table's column names, its times UTC with an offset), each row as it is,
 * through {@link feedbackFactsOf} and the loader's `feedbackLoad`
 * (`#qti-history/writes-feedback.schema.ts`, served by its generated module), one call a shard,
 * each by the loader's SLA. It answers how many rows it loaded and the greatest row id, which the
 * freeze's `floorWrite` states as `feedbackOrdinal`, so every feedback this store creates is placed
 * after every loaded one ("Created after the load"). Feedback loads last in the runbook, after the
 * documents.
 *
 * A shard's rows are PII (a user's id and their text): nothing here logs or names a row's value.
 *
 * @module
 */
import { gunzipSync } from "node:zlib";
import { regex } from "arkregex";
import * as gRun from "@bjornpagen/grizzle/run";
import { Duration, Effect, FileSystem, Result, Schema } from "effect";
import type { TimebackFeedbackRow } from "#qti-history/feedback.ts";
import { feedbackFactsOf } from "#qti-history/feedback.ts";
import { timebackLoaderSla } from "#qti-history/logins.schema.ts";
/**
 * PENDING(qti-history generate): the generated pairs (`.schema.g.js`, `.schema.g.d.ts`) beside
 * logins.schema.ts and writes-feedback.schema.ts, which `grizzle generate grizzle.config.ts` writes
 * from qti-history's folder and which are committed, as every generated module is. At this pin it
 * refuses six N-STRATA two-branch GZ0090s, so neither pair exists, and this module, with
 * feedback-load.test.ts, does not load until a generate that passes commits them.
 */
import { loader_app } from "#qti-history/logins.schema.g.js";
import { feedbackLoad } from "#qti-history/writes-feedback.schema.g.js";

/**
 * A time as TimeBack's `row_to_json` writes a `timestamptz(3)`: a date and time, a fraction of up
 * to six digits, and an offset.
 */
const timeText = regex(
  "^([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2})(?:\\.([0-9]{1,6}))?([+-][0-9]{2}:[0-9]{2}|Z)$",
);

/**
 * A line of a feedback shard: TimeBack's row, its keys the table's column names.
 */
const ShardRow = Schema.Struct({
  created_at: Schema.String,
  deleted_at: Schema.NullOr(Schema.String),
  feedback: Schema.String,
  id: Schema.Int,
  identifier: Schema.String,
  legacy_id: Schema.NullOr(Schema.String),
  lesson_id: Schema.String,
  question_id: Schema.NullOr(Schema.String),
  type: Schema.Literals(["LESSON", "QUESTION"]),
  updated_at: Schema.String,
  user_id: Schema.String,
  version: Schema.Int,
});

/**
 * A shard the load could not read: its file, and what failed (`gzip`, a line that is no JSON, a
 * row of another shape, or a time of another form), naming the line and never its value. Nothing
 * of the shard was written; repair the dump and run the load again.
 */
export class FeedbackShardRefused extends Schema.TaggedError<FeedbackShardRefused>()(
  "FeedbackShardRefused",
  {
    file: Schema.String,
    line: Schema.Int,
    reason: Schema.Literals(["gzip", "json", "row", "time"]),
  },
) {
  /**
   * The shard, the line and the reason, in one sentence.
   */
  override get message(): string {
    return `The feedback shard ${this.file} could not be read at line ${String(this.line)} (${this.reason}). Nothing of it was written; repair the dump and run the load again.`;
  }
}

/**
 * A time as microseconds since the Unix epoch, exactly: the seconds by the calendar, the fraction's
 * digits as they are.
 *
 * @param text - The time as the shard writes it.
 * @returns The microseconds, or none for a time of another form.
 */
export const microsOf = (text: string): bigint | undefined => {
  const [, seconds, fraction, offset] = timeText.exec(text) ?? [];
  if (seconds === undefined || offset === undefined) {
    return undefined;
  }
  const millis = Date.parse(`${seconds}${offset}`);
  if (Number.isNaN(millis)) {
    return undefined;
  }

  return BigInt(millis) * 1000n + BigInt((fraction ?? "").padEnd(6, "0"));
};

/**
 * A shard's rows, in its order, as {@link feedbackFactsOf} takes them.
 *
 * @param file - The shard's path, which a refusal names.
 * @param bytes - The shard's gzipped bytes.
 * @returns The rows, or the line and reason it was refused at.
 */
export const shardRowsOf = (
  file: string,
  bytes: Uint8Array,
): Result.Result<readonly TimebackFeedbackRow[], FeedbackShardRefused> => {
  const text = Result.try({
    catch: () => new FeedbackShardRefused({ file, line: 0, reason: "gzip" }),
    try: () => gunzipSync(bytes).toString("utf8"),
  });
  if (Result.isFailure(text)) {
    return Result.fail(text.failure);
  }
  const rows: TimebackFeedbackRow[] = [];
  for (const [index, line] of text.success.split("\n").entries()) {
    if (line === "") {
      continue;
    }
    const refused = (reason: FeedbackShardRefused["reason"]) =>
      Result.fail(new FeedbackShardRefused({ file, line: index + 1, reason }));
    const json = Result.try({ catch: () => "json" as const, try: (): unknown => JSON.parse(line) });
    if (Result.isFailure(json)) {
      return refused("json");
    }
    const row = Schema.decodeUnknownResult(ShardRow)(json.success);
    if (Result.isFailure(row)) {
      return refused("row");
    }
    const r = row.success;
    const createdAt = microsOf(r.created_at);
    const updatedAt = microsOf(r.updated_at);
    const deletedAt = r.deleted_at === null ? null : microsOf(r.deleted_at);
    if (createdAt === undefined || updatedAt === undefined || deletedAt === undefined) {
      return refused("time");
    }
    rows.push({
      createdAt,
      deletedAt,
      feedback: r.feedback,
      id: BigInt(r.id),
      identifier: r.identifier,
      lessonId: r.lesson_id,
      questionId: r.question_id,
      type: r.type,
      updatedAt,
      userId: r.user_id,
      version: BigInt(r.version),
    });
  }

  return Result.succeed(rows);
};

/**
 * What a load did: how many rows it loaded, in how many calls, and the greatest row id, the
 * freeze's `feedbackOrdinal`.
 */
export interface FeedbackLoaded {
  readonly rows: number;
  readonly calls: number;
  readonly feedbackOrdinal: bigint;
}

/**
 * Load the shards, in the order given, one `feedbackLoad` call a shard (the dump writes 1,000 rows
 * a shard, its texts far within the loader's measured batch of 307,738,350 bytes), each by the
 * loader's SLA, as the loader's principal, on the loader's login (`R.QueryDb` of `loader_app`,
 * provided, as `R.NodeDb.layer` gives it). A row's
 * every fact rides its own call, so a call is whole by itself; a shard refused or a call refused
 * stops the load there, the calls before it committed, and a load run again meets them as exact
 * repeats, which insert nothing.
 *
 * @param files - The shards' paths.
 * @returns What it loaded.
 */
export const loadFeedback = (files: ReadonlyArray<string>) =>
  Effect.gen(function* loadFeedbackShards() {
    const fs = yield* FileSystem.FileSystem;
    const loader = gRun.principal(loader_app.roles.loader, {});
    let rows = 0;
    let calls = 0;
    let feedbackOrdinal = 0n;
    for (const file of files) {
      const shard = yield* Effect.fromResult(shardRowsOf(file, yield* fs.readFile(file)));
      if (shard.length === 0) {
        continue;
      }
      yield* gRun
        .write(feedbackLoad, feedbackFactsOf(shard), loader)
        .pipe(gRun.Deadline.within(Duration.millis(timebackLoaderSla)));
      rows += shard.length;
      calls += 1;
      for (const { id } of shard) {
        feedbackOrdinal = id > feedbackOrdinal ? id : feedbackOrdinal;
      }
    }

    return { calls, feedbackOrdinal, rows } satisfies FeedbackLoaded;
  });
