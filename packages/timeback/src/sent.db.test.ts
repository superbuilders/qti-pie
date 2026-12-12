/**
 * A version's sent digest (`VersionSent`, QTI-service's ruling K) against upstream's no-op PUT
 * (beyond-qti-2 9d08345 `src/db/document-store.ts` updateRow and changesNothing, which compare the
 * stored `raw_xml`, `src/routes/xml-body.ts` readXmlBody's text without its declaration): a PUT of
 * the comparison text its key's current version holds writes nothing and answers the same revision,
 * whatever declaration either side carries; a metadata change alone moves the revision and adds no
 * version; a changed text adds a version, and one whose only change is a media address that
 * resolves to the same media shares the current version's source; a loaded version that was
 * repaired holds its `raw_xml`'s digest, so a PUT of the raw form is no change and the repair
 * stays. The oracle of every stored digest is `sentDigestOf` of `#timeback/sent.ts`, the host's
 * SHA-256 of the comparison text's UTF-8, which the route compares with; drawn texts in no NFC,
 * beyond the BMP or with a lone surrogate are stored under that digest, and one with a NUL, which
 * XML 1.0 excludes, is refused, typed, before any row. The no-op's read, `documentOf`, is held to
 * one probe of each relation it reads.
 *
 * A metadata value in no NFC (fate metadata-nfc-at-write) is stored as sent by the loader and by a
 * PUT alike, both building their facts by `metadataFactsOf` of `#timeback/metadata.ts`: each key's
 * stored text, which the store admits only in NFC, reads back (RFC 8259's parse) as the very value
 * sent, both of two member names one NFC apart, and `metadata.<path>=` finds both keys at each of
 * its strings in NFC.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Duration, Effect, Formatter, Option, Result } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { folded } from "#timeback/fold.ts";
import type { MetadataValue } from "#timeback/metadata.ts";
import { metadataFactsOf, metadataTextOf } from "#timeback/metadata.ts";
import type { Munged } from "#timeback/munged.ts";
import { noMungedStructure } from "#timeback/munged.ts";
import type { PublishedFacts } from "#timeback/publish.ts";
import { itemFactsOf, noMediaVerdicts, publishFactsOf, versionFactsAt } from "#timeback/publish.ts";
import { createInputOf, putInputOf, sentKeysAt } from "#timeback/put-input.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { readSentXml, sentDigestOf } from "#timeback/sent.ts";

/**
 * UTF-8 bytes of a text, a lone surrogate written as U+FFFD, as every UTF-8 encoder writes it.
 */
const utf8 = (text: string) => new TextEncoder().encode(text);

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * TimeBack's greatest revision at the clone, the floor the freeze writes.
 */
const floorAtFreeze = 3_868_212n;

/**
 * The media origin, an input of the publisher's.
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
 * The image's address, its query the writer's churn (LearnWith's S3 `versionId`), the same media
 * behind every one.
 *
 * @param version - The query's version.
 * @returns The address.
 */
const addressOf = (version: string) =>
  `${origin}/media/${g.Sha256.toHex(pngDigest)}.png?versionId=${version}`;

/**
 * An item as its writer sends it: an image at `address`, a paragraph of `text`, a choice marked by
 * `choice`, and an XML declaration first where `declared`.
 *
 * @param at - The item's identifier, its image's address, its paragraph, choice and declaration.
 * @param at.identifier - The identifier.
 * @param at.address - The image's address.
 * @param at.text - The paragraph's text.
 * @param at.choice - The first choice's text.
 * @param at.declared - Whether a declaration comes first.
 * @returns The document.
 */
