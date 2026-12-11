/**
 * The budget of a TimeBack GET (`replyOf`, the reader login's): one statement whose every read is a
 * probe of a primary key or of a key grizzle derives, or the range of one content's or one
 * version's media slots, and no sequential scan, however many keys and versions the store holds.
 * TimeBack serves about 4.6M item reads a day at a server p50 of 1.1 ms; before the reply was
 * stored, a GET read the document's shredded tree (a 69-node item: 1.7 ms warm, 1,964 buffers),
 * then the host wrote its XML and its JSON.
 *
 * The oracle is the read's own relations: it names sixteen (the key's latest change, the version's
 * document, the stored text and its JSON, the version's body pointer and the body, the media and
 * reference slots of the text and of the JSON, the body's slots, the package's media, the reference
 * targets, the owner, the metadata, and a test's tools), each read at one key, so a call descends
 * at most one index of each from its root, whatever the store holds and however many slots its
 * texts hold: each slot relation, the package's media and the document's reference targets are one
 * range each, joined by the host (`replyFillsOf` of `#timeback/splice.ts`), so the measured item's
 * three images cost what one does (lane TIMEBACK-PERF, F1). The key itself and a test's tool set
 * are not read: the version names the key's name, and the change says whether it holds tools.
 * grizzle's `measure` counts what PostgreSQL did, in a transaction rolled back. The store is filled
 * first with `keys` keys, each a live item of one version, each its own published package of its
 * own text, so every index the read descends holds that many entries beside the measured one's.
 * Besides the counts, it logs the server's execution and planning time of the read and the client's
 * time of a whole call, so the planning a prepared call pays is measured, not assumed.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import { availableParallelism } from "node:os";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { Config, Console, Effect, Schema } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import metadataLogin from "#migrations/qti/served/timeback_metadata_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { bundleDigestOf, noStructure } from "#timeback/bundle.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import { timebackConnections } from "#timeback/installations.ts";
import { packageNameOf } from "#timeback/package-name.ts";
import { servedTextsOf, storedJsonOf } from "#timeback/splice.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";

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
 * Every item's images' paths in its package: three, so a read whose cost grows with its slots, or
 * with slots times media (lane SLA-MEASURE's F1: 6,561 descents of an item of 81 images), is seen.
 */
const imagePaths = ["img-0.png", "img-1.png", "img-2.png"] as const;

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
 * The stimulus every item refers to, as the converter stores its ref, and the href the source item
 * had, which every reply serves in its place.
 */
const stimulusUrn = "urn:timeback:stimulus:stim-1";
const servedHref = "stimuli/stim-1";

/**
 * The item's stimulus ref, pantry's `DocumentReference` row by its element's preorder position
 * (the root is 0, the ref its first child) and attribute.
 */
const stimulusRef = { name: "href", start: 1n } as const;

/**
 * An item whose prompt shows the images: a media reference at each `src`, and one stimulus ref, at
 * `href`, each attribute's value as given (already written as an attribute's value).
 *
 * @param name - The item's identifier, the key's name.
 * @param srcs - Each image's `src` attribute value.
 * @param href - The stimulus ref's `href` attribute value.
 * @returns Its canonical XML.
 */
const itemXml = (name: string, srcs: readonly string[], href: string) =>
  `<qti-assessment-item xmlns="${asi}" identifier="${name}" title="${name}" adaptive="false" time-dependent="false" xml:lang="en"><qti-assessment-stimulus-ref identifier="s" href="${href}" title="s"/><qti-item-body><p>Which is even, 𝑥 or ×? ${srcs.map((src) => `<img src="${src}" alt="a pixel"/>`).join("")}</p></qti-item-body></qti-assessment-item>`;

/**
 * The address a GET's host makes of the image: a signed grant's shape, its query holding `&`,
 * which an XML attribute writes as `&amp;` and a JSON string as itself.
 */
const imageAddress = "https://media.test/m?sig=a&exp=1";

/**
 * The UTF-8 byte offset of a UTF-16 index of `text`: what a slot states, which differs from the
 * index wherever a character before it takes more than one byte (the item's `𝑥` and `×`).
 *
 * @param text - The text.
 * @param index - A UTF-16 index within it.
 * @returns Its byte offset.
 */
const byteAt = (text: string, index: number) => Buffer.byteLength(text.slice(0, index), "utf8");

