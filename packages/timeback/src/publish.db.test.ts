/**
 * The publish the bulk loader and the live writer share (`publishFactsOf` of
 * `#timeback/publish.ts`, QTI-service's P1) against Echo's property, QTI-service's own
 * (2026-12-11): serve, write back, read. An item whose source holds a signed address of the media
 * origin is published and served with a fresh grant; its served `rawXml`, sent back as a write, is
 * published again and stores the very bytes the first stored, each address its digest's placeholder
 * and never an address, so the write-back sees no change of content; and the served content JSON is
 * the content tree the old service's reader (`readSentXml` of `#timeback/sent.ts`) makes of the
 * served `rawXml`.
 *
 * @module
 */
import { sentKeysAt } from "#timeback/put-input.ts";
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { Effect, Option } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import type { Munged } from "#timeback/munged.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import { noMungedStructure } from "#timeback/munged.ts";
import { itemFactsOf, noMediaVerdicts, publishFactsOf, versionFactsAt } from "#timeback/publish.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { readSentXml, sentDocumentOf } from "#timeback/sent.ts";
import { servedTextsOf, sourcePlaceholderOf } from "#timeback/splice.ts";

/**
 * The media origin, the service's `METIS_MEDIA_ORIGIN` in production: an input, never a literal of
 * the publisher's.
 */
const origin = "https://media.example.test";

/**
 * A PNG of one transparent pixel, the item's one image, and its digest.
 */
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);
const pngDigest = g.Sha256.ofBytes(png);

/**
 * A signed address of the image on the origin, as a reply grants it: its query is the grant's.
 *
 * @param grant - The grant's signature.
 * @returns The address.
 */
const signedOf = (grant: string) =>
  `${origin}/media/${g.Sha256.toHex(pngDigest)}?Expires=1&Signature=${grant}`;

/**
 * An item's source holding one image at `address`, as a writer sends it, its declaration first.
 *
 * @param identifier - The item's identifier.
 * @param address - The image's address, as an XML attribute writes it.
 * @returns The source.
 */