const sentOf = (at: {
  readonly identifier: string;
  readonly address: string;
  readonly text: string;
  readonly choice: string;
  readonly declared: boolean;
}) =>
  `${at.declared ? '<?xml version="1.0" encoding="UTF-8"?>\n' : ""}<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${at.identifier}" title="${at.identifier}" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><p><img src="${at.address}" alt="a pixel"/>${at.text}</p><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">${at.choice}</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * What munge makes of a sent item: its image's address a slot of the same media, whatever its
 * query, the converted text the source with the address written as the package's media path.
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
  const from = utf8(sent.slice(0, at)).length;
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
    rootTitle: utf8(identifier),
    rubrics: [],
    sourceRoot: identifier,
    sourceSlots: [{ address: written, digest: pngDigest, from, to: from + utf8(written).length }],
    structure: noMungedStructure,
    text: sent.slice(sent.indexOf("<qti-assessment-item")).replace(written, path),
  };
};

/**
 * A version's facts through the one publish path: `stored` is the source it keeps (a repair's for
 * a repaired loaded version), `received` the document its writer sent, whose digest it holds.
 *
 * @param identifier - The item's identifier.
 * @param stored - The source it keeps.
 * @param received - The document its writer sent.
 * @returns The facts.
 */
const versionOf = (identifier: string, stored: string, received: string) =>
  Effect.gen(function* version() {
    const { content, document } = yield* readSentXml(stored);

    return yield* publishFactsOf(document, mungedOf(stored, identifier), {
      columns: Option.none(),
      identifier,
      kind: "item",
      received,
      row: Option.some({
        body: utf8(JSON.stringify({ identifier, title: identifier })),
        content: utf8(JSON.stringify(content)),
        title: utf8(identifier),
      }),
      verdicts: noMediaVerdicts,
    });
  });

/**
 * A loader call stating `published` as its key's version 0, at change 0 and TimeBack's revision 7.
 *
 * @param published - The version's facts.
 * @returns The call's input.
 */
const loadOf = (published: PublishedFacts) => {
  const { identifier } = published.key;
  const at = { identifier, kind: "item" as const, number: 0n, seq: 0n };

  return {
    facts: {
      insert: {
        ...itemFactsOf(published),
        ...versionFactsAt(published.version, at),
        ChangeRevision: [
          {
            floor: 0n,
            identifier,
            kind: "item" as const,
            revision: 7n,
            seq: 0n,
            source: "timeback" as const,
          },
        ],
        DocumentChange: [
          {
            createdAt: documentTime(1_700_000_000_000_000n),
            floor: 0n,
            hasMetadata: false,
            hasOwner: false,
            hasTools: false,
            identifier,
            kind: "item" as const,
            metadataSeq: 0n,
            ownerSeq: 0n,
            seq: 0n,
            source: "timeback" as const,
            standing: "live" as const,
            toolsSeq: 0n,
            updatedAt: documentTime(1_700_000_000_000_000n),
            version: 0n,
          },
        ],
        DocumentKey: [
          {
            identifier,
            identifierFolded: folded(identifier),
            kind: "item" as const,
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
        VersionListing: [{ identifier, kind: "item" as const, number: 0n, ...published.listing }],
      },
    },
    params: { sentKeys: sentKeysAt(published, 0n) },
  };
};

/**
 * QTI's admin, the caller of every PUT here: it claims no document.
 */
const admin = { admin: true, ownOnly: false } as const;

/**
 * A create that sets nothing beside its version.
 */
const setsNothing = {
  metadata: Option.none(),
  owner: Option.none(),
  tools: Option.none(),
} as const;

/**
 * The texts drawn into a document's paragraph: plain, in no NFC (`e` then U+0301), beyond the BMP,
 * a lone high surrogate, and a NUL.
 */
const drawnTexts = {
  beyondBmp: "\u{1F600}",
  loneSurrogate: "\uD800",
  noNfc: "e\u0301",
  nul: "\u0000",
  plain: "plain",
} as const;

/**
 * A drawn document: its paragraph's text, and whether a declaration comes first.
 */
type Drawn = `${keyof typeof drawnTexts} ${"bare" | "declared"}`;

/**
 * Each drawn document's paragraph and declaration.
 */
const drawnCases: Readonly<Record<Drawn, { readonly declared: boolean; readonly text: string }>> = {
  "beyondBmp bare": { declared: false, text: drawnTexts.beyondBmp },
  "beyondBmp declared": { declared: true, text: drawnTexts.beyondBmp },
  "loneSurrogate bare": { declared: false, text: drawnTexts.loneSurrogate },
  "loneSurrogate declared": { declared: true, text: drawnTexts.loneSurrogate },
  "noNfc bare": { declared: false, text: drawnTexts.noNfc },
  "noNfc declared": { declared: true, text: drawnTexts.noNfc },
  "nul bare": { declared: false, text: drawnTexts.nul },
  "nul declared": { declared: true, text: drawnTexts.nul },
  "plain bare": { declared: false, text: drawnTexts.plain },
  "plain declared": { declared: true, text: drawnTexts.plain },
};

/**
 * Every drawn document, the whole space the property searches.
 */
const drawnSpace = [
  "beyondBmp bare",
  "beyondBmp declared",
  "loneSurrogate bare",
  "loneSurrogate declared",
  "noNfc bare",
  "noNfc declared",
  "nul bare",
  "nul declared",
  "plain bare",
  "plain declared",
] as const satisfies readonly Drawn[];

/**
 * A filtered list's clause relations, none sent: a `metadata.<path>=` lookup by `filterMetadata*` alone.
 */
const noClauses = {
  countAll: [],
  countAllNe: [],
  countAny: [],
  countAnyNe: [],
  itemFacets: [],
  matchAll: [],
  matchAny: [],
  metaAll: [],
  metaAllNe: [],
  metaAny: [],
  metaAnyNe: [],
  metaMatchAll: [],
  metaMatchAny: [],
  modes: [],
  prompts: [],
  textAll: [],
  textAllNe: [],
  textAny: [],
  textAnyNe: [],
  timeAll: [],
  timeAllNe: [],
  timeAny: [],
  timeAnyNe: [],
} as const;

describe("a version's sent digest", () => {
  it.live(
    "decides a PUT's version as upstream's raw_xml did: equal is no change, a declaration none, a changed text a version, a repaired load's raw form no change",
    (ctx) =>
      Effect.gen(function* sent() {
        const { connection } = yield* fileConnections("sent");
        const run = `s${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const writer = gRuntime.DbLayer.make({
          ...connection,
          login: writerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const repaired = `${run}-r`;
        const raw = sentOf({
          address: addressOf("v0"),
          choice: "A",
          declared: true,
          identifier: repaired,
          text: "",
        });
        const repair = sentOf({
          address: addressOf("v0"),
          choice: "A repaired",
          declared: true,
          identifier: repaired,
          text: "",
        });
        const loadedVersion = yield* versionOf(repaired, repair, raw);

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: floorAtFreeze, ordinal: 0n },
            });
            const loaded = yield* db.workload.loadItemPublished.once(loadOf(loadedVersion));
            assert.strictEqual(loaded._tag, "accepted", "the repaired version is loaded");
          }),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* writes() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const current = (identifier: string) =>
              Effect.map(
                db.workload.documentOf.once({ facts: {}, params: { identifier, kind: "item" } }),
                (rows) => [...rows][0],
              );
            const put = (published: PublishedFacts, metadata: boolean) =>
              Effect.gen(function* putOne() {
                const input = putInputOf(published, admin, {
                  metadata: metadata
                    ? Option.some(
                        Result.getOrThrow(
                          metadataFactsOf(
                            { identifier: published.key.identifier, kind: "item", seq: 0n },
                            { grade: "3" },
                          ),
                        ),
                      )
                    : Option.none(),
                  tools: Option.none(),
                });
                return input.kind === "item"
                  ? yield* db.workload.putItemPublished.once(input.input)
                  : assert.fail("an item's PUT");
              });

            const loaded = yield* current(repaired);
            assert.deepStrictEqual(
              loaded?.sent,
              sentDigestOf(raw),
              "a loaded version holds its raw_xml's digest, not its repair's",
            );
            yield* put(yield* versionOf(repaired, raw, raw), false);
            const reput = yield* current(repaired);
            assert.deepStrictEqual(
              [reput?.version, reput?.revision, reput?.seq],
              [loaded?.version, loaded?.revision, loaded?.seq],
              "a re-PUT of a repaired version's raw form writes nothing: the repair stays",
            );
            const rawChanged = sentOf({
              address: addressOf("v0"),
              choice: "A changed",
              declared: false,
              identifier: repaired,
              text: "",
            });
            yield* put(yield* versionOf(repaired, rawChanged, rawChanged), false);
            const changed = yield* current(repaired);
            assert.strictEqual(changed?.version, 1n, "a changed raw form adds a version");
            assert.deepStrictEqual(changed?.sent, sentDigestOf(rawChanged));

            const key = `${run}-a`;
            const declared = sentOf({
              address: addressOf("v0"),
              choice: "A",
              declared: true,
              identifier: key,
              text: "",
            });
            const created = createInputOf(yield* versionOf(key, declared, declared), setsNothing);
            assert.strictEqual(
              (created.kind === "item"
                ? yield* db.workload.createItemPublished.once(created.input)
                : assert.fail("an item's create")
              )._tag,
              "accepted",
              "the item is created, its declaration kept in its source",
            );
            const first = yield* current(key);
            assert.deepStrictEqual(first?.sent, sentDigestOf(declared));
            const bare = sentOf({
              address: addressOf("v0"),
              choice: "A",
              declared: false,
              identifier: key,
              text: "",
            });
            yield* put(yield* versionOf(key, bare, bare), false);
            const same = yield* current(key);
            assert.deepStrictEqual(
              [same?.version, same?.revision, same?.updatedAt],
              [first?.version, first?.revision, first?.updatedAt],
              "the same document without its declaration writes nothing: revision and updatedAt stay",
            );

            yield* put(yield* versionOf(key, bare, bare), true);
            const described = yield* current(key);
            assert.strictEqual(
              described?.version,
              first?.version,
              "metadata alone adds no version",
            );
            assert.isTrue(
              (described?.revision ?? 0n) > (first?.revision ?? 0n),
              "metadata alone moves the revision",
            );

            const churned = sentOf({
              address: addressOf("v1"),
              choice: "A",
              declared: true,
              identifier: key,
              text: "",
            });
            const churn = yield* versionOf(key, churned, churned);
            yield* put(churn, false);
            const afterChurn = yield* current(key);
            assert.strictEqual(
              afterChurn?.version,
              1n,
              "a media address changed only in its query adds a version, as upstream's raw_xml did",
            );
            assert.deepStrictEqual(afterChurn?.sent, sentDigestOf(churned));
            assert.deepStrictEqual(
              afterChurn?.source.map(({ digest }) => digest),
              first?.source.map(({ digest }) => digest),
              "it shares its source with the version before it: the same media behind the address",
            );

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "a document whose paragraph is plain, in no NFC, beyond the BMP, a lone surrogate or a NUL, with or without its declaration",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<Drawn>(drawnSpace),
                  generator: (source) => source.draw(element(drawnSpace)),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "the host's SHA-256 of the comparison text's UTF-8 (sentDigestOf), the route's, against PostgreSQL's in the write",
                  },
                  suite: "timeback/sent-digest",
                },
                (drawn, c) =>
                  Effect.gen(function* oneDrawn() {
                    c.note(drawn);
                    const { declared: withDeclaration, text } = drawnCases[drawn];
                    const identifier = `${run}-${drawn.replace(" ", "-")}-${randomBytes(2).toString("hex")}`;
                    const document = sentOf({
                      address: addressOf("v0"),
                      choice: "A",
                      declared: withDeclaration,
                      identifier,
                      text,
                    });
                    const outcome = yield* Effect.result(
                      Effect.flatMap(versionOf(identifier, document, document), (published) => {
                        const input = createInputOf(published, setsNothing);
                        return input.kind === "item"
                          ? db.workload.createItemPublished.once(input.input)
                          : Effect.die(new Error("an item's create"));
                      }),
                    );
                    const stored = yield* current(identifier);
                    if (Result.isSuccess(outcome) && outcome.success._tag === "accepted") {
                      assert.deepStrictEqual(
                        stored?.sent,
                        sentDigestOf(document),
                        `${drawn}: the stored digest is the route's`,
                      );
                    } else {
                      assert.isTrue(
                        drawn.startsWith("nul "),
                        `${drawn}: only a character XML 1.0 excludes is refused`,
                      );
                      assert.isUndefined(stored, `${drawn}: a refused document leaves no row`);
                    }
                  }),
              ),
            );

            const measured = yield* db.workload.documentOf.measure({
              facts: {},
              params: { identifier: key, kind: "item" },
            });
            for (const table of measured.tables) {
              assert.strictEqual(table.scans, 0, `${table.table}: the no-op's read scans nothing`);
              assert.isAtMost(
                table.indexes.reduce((sum, index) => sum + index.searches, 0),
                2,
                `${table.table}: the no-op's read probes it by key, at most twice (the version and its source)`,
              );
            }
          }),
          writer,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});