/**
 * A slot of `text` at the first occurrence of the image's path: its UTF-8 byte range, as the host
 * splices, the first and only slot of its text.
 *
 * @param text - The text.
 * @param encoding - How an address is written there.
 * @returns The slot.
 */
const slotOf = (text: string, encoding: "jsonString" | "xmlAttribute") => {
  const imagePath = imagePaths[0];
  const from = byteAt(text, text.indexOf(imagePath));

  return {
    after: 0n,
    encoding,
    from: BigInt(from),
    octets: BigInt(Buffer.byteLength(text, "utf8")),
    place: 0n,
    slots: 1n,
    target: imagePath,
    to: BigInt(from + imagePath.length),
  } as const;
};

/**
 * QTI-service's JSON of an item's content, as `JSON.stringify` writes it: its images' `src`s and
 * its stimulus ref's href as given (already written as a JSON string's characters), and its XML
 * whole as `rawXml`.
 *
 * @param name - The item's identifier.
 * @param srcs - Each image's `src`.
 * @param href - The stimulus ref's href.
 * @param rawXml - The XML it carries.
 * @returns The JSON text.
 */
const contentOf = (name: string, srcs: readonly string[], href: string, rawXml: string) =>
  `{"body":{"img":[${srcs.map((src) => `{"src":"${src}"}`).join(",")}]},"identifier":"${name}","rawXml":${JSON.stringify(rawXml)},"stimulus":{"href":"${href}"}}`;

/**
 * An item's JSON as the store holds it: its `rawXml` written `""`, its `xml` slot.
 *
 * @param name - The item's identifier.
 * @param xml - The stored XML.
 * @returns The stored JSON and its `xml` slot's byte range.
 */
const storedContentOf = (name: string, xml: string) =>
  storedJsonOf(
    Schema.decodeUnknownSync(Schema.Record(Schema.String, Schema.Unknown))(
      JSON.parse(contentOf(name, imagePaths, stimulusUrn, xml)),
    ),
    xml,
  );

/**
 * The slots of a stored text, media and reference alike, as one sequence in text order: each slot's
 * row, and its fill's row, the image's path for the media slot and the stimulus ref for the
 * reference slot, with the text's digest and extractor.
 *
 * @param text - The text.
 * @param xml - The XML's digest the text is keyed by.
 * @param encoding - How a value is written there.
 * @param rawXml - A JSON's `rawXml` slot, its byte range, or `none` for an XML text.
 * @returns The slots, the media fills, the reference fills and the `rawXml` slot's place.
 */
