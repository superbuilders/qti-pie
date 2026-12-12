/**
 * The stored `LiveOwner` (`#timeback/schema.ts`, lane FILTER-KEYED) against an oracle of the
 * loaded rows and the changes after them: each live key whose live change states an owner holds
 * one row, its current owner's ("Owner live once"), and no other key does. A key withdrawn after it
 * was owned holds none, and a key whose owner a later change superseded holds the new owner's row
 * alone, the old one's gone. The rows are read whole from the installation's own table for the
 * relation, the one table (its indexes and the views over it aside) of its `ownerDigest` field
 * (`owner_digest`, its declared name in snake case), as the file's migration identity, which owns
 * it: no member of a login reads the relation's rows whole.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { loadInputOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";

/**
 * The live items the store holds, and how often one is the first owner's.
 */
const itemCount = 300;
const ownedEvery = 30;

/**
 * Every relation a `loadWrite` call states, empty.
 */
const emptyLoad = {
  BodyContent: [],
  BodySlot: [],
  ChangeRevision: [],
  ChoiceRename: [],
  ContentJson: [],
  ContentRawXml: [],
  DocumentChange: [],
  DocumentKey: [],
  DocumentMetadata: [],
  DocumentOwner: [],
  DocumentVersion: [],
  GapRename: [],
  JsonSlot: [],
  JsonSlotMedia: [],
  MediaFile: [],
  MetadataFacet: [],
  MetadataString: [],
  RawXmlBytes: [],
  RepairedRevision: [],
  ResponseRename: [],
  ResponseShape: [],
  ResponseValueShift: [],
  SourceBytes: [],
  SourceSlot: [],
  TestTool: [],
  TestTools: [],
  TitleBytes: [],
  VersionDocument: [],
  VersionInteraction: [],
  VersionItemCount: [],
  VersionItemType: [],
  VersionJson: [],
  VersionListing: [],
  VersionPrompt: [],
  VersionRawXml: [],
  VersionRepair: [],
  VersionTestMode: [],
} as const;

/**
 * The owned keys a later change moves: one withdrawn, and one whose owner the change supersedes
 * with another.
 */
const withdrawnAt = 150;
const supersededAt = 180;

/**
 * The first microsecond of the loaded times, and a millisecond's.
 */
const epoch = 1_700_000_000_000_000n;
const millisecond = 1000n;

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

describe("LiveOwner", () => {
  it.live(
    "holds each live owned key's current owner once, never a withdrawn key or a superseded owner",
    () =>
      Effect.gen(function* liveOwner() {
        const { connection, database } = yield* fileConnections("live_owner");
        const run = `o${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const template = yield* publishedOf(`${run}-template`, {
          bytes: 0,
          kind: "item",
          media: 0,
          stimulusRefs: 0,
        });
        const rows = Array.from({ length: itemCount }, (_, k) => ({
          createdAt: epoch + BigInt((k * 7) % itemCount) * 1000n * millisecond,
          identifier: `${run}-${String(k).padStart(3, "0")}`,
          owner: k % ownedEvery === 0 ? "alice" : k % 2 === 0 ? "bob" : undefined,
          updatedAt: epoch + BigInt(k) * 1000n * millisecond,
        }));
        const input = loadInputOf(rows.map((row) => rekeyed(template, row.identifier)));

        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const outcome = yield* db.workload.loadItemPublished.once({
              ...input,
              facts: {
                insert: {
                  ...input.facts.insert,
                  DocumentChange: input.facts.insert.DocumentChange.map((change, k) => ({
                    ...change,
                    createdAt: documentTime(rows[k]?.createdAt ?? epoch),
                    hasOwner: rows[k]?.owner !== undefined,
                    updatedAt: documentTime(rows[k]?.updatedAt ?? epoch),
                  })),
                  DocumentOwner: input.facts.insert.DocumentChange.flatMap((change, k) => {
                    const owner = rows[k]?.owner;

                    return owner === undefined
                      ? []
                      : [
                          {
                            identifier: change.identifier,
                            kind: change.kind,
                            owner,
                            seq: change.seq,
                          },
                        ];
                  }),
                },
              },
            });
            assert.strictEqual(outcome._tag, "accepted", "the items are loaded");
            const changeAt = (k: number) => {
              const change = input.facts.insert.DocumentChange[k];
              const row = rows[k];
              if (change === undefined || row === undefined) {
                throw new Error("a loaded change a row");
              }

              return {
                ...change,
                createdAt: documentTime(row.createdAt),
                hasOwner: row.owner !== undefined,
                updatedAt: documentTime(row.updatedAt),
              };
            };
            const withdrawn = changeAt(withdrawnAt);
            const superseded = changeAt(supersededAt);
            const later = yield* db.workload.loadWrite.once({
              facts: {
                insert: {
                  ...emptyLoad,
                  ChangeRevision: [withdrawn, superseded].map((change) => ({
                    floor: 0n,
                    identifier: change.identifier,
                    kind: change.kind,
                    revision: 2n,
                    seq: 1n,
                    source: "timeback" as const,
                  })),
                  DocumentChange: [
                    {
                      ...withdrawn,
                      seq: 1n,
                      standing: "withdrawn" as const,
                      updatedAt: documentTime(withdrawn.updatedAt + millisecond),
                    },
                    {
                      ...superseded,
                      ownerSeq: 1n,
                      seq: 1n,
                      updatedAt: documentTime(superseded.updatedAt + millisecond),
                    },
                  ],
                  DocumentOwner: [
                    {
                      identifier: superseded.identifier,
                      kind: superseded.kind,
                      owner: "bob",
                      seq: 1n,
                    },
                  ],
                },
              },
              params: {},
            });
            assert.strictEqual(
              later._tag,
              "accepted",
              "one owned key is withdrawn and another's owner superseded",
            );
          }),
          loader,
          { local: true },
        );
        const stored = yield* Effect.acquireUseRelease(
          Effect.flatMap(migrationClientOf(database), (client) =>
            Effect.as(
              Effect.promise(() => client.connect()),
              client,
            ),
          ),
          (client) =>
            Effect.gen(function* storedRows() {
              const tables = yield* Effect.promise(() =>
                client.query<{ table: string }>(
                  "SELECT a.attrelid::regclass::text AS table FROM pg_catalog.pg_attribute AS a JOIN pg_catalog.pg_class AS c ON c.oid = a.attrelid WHERE a.attname = 'owner_digest' AND NOT a.attisdropped AND c.relkind = 'r'",
                ),
              );
              const [table, ...others] = tables.rows;
              assert.isDefined(
                table,
                "the installation holds LiveOwner's table, the one table of an ownerDigest field",
              );
              assert.lengthOf(others, 0, "one table holds an ownerDigest field");

              return yield* Effect.promise(() =>
                client.query<{ identifier: string; owner: string }>(
                  `SELECT identifier, owner FROM ${table.table}`,
                ),
              );
            }),
          (client) => Effect.promise(() => client.end()),
        );
        const expected = rows.flatMap((row, k) =>
          k === withdrawnAt || row.owner === undefined
            ? []
            : [`${row.identifier} ${k === supersededAt ? "bob" : row.owner}`],
        );
        assertThat(
          stored.rows.map((one) => `${one.identifier} ${one.owner}`),
          multisetOf(expected),
          "each live owned key once, at its current owner: the withdrawn key absent, the superseded key at its new owner alone",
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
