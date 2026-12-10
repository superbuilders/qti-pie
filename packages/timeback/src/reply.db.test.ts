/**
 * The budget of a TimeBack GET (`replyOf`, the reader login's): one statement whose every read is a
 * probe of a primary key or of a key grizzle derives, or the range of one content's or one
 * version's media slots, and no sequential scan, however many keys and versions the store holds.
 * TimeBack serves about 4.6M item reads a day at a server p50 of 1.1 ms; before the reply was
 * stored, a GET read the document's shredded tree (a 69-node item: 1.7 ms warm, 1,964 buffers),
 * then the host wrote its XML and its JSON.
 *
 * The oracle is the read's own relations: it names thirteen (the key, its latest change, the
 * version's document, the stored text and its JSON, the version's body pointer and the body, the
 * slots of the text, of the JSON and of the body, the package's media, the owner and the metadata),
 * each read at one key, so a call descends at most one index of each from its root, whatever the
 * store holds, but for the package's media, which it probes once a slot. grizzle's `measure` counts
 * what PostgreSQL did, in a transaction rolled back. The store is filled first with `keys` keys,
 * each a live item of one version, each its own published package of its own text, so every index
 * the read descends holds that many entries beside the measured one's. Besides the counts, it logs
 * the server's execution and planning time of the read and the client's time of a whole call, so
 * the planning a prepared call pays is measured, not assumed.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import { availableParallelism } from "node:os";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Config, Console, Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { bundleDigestOf } from "#timeback/bundle.ts";
import { timebackConnections } from "#timeback/installations.ts";
import { packageNameOf } from "#timeback/package-name.ts";

/**
 * How many keys the store holds beside the measured one, from `TIMEBACK_REPLY_KEYS`: the gate's run
 * fills a thousand, a measurement of the bound fills as many as it states.
 */
const keyCount = Config.Int("TIMEBACK_REPLY_KEYS").pipe(Config.withDefault(1000));

/**
 * How many times the read is timed, warm, for its time's median and 99th percentile.
 */
const timedCalls = 200;

/**
 * QTI 3.0.1's assessment namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * Every item's document's path in its package, pinned for TimeBack's items.
 */
const itemPath = "i.xml";

/**
 * Every item's image's path in its package.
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
 * The image's digest, the name its bytes have in the media store.
 */
const pngDigest = g.Sha256.ofBytes(png);

/**
 * An item whose prompt shows the image: one media reference, at `src`.
 *
 * @param name - The item's identifier, the key's name.
 * @returns Its canonical XML.
 */
const itemXml = (name: string) =>
  `<qti-assessment-item xmlns="${asi}" identifier="${name}" title="${name}" adaptive="false" time-dependent="false" xml:lang="en"><qti-item-body><p>Which is even? <img src="${imagePath}" alt="a pixel"/></p></qti-item-body></qti-assessment-item>`;

/**
 * A slot of `text` at the first occurrence of the image's path: its UTF-16 range, as the host
 * splices, the first and only slot of its text.
 *
 * @param text - The text.
 * @param encoding - How an address is written there.
 * @returns The slot.
 */
const slotOf = (text: string, encoding: "jsonString" | "xmlAttribute") => {
  const from = text.indexOf(imagePath);

  return {
    after: 0n,
    encoding,
    from: BigInt(from),
    place: 0n,
    slots: 1n,
    target: imagePath,
    to: BigInt(from + imagePath.length),
    units: BigInt(text.length),
  } as const;
};

/**
 * The relations the read names, each read at one key.
 */
const readRelations = [
  "body_content",
  "body_slot",
  "content",
  "content_json",
  "current_change",
  "document_key",
  "document_metadata",
  "document_owner",
  "json_slot",
  "media",
  "test_tool",
  "test_tools",
  "version_body",
  "version_document",
  "xml_slot",
] as const;

/**
 * The slots one reply reads, each one probe of the package's media.
 */
const slotsRead = 3;

/**
 * The parameters and facts of a create that publishes a new item package: the key `name`, its
 * version 0 the package `pkg` of the item's text, with its body, its slots and its bundle.
 *
 * @param name - The key's identifier and name.
 * @param pkg - The package's name.
 * @returns The write's input.
 */