const textSlotsOf = (
  text: string,
  xml: g.Sha256,
  encoding: "jsonString" | "xmlAttribute",
  rawXml: { readonly from: number; readonly to: number } | "none",
) => {
  const found = [
    ...(rawXml === "none"
      ? []
      : [{ fill: "xml" as const, from: rawXml.from, length: rawXml.to - rawXml.from, target: "" }]),
    ...imagePaths.map((target) => ({
      fill: "media" as const,
      from: byteAt(text, text.indexOf(target)),
      length: target.length,
      target,
    })),
    {
      fill: "reference",
      from: byteAt(text, text.indexOf(stimulusUrn)),
      length: stimulusUrn.length,
      target: "",
    },
  ] as const;
  const ordered = found.toSorted((a, b) => a.from - b.from);
  const slots = ordered.map((slot, place) => ({
    after:
      place === 0
        ? 0n
        : BigInt((ordered[place - 1]?.from ?? 0) + (ordered[place - 1]?.length ?? 0)),
    encoding: slot.fill === "xml" ? ("jsonValue" as const) : encoding,
    extractor: "t1" as const,
    fill: slot.fill,
    from: BigInt(slot.from),
    octets: BigInt(Buffer.byteLength(text, "utf8")),
    place: BigInt(place),
    slots: BigInt(ordered.length),
    to: BigInt(slot.from + slot.length),
    xml,
  }));
  const placed = ordered.map((slot, place) => ({ ...slot, place: BigInt(place) }));

  return {
    media: placed.flatMap((slot) =>
      slot.fill === "media"
        ? [{ extractor: "t1", fill: "media", place: slot.place, target: slot.target, xml } as const]
        : [],
    ),
    references: placed.flatMap((slot) =>
      slot.fill === "reference"
        ? [{ ...stimulusRef, extractor: "t1", fill: "reference", place: slot.place, xml } as const]
        : [],
    ),
    slots,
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
  "document_metadata",
  "document_owner",
  "json_slot",
  "json_slot_media",
  "json_slot_reference",
  "media",
  "reference_target",
  "test_tool",
  "version_document",
  "xml_slot",
  "xml_slot_media",
  "xml_slot_reference",
] as const;

/**
 * The parameters and facts of a create that publishes a new item package: the key `name`, its
 * version 0 the package `pkg` of the item's text, with its body, its slots and its bundle.
 *
 * @param name - The key's identifier and name.
 * @param pkg - The package's name.
 * @returns The write's input.
 */
const createdItem = (name: string, pkg: string) => {
  const xml = itemXml(name, imagePaths, stimulusUrn);
  const xmlDigest = g.Sha256.ofBytes(new TextEncoder().encode(xml));
  const stored = storedContentOf(name, xml);
  const content = stored.text;
  const body = JSON.stringify({ media: imagePaths[0], title: name });
  const bodyDigest = g.Sha256.ofBytes(new TextEncoder().encode(body));
  const bundle = bundleDigestOf({
    digest: xmlDigest,
    extractor: "t1",
    media: imagePaths.map((path) => ({ mediaDigest: pngDigest, path })),
    structure: noStructure,
    targets: [{ ...stimulusRef, identifier: "stim-1", kind: "stimulus", served: servedHref }],
  });
  const packageDigest = g.Sha256.ofBytes(
    new TextEncoder().encode(
      [
        ...imagePaths.map((path) => `${path} ${g.Sha256.toHex(pngDigest)}`),
        `${itemPath} ${g.Sha256.toHex(xmlDigest)}`,
      ]
        .toSorted()
        .join("\n"),
    ),
  );
  const key = { identifier: name, kind: "item" } as const;
  const version = { ...key, number: 0n } as const;
  const xmlSlots = textSlotsOf(xml, xmlDigest, "xmlAttribute", "none");
  const jsonSlots = textSlotsOf(content, xmlDigest, "jsonString", stored);

  return {
    facts: {
      insert: {
        BodyContent: [{ body, slots: 1n }],
        BodySlot: [{ ...slotOf(body, "jsonString"), bodyDigest }],
        Choice: [],
        ChoiceRename: [],
        ResponseShape: [],
        Content: [{ text: xml }],
        ContentJson: [
          {
            extractor: "t1",
            slots: BigInt(jsonSlots.slots.length),
            text: content,
            xml: xmlDigest,
            xmlSlots: BigInt(xmlSlots.slots.length),
          },
        ],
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
        DocumentReference: [
          { ...stimulusRef, kind: "stimulusRef", package: pkg, path: itemPath, scope: "external" },
        ],
        DocumentVersion: [{ ...version, content: "kept", seq: 0n }],
        Interaction: [],
        InteractionExpectedLength: [],
        InteractionExpectedLines: [],
        ItemMode: [
          {
            adaptive: false,
            hasAutoplay: false,
            hasPartialCredit: false,
            hasTemplateProcessing: false,
            package: pkg,
            path: itemPath,
            root: "item",
            timeDependent: false,
          },
        ],
        JsonSlot: jsonSlots.slots,
        JsonSlotMedia: jsonSlots.media,
        JsonSlotReference: jsonSlots.references,
        Media: imagePaths.map((path) => ({
          mediaDigest: pngDigest,
          mediaType: "image/png" as const,
          package: pkg,
          path,
        })),
        MediaReference: imagePaths.map((target) => ({ package: pkg, path: itemPath, target })),
        MetadataString: [],
        NormalMaximum: [],
        OperandLiteral: [],
        OperandVariable: [],
        OutcomeExternalScored: [],
        OutcomeHiddenFromCandidate: [],
        Package: [{ digest: packageDigest, package: pkg }],
        PackageBundle: [{ bundle, package: pkg }],
        ReferenceTarget: [
          {
            ...stimulusRef,
            identifier: "stim-1",
            kind: "stimulus",
            package: pkg,
            path: itemPath,
            refKind: "stimulusRef",
            scope: "external",
            served: servedHref,
          },
        ],
        RubricBlockView: [],
        Scope: [],
        ScorerRubric: [],
        SourceBytes: [],
        TestTool: [],
        TestTools: [],
        TypedDeclarationName: [],
        UncountingEndAttempt: [],
        VersionDocument: [
          {
            ...version,
            bodyDigest,
            digest: xmlDigest,
            extractor: "t1",
            name,
            package: pkg,
            path: itemPath,
            seq: 0n,
            source: xmlDigest,
            rootTitle: new TextEncoder().encode(name),
            sourceIdentifier: version.identifier,
            title: new TextEncoder().encode(name),
          },
        ],
        VersionListing: [{ ...version, titleFolded: folded(name), titleOrder: titleOrderOf(name) }],
        VersionRepair: [],
        XmlSlot: xmlSlots.slots,
        XmlSlotMedia: xmlSlots.media,
        XmlSlotReference: xmlSlots.references,
      },
    },
    params: {
      ...key,
      hasMetadata: false,
      hasOwner: false,
      hasTools: false,
      identifierFolded: folded(key.identifier),
      name,
      version: 0n,
    },
  } as const;
};

/**
 * The parameters and facts of a create that publishes an item of no slot: no media, no stimulus
 * ref, a body of no media, and a JSON of no `rawXml` (QTI-service's content tree of an XML write),
 * so each of its texts' slot counts is 0 and a GET of it reads no slot, media or reference
 * relation at all.
 *
 * @param name - The key's identifier and name.
 * @param pkg - The package's name.
 * @returns The write's input.
 */
const plainItem = (name: string, pkg: string) => {
  const created = createdItem(name, pkg);
  const xml = `<qti-assessment-item xmlns="${asi}" identifier="${name}" title="${name}" adaptive="false" time-dependent="false" xml:lang="en"><qti-item-body><p>Which is even?</p></qti-item-body></qti-assessment-item>`;
  const xmlDigest = g.Sha256.ofBytes(new TextEncoder().encode(xml));
  const body = `{"title":"${name}"}`;
  const bodyDigest = g.Sha256.ofBytes(new TextEncoder().encode(body));
  const { insert } = created.facts;

  return {
    facts: {
      insert: {
        ...insert,
        BodyContent: [{ body, slots: 0n }],
        BodySlot: [],
        Content: [{ text: xml }],
        ContentJson: [
          {
            extractor: "t1",
            slots: 0n,
            text: `{"identifier":"${name}"}`,
            xml: xmlDigest,
            xmlSlots: 0n,
          },
        ],
        Document: [{ ...insert.Document[0], digest: xmlDigest }],
        DocumentReference: [],
        JsonSlot: [],
        JsonSlotMedia: [],
        JsonSlotReference: [],
        Media: [],
        MediaReference: [],
        Package: [
          {
            digest: g.Sha256.ofBytes(
              new TextEncoder().encode(`${itemPath} ${g.Sha256.toHex(xmlDigest)}`),
            ),
            package: pkg,
          },
        ],
        PackageBundle: [
          {
            bundle: bundleDigestOf({
              digest: xmlDigest,
              extractor: "t1",
              media: [],
              structure: noStructure,
              targets: [],
            }),
            package: pkg,
          },
        ],
        ReferenceTarget: [],
        VersionDocument: [
          { ...insert.VersionDocument[0], bodyDigest, digest: xmlDigest, source: xmlDigest },
        ],
        XmlSlot: [],
        XmlSlotMedia: [],
        XmlSlotReference: [],
      },
    },
    params: created.params,
  } as const;
};

/**
 * The source an outside-graded item was written from, its exact bytes as TimeBack stored them: a
 * CRLF line ending and a decomposed `é` (`e` and U+0301), neither of which the stored canonical,
 * NFC text keeps.
 */
const gradedSource = new TextEncoder().encode(
  '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-item identifier="graded">caf\u0065\u0301</qti-assessment-item>',
);

/**
 * The parameters and facts of a create that publishes an item whose response processing calls an
 * outside grader (TimeBack's ExternalApiScore), its version's source the digest of
 * {@link gradedSource}, with that source's bytes or without them.
 *
 * @param name - The key's identifier and name.
 * @param pkg - The package's name.
 * @param kept - Whether the write states the source's bytes.
 * @returns The write's input.
 */
const gradedItem = (name: string, pkg: string, kept: boolean) => {
  const created = createdItem(name, pkg);
  const { insert } = created.facts;

  return {
    facts: {
      insert: {
        ...insert,
        CustomOperatorCall: [
          {
            className: "com.alpha-1edtech.ExternalApiScore",
            elementChildren: 1n,
            hasOpenAttribute: false,
            language: "response",
            package: pkg,
            path: itemPath,
            start: 2n,
          },
        ],
        SourceBytes: kept ? [{ bytes: gradedSource }] : [],
        VersionDocument: [{ ...insert.VersionDocument[0], source: g.Sha256.ofBytes(gradedSource) }],
      },
    },
    params: created.params,
  } as const;
};

/**
 * The slot, media and reference relations a GET reads only where a text holds a slot.
 */
const slotRelations = [
  "body_slot",
  "json_slot",
  "json_slot_media",
  "json_slot_reference",
  "media",
  "reference_target",
  "xml_slot",
  "xml_slot_media",
  "xml_slot_reference",
] as const;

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
        const plainName = `plain-${run}`;
        const gradedName = `graded-${run}`;
        const withdrawnName = `key-${run}-0`;
        const writers = Math.min(availableParallelism(), timebackConnections.writer);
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
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });

        yield* Effect.provide(
          Effect.gen(function* freeze() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const outcome = yield* db.workload.floorWrite.once({
              facts: {},
              params: { floor: 0n, ordinal: 0n },
            });

            assert.strictEqual(outcome._tag, "accepted", "the floor is written");
          }),
          loader,
          { local: true },
        );

        const writtenPlain = yield* Effect.provide(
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

            const unkept = yield* Effect.flip(
              db.workload.createItemPublished.once(
                gradedItem(`graded-lost-${run}`, packageNameOf(keys + 2), false),
              ),
            );
            assert.include(
              JSON.stringify(unkept),
              "OutsideGradedSource",
              "an outside-graded version without its source's bytes is refused by Source kept",
            );
            const kept = yield* db.workload.createItemPublished.once(
              gradedItem(gradedName, packageNameOf(keys + 3), true),
            );
            assert.strictEqual(kept._tag, "accepted", "an outside-graded version keeps its source");

            const plain = yield* db.workload.createItemPublished.once(
              plainItem(plainName, packageNameOf(keys + 1)),
            );
            assert.strictEqual(plain._tag, "accepted", "the plain item is published");

            const withdrawn = yield* db.workload.continueWrite.once({
              facts: {
                insert: {
                  BodyContent: [],
                  BodySlot: [],
                  ChoiceRename: [],
                  DocumentMetadata: [],
                  DocumentOwner: [],
                  DocumentVersion: [],
                  MetadataString: [],
                  ResponseShape: [],
                  SourceBytes: [],
                  TestTool: [],
                  TestTools: [],
                  VersionDocument: [],
                  VersionListing: [],
                  VersionRepair: [],
                },
              },
              params: {
                hasMetadata: false,
                hasOwner: false,
                hasTools: false,
                identifier: withdrawnName,
                kind: "item",
                read: 0n,
                seq: 1n,
                setsMetadata: false,
                setsOwner: false,
                setsTools: false,
                standing: "withdrawn",
                version: 0n,
              },
            });
            assert.strictEqual(withdrawn._tag, "accepted", "a key is withdrawn");

            return plain._tag === "accepted" ? plain.reads.reply : [];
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
            assert.strictEqual(
              reply?.xml,
              itemXml(name, imagePaths, stimulusUrn),
              "the reply's text is the stored one",
            );
            const slotCount = imagePaths.length + 1;
            assert.strictEqual(reply?.xmlSlots.length, slotCount, "the text's slots");
            assert.strictEqual(
              reply?.jsonSlots.length,
              slotCount + 1,
              "the JSON's, its rawXml's too",
            );
            assert.strictEqual(reply?.bodySlots.length, 1, "the body's one slot");
            const addresses = imagePaths.map(() => imageAddress);
            const served = servedTextsOf(
              reply ?? {
                body: "",
                bodySlots: [],
                content: "",
                jsonMedia: [],
                jsonReferences: [],
                jsonSlots: [],
                media: [],
                targets: [],
                xml: "",
                xmlMedia: [],
                xmlReferences: [],
                xmlSlots: [],
              },
              () => imageAddress,
            );
            const servedXml = itemXml(
              name,
              addresses.map(() => "https://media.test/m?sig=a&amp;exp=1"),
              servedHref,
            );
            assert.strictEqual(
              served.xml,
              servedXml,
              "one splice serves the XML's image addresses and stimulus href",
            );
            assert.strictEqual(
              served.content,
              contentOf(name, addresses, servedHref, servedXml),
              "one splice serves the JSON's image addresses, stimulus href and served XML",
            );
            assert.strictEqual(
              served.body,
              `{"media":"${imageAddress}","title":"${name}"}`,
              "one splice serves the body's image address",
            );
            const storedXml = itemXml(name, imagePaths, stimulusUrn);
            assert.isFalse(
              reply?.content.includes(JSON.stringify(storedXml).slice(1, -1)) ?? true,
              "the stored JSON holds no copy of its XML: each text is stored once",
            );

            const { tables } = yield* db.workload.replyOf.measure(input);
            const touched = tables.filter((table) => table.scans > 0 || table.indexes.length > 0);

            assert.isAtMost(touched.length, readRelations.length, "a table per relation it names");
            for (const table of touched) {
              assert.strictEqual(table.scans, 0, `${table.table}: no sequential scan`);
              const searches = table.indexes.reduce((sum, index) => sum + index.searches, 0);
              assert.isAtMost(searches, 1, `${table.table}: one index descent`);
            }

            const plainInput = {
              facts: {},
              params: { identifier: plainName, kind: "item" },
            } as const;
            assert.deepStrictEqual(
              writtenPlain,
              [...(yield* db.workload.replyOf.once(plainInput))],
              "a create answers the reply a GET of its key answers, read in its own transaction",
            );
            const plainRead = yield* db.workload.replyOf.measure(plainInput);
            for (const table of plainRead.tables) {
              const read = table.scans > 0 || table.indexes.some((index) => index.searches > 0);
              assert.isFalse(
                read && slotRelations.some((relation) => table.table.endsWith(relation)),
                `${table.table}: a GET of a text of no slot reads no slot relation`,
              );
            }

            const sources = [
              ...(yield* db.workload.sourceOf.once({
                facts: {},
                params: { identifier: gradedName, kind: "item", number: 0n },
              })),
            ];
            assert.deepStrictEqual(
              sources.map((row) => Buffer.from(row.bytes).toString("hex")),
              [Buffer.from(gradedSource).toString("hex")],
              "the outside grader's handoff reads the source's exact bytes",
            );

            const gone = {
              facts: {},
              params: { identifier: withdrawnName, kind: "item" },
            } as const;
            assert.lengthOf(
              [...(yield* db.workload.replyOf.once(gone))],
              0,
              "a withdrawn key's plain GET is no row, a 404",
            );
            assert.lengthOf(
              [
                ...(yield* db.workload.replyAt.once({
                  facts: {},
                  params: { identifier: withdrawnName, kind: "item", number: 0n },
                })),
              ],
              1,
              "a withdrawn key's kept version stays readable by its number",
            );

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
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});

