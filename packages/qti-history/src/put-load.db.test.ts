/**
 * The one PUT mapping (`putIfMatchInputOf` of `#qti-history/put-input.ts`) against the load: a
 * version a PUT of `publishFactsOf`'s facts stores is served exactly as a load of the same facts
 * serves it, apart from the change's revision, seq and times, which a PUT takes from the store (the
 * revision one past the floor, the next seq, the database's clock) and a load from TimeBack
 * (QTI-service's corrections phase, 2026-12-11: Andy's corrections are PUT after the freeze,
 * If-Match the faithful TimeBack revision). Two databases hold one key's version 0 alike; one
 * stores version 1 by a conditional PUT, the other by the loader, and `replyOf`, `replyAt` and
 * `gradingReadOf` answer alike, over versions of no rename, and of choice renames and their shapes,
 * a correction's repair, a split response and a shifted one.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/qti/test/deadline.ts";
import { fileConnections } from "@qti-pie/qti/test/file-database.ts";
import { Duration, Effect, Formatter, Struct } from "effect";
import * as g from "@bjornpagen/grizzle";
import loaderLogin from "#migrations/qti/served/loader_app.ts";
import readerLogin from "#migrations/qti/served/reader_app.ts";
import writerLogin from "#migrations/qti/served/writer_app.ts";
import { folded } from "#qti-history/fold.ts";
import type { Munged } from "#qti-history/munged.ts";
import { noMungedStructure } from "#qti-history/munged.ts";
import type { PublishedFacts } from "#qti-history/publish.ts";
import {
  itemFactsOf,
  noMediaVerdicts,
  publishFactsOf,
  versionFactsAt,
} from "#qti-history/publish.ts";
import { Option } from "effect";
import {
  createInputOf,
  keepsStored,
  putIfMatchInputOf,
  reviveInputOf,
  sentKeysAt,
} from "#qti-history/put-input.ts";
import { documentTimeKey } from "#qti-history/schema.ts";
import { readSentXml } from "#qti-history/sent.ts";

/**
 * UTF-8 bytes of a text.
 */
const utf8 = (text: string) => new TextEncoder().encode(text);

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * The revision floor both stores are frozen at, and TimeBack's revision of version 0.
 */
const floor = 10n;
const loadedRevision = 7n;

/**
 * A version's facts: of no rename, or of every translation a converted item records.
 */
type Variant = "plain" | "translated";
const variants = ["plain", "translated"] as const satisfies readonly Variant[];

/**
 * An item's source, its first choice's text marking the version.
 *
 * @param identifier - The item's identifier.
 * @param choice - The first choice's text.
 * @returns The source.
 */
