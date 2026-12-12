/**
 * `SourceBytes.bytes`' CHECK (grizzle `bytea.utf8(sourceBytesMax)`), held to its specification by
 * an owner's insert straight into the installed table: refused, 23514 by the constraint grizzle
 * names the bytea refinement check of `SourceBytes.bytes`, exactly where `TextDecoder` with `fatal:
 * true` refuses the bytes or they are more than `sourceBytesMax`; never refused by it otherwise, at
 * the bound included. No case holds a NUL byte, which the CHECK refuses and the decoder reads.
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { Effect, Result } from "effect";
import { DatabaseError } from "pg";
import { sourceBytesMax } from "#timeback/source-bound.ts";

/**
 * UTF-8 of exactly `sourceBytesMax` bytes: ASCII, then a two-byte `é` last.
 *
 * @returns The bytes.
 */
const atTheBound = () => {
  const bytes = new Uint8Array(sourceBytesMax).fill(0x61);
  bytes.set(new TextEncoder().encode("é"), sourceBytesMax - 2);
  return bytes;
};

/**
 * The bytes the CHECK is read on, each with what it stands for.
 */
const checked = [
  {
    bytes: Uint8Array.from([0x3c, 0x70, 0x3e, 0xc3, 0x28, 0x3c]),
    label: "a lead byte before ASCII",
  },
  { bytes: Uint8Array.from([0x61, 0xed, 0xa0, 0x80, 0x62]), label: "a surrogate's three bytes" },
  { bytes: Uint8Array.from([0xc0, 0xaf]), label: "an overlong slash" },
  { bytes: Uint8Array.from([0xf4, 0x90, 0x80, 0x80]), label: "a code point past U+10FFFF" },
  {
    bytes: new TextEncoder().encode("<p>Straße, Σίγμα, 数学 🧮</p>"),
    label: "UTF-8 of four scripts",
  },
  { bytes: new Uint8Array(sourceBytesMax + 1).fill(0x61), label: "one ASCII byte past the bound" },
  { bytes: atTheBound(), label: "UTF-8 at the bound, a two-byte character last" },
] as const;

/**
 * Whether the specification refuses bytes: `TextDecoder` with `fatal: true` refuses them, or they
 * are more than `sourceBytesMax`.
 *
 * @param bytes - The bytes.
 * @returns Whether the CHECK must refuse them.
 */
const refusedBySpecification = (bytes: Uint8Array) =>
  bytes.length > sourceBytesMax ||
  Result.isFailure(Result.try(() => new TextDecoder("utf-8", { fatal: true }).decode(bytes)));

describe("a stored source's CHECK", () => {
  it.live("refuses an insert exactly where the bytes are no UTF-8 or more than the bound", () =>
    Effect.gen(function* sourceBytesCheck() {
      const { database } = yield* fileConnections("source_bytes");
      yield* Effect.acquireUseRelease(
        migrationClientOf(database).pipe(
          Effect.tap((client) => Effect.promise(() => client.connect())),
        ),
        (client) =>
          Effect.forEach(checked, ({ bytes, label }) =>
            Effect.gen(function* oneInsert() {
              yield* Effect.promise(() => client.query("BEGIN"));
              const inserted = yield* Effect.result(
                Effect.tryPromise({
                  catch: (error) => error,
                  try: () =>
                    client.query(
                      "INSERT INTO timeback_stored.source_bytes (source, bytes, octets, slots) VALUES (sha256($1::bytea), $1::bytea, $2, 0)",
                      [Buffer.from(bytes), bytes.length],
                    ),
                }),
              );
              yield* Effect.promise(() => client.query("ROLLBACK"));
              const refusal = Result.isFailure(inserted) ? inserted.failure : undefined;
              const constraint =
                refusal instanceof DatabaseError && refusal.code === "23514"
                  ? refusal.constraint
                  : undefined;
              const named =
                constraint === undefined
                  ? undefined
                  : yield* Effect.promise(() =>
                      client.query<{ comment: string }>(
                        "SELECT obj_description(oid, 'pg_constraint') AS comment FROM pg_constraint WHERE conrelid = 'timeback_stored.source_bytes'::regclass AND conname = $1",
                        [constraint],
                      ),
                    );
              assert.strictEqual(
                named?.rows[0]?.comment === "bytea refinement check of SourceBytes.bytes",
                refusedBySpecification(bytes),
                `${label}: refused by the column's UTF-8 CHECK exactly where TextDecoder (fatal) refuses the bytes or they pass ${String(sourceBytesMax)}`,
              );
            }),
          ),
        (client) => Effect.promise(() => client.end()),
      );
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