/**
 * The heavyweight locks a bulk metadata write holds, measured where it holds the most: at its
 * COMMIT, after every statement has run, by a deferred constraint trigger this test installs on
 * `DocumentMetadata` in the file's copy, which runs in the write's own transaction and records
 * `pg_locks` for its own backend, by lock type, into an unlogged table: no outside observer and no
 * blocking, so the count is what the transaction holds at COMMIT whatever order its statements take
 * their locks in, where an observer reading another backend's `pg_locks` while it is blocked can
 * name the wrong backend (it once read 0 of 66, grizzle 78ed34da). At two batch sizes, so the count
 * a key adds and the count every call holds apart from its keys are read off the difference: what
 * PostgreSQL's lock table (`max_locks_per_transaction` times its connections) must hold for
 * TimeBack's 850,000 keys in one call. Measured (2026-12-11, PostgreSQL 19, batches of 1 and 64):
 * one advisory lock per item, its key's unit borrowed exclusively; one for the bulk unit
 * `TimebackKey` itself, which a call takes shared before its keys while they fit `bulkKeys`
 * (`@bjornpagen/grizzle/locks`); and one more, the revision floor's place borrowed shared; beside
 * them, the transaction's own id and its relation locks, every one taken by fast path, whatever the
 * batch's size. The oracle is PostgreSQL's own `pg_locks`.
 */