/**
 * The metadata values the loader and a PUT both store: T0's shapes in no NFC (a title's `o` and a
 * macron, an explanation's `y` with a circumflex and a macron), member names in no NFC beside an
 * array of `Å` as `A` and a ring and as the Angstrom sign, two member names one NFC apart (`é`
 * decomposed and composed), a test-shaped subject of conjoining jamo, and a plain title.
 */
const metadataCases = {
  collide: { "e\u0301": "x", "\u00e9": "y" },
  explanation: { explanation: "y\u0302 y\u0304" },
  names: { "e\u0301": "x", tags: ["A\u030a", "\u212b"] },
  plain: { title: "plain" },
  subject: { grade: "3", subject: "\u1100\u1161" },
  title: { title: "o\u0304" },
} as const satisfies Readonly<Record<string, MetadataValue>>;

/**
 * Each metadata case's name.
 */
const metadataSpace = [
  "collide",
  "explanation",
  "names",
  "plain",
  "subject",
  "title",
] as const satisfies readonly (keyof typeof metadataCases)[];

describe("a metadata value in no NFC", () => {
  it.live(
    "is stored as sent alike by the loader and by a PUT, and found at each of its strings' paths by their NFC",
    (ctx) =>
      Effect.gen(function* metadataPaths() {
        const { connection } = yield* fileConnections("sent");
        const run = `m${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const writer = gRuntime.DbLayer.make({
          ...connection,
          login: writerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        yield* Effect.provide(
          Effect.gen(function* floor() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: floorAtFreeze, ordinal: 0n },
            });
          }),
          loader,
          { local: true },
        );

        yield* searched(
          ctx,
          exhaust(
            {
              box: "T0's metadata shapes in no NFC (a title, an explanation), member names in no NFC beside an array of \u00c5 in two forms, two member names one NFC apart, a subject of conjoining jamo, and a plain title",
              caseHang: Duration.minutes(2),
              coverage: requiredInSpace<(typeof metadataSpace)[number]>(metadataSpace),
              generator: (source) => source.draw(element(metadataSpace)),
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "RFC 8259's parse of the text both write paths store, and UAX #15's NFC of each string",
              },
              suite: "timeback/metadata/write-paths",
            },
            (name, c) =>
              Effect.gen(function* oneValue() {
                c.note(name);
                const sent: MetadataValue = metadataCases[name];
                const tag = `${run}-${name}-${randomBytes(2).toString("hex")}`;
                const loadedKey = `${tag}-l`;
                const putKey = `${tag}-p`;
                const documentOfKey = (identifier: string) =>
                  sentOf({
                    address: addressOf("v0"),
                    choice: "A",
                    declared: false,
                    identifier,
                    text: "",
                  });
                const loadedVersion = yield* versionOf(
                  loadedKey,
                  documentOfKey(loadedKey),
                  documentOfKey(loadedKey),
                );
                const putVersion = yield* versionOf(
                  putKey,
                  documentOfKey(putKey),
                  documentOfKey(putKey),
                );
                const loadedFacts = Result.getOrThrow(
                  metadataFactsOf({ identifier: loadedKey, kind: "item", seq: 0n }, sent),
                );
                yield* Effect.provide(
                  Effect.gen(function* load() {
                    const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
                    const withMetadata = loadOf(loadedVersion);
                    const loaded = yield* db.workload.loadItemPublished.once({
                      ...withMetadata,
                      facts: {
                        insert: {
                          ...withMetadata.facts.insert,
                          DocumentChange: withMetadata.facts.insert.DocumentChange.map(
                            (change) => ({ ...change, hasMetadata: true }),
                          ),
                          DocumentMetadata: loadedFacts.DocumentMetadata,
                          MetadataFacet: loadedFacts.MetadataFacet,
                          MetadataString: loadedFacts.MetadataString,
                        },
                      },
                    });
                    assert.strictEqual(loaded._tag, "accepted", `${name}: loaded with metadata`);
                    const bare = yield* db.workload.loadItemPublished.once(loadOf(putVersion));
                    assert.strictEqual(bare._tag, "accepted", `${name}: loaded without metadata`);
                  }),
                  loader,
                  { local: true },
                );
                const stored = yield* Effect.provide(
                  Effect.gen(function* put() {
                    const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
                    const input = putInputOf(putVersion, admin, {
                      metadata: Option.some(
                        Result.getOrThrow(
                          metadataFactsOf({ identifier: putKey, kind: "item", seq: 1n }, sent),
                        ),
                      ),
                      tools: Option.none(),
                    });
                    const outcome =
                      input.kind === "item"
                        ? yield* db.workload.putItemPublished.once(input.input)
                        : assert.fail("an item's PUT");
                    assert.strictEqual(outcome._tag, "accepted", `${name}: the PUT is admitted`);
                    const metadataOfKey = (identifier: string) =>
                      Effect.map(
                        db.workload.documentOf.once({
                          facts: {},
                          params: { identifier, kind: "item" },
                        }),
                        (rows) => [...rows][0]?.metadata.map(({ value }) => value),
                      );

                    return {
                      loaded: yield* metadataOfKey(loadedKey),
                      put: yield* metadataOfKey(putKey),
                    };
                  }),
                  writer,
                  { local: true },
                );
                const expected = metadataTextOf(sent);
                assert.deepStrictEqual(stored.loaded, [expected], `${name}: the loader's value`);
                assert.deepStrictEqual(stored.put, [expected], `${name}: the PUT's value`);
                assert.deepStrictEqual(JSON.parse(expected), sent, `${name}: read back as sent`);
                yield* Effect.provide(
                  Effect.gen(function* found() {
                    const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
                    for (const row of loadedFacts.MetadataString) {
                      assert.strictEqual(row.value, row.value.normalize("NFC"));
                      const keys = yield* db.workload.filterMetadataIdentifierAsc.once({
                        facts: {},
                        params: {
                          ...noClauses,
                          kind: "item",
                          metaDepth: row.depth,
                          metaPath: row.path,
                          metaValue: row.value,
                        },
                        window: { anchor: { kind: "start" }, size: 1000 },
                      });
                      assertThat(
                        [...keys]
                          .map(({ identifier }) => identifier)
                          .filter((identifier) => identifier.startsWith(tag)),
                        setOf([loadedKey, putKey]),
                      );
                    }
                  }),
                  scan,
                  { local: true },
                );
              }),
          ),
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
