/**
 * The load's pairing read (`versionDigestsOf` of `#timeback/logins.ts`) against the store it reads:
 * over a set of loaded items, each version asked for answers its stored document's digest, which
 * the admission computed of its canonical text (`Document.digest`), and a version the store does
 * not hold answers no row; and the read probes `VersionDocument`'s key once a key asked, with no
 * sequential scan, at two batch sizes, so its cost a key is one descent whatever the batch
 * (QTI-service's ask, 2026-12-11).
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import { versionDigestsMax } from "#timeback/logins.ts";
import { packageNameOf } from "#timeback/package-name.ts";
import { loadInputOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";
import { versionDigestKeys } from "#timeback/version-digests.ts";

/**
 * One key a bound check counts.
 */
const key = { identifier: "k", kind: "item", number: 0n } as const;

/**
 * A loaded item's shape: small, of no media.
 */
const itemShape = { bytes: 1024, kind: "item", media: 0, stimulusRefs: 0 } as const;

/**
 * The two batch sizes the read is measured at.
 */
const fewKeys = 4;
const moreKeys = 64;

describe("versionDigestsOf", () => {
  it.live(
    "answers each stored version's digest and nothing for one not stored, one key probe a key",
    () =>
      Effect.gen(function* digests() {
        const { connection } = yield* fileConnections("version_digests");
        const run = `v${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const template = yield* publishedOf(`${run}-template`, packageNameOf(0), itemShape);
        const items = Array.from({ length: moreKeys }, (_, k) =>
          rekeyed(template, `${run}-${String(k)}`, packageNameOf(k + 1)),
        );

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({ facts: {}, params: { floor: 0n, ordinal: 0n } });
            const loaded = yield* db.workload.loadItemPublished.once(loadInputOf(items));
            assert.strictEqual(loaded._tag, "accepted", "the items are loaded");

            const keysOf = (count: number) => [
              ...items.slice(0, count).map((item) => ({
                identifier: item.identifier,
                kind: "item" as const,
                number: 0n,
              })),
              { identifier: `${run}-absent`, kind: "item" as const, number: 0n },
            ];
            const answered = [
              ...(yield* db.workload.versionDigestsOf.once({
                facts: {},
                params: { keys: keysOf(moreKeys) },
              })),
            ];
            assert.sameDeepMembers(
              answered.map((row) => [row.identifier, row.number, row.digest.toString()]),
              items.map((item) => [item.identifier, 0n, String(item.qti.Document[0]?.digest)]),
              "each stored version's digest, and no row for the version not stored",
            );

            const descentsAt = (count: number) =>
              Effect.map(
                db.workload.versionDigestsOf.measure({
                  facts: {},
                  params: { keys: keysOf(count) },
                }),
                (measured) => {
                  const table = measured.tables.find((each) => each.table === "version_document");
                  assert.isTrue(
                    measured.tables.every((each) => each.scans === 0),
                    "no sequential scan",
                  );

                  return (table?.indexes ?? []).reduce((sum, index) => sum + index.searches, 0);
                },
              );
            const few = yield* descentsAt(fewKeys);
            const more = yield* descentsAt(moreKeys);
            assert.isAtMost(
              more - few,
              moreKeys - fewKeys,
              "at most one descent of VersionDocument's key a key asked",
            );
          }),
          loader,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );

  it.effect("refuses a call past its bound before any SQL, and takes one at it", () =>
    Effect.gen(function* bound() {
      const at = Array.from({ length: versionDigestsMax }, () => key);
      assert.strictEqual((yield* versionDigestKeys(at)).length, versionDigestsMax);
      const past = yield* Effect.flip(versionDigestKeys([...at, key]));
      assert.deepStrictEqual([past.keys, past.limit], [versionDigestsMax + 1, versionDigestsMax]);
    }),
  );
});
