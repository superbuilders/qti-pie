/**
 * The budget of a TimeBack GET (`replyOf`, the reader login's): one statement whose every read is a
 * probe of a primary key or of a key grizzle derives, or the range of one content's or one
 * version's media slots, and no sequential scan, however many keys and versions the store holds.
 * TimeBack serves about 4.6M item reads a day at a server p50 of 1.1 ms; before the reply was
 * stored, a GET read the document's shredded tree (a 69-node item: 1.7 ms warm, 1,964 buffers),
 * then the host wrote its XML and its JSON.
 *
 * The oracle is the read's own relations: it names ten (the key, its latest change, its current
 * version, the version's document, the stored content, the version's body, the content's slots,
 * the body's slots, the owner and the metadata), each read at one key, so a call descends at most
 * ten indexes from their roots, whatever the store holds. grizzle's `measure` counts what
 * PostgreSQL did, in a transaction rolled back. The store is filled first with `keys` keys, each a
 * live item of one version of the measured content, so every index the read descends holds that
 * many entries beside the measured one's.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { availableParallelism } from "node:os";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { importRowsOf } from "@qti-pie/pantry/import/program.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { Config, Console, Effect, FileSystem } from "effect";
import { escapeIdentifier } from "pg";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { packageNameOf } from "#timeback/package-name.ts";
import { TimebackStored } from "#timeback/schema.ts";

/**
 * How many keys the store holds beside the measured one, from `TIMEBACK_REPLY_KEYS`: the gate's run
 * fills a thousand, a measurement of the bound fills as many as it states.
 */
const keyCount = Config.Int("TIMEBACK_REPLY_KEYS").pipe(Config.withDefault(1000));

/**
 * How many times the read is timed, warm, for its server time's median and 99th percentile.
 */
const timedCalls = 200;

/**
 * The stored content's and the version body's tables, as the installation names them, which the
 * measurement's sizes read as the owner.
 */
const storedTable = `${escapeIdentifier(g.schemaNameOf(TimebackStored))}.${escapeIdentifier("stored_content")}`;
const bodyTable = `${escapeIdentifier(g.schemaNameOf(TimebackStored))}.${escapeIdentifier("version_body")}`;

/**
 * QTI 3.0.1's assessment namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The measured item's document's path in its package.
 */
const itemPath = "item.xml";

/**
 * The measured item's image's path in its package.
 */
const imagePath = "img.png";

/**
 * A PNG of one transparent pixel.
 */
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

/**
 * A choice item whose prompt shows the image: one media reference, at `src`.
 *
 * @param name - The item's identifier, the key's NCName.
 * @returns Its XML.
 */