const sourceOf = (identifier: string, choice: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">${choice}</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * What munge makes of a source, of the variant's translations.
 *
 * @param sent - The source.
 * @param identifier - The item's identifier.
 * @param variant - Which translations it records.
 * @returns The munged value.
 */
const mungedOf = (sent: string, identifier: string, variant: Variant): Munged => {
  const translated = variant === "translated";

  return {
    gapRenames: [],
    interactionType: "choice",
    media: [],
    references: [],
    renames: translated
      ? [
          {
            forward: true,
            fresh: "tb_c_0_A",
            old: "A",
            response: "RESPONSE",
            set: "only",
            shape: "identifier",
          },
        ]
      : [],
    repairs: translated ? ["C-ANDY-CORRECTION"] : [],
    responseRenames: translated ? [{ fresh: "RESPONSE_2", kind: "split", old: "RESPONSE" }] : [],
    responseShifts: translated ? [{ offset: "1.5", response: "RESPONSE" }] : [],
    rootTitle: utf8(identifier),
    rubrics: [],
    sourceRoot: identifier,
    sourceSlots: [],
    structure: noMungedStructure,
    text: sent.slice(sent.indexOf("<qti-assessment-item")),
  };
};

/**
 * A version of an item, as `publishFactsOf` states it.
 *
 * @param identifier - The item's identifier.
 * @param choice - The text marking the version.
 * @param variant - Which translations munge recorded.
 * @returns The facts.
 */
const versionOf = (identifier: string, choice: string, variant: Variant) =>
  Effect.gen(function* version() {
    const sent = sourceOf(identifier, choice);
    const { content, document } = yield* readSentXml(sent);

    return yield* publishFactsOf(document, mungedOf(sent, identifier, variant), {
      columns: Option.none(),
      identifier,
      kind: "item",
      received: sent,
      row: Option.some({
        body: utf8(JSON.stringify({ identifier, title: identifier })),
        content: utf8(JSON.stringify(content)),
        title: utf8(identifier),
      }),
      verdicts: noMediaVerdicts,
    });
  });

/**
 * A loader call stating one version of an item as its key's change `seq`.
 *
 * @param published - The version's facts.
 * @param number - Its number.
 * @param seq - Its change's seq.
 * @param revision - TimeBack's revision of the change.
 * @param revives - Whether the change revives a withdrawn key, which sets its owner and metadata.
 * @returns The call's input.
 */
const loadCallOf = (
  published: PublishedFacts,
  number: bigint,
  seq: bigint,
  revision: bigint,
  revives: boolean,
) => {
  const { identifier } = published.key;

  return {
    facts: {
      insert: {
        ...itemFactsOf(published),
        ...versionFactsAt(published.version, { identifier, kind: "item", number, seq }),
        ChangeRevision: [
          {
            floor: 0n,
            identifier,
            kind: "item" as const,
            revision,
            seq,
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
            metadataSeq: revives ? seq : 0n,
            ownerSeq: revives ? seq : 0n,
            seq,
            source: "timeback" as const,
            standing: "live" as const,
            toolsSeq: 0n,
            updatedAt: documentTime(1_700_000_000_000_000n + seq * 1000n),
            version: number,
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
        VersionListing: [{ identifier, kind: "item" as const, number, ...published.listing }],
      },
    },
    params: { sentKeys: sentKeysAt(published, number) },
  };
};

/**
 * The fields of a reply a store takes from itself on a PUT and from TimeBack on a load, which the
 * property sets aside (a grading read serves none of them).
 */
const ownFields = ["revision", "seq", "updatedAt"] as const;

/**
 * Of {@link ownFields}, those a GET's reply serves: an item's GET names no change's seq.
 */
const ownCurrentFields = ["revision", "updatedAt"] as const;

/**
 * Two stores of one installation, each a database of its own: one a write under test publishes in
 * (`put`), one the loader states the same facts in (`load`); each store's loader, reader and
 * writer, and the reads the property compares.
 *
 * @param stores - Each store's connection.
 * @returns The stores' calls.
 */
const storesOf = (stores: {
  readonly load: Effect.Success<ReturnType<typeof fileConnections>>["connection"];
  readonly put: Effect.Success<ReturnType<typeof fileConnections>>["connection"];
}) => {
  const pool = { instances: 1, kind: "kept" } as const;
  const layers = {
    load: {
      loader: gRuntime.DbLayer.make({ ...stores.load, login: loaderLogin, pool }),
      reader: gRuntime.DbLayer.make({ ...stores.load, login: readerLogin, pool }),
    },
    put: {
      loader: gRuntime.DbLayer.make({ ...stores.put, login: loaderLogin, pool }),
      reader: gRuntime.DbLayer.make({ ...stores.put, login: readerLogin, pool }),
      writer: gRuntime.DbLayer.make({ ...stores.put, login: writerLogin, pool }),
    },
  };
  const loaded = (store: "load" | "put", call: ReturnType<typeof loadCallOf>) =>
    Effect.provide(
      Effect.gen(function* loadOne() {
        const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
        const outcome = yield* db.workload.loadItemPublished.once(call);
        assert.strictEqual(outcome._tag, "accepted", `${store}: the load is accepted`);
      }),
      layers[store].loader,
      { local: true },
    );
  const frozen = (store: "load" | "put") =>
    Effect.provide(
      Effect.gen(function* freeze() {
        const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
        yield* db.workload.floorWrite.once({
          facts: {},
          params: { feedbackOrdinal: 0n, floor, ordinal: 1n },
        });
      }),
      layers[store].loader,
      { local: true },
    );
  const readOf = (store: "load" | "put", identifier: string) =>
    Effect.provide(
      Effect.gen(function* read() {
        const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
        const key = { identifier, kind: "item" as const };

        return {
          current: [
            ...(yield* db.workload.itemReplyOf.once({
              facts: {},
              params: { identifier: key.identifier },
            })),
          ],
          grading: [...(yield* db.workload.gradingReadOf.once({ facts: {}, params: key }))],
          versions: yield* Effect.forEach([0n, 1n], (number) =>
            Effect.map(
              db.workload.replyAt.once({ facts: {}, params: { ...key, number } }),
              (rows) => [...rows],
            ),
          ),
        };
      }),
      layers[store].reader,
      { local: true },
    );
  const comparable = (read: Effect.Success<ReturnType<typeof readOf>>) => ({
    current: read.current.map((row) => Struct.omit(row, ownCurrentFields)),
    grading: read.grading,
    versions: read.versions.map((rows) => rows.map((row) => Struct.omit(row, ownFields))),
  });

  return { comparable, frozen, layers, loaded, readOf };
};

describe("a PUT of a publish's facts", () => {
  it.live(
    "serves what a load of the same facts serves, apart from revision, seq and times",
    (ctx) =>
      Effect.gen(function* putLikeLoad() {
        const put = yield* fileConnections("put_like_load_put");
        const load = yield* fileConnections("put_like_load_load");
        const { comparable, frozen, layers, loaded, readOf } = storesOf({
          load: load.connection,
          put: put.connection,
        });

        yield* frozen("load");
        yield* frozen("put");

        yield* searched(
          ctx,
          exhaust(
            {
              box: "a version of no rename, and one of choice renames, a correction's repair, a split response and a shifted one",
              caseHang: Duration.minutes(2),
              coverage: requiredInSpace<Variant>(variants),
              generator: (source) => source.draw(element(variants)),
              literal: Formatter.format,
              oracle: {
                kind: "second-implementation",
                name: "the loader's statement of the same publishFactsOf facts, read back through the same reads",
              },
              suite: "timeback/put-like-load",
            },
            (variant, c) =>
              Effect.gen(function* oneVariant() {
                c.note(variant);
                const identifier = `k-${variant}-${randomBytes(4).toString("hex")}`;
                const first = yield* versionOf(identifier, "first", "plain");
                const second = yield* versionOf(identifier, "second", variant);
                yield* loaded("load", loadCallOf(first, 0n, 0n, loadedRevision, false));
                yield* loaded("put", loadCallOf(first, 0n, 0n, loadedRevision, false));
                yield* loaded("load", loadCallOf(second, 1n, 1n, floor + 1n, false));

                const putCall = putIfMatchInputOf(
                  second,
                  { admin: true, ownOnly: false },
                  [loadedRevision],
                  keepsStored,
                );
                yield* Effect.provide(
                  Effect.gen(function* putOne() {
                    const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
                    const outcome = yield* db.workload.putIfMatchItemPublished.once(
                      putCall.kind === "item" ? putCall.input : assert.fail("an item's PUT"),
                    );
                    assert.strictEqual(outcome._tag, "accepted", "the PUT is accepted");
                  }),
                  layers.put.writer,
                  { local: true },
                );

                const byPut = yield* readOf("put", identifier);
                const byLoad = yield* readOf("load", identifier);
                assert.deepStrictEqual(
                  byPut.current.map((row) => [row.number, row.revision]),
                  [[1n, floor + 1n]],
                  "the PUT's change is version 1 at the revision one past the floor",
                );
                assert.deepStrictEqual(
                  comparable(byPut),
                  comparable(byLoad),
                  `${variant}: the PUT serves what the load serves`,
                );
              }),
          ),
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});

/**
 * What a create or a revival under test sets beside its version: nothing.
 */
const setsNothing = {
  metadata: Option.none(),
  owner: Option.none(),
  tools: Option.none(),
} as const;

/**
 * The fields of a reply a create or a revival takes from the store, its times among them, which
 * the property sets aside.
 */
const writtenFields = ["createdAt", "revision", "seq", "updatedAt"] as const;

/**
 * Of {@link writtenFields}, those a GET's reply serves: an item's GET names no change's seq.
 */
const writtenCurrentFields = ["createdAt", "revision", "updatedAt"] as const;

/**
 * A loader call withdrawing an item's key at change `seq`, its revision TimeBack's.
 *
 * @param identifier - The item's identifier.
 * @param seq - The withdrawal's seq.
 * @returns The call's input.
 */
const withdrawalOf = (identifier: string, seq: bigint) => {
  return {
    facts: {
      insert: {
        BodyContent: [],
        BodySlot: [],
        ChangeRevision: [
          {
            floor: 0n,
            identifier,
            kind: "item" as const,
            revision: loadedRevision + 1n,
            seq,
            source: "timeback" as const,
          },
        ],
        ChoiceRename: [],
        ContentJson: [],
        ContentRawXml: [],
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
            seq,
            source: "timeback" as const,
            standing: "withdrawn" as const,
            toolsSeq: 0n,
            updatedAt: documentTime(1_700_000_000_000_000n + seq * 1000n),
            version: 0n,
          },
        ],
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
      },
    },
    params: {},
  };
};

/**
 * A step of the property: a key created, or a withdrawn key revived.
 */
type Step = "create" | "revive";
const steps = ["create", "revive"] as const satisfies readonly Step[];

describe("a create or a revival of a publish's facts", () => {
  it.live(
    "serves what a load of the same facts serves, apart from revision, seq and times",
    (ctx) =>
      Effect.gen(function* createLikeLoad() {
        const write = yield* fileConnections("create_like_load_write");
        const load = yield* fileConnections("create_like_load_load");
        const { frozen, layers, loaded, readOf } = storesOf({
          load: load.connection,
          put: write.connection,
        });
        const withdrawn = (store: "load" | "put", identifier: string) =>
          Effect.provide(
            Effect.gen(function* withdraw() {
              const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
              const outcome = yield* db.workload.loadWrite.once(withdrawalOf(identifier, 1n));
              assert.strictEqual(outcome._tag, "accepted", `${store}: the withdrawal is loaded`);
            }),
            layers[store].loader,
            { local: true },
          );
        const comparable = (read: Effect.Success<ReturnType<typeof readOf>>) => ({
          current: read.current.map((row) => Struct.omit(row, writtenCurrentFields)),
          grading: read.grading,
          versions: read.versions.map((rows) => rows.map((row) => Struct.omit(row, writtenFields))),
        });

        yield* frozen("load");
        yield* frozen("put");

        yield* searched(
          ctx,
          exhaust(
            {
              box: "a create and a revival, each of a version of no rename and of one of every translation",
              caseHang: Duration.minutes(2),
              coverage: requiredInSpace<`${Step} ${Variant}`>([
                "create plain",
                "create translated",
                "revive plain",
                "revive translated",
              ]),
              generator: (source) => ({
                step: source.draw(element(steps)),
                variant: source.draw(element(variants)),
              }),
              literal: Formatter.format,
              oracle: {
                kind: "second-implementation",
                name: "the loader's statement of the same publishFactsOf facts, read back through the same reads",
              },
              suite: "timeback/create-like-load",
            },
            ({ step, variant }, c) =>
              Effect.gen(function* oneCase() {
                c.note(`${step} ${variant}`);
                const identifier = `c-${step}-${variant}-${randomBytes(4).toString("hex")}`;
                const first = yield* versionOf(identifier, "first", "plain");
                const second = yield* versionOf(identifier, "second", variant);
                if (step === "create") {
                  yield* loaded("load", loadCallOf(second, 0n, 0n, loadedRevision, false));
                } else {
                  yield* loaded("load", loadCallOf(first, 0n, 0n, loadedRevision, false));
                  yield* loaded("put", loadCallOf(first, 0n, 0n, loadedRevision, false));
                  yield* withdrawn("load", identifier);
                  yield* withdrawn("put", identifier);
                  yield* loaded("load", loadCallOf(second, 1n, 2n, floor + 1n, true));
                }
                yield* Effect.provide(
                  Effect.gen(function* writeOne() {
                    const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
                    if (step === "create") {
                      const call = createInputOf(second, setsNothing);
                      const outcome = yield* db.workload.createItemPublished.once(
                        call.kind === "item" ? call.input : assert.fail("an item's create"),
                      );
                      assert.strictEqual(outcome._tag, "accepted", "the create is accepted");
                    } else {
                      const call = reviveInputOf(second, { number: 1n, read: 1n }, setsNothing);
                      const outcome = yield* db.workload.reviveItemPublished.once(
                        call.kind === "item" ? call.input : assert.fail("an item's revival"),
                      );
                      assert.strictEqual(outcome._tag, "accepted", "the revival is accepted");
                    }
                  }),
                  layers.put.writer,
                  { local: true },
                );

                const byWrite = yield* readOf("put", identifier);
                const byLoad = yield* readOf("load", identifier);
                assert.deepStrictEqual(
                  comparable(byWrite),
                  comparable(byLoad),
                  `${step} ${variant}: the write serves what the load serves`,
                );
              }),
          ),
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