const lockBatchSizes = [1, 64] as const;

describe("a bulk metadata write", () => {
  it.live("holds a fixed count of heavyweight locks and one more per item", () =>
    Effect.gen(function* metadataLocks() {
      const { connection, database } = yield* fileConnections("metadata_locks");
      const run = randomBytes(4).toString("hex");
      const sizes = lockBatchSizes;
      const names = Array.from({ length: sizes[0] + sizes[1] }, (_, k) => `bulk-${run}-${k}`);
      const writer = gRuntime.DbLayer.make({
        ...connection,
        login: writerLogin,
        pool: { instances: 1, kind: "kept" },
      });
      const loader = gRuntime.DbLayer.make({
        ...connection,
        login: loaderLogin,
        pool: { instances: 1, kind: "kept" },
      });
      const metadata = gRuntime.DbLayer.make({
        ...connection,
        login: metadataLogin,
        pool: { instances: 1, kind: "kept" },
      });

      const probe = yield* migrationClientOf(database);
      yield* Effect.promise(() => probe.connect());
      yield* Effect.promise(() =>
        probe.query(`
          CREATE SCHEMA lock_probe;
          CREATE UNLOGGED TABLE lock_probe.seen (locktype text NOT NULL, n int NOT NULL);
          CREATE FUNCTION lock_probe.seen() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
            SET search_path = pg_catalog AS $f$
            BEGIN
              INSERT INTO lock_probe.seen
                SELECT l.locktype, count(*)::int FROM pg_locks AS l
                WHERE l.pid = pg_backend_pid() AND l.granted
                  AND l.relation IS DISTINCT FROM 'lock_probe.seen'::regclass
                GROUP BY l.locktype;
              RETURN NULL;
            END $f$;
          CREATE CONSTRAINT TRIGGER lock_probe AFTER INSERT ON "timeback_stored"."document_metadata"
            DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION lock_probe.seen();`),
      );
      yield* Effect.addFinalizer(() => Effect.promise(() => probe.end()));

      yield* Effect.provide(
        Effect.gen(function* freeze() {
          const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
          yield* db.workload.floorWrite.once({ facts: {}, params: { floor: 0n, ordinal: 0n } });
        }),
        loader,
        { local: true },
      );

      yield* Effect.provide(
        Effect.gen(function* publish() {
          const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});

          yield* Effect.forEach(
            names,
            (identifier, k) =>
              db.workload.createItemPublished.once(createdItem(identifier, packageNameOf(k))),
            { discard: true },
          );
        }),
        writer,
        { local: true },
      );

      const counts = yield* Effect.provide(
        Effect.gen(function* bulk() {
          const db = yield* gRuntime.Db.open(metadataLogin.roles.metadata, {});

          return yield* Effect.forEach(sizes, (size, index) =>
            Effect.gen(function* measured() {
              const batch = names.slice(
                index === 0 ? 0 : sizes[0],
                index === 0 ? sizes[0] : names.length,
              );
              yield* Effect.promise(() => probe.query("TRUNCATE lock_probe.seen"));
              const outcome = yield* db.workload.itemsMetadataWrite.once({
                facts: {
                  insert: {
                    DocumentMetadata: batch.map((identifier) => ({
                      identifier,
                      kind: "item",
                      seq: 1n,
                      value: '{"level":"x"}',
                    })),
                    MetadataString: batch.map((identifier) => ({
                      depth: 1n,
                      identifier,
                      kind: "item",
                      path: "level",
                      seq: 1n,
                      value: "x",
                    })),
                  },
                },
                params: { edits: batch.map((identifier) => ({ identifier, read: 0n })) },
              });
              assert.strictEqual(outcome._tag, "accepted", `a batch of ${String(size)}: written`);
              const rows = yield* Effect.promise(() =>
                probe
                  .query<{ locktype: string; n: number }>(
                    "SELECT locktype, max(n)::int AS n FROM lock_probe.seen GROUP BY locktype ORDER BY 1",
                  )
                  .then((result) => result.rows),
              );

              return { rows, size };
            }),
          );
        }),
        metadata,
        { local: true },
      );

      for (const { rows, size } of counts) {
        const advisory = rows.find((row) => row.locktype === "advisory")?.n ?? 0;
        assert.strictEqual(
          advisory,
          size + 2,
          `a batch of ${String(size)}: a lock per item, the bulk unit's own and the floor's`,
        );
      }
      yield* Console.log(JSON.stringify(counts));
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