const itemXml = (name: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${name}" title="${name}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>C</qti-value></qti-correct-response></qti-response-declaration>
<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>
<qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>Which is even? <img src="${imagePath}" alt="a pixel"/></qti-prompt><qti-simple-choice identifier="A">7</qti-simple-choice><qti-simple-choice identifier="B">9</qti-simple-choice><qti-simple-choice identifier="C">10</qti-simple-choice></qti-choice-interaction></qti-item-body>
<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

/**
 * The measured package's files, written into `dir`: its manifest, the item and its image.
 *
 * @param dir - An empty folder.
 * @param name - The item's identifier.
 */
const writeItemPackage = (dir: string, name: string): void => {
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    path.join(dir, "imsmanifest.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${name}-package"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="${name}" type="imsqti_item_xmlv3p0" href="${itemPath}"><file href="${itemPath}"/><file href="${imagePath}"/></resource></resources></manifest>`,
  );
  writeFileSync(path.join(dir, itemPath), itemXml(name));
  writeFileSync(path.join(dir, imagePath), png);
};

/**
 * A slot of `text` at the first occurrence of `reference`: its UTF-16 range, as the host splices.
 *
 * @param text - The text.
 * @param reference - The reference's text in it.
 * @returns The range.
 */
const rangeOf = (text: string, reference: string) => {
  const from = text.indexOf(reference);

  return { from: BigInt(from), to: BigInt(from + reference.length) };
};

/**
 * The relations the read names, each read at one key, each a table of the installation (a stored
 * derived relation's rows are its canonical table's).
 */
const readRelations = [
  "BodySlot",
  "ContentSlot",
  "CurrentChange",
  "CurrentVersion",
  "DocumentKey",
  "DocumentMetadata",
  "DocumentOwner",
  "StoredContent",
  "VersionBody",
  "VersionDocument",
] as const;

describe("a TimeBack GET", () => {
  it.live(
    "is one statement of at most one index descent per relation it reads, and no sequential scan",
    () =>
      Effect.gen(function* replyBudget() {
        const fs = yield* FileSystem.FileSystem;
        const keys = yield* keyCount;
        const { connection, database } = yield* fileConnections("reply");
        const run = randomBytes(4).toString("hex");
        const pkg = packageNameOf(0);
        const name = `measured-${run}`;
        const dir = yield* fs.makeTempDirectoryScoped({ prefix: "reply-" });
        writeItemPackage(dir, name);
        const read = yield* readPackage(
          PackageLocation.Directory({ path: dir }),
          StoredName.make(pkg),
        );
        const rows = yield* importRowsOf(read);
        const xml = itemXml(name);
        const content = JSON.stringify({ body: { img: { src: imagePath } }, identifier: name });
        const body = JSON.stringify({ media: imagePath, title: name });
        const media = g.Sha256.ofBytes(png);
        const source = g.Sha256.ofBytes(new TextEncoder().encode(xml));
        const slot = (text: string, encoding: "jsonString" | "xmlAttribute") => ({
          ...rangeOf(text, imagePath),
          after: 0n,
          digest: media,
          encoding,
          path: imagePath,
          place: 0n,
          slots: 1n,
          units: BigInt(text.length),
        });
        const version = (identifier: string) =>
          ({
            BodySlot: [
              { ...slot(body, "jsonString"), identifier, kind: "item", number: 0n, package: pkg },
            ],
            ChoiceRename: [],
            DocumentKey: [{ floor: 0n, identifier, kind: "item", name: identifier }],
            DocumentMetadata: [],
            DocumentOwner: [],
            DocumentVersion: [{ content: "kept", identifier, kind: "item", number: 0n }],
            VersionBody: [{ body, bodySlots: 1n, identifier, kind: "item", number: 0n }],
            VersionDocument: [
              {
                identifier,
                kind: "item",
                number: 0n,
                package: pkg,
                path: itemPath,
                root: "qti-assessment-item",
              },
            ],
            VersionRepair: [],
            VersionSource: [{ digest: source, identifier, kind: "item", number: 0n }],
          }) as const;
        const created = (identifier: string) =>
          ({
            identifier,
            kind: "item",
            metadataSeq: 0n,
            ownerSeq: 0n,
            revision: 1n,
            seq: 0n,
            standing: "live",
          }) as const;
        const writer = gRuntime.DbLayer.make({
          ...connection,
          login: writerLogin,
          pool: { kind: "kept", max: 1 },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { kind: "kept", max: 1 },
        });

        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const published = yield* db.workload.restartPublished.once({
              facts: {
                insert: {
                  ...rows.insert,
                  ...version(name),
                  ContentSlot: [
                    { ...slot(xml, "xmlAttribute"), form: "xml", package: pkg },
                    { ...slot(content, "jsonString"), form: "content", package: pkg },
                  ],
                  ItemRefTrait: [],
                  ReferenceTarget: [],
                  StoredContent: [
                    { content, contentSlots: 1n, package: pkg, path: itemPath, xml, xmlSlots: 1n },
                  ],
                },
              },
              params: { ...created(name), package: pkg },
            });
            assert.strictEqual(published._tag, "accepted", "the measured item is published");

            yield* Effect.forEach(
              Array.from({ length: keys }, (_, k) => `key-${run}-${k}`),
              (identifier) =>
                Effect.flatMap(
                  db.workload.restartWrite.once({
                    facts: { insert: version(identifier) },
                    params: created(identifier),
                  }),
                  (outcome) =>
                    Effect.sync(() =>
                      assert.strictEqual(outcome._tag, "accepted", `${identifier}: written`),
                    ),
                ),
              { concurrency: availableParallelism(), discard: true },
            );
          }),
          writer,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* measure() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const input = { facts: {}, params: { identifier: name, kind: "item" } } as const;
            const replies = [...(yield* db.workload.replyOf.once(input))];

            assert.strictEqual(replies.length, 1, "the key's reply is one row");
            const { tables } = yield* db.workload.replyOf.measure(input);
            const touched = tables.filter((table) => table.scans > 0 || table.indexes.length > 0);

            assert.isAtMost(touched.length, readRelations.length, "a table per relation it names");
            for (const table of touched) {
              assert.strictEqual(table.scans, 0, `${table.table}: no sequential scan`);
              const searches = table.indexes.reduce((sum, index) => sum + index.searches, 0);
              assert.isAtMost(searches, 1, `${table.table}: one index descent`);
            }

            const timed = yield* Effect.forEach(Array.from({ length: timedCalls }), () =>
              db.workload.replyOf.explainAnalyze(input),
            );
            const execution = timed.map((call) => call.executionMs).toSorted((a, b) => a - b);
            const planning = timed.map((call) => call.planning.ms).toSorted((a, b) => a - b);
            const at = (sorted: readonly number[], q: number) =>
              sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
            const client = yield* Effect.acquireRelease(
              Effect.flatMap(migrationClientOf(database), (opened) =>
                Effect.promise(() => opened.connect().then(() => opened)),
              ),
              (opened) => Effect.promise(() => opened.end()),
            );
            const sizes = yield* Effect.promise(() =>
              client.query<Readonly<Record<string, string>>>(
                `SELECT
                   (SELECT pg_column_size(c.xml) FROM ${storedTable} c LIMIT 1) AS xml,
                   (SELECT pg_column_size(c.content) FROM ${storedTable} c LIMIT 1) AS content,
                   (SELECT pg_column_size(c.*) FROM ${storedTable} c LIMIT 1) AS stored_row,
                   (SELECT avg(pg_column_size(b.*)) FROM ${bodyTable} b) AS body_row`,
              ),
            );
            yield* Console.log(
              JSON.stringify({
                bytes: sizes.rows[0],
                executionP50: at(execution, 0.5),
                executionP99: at(execution, 0.99),
                keys,
                planningP50: at(planning, 0.5),
              }),
            );
          }),
          reader,
          { local: true },
        );
      }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