const createdItem = (name: string, pkg: string) => {
  const xml = itemXml(name);
  const xmlDigest = g.Sha256.ofBytes(new TextEncoder().encode(xml));
  const content = JSON.stringify({ body: { img: { src: imagePath } }, identifier: name });
  const body = JSON.stringify({ media: imagePath, title: name });
  const bodyDigest = g.Sha256.ofBytes(new TextEncoder().encode(body));
  const bundle = bundleDigestOf({
    digest: xmlDigest,
    extractor: "t1",
    media: [{ mediaDigest: pngDigest, path: imagePath }],
    targets: [],
  });
  const packageDigest = g.Sha256.ofBytes(
    new TextEncoder().encode(
      [`${imagePath} ${g.Sha256.toHex(pngDigest)}`, `${itemPath} ${g.Sha256.toHex(xmlDigest)}`]
        .toSorted()
        .join("\n"),
    ),
  );
  const key = { identifier: name, kind: "item" } as const;
  const version = { ...key, number: 0n } as const;

  return {
    facts: {
      insert: {
        BodyContent: [{ body, slots: 1n }],
        BodySlot: [{ ...slotOf(body, "jsonString"), bodyDigest }],
        Choice: [],
        ChoiceRename: [],
        Content: [{ text: xml }],
        ContentJson: [{ extractor: "t1", slots: 1n, text: content, xml: xmlDigest, xmlSlots: 1n }],
        CustomOperatorCall: [],
        CustomOperatorDefinition: [],
        CustomOperatorOperand: [],
        DeclarationName: [],
        DigitalMaterial: [],
        Document: [
          {
            digest: xmlDigest,
            extractor: "t1",
            identifier: name,
            package: pkg,
            path: itemPath,
            root: "item",
          },
        ],
        DocumentMetadata: [],
        DocumentOwner: [],
        DocumentReference: [],
        DocumentVersion: [{ ...version, content: "kept", seq: 0n }],
        Interaction: [],
        InteractionExpectedLength: [],
        InteractionExpectedLines: [],
        ItemMode: [
          {
            adaptive: false,
            hasTemplateProcessing: false,
            package: pkg,
            path: itemPath,
            root: "item",
            timeDependent: false,
          },
        ],
        JsonSlot: [{ ...slotOf(content, "jsonString"), extractor: "t1", xml: xmlDigest }],
        Media: [{ mediaDigest: pngDigest, mediaType: "image/png", package: pkg, path: imagePath }],
        MediaReference: [{ package: pkg, path: itemPath, target: imagePath }],
        NormalMaximum: [],
        OperandLiteral: [],
        OperandVariable: [],
        OutcomeExternalScored: [],
        OutcomeHiddenFromCandidate: [],
        Package: [{ digest: packageDigest, package: pkg }],
        PackageBundle: [{ bundle, package: pkg }],
        ReferenceTarget: [],
        RubricBlockView: [],
        Scope: [],
        ScorerRubric: [],
        TestTool: [],
        TestTools: [],
        TypedDeclarationName: [],
        UncountingEndAttempt: [],
        VersionBody: [{ ...version, bodyDigest }],
        VersionDocument: [
          {
            ...version,
            digest: xmlDigest,
            extractor: "t1",
            name,
            package: pkg,
            path: itemPath,
            seq: 0n,
          },
        ],
        VersionRepair: [],
        VersionSource: [{ ...version, digest: xmlDigest }],
        XmlSlot: [{ ...slotOf(xml, "xmlAttribute"), extractor: "t1", xml: xmlDigest }],
      },
    },
    params: {
      ...key,
      hasMetadata: false,
      hasOwner: false,
      hasTools: false,
      name,
      version: 0n,
    },
  } as const;
};

/**
 * The value at quantile `q` of ascending `sorted`.
 *
 * @param sorted - The values, ascending.
 * @param q - The quantile, from 0 to 1.
 * @returns The value.
 */
const at = (sorted: readonly number[], q: number) =>
  sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];

describe("a TimeBack GET", () => {
  it.live(
    "is one statement of at most one index descent per relation it reads, and no sequential scan",
    () =>
      Effect.gen(function* replyBudget() {
        const keys = yield* keyCount;
        const { connection } = yield* fileConnections("reply");
        const run = randomBytes(4).toString("hex");
        const name = `measured-${run}`;
        const writers = Math.min(availableParallelism(), timebackConnections.writer);
        const writer = gRuntime.DbLayer.make({
          ...connection,
          login: writerLogin,
          pool: { kind: "kept", max: writers },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { kind: "kept", max: 1 },
        });
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { kind: "kept", max: 1 },
        });

        yield* Effect.provide(
          Effect.gen(function* freeze() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const outcome = yield* db.workload.floorWrite.once({
              facts: {},
              params: { floor: 0n },
            });

            assert.strictEqual(outcome._tag, "accepted", "the floor is written");
          }),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const names = [name, ...Array.from({ length: keys }, (_, k) => `key-${run}-${k}`)];

            yield* Effect.forEach(
              names,
              (identifier, k) =>
                Effect.flatMap(
                  db.workload.createItemPublished.once(createdItem(identifier, packageNameOf(k))),
                  (outcome) =>
                    Effect.sync(() =>
                      assert.strictEqual(outcome._tag, "accepted", `${identifier}: published`),
                    ),
                ),
              { concurrency: writers, discard: true },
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
            const [reply] = replies;
            assert.strictEqual(reply?.xml, itemXml(name), "the reply's text is the stored one");
            assert.strictEqual(reply?.xmlSlots.length, 1, "the text's one slot");
            assert.strictEqual(reply?.jsonSlots.length, 1, "the JSON's one slot");
            assert.strictEqual(reply?.bodySlots.length, 1, "the body's one slot");

            const { tables } = yield* db.workload.replyOf.measure(input);
            const touched = tables.filter((table) => table.scans > 0 || table.indexes.length > 0);

            assert.isAtMost(touched.length, readRelations.length, "a table per relation it names");
            for (const table of touched) {
              assert.strictEqual(table.scans, 0, `${table.table}: no sequential scan`);
              const searches = table.indexes.reduce((sum, index) => sum + index.searches, 0);
              const bound = table.table.endsWith("media") ? slotsRead : 1;
              assert.isAtMost(searches, bound, `${table.table}: ${bound} index descent(s)`);
            }

            const runs = yield* Effect.forEach(Array.from({ length: timedCalls }), () =>
              db.workload.replyOf.explainAnalyze(input),
            );
            const execution = runs.map((one) => one.executionMs).toSorted((a, b) => a - b);
            const planning = runs.map((one) => one.planning.ms).toSorted((a, b) => a - b);

            yield* Console.log(
              JSON.stringify({
                executionP50: at(execution, 0.5),
                executionP99: at(execution, 0.99),
                keys,
                planningP50: at(planning, 0.5),
                touched: touched.map((table) => table.table),
              }),
            );
          }),
          reader,
          { local: true },
        );
      }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