const sourceOf = (identifier: string, address: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="Café ${identifier}" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><p><img src="${address}" alt="a pixel"/></p><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * What munge makes of a sent item for this test: each origin address of the source a slot of its
 * octets, the converted text the source with that address written as the package's media path.
 *
 * @param sent - The sent text.
 * @param identifier - The item's identifier.
 * @returns The munged value.
 */
const mungedOf = (sent: string, identifier: string): Munged => {
  const opening = 'src="';
  const at = sent.indexOf(`${opening}${origin}/media/`) + opening.length;
  const end = sent.indexOf('"', at);
  const written = sent.slice(at, end);
  const from = new TextEncoder().encode(sent.slice(0, at)).length;
  const path = `media/${g.Sha256.toHex(pngDigest)}.png`;

  return {
    gapRenames: [],
    interactionType: "choice",
    media: [{ digest: pngDigest, path, put: Option.some(png) }],
    references: [],
    renames: [],
    repairs: [],
    responseRenames: [],
    responseShifts: [],
    rootTitle: new TextEncoder().encode(`Café ${identifier}`),
    rubrics: [],
    sourceRoot: identifier,
    sourceSlots: [
      {
        address: written.replaceAll("&amp;", "&"),
        digest: pngDigest,
        from,
        to: from + new TextEncoder().encode(written).length,
      },
    ],
    structure: noMungedStructure,
    text: sent.slice(sent.indexOf("<qti-assessment-item")).replace(written, path),
  };
};

/**
 * The instant every change of the test is stamped at, 2026-12-11T00:00:00Z in microseconds: a
 * constant, since no verdict reads it.
 */
const changedAt = 1_796_947_200_000_000n;

describe("a publish", () => {
  it.live(
    "stores a source of placeholders that a written-back reply publishes again unchanged",
    () =>
      Effect.gen(function* echo() {
        const { connection } = yield* fileConnections("publish");
        const identifier = `p${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const sent = sourceOf(identifier, signedOf("first").replaceAll("&", "&amp;"));
        const contentOf = (text: string) =>
          readSentXml(text).pipe(
            Effect.map(({ content }) => new TextEncoder().encode(JSON.stringify(content))),
          );
        const input = (text: string) =>
          Effect.map(contentOf(text), (content) => ({
            columns: Option.none(),
            identifier,
            kind: "item" as const,
            name: identifier,
            received: text,
            row: Option.some({
              body: new TextEncoder().encode(JSON.stringify({ identifier, title: "Café" })),
              content,
              title: new TextEncoder().encode("Café"),
            }),
            verdicts: noMediaVerdicts,
          }));
        const first = yield* publishFactsOf(
          yield* sentDocumentOf(new TextEncoder().encode(sent)),
          mungedOf(sent, identifier),
          yield* input(sent),
        );
        const [stored] = first.timeback.SourceBytes;
        const storedText = new TextDecoder().decode(stored?.bytes);
        assert.include(
          storedText,
          sourcePlaceholderOf(pngDigest),
          "the source holds the placeholder",
        );
        assert.notInclude(storedText, "Signature", "the source holds no address of ours");
        assert.deepStrictEqual(first.puts, [{ bytes: png, digest: pngDigest }]);

        const micros = g.mintOf(documentTimeKey)(changedAt);
        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const loaded = yield* db.workload.loadItemPublished.once({
              facts: {
                insert: {
                  ...itemFactsOf(first),
                  ...versionFactsAt(first.version, {
                    identifier,
                    kind: "item",
                    number: 0n,
                    seq: 0n,
                  }),
                  ChangeRevision: [
                    {
                      floor: 0n,
                      identifier,
                      kind: "item",
                      revision: 1n,
                      seq: 0n,
                      source: "timeback",
                    },
                  ],
                  DocumentChange: [
                    {
                      createdAt: micros,
                      floor: 0n,
                      hasMetadata: false,
                      hasOwner: false,
                      hasTools: false,
                      identifier,
                      kind: "item",
                      metadataSeq: 0n,
                      ownerSeq: 0n,
                      seq: 0n,
                      source: "timeback",
                      standing: "live",
                      toolsSeq: 0n,
                      updatedAt: micros,
                      version: 0n,
                    },
                  ],
                  DocumentKey: [
                    {
                      identifier,
                      identifierFolded: folded(identifier),
                      kind: "item",
                      name: identifier,
                      ordinal: 1n,
                      ordinalFloor: 0n,
                    },
                  ],
                  DocumentMetadata: [],
                  DocumentOwner: [],
                  MetadataFacet: [],
                  MetadataString: [],
                  RepairedRevision: [],
                  TestTool: [],
                  TestTools: [],
                  VersionListing: [
                    {
                      identifier,
                      kind: "item",
                      number: 0n,
                      titleFolded: folded("Café"),
                      titleOrder: titleOrderOf(new TextEncoder().encode("Café")),
                    },
                  ],
                },
              },
              params: { sentKeys: sentKeysAt(first, 0n) },
            });
            assert.strictEqual(loaded._tag, "accepted", "the item is loaded");
            const extensions = [
              ...(yield* db.workload.mediaExtensionsOf.once({
                facts: {},
                params: { digests: [{ mediaDigest: pngDigest }] },
              })),
            ];
            assert.deepStrictEqual(
              extensions.map((row) => row.extension),
              ["png"],
              "the image's digest names the extension its first publish stored",
            );
          }),
          loader,
          { local: true },
        );

        const [reply] = yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});

            return [
              ...(yield* db.workload.replyOf.once({
                facts: {},
                params: { identifier, kind: "item" },
              })),
            ];
          }),
          reader,
          { local: true },
        );
        if (reply === undefined) {
          return yield* Effect.die(new Error("the loaded item is read"));
        }
        const served = servedTextsOf(
          {
            body: reply.body,
            bodySlots: reply.bodySlots,
            content: reply.content,
            jsonMedia: reply.jsonMedia,
            jsonSlots: reply.jsonSlots,
            rawXml: reply.rawXml,
            sourceSlots: reply.sourceSlots,
          },
          () => signedOf("fresh"),
        );
        assert.include(served.rawXml, signedOf("fresh").replaceAll("&", "&amp;"), "a fresh grant");
        assert.strictEqual(
          served.content,
          new TextDecoder().decode(yield* contentOf(served.rawXml)),
          "the served content JSON is the reader's tree of the served source",
        );

        const again = yield* publishFactsOf(
          yield* sentDocumentOf(new TextEncoder().encode(served.rawXml)),
          mungedOf(served.rawXml, identifier),
          yield* input(served.rawXml),
        );
        assert.deepStrictEqual(
          again.timeback.SourceBytes[0]?.bytes,
          stored?.bytes,
          "the written-back reply stores the very source it was served from",
        );
        assert.deepStrictEqual(again.version.document.source, first.version.document.source);
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );

  it.live(
    "serves a content JSON of one media slot and no rawXml member, its media filled (NEON-T #3)",
    () =>
      Effect.gen(function* oneMediaSlot() {
        const { connection } = yield* fileConnections("publish_media");
        const identifier = `p${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const sent = sourceOf(identifier, signedOf("first").replaceAll("&", "&amp;"));
        const published = yield* publishFactsOf(
          yield* sentDocumentOf(new TextEncoder().encode(sent)),
          mungedOf(sent, identifier),
          {
            columns: Option.none(),
            identifier,
            kind: "item",
            name: identifier,
            received: sent,
            row: Option.some({
              body: new TextEncoder().encode(JSON.stringify({ identifier })),
              content: new TextEncoder().encode(
                JSON.stringify({ identifier, src: signedOf("first") }),
              ),
              title: new TextEncoder().encode("Café"),
            }),
            verdicts: noMediaVerdicts,
          },
        );
        assert.deepStrictEqual(
          published.timeback.JsonSlot.map((slot) => slot.fill),
          ["media"],
          "the JSON's one slot is a media slot",
        );
        const micros = g.mintOf(documentTimeKey)(BigInt(Date.UTC(2026, 11, 11)) * 1000n);
        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const loaded = yield* db.workload.loadItemPublished.once({
              facts: {
                insert: {
                  ...itemFactsOf(published),
                  ...versionFactsAt(published.version, {
                    identifier,
                    kind: "item",
                    number: 0n,
                    seq: 0n,
                  }),
                  ChangeRevision: [
                    {
                      floor: 0n,
                      identifier,
                      kind: "item",
                      revision: 1n,
                      seq: 0n,
                      source: "timeback",
                    },
                  ],
                  DocumentChange: [
                    {
                      createdAt: micros,
                      floor: 0n,
                      hasMetadata: false,
                      hasOwner: false,
                      hasTools: false,
                      identifier,
                      kind: "item",
                      metadataSeq: 0n,
                      ownerSeq: 0n,
                      seq: 0n,
                      source: "timeback",
                      standing: "live",
                      toolsSeq: 0n,
                      updatedAt: micros,
                      version: 0n,
                    },
                  ],
                  DocumentKey: [
                    {
                      identifier,
                      identifierFolded: folded(identifier),
                      kind: "item",
                      name: identifier,
                      ordinal: 1n,
                      ordinalFloor: 0n,
                    },
                  ],
                  DocumentMetadata: [],
                  DocumentOwner: [],
                  MetadataFacet: [],
                  MetadataString: [],
                  RepairedRevision: [],
                  TestTool: [],
                  TestTools: [],
                  VersionListing: [
                    {
                      identifier,
                      kind: "item",
                      number: 0n,
                      titleFolded: folded("Café"),
                      titleOrder: titleOrderOf(new TextEncoder().encode("Café")),
                    },
                  ],
                },
              },
              params: { sentKeys: sentKeysAt(published, 0n) },
            });
            assert.strictEqual(loaded._tag, "accepted", "the item is loaded");
          }),
          loader,
          { local: true },
        );
        const [reply] = yield* Effect.provide(
          Effect.flatMap(gRuntime.Db.open(readerLogin.roles.reader, {}), (db) =>
            Effect.map(
              db.workload.replyOf.once({ facts: {}, params: { identifier, kind: "item" } }),
              (rows) => [...rows],
            ),
          ),
          reader,
          { local: true },
        );
        if (reply === undefined) {
          return yield* Effect.die(new Error("the loaded item is read"));
        }
        const served = servedTextsOf(
          {
            body: reply.body,
            bodySlots: reply.bodySlots,
            content: reply.content,
            jsonMedia: reply.jsonMedia,
            jsonSlots: reply.jsonSlots,
            rawXml: reply.rawXml,
            sourceSlots: reply.sourceSlots,
          },
          () => signedOf("fresh"),
        );
        assert.deepStrictEqual(
          JSON.parse(served.content),
          { identifier, src: signedOf("fresh") },
          "the JSON's media slot is filled with a fresh address",
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
