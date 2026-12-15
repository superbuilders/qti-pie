/**
 * The shards of TimeBack's feedback table as the history load reads them, against the dump's own
 * form: rows generated over every shape the table's columns admit (never a real row: they are PII)
 * are written as `row_to_json` writes them (each column by its name, a `timestamptz(3)` as
 * PostgreSQL prints it, its fraction cut to its significant digits, `+00:00`), gzipped one object a
 * line, and {@link shardRowsOf} must read back every row exactly; a time's microseconds are held to
 * the calendar's own arithmetic, and a shard the load cannot read is refused naming its line. Every
 * row read is one call of the loader's `feedbackLoad` as its generated module encodes it (the
 * committed `#qti-history/writes-feedback.schema.g.js`, whose codec states each column's wire form
 * and bound), so no shard the dump writes is refused by its call's input.
 *
 * @module
 */
import { gzipSync } from "node:zlib";
import { assert, describe, it } from "@effect/vitest";
import * as gRun from "@bjornpagen/grizzle/run";
import { Result } from "effect";
import { feedbackFactsOf } from "#qti-history/feedback.ts";
import { microsOf, shardRowsOf } from "#qti-history/feedback-load.ts";
import { loader_app } from "#qti-history/logins.schema.g.js";
import { feedbackLoad } from "#qti-history/writes-feedback.schema.g.js";
import { generatedRows, shardOf } from "#qti-history/test/feedback-shards.ts";

describe("a feedback shard", () => {
  it("reads back every row the dump wrote, exactly", () => {
    const rows = generatedRows(500);
    assert.deepStrictEqual(
      shardRowsOf("generated", shardOf(rows)),
      Result.succeed(rows),
      "every row, its times to the microsecond",
    );
  });

  it("encodes every row it reads as one call of the loader's feedbackLoad", () => {
    const rows = shardRowsOf("generated", shardOf(generatedRows(500)));
    const loader = gRun.principal(loader_app.roles.loader, {});
    const encoded = Result.isSuccess(rows)
      ? feedbackLoad.calls[loader.role].encode(feedbackFactsOf(rows.success))
      : undefined;
    assert.deepStrictEqual(
      encoded?.tag === "InputRefused" ? encoded.fault : encoded?.tag,
      "Encoded",
      "the shard's rows, as the call's input",
    );
  });

  it("reads a time's microseconds as the calendar counts them, in any offset", () => {
    assert.deepStrictEqual(
      [
        "1970-01-01T00:00:00+00:00",
        "1970-01-01T00:00:01.5+00:00",
        "2026-12-11T23:59:59.999999Z",
        "2026-12-12T01:00:00.12+01:00",
        "2026-12-11 00:00:00+00:00",
      ].map(microsOf),
      [0n, 1_500_000n, 1_797_033_599_999_999n, 1_797_033_600_120_000n, undefined],
      "each time, and none for a time of another form",
    );
  });

  it("is refused naming its line where a row is not the table's", () => {
    const refused = shardRowsOf("bad", gzipSync(`${JSON.stringify({ id: 1 })}\n`));
    assert.deepStrictEqual(
      Result.isFailure(refused) ? [refused.failure.line, refused.failure.reason] : [],
      [1, "row"],
      "the line it stopped at, and why",
    );
    assert.isTrue(Result.isFailure(shardRowsOf("not-gzip", new Uint8Array([1, 2, 3]))), "gzip");
  });
});
