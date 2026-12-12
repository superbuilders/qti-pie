/**
 * The budget of a TimeBack GET (`itemReplyOf`, the reader login's): one statement whose every read
 * is a probe of a primary key or of a key grizzle derives, or the range of one source's, one
 * content JSON's or one body's slots, and no sequential scan, however many keys and versions the
 * store holds. TimeBack serves about 4.6M item reads a day at a server p50 of 1.1 ms; before the
 * reply was stored, a GET read the document's shredded tree (a 69-node item: 1.7 ms warm, 1,964
 * buffers), then the host wrote its XML and its JSON.
 *
 * The oracle is the read's own relations: an item's GET (`itemReplyOf`) names twelve (the key's
 * latest change, the version's document, its JSON's digests and its sent digest, the source's bytes
 * and slots, the source's content JSON with its slots and their media, the body and its slots, and
 * the metadata), each read at one key, so a call
 * descends at most one index of each from its root, whatever the store holds and however many
 * slots its texts hold: each slot relation is one range, joined by the host (`servedTextsOf` of
 * `#timeback/splice.ts`), so the measured item's three images cost what one does (lane
 * TIMEBACK-PERF, F1). The converted text is not read (Echo): every reply serves the version's
 * source. Nor are the key itself, its owner, its column title or interaction type, or any test's
 * tools or structure: no item reply serves them (lane READ-SPLIT, Q1).
 *
 * Each student read's plan is held to its contract, the exact set of relations its generic plan
 * reads, as grizzle's explain names them: an item's and a stimulus's GET their twelve, a test's
 * GET those, its tools and its seven structure relations, `/questions`' whole items the test's key
 * and refs with each item's twelve but its sent digest, and its listings the test's key and refs
 * with each item's latest change, its version's JSON digests, its body, body slots and metadata, no
 * source and no content JSON. grizzle's
 * `measure` counts what PostgreSQL did, in a transaction rolled back. The store is filled first
 * with `keys` keys, each a live item of one version, each its own published package of its own text
 * and source, so every index the read descends holds that many entries beside the measured one's.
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
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { agree, exact } from "@bjornpagen/testing/oracle";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { Config, Console, Effect, Option, Schema } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import metadataLogin from "#migrations/qti/served/timeback_metadata_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { bundleDigestOf, noStructure } from "#timeback/bundle.ts";
import { sentKeyOf } from "#timeback/sent.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import { timebackConnections } from "#timeback/installations.ts";
import { storedJsonOf } from "#timeback/publish.ts";
import { servedTextsOf, sourcePlaceholderOf } from "#timeback/splice.ts";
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
 * Each image's digest, the name its bytes have in the media store: three files, the pixel with a
 * byte of its own after its end, so each slot's fill is told apart by its digest.
 */
const imageDigests = imagePaths.map((_, k) => g.Sha256.ofBytes(Buffer.concat([png, Buffer.of(k)])));

/**
 * Each image's `src` as the item's source holds it (Echo): its file's placeholder, where the
 * writer sent its address.
 */
const placeholders = imageDigests.map((digest) => sourcePlaceholderOf(digest));

/**
 * The stimulus every item refers to, as the converter wrote its ref, which the source keeps and
 * every reply serves as written.
 */
const stimulusUrn = "urn:timeback:stimulus:stim-1";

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
 * @returns Its XML.
 */
const itemXml = (name: string, srcs: readonly string[], href: string) =>
  `<qti-assessment-item xmlns="${asi}" identifier="${name}" title="${name}" adaptive="false" time-dependent="false" xml:lang="en"><qti-assessment-stimulus-ref identifier="s" href="${href}" title="s"/><qti-item-body><p>Which is even, 𝑥 or ×? ${srcs.map((src) => `<img src="${src}" alt="a pixel"/>`).join("")}</p></qti-item-body></qti-assessment-item>`;

/**
 * The address a GET's host makes of an image's digest: a signed grant's shape, its query holding
 * `&`, which an XML attribute writes as `&amp;` and a JSON string as itself, its path the digest's
 * first eight hex digits, so each file's address is its own.
 *
 * @param digest - The image's digest.
 * @returns Its address.
 */
const imageAddress = (digest: g.Sha256) =>
  `https://media.test/${g.Sha256.toHex(digest).slice(0, 8)}?sig=a&exp=1`;

/**
 * A text's UTF-8 bytes.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
const utf8 = (text: string) => new TextEncoder().encode(text);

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
 * The UTF-8 byte range of each needle in `text`, each found after the one before it.
 *
 * @param text - The text.
 * @param needles - The strings, in text order.
 * @returns Each one's byte range.
 */
const rangesOf = (text: string, needles: readonly string[]) => {
  let cursor = 0;

  return needles.map((needle) => {
    const index = text.indexOf(needle, cursor);
    assert.isAtLeast(index, 0, `the text holds ${needle}`);
    cursor = index + needle.length;
    const from = byteAt(text, index);

    return { from, to: from + Buffer.byteLength(needle, "utf8") };
  });
};

/**
 * A text's slots, in byte order, as one sequence: each one's range, the end of the one before it,
 * its place and the text's length and count of slots.
 *
 * @param found - Each slot's range and whatever it carries, in byte order.
 * @param octets - The text's length in bytes.
 * @returns Each slot's row fields beside what it carries.
 */
const chained = <S extends { readonly from: number; readonly to: number }>(
  found: readonly S[],
  octets: number,
) =>
  found.map((slot, place) => ({
    ...slot,
    after: place === 0 ? 0n : BigInt(found[place - 1]?.to ?? 0),
    from: BigInt(slot.from),
    octets: BigInt(octets),
    place: BigInt(place),
    slots: BigInt(found.length),
    to: BigInt(slot.to),
  }));

/**
 * A version's served texts as the store holds them (Echo): the source's bytes, its media slots at
 * each placeholder, its content JSON (`json`, whose `rawXml` is the source, stored as its
 * placeholder) with its media slots at each placeholder it holds and its `rawXml` slot, which
 * `ContentRawXml` names.
 *
 * @param source - The source's text, each media address written as its placeholder.
 * @param media - Each media slot's digest, in the source's order and in the JSON's.
 * @param json - QTI-service's JSON of the source.
 * @returns The rows, the source's digest and the stored JSON's text.
 */
const sourceFactsOf = (
  source: string,
  media: readonly g.Sha256[],
  json: Readonly<Record<string, unknown>>,
) => {
  const bytes = utf8(source);
  const digest = g.Sha256.ofBytes(bytes);
  const needles = media.map((file) => sourcePlaceholderOf(file));
  const kept = storedJsonOf(JSON.stringify(json), new Map(), Option.some(source));
  const [xmlSlot] = kept.slots;
  const stored = {
    from: xmlSlot?.from ?? 0,
    text: new TextDecoder().decode(kept.bytes),
    to: xmlSlot?.to ?? 0,
  };
  const jsonBytes = utf8(stored.text);
  const contentDigest = g.Sha256.ofBytes(jsonBytes);
  const jsonFound = [
    ...rangesOf(stored.text, needles).map((range, k) => ({
      ...range,
      encoding: "jsonString" as const,
      fill: "media" as const,
      mediaDigest: media[k] ?? digest,
    })),
    { encoding: "jsonValue" as const, fill: "xml" as const, from: stored.from, to: stored.to },
  ].toSorted((a, b) => a.from - b.from);
  const jsonSlots = chained(jsonFound, jsonBytes.length);

  return {
    contentDigest,
    facts: {
      ContentJson: [
        {
          octets: BigInt(jsonBytes.length),
          slots: BigInt(jsonSlots.length),
          text: jsonBytes,
          xmlSlots: 1n,
        },
      ],
      ContentRawXml: [
        {
          contentDigest,
          place: BigInt(jsonFound.findIndex((slot) => slot.fill === "xml")),
        },
      ],
      JsonSlot: jsonSlots.map(({ after, encoding, fill, from, octets, place, slots, to }) => ({
        after,
        contentDigest,
        encoding,
        fill,
        from,
        octets,
        place,
        slots,
        to,
      })),
      JsonSlotMedia: jsonSlots.flatMap((slot) =>
        "mediaDigest" in slot
          ? [
              {
                contentDigest,
                fill: "media" as const,
                mediaDigest: slot.mediaDigest,
                place: slot.place,
              },
            ]
          : [],
      ),
      RawXmlBytes: [],
      SourceBytes: [{ bytes, octets: BigInt(bytes.length), slots: BigInt(media.length) }],
      SourceSlot: chained(
        rangesOf(source, needles).map((range, k) => ({
          ...range,
          mediaDigest: media[k] ?? digest,
        })),
        bytes.length,
      ).map((slot) => ({ ...slot, encoding: "xmlAttribute" as const, source: digest })),
      VersionRawXml: [],
    },
    source: digest,
    storedJson: stored.text,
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
 * A JSON text as a plain object.
 *
 * @param text - The JSON text.
 * @returns Its object.
 */
const jsonObjectOf = (text: string) =>
  Schema.decodeUnknownSync(Schema.Record(Schema.String, Schema.Unknown))(JSON.parse(text));

/**
 * The relations the read names, each read at one key.
 */
const readRelations = [
  "body_content",
  "body_slot",
  "content_json",
  "current_change",
  "document_metadata",
  "json_slot",
  "json_slot_media",
  "source_bytes",
  "source_slot",
  "version_document",
  "version_json",
  "version_sent",
] as const;

/**
 * The relations an item's or a stimulus's GET reads, as grizzle's explain names them: its plan's
 * contract.
 */
const textReplyPlan = [
  "BodyContent",
  "BodySlot",
  "ContentJson",
  "CurrentChange",
  "DocumentMetadata",
  "JsonSlot",
  "JsonSlotMedia",
  "SourceBytes",
  "SourceSlot",
  "VersionDocument",
  "VersionJson",
  "VersionSent",
] as const;

/**
 * Each student read's plan contract: the exact relations its generic plan reads.
 */
const planContracts = {
  itemReplyOf: textReplyPlan,
  stimulusReplyOf: textReplyPlan,
  testEditOf: [
    ...textReplyPlan,
    "DocumentOwner",
    "StructureAttribute",
    "StructureItemRef",
    "StructureNestedRef",
    "StructureOutcome",
    "StructurePart",
    "StructureRule",
    "StructureSection",
    "TestTool",
  ],
  testItemListingsOf: [
    "BodyContent",
    "BodySlot",
    "CurrentChange",
    "DocumentMetadata",
    "StructureItemRef",
    "VersionDocument",
    "VersionJson",
  ],
  testItemsOf: [
    "BodyContent",
    "BodySlot",
    "ContentJson",
    "CurrentChange",
    "DocumentMetadata",
    "JsonSlot",
    "JsonSlotMedia",
    "SourceBytes",
    "SourceSlot",
    "StructureItemRef",
    "VersionDocument",
    "VersionJson",
  ],
  testReplyOf: [
    ...textReplyPlan,
    "StructureAttribute",
    "StructureItemRef",
    "StructureNestedRef",
    "StructureOutcome",
    "StructurePart",
    "StructureRule",
    "StructureSection",
    "TestTool",
  ],
} as const;

/**
 * The relations a plan's nodes read, each once, in no promised order.
 *
 * @param plan - A statement's plan.
 * @returns Its relations.
 */
const planRelationsOf = (plan: gRuntime.StatementPlan["plan"]): readonly string[] => [
  ...new Set([
    ...(plan.on.kind === "relation" || plan.on.kind === "index" ? [plan.on.relation] : []),
    ...plan.children.flatMap(planRelationsOf),
  ]),
];

/**
 * Hold a read's plan to its contract: it reads exactly the contract's relations, by grizzle's
 * explain of its generic plan, the plan every session serves it by.
 *
 * @param member - The read's member.
 * @param explained - Its statement's plan.
 * @param contract - The relations it reads.
 */
const holdsContract = (
  member: string,
  explained: gRuntime.StatementPlan,
  contract: readonly string[],
) =>
  assertThat(
    planRelationsOf(explained.plan),
    setOf<string>(contract),
    `${member}: its plan reads exactly its contract's relations`,
  );

/**
 * How many nodes a plan holds.
 *
 * @param plan - A statement's plan.
 * @returns Its nodes.
 */
const planNodesOf = (plan: gRuntime.StatementPlan["plan"]): number =>
  1 + plan.children.reduce((sum, child) => sum + planNodesOf(child), 0);

/**
 * The parameters and facts of a create that publishes a new item package: the key `name`, its
 * version 0 the package of the item's canonical text, named by its bundle's digest (pantry's
 * `Content`, the converted text only grading reads), its source (the text with each image's `src`
 * its placeholder, as a writer's addresses are stored) with its slots and content JSON, and its
 * body, with its slot, and bundle.
 *
 * @param name - The key's identifier and name.
 * @returns The write's input.
 */
const createdItem = (name: string) => {
  const xml = itemXml(name, imagePaths, stimulusUrn);
  const xmlDigest = g.Sha256.ofBytes(utf8(xml));
  const media = imagePaths.map((path, k) => ({ mediaDigest: imageDigests[k] ?? xmlDigest, path }));

  return createdItemIn(
    name,
    bundleDigestOf({
      digest: xmlDigest,
      extractor: "t1",
      media,
      structure: noStructure,
      targets: [{ ...stimulusRef, identifier: "stim-1", kind: "stimulus" }],
    }),
  );
};

/**
 * {@link createdItem}'s input under the package name `pkg`, which a caller restating the item's
 * text names by that text's bundle.
 *
 * @param name - The key's identifier and name.
 * @param pkg - The package's name, its bundle's digest.
 * @returns The write's input.
 */
const createdItemIn = (name: string, pkg: g.Sha256) => {
  const xml = itemXml(name, imagePaths, stimulusUrn);
  const xmlDigest = g.Sha256.ofBytes(utf8(xml));
  const sourceText = itemXml(name, placeholders, stimulusUrn);
  const sourced = sourceFactsOf(
    sourceText,
    imageDigests,
    jsonObjectOf(contentOf(name, placeholders, stimulusUrn, sourceText)),
  );
  const bodyText = JSON.stringify({ media: placeholders[0], title: name });
  const body = utf8(bodyText);
  const bodyDigest = g.Sha256.ofBytes(body);
  const media = imagePaths.map((path, k) => ({ mediaDigest: imageDigests[k] ?? xmlDigest, path }));
  const packageDigest = g.Sha256.ofBytes(
    utf8(
      [
        ...media.map(({ mediaDigest, path }) => `${path} ${g.Sha256.toHex(mediaDigest)}`),
        `${itemPath} ${g.Sha256.toHex(xmlDigest)}`,
      ]
        .toSorted()
        .join("\n"),
    ),
  );
  const key = { identifier: name, kind: "item" } as const;
  const version = { ...key, number: 0n } as const;

  return {
    facts: {
      insert: {
        ...sourced.facts,
        BodyContent: [{ body, octets: BigInt(body.length), slots: 1n }],
        BodySlot: chained(rangesOf(bodyText, placeholders.slice(0, 1)), body.length).map(
          (slot) => ({
            ...slot,
            bodyDigest,
            encoding: "jsonString" as const,
            mediaDigest: imageDigests[0] ?? bodyDigest,
          }),
        ),
        Choice: [],
        ChoiceRename: [],
        Content: [{ text: xml }],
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
        GapRename: [],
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
        Media: media.map(({ mediaDigest, path }) => ({
          mediaDigest,
          mediaType: "image/png" as const,
          package: pkg,
          path,
        })),
        MediaAbsent: [],
        MediaAddress: [],
        MediaContentName: [],
        MediaFile: [],
        MediaReference: imagePaths.map((target) => ({ package: pkg, path: itemPath, target })),
        MediaUrl: [],
        MetadataFacet: [],
        MetadataString: [],
        ModulePath: [],
        NormalMaximum: [],
        OperandLiteral: [],
        OperandVariable: [],
        OutcomeExternalScored: [],
        OutcomeHiddenFromCandidate: [],
        Package: [{ digest: packageDigest, package: pkg }],
        ReferenceTarget: [
          {
            ...stimulusRef,
            identifier: "stim-1",
            kind: "stimulus",
            package: pkg,
            path: itemPath,
            refKind: "stimulusRef",
            scope: "external",
          },
        ],
        ResponseRename: [],
        ResponseShape: [],
        ResponseValueShift: [],
        RubricAllAny: [],
        RubricApplied: [],
        RubricBlockView: [],
        RubricCap: [],
        RubricCriterion: [],
        RubricKOfN: [],
        RubricRole: [],
        RubricUse: [],
        RubricVersion: [],
        RubricWeight: [],
        Scope: [],
        ScorerRubric: [],
        TestTool: [],
        TestTools: [],
        TitleBytes: [{ bytes: utf8(name) }],
        TypedDeclarationName: [],
        UncountingEndAttempt: [],
        VersionDocument: [
          {
            ...version,
            digest: xmlDigest,
            extractor: "t1",
            name,
            package: pkg,
            path: itemPath,
            renamedResponses: 0n,
            renames: 0n,
            repairs: 0n,
            rootTitleDigest: g.Sha256.ofBytes(utf8(name)),
            seq: 0n,
            source: sourced.source,
            sourceIdentifier: version.identifier,
            titleDigest: g.Sha256.ofBytes(utf8(name)),
          },
        ],
        VersionInteraction: [{ ...version, type: "unknown" }],
        VersionItemCount: [],
        VersionItemType: [{ ...version, itemType: "unknown" }],
        VersionJson: [{ ...version, bodyDigest, contentDigest: sourced.contentDigest }],
        VersionListing: [
          {
            ...version,
            titleFolded: folded(name),
            titleOrder: titleOrderOf(new TextEncoder().encode(name)),
          },
        ],
        VersionPrompt: [],
        VersionRepair: [],
        VersionTestMode: [],
      },
    },
    params: {
      ...key,
      hasMetadata: false,
      hasOwner: false,
      hasTools: false,
      identifierFolded: folded(key.identifier),
      name,
      sentKeys: [{ ...key, key: sentKeyOf(sourceText), number: 0n }],
      version: 0n,
    },
  } as const;
};

/**
 * The parameters and facts of a create that publishes an item of no slot but its JSON's `rawXml`:
 * no media, no stimulus ref, a body of no media, so a GET of it reads no source, JSON media or body
 * slot but the JSON's one.
 *
 * @param name - The key's identifier and name.
 * @returns The write's input.
 */
const plainItem = (name: string) => {
  const xml = `<qti-assessment-item xmlns="${asi}" identifier="${name}" title="${name}" adaptive="false" time-dependent="false" xml:lang="en"><qti-item-body><p>Which is even?</p></qti-item-body></qti-assessment-item>`;
  const xmlDigest = g.Sha256.ofBytes(utf8(xml));
  const pkg = bundleDigestOf({
    digest: xmlDigest,
    extractor: "t1",
    media: [],
    structure: noStructure,
    targets: [],
  });
  const created = createdItemIn(name, pkg);
  const body = utf8(`{"title":"${name}"}`);
  const bodyDigest = g.Sha256.ofBytes(body);
  const sourced = sourceFactsOf(xml, [], { identifier: name, rawXml: xml });
  const { insert } = created.facts;

  return {
    facts: {
      insert: {
        ...insert,
        ...sourced.facts,
        BodyContent: [{ body, octets: BigInt(body.length), slots: 0n }],
        BodySlot: [],
        Content: [{ text: xml }],
        Document: [{ ...insert.Document[0], digest: xmlDigest }],
        DocumentReference: [],
        Media: [],
        MediaReference: [],
        Package: [
          {
            digest: g.Sha256.ofBytes(utf8(`${itemPath} ${g.Sha256.toHex(xmlDigest)}`)),
            package: pkg,
          },
        ],
        ReferenceTarget: [],
        VersionDocument: [
          {
            ...insert.VersionDocument[0],
            digest: xmlDigest,
            source: sourced.source,
          },
        ],
        VersionJson: insert.VersionJson.map((row) => ({
          ...row,
          bodyDigest,
          contentDigest: sourced.contentDigest,
        })),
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
const gradedSource = utf8(
  '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-item identifier="graded">café</qti-assessment-item>',
);

/**
 * The parameters and facts of a create that publishes an item whose response processing calls an
 * outside grader (TimeBack's ExternalApiScore), its version's source the digest of
 * {@link gradedSource}, with that source's bytes, slots and content JSON, or with none of them.
 *
 * @param name - The key's identifier and name.
 * @param kept - Whether the write states the source.
 * @returns The write's input.
 */
const gradedItem = (name: string, kept: boolean) => {
  const created = createdItem(name);
  const { insert } = created.facts;
  const [document] = insert.Document;
  const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(gradedSource);
  const sourced = sourceFactsOf(text, [], { identifier: name, rawXml: text });

  return {
    facts: {
      insert: {
        ...insert,
        ...(kept
          ? sourced.facts
          : {
              ContentJson: [],
              ContentRawXml: [],
              GapRename: [],
              JsonSlot: [],
              JsonSlotMedia: [],
              RawXmlBytes: [],
              SourceBytes: [],
              SourceSlot: [],
              VersionRawXml: [],
            }),
        CustomOperatorCall: [
          {
            className: "com.alpha-1edtech.ExternalApiScore",
            elementChildren: 1n,
            hasOpenAttribute: false,
            language: "response",
            package: document.package,
            path: itemPath,
            start: 2n,
          },
        ],
        VersionDocument: [
          {
            ...insert.VersionDocument[0],
            source: sourced.source,
          },
        ],
        VersionJson: insert.VersionJson.map((row) => ({
          ...row,
          contentDigest: sourced.contentDigest,
        })),
      },
    },
    params: created.params,
  } as const;
};

/**
 * The slot relations a GET reads only where a text holds a media slot: every relation of a text's
 * slots but the JSON's own, which always holds its `rawXml` slot.
 */
const slotRelations = ["body_slot", "json_slot_media", "source_slot"] as const;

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
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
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
              (identifier) =>
                Effect.flatMap(
                  db.workload.createItemPublished.once(createdItem(identifier)),
                  (outcome) =>
                    Effect.sync(() =>
                      assert.strictEqual(outcome._tag, "accepted", `${identifier}: published`),
                    ),
                ),
              { concurrency: writers, discard: true },
            );

            const unkept = yield* Effect.flip(
              db.workload.createItemPublished.once(gradedItem(`graded-lost-${run}`, false)),
            );
            const unkeptLaws =
              unkept._tag === "refused" &&
              unkept.refused.kind !== "above" &&
              unkept.refused.kind !== "missing"
                ? unkept.refused.laws.map(({ law }) => law.entry.name)
                : [];
            assert.isNotEmpty(unkeptLaws, "a version whose source the store does not hold");
            assert.includeMembers(
              ["Content JSON", "Source kept"],
              unkeptLaws,
              "is refused by a law that holds a version to its source and its source's JSON",
            );
            const kept = yield* db.workload.createItemPublished.once(gradedItem(gradedName, true));
            assert.strictEqual(kept._tag, "accepted", "an outside-graded version keeps its source");

            const plain = yield* db.workload.createItemPublished.once(plainItem(plainName));
            assert.strictEqual(plain._tag, "accepted", "the plain item is published");

            const withdrawn = yield* db.workload.continueWrite.once({
              facts: {
                insert: {
                  BodyContent: [],
                  BodySlot: [],
                  ChoiceRename: [],
                  ContentJson: [],
                  ContentRawXml: [],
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
            const input = { facts: {}, params: { identifier: name } } as const;
            const replies = [...(yield* db.workload.itemReplyOf.once(input))];
            const measuredSource = itemXml(name, placeholders, stimulusUrn);
            const measuredJson = sourceFactsOf(
              measuredSource,
              imageDigests,
              jsonObjectOf(contentOf(name, placeholders, stimulusUrn, measuredSource)),
            ).storedJson;

            assert.strictEqual(replies.length, 1, "the key's reply is one row");
            const [reply] = replies;
            if (reply === undefined) {
              return yield* Effect.die(new Error("the key's reply is no row"));
            }
            assert.strictEqual(
              Buffer.from(reply.rawXml).toString("utf8"),
              measuredSource,
              "the reply's rawXml is the version's source, never the converted text",
            );
            assert.deepStrictEqual(
              g.Sha256.toHex(reply.sent),
              g.Sha256.toHex(g.Sha256.ofBytes(utf8(measuredSource))),
              "the reply's sent digest is the SHA-256 of the document its writer sent, which has no XML declaration to cut",
            );
            assert.strictEqual(reply.sourceSlots.length, imagePaths.length, "the source's slots");
            assert.strictEqual(
              reply.jsonSlots.length,
              imagePaths.length + 1,
              "the JSON's, its rawXml's too",
            );
            assert.strictEqual(reply.jsonMedia.length, imagePaths.length, "the JSON's media");
            assert.strictEqual(reply.bodySlots.length, 1, "the body's one slot");

            const asked: string[] = [];
            const served = servedTextsOf(reply, (digest) => {
              asked.push(g.Sha256.toHex(digest));

              return imageAddress(digest);
            });
            assert.sameMembers(
              asked,
              imageDigests.map((digest) => g.Sha256.toHex(digest)),
              "an address for each digest, in no promised order",
            );
            assert.strictEqual(
              new Set(asked).size,
              asked.length,
              "one address a digest, however many texts and slots name it",
            );
            const addresses = imageDigests.map((digest) => imageAddress(digest));
            const servedSource = itemXml(
              name,
              addresses.map((address) => address.replaceAll("&", "&amp;")),
              stimulusUrn,
            );
            assert.strictEqual(
              served.rawXml,
              servedSource,
              "one splice serves the source with each placeholder its file's address",
            );
            yield* agree(
              [
                [
                  "the served content JSON, its image addresses and its rawXml spliced",
                  served.content,
                ],
                [
                  "QTI-service's JSON.stringify of the content, its rawXml the served source",
                  JSON.stringify({
                    ...jsonObjectOf(contentOf(name, addresses, stimulusUrn, "")),
                    rawXml: servedSource,
                  }),
                ],
              ],
              exact,
            );
            yield* agree(
              [
                ["the served body, its image address spliced", served.body],
                [
                  "QTI-service's JSON.stringify of the body",
                  JSON.stringify({ media: addresses[0], title: name }),
                ],
              ],
              exact,
            );
            const storedJson = Buffer.from(reply.content).toString("utf8");
            assert.strictEqual(storedJson, measuredJson, "the JSON is stored as written");
            assert.isFalse(
              storedJson.includes(JSON.stringify(measuredSource).slice(1, -1)),
              "the stored JSON holds no copy of its source: each text is stored once",
            );

            const { tables } = yield* db.workload.itemReplyOf.measure(input);
            const touched = tables.filter((table) => table.scans > 0 || table.indexes.length > 0);

            assert.isAtMost(touched.length, readRelations.length, "a table per relation it names");
            for (const table of touched) {
              assert.strictEqual(table.scans, 0, `${table.table}: no sequential scan`);
              const searches = table.indexes.reduce((sum, index) => sum + index.searches, 0);
              assert.isAtMost(searches, 1, `${table.table}: one index descent`);
            }

            const plainInput = { facts: {}, params: { identifier: plainName } } as const;
            assert.deepStrictEqual(
              writtenPlain,
              [...(yield* db.workload.itemReplyOf.once(plainInput))],
              "a create answers the reply a GET of its key answers, read in its own transaction",
            );
            const plainRead = yield* db.workload.itemReplyOf.measure(plainInput);
            for (const table of plainRead.tables) {
              const read = table.scans > 0 || table.indexes.some((index) => index.searches > 0);
              assert.isFalse(
                read && slotRelations.some((relation) => table.table.endsWith(relation)),
                `${table.table}: a GET of a text of no media slot reads no fill`,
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

            const gone = { facts: {}, params: { identifier: withdrawnName } } as const;
            assert.lengthOf(
              [...(yield* db.workload.itemReplyOf.once(gone))],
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

            const plans = {
              itemReplyOf: yield* db.workload.itemReplyOf.explain(input),
              stimulusReplyOf: yield* db.workload.stimulusReplyOf.explain(input),
              testEditOf: yield* db.workload.testEditOf.explain(input),
              testItemListingsOf: yield* db.workload.testItemListingsOf.explain(input),
              testItemsOf: yield* db.workload.testItemsOf.explain(input),
              testReplyOf: yield* db.workload.testReplyOf.explain(input),
            };
            holdsContract("itemReplyOf", plans.itemReplyOf, planContracts.itemReplyOf);
            holdsContract("stimulusReplyOf", plans.stimulusReplyOf, planContracts.stimulusReplyOf);
            holdsContract("testReplyOf", plans.testReplyOf, planContracts.testReplyOf);
            holdsContract("testEditOf", plans.testEditOf, planContracts.testEditOf);
            holdsContract("testItemsOf", plans.testItemsOf, planContracts.testItemsOf);
            holdsContract(
              "testItemListingsOf",
              plans.testItemListingsOf,
              planContracts.testItemListingsOf,
            );

            const runs = yield* Effect.forEach(Array.from({ length: timedCalls }), () =>
              db.workload.itemReplyOf.explainAnalyze(input),
            );
            const execution = runs.map((one) => one.executionMs).toSorted((a, b) => a - b);
            const planning = runs.map((one) => one.planning.ms).toSorted((a, b) => a - b);

            yield* Console.log(
              JSON.stringify({
                executionP50: at(execution, 0.5),
                executionP99: at(execution, 0.99),
                keys,
                planNodes: {
                  itemReplyOf: planNodesOf(plans.itemReplyOf.plan),
                  stimulusReplyOf: planNodesOf(plans.stimulusReplyOf.plan),
                  testEditOf: planNodesOf(plans.testEditOf.plan),
                  testItemListingsOf: planNodesOf(plans.testItemListingsOf.plan),
                  testItemsOf: planNodesOf(plans.testItemsOf.plan),
                  testReplyOf: planNodesOf(plans.testReplyOf.plan),
                },
                planningP50: at(planning, 0.5),
                touched: touched.map((table) => ({
                  searches: table.indexes.reduce((sum, index) => sum + index.searches, 0),
                  table: table.table,
                })),
              }),
            );
          }),
          reader,
          { local: true },
        );

        const documentsInput = {
          facts: {},
          params: {
            keys: [name, plainName, withdrawnName, `${name}-never`].map((identifier) => ({
              identifier,
            })),
            kind: "item",
          },
        } as const;
        const onWriter = yield* Effect.provide(
          Effect.flatMap(gRuntime.Db.open(writerLogin.roles.writer, {}), (db) =>
            Effect.map(db.workload.documentsOf.once(documentsInput), (rows) => [...rows]),
          ),
          writer,
          { local: true },
        );
        const onReader = yield* Effect.provide(
          Effect.flatMap(gRuntime.Db.open(readerLogin.roles.reader, {}), (db) =>
            Effect.map(db.workload.documentsOf.once(documentsInput), (rows) => [...rows]),
          ),
          reader,
          { local: true },
        );
        assert.lengthOf(onWriter, 3, "the three stored keys; the missing one has no row");
        assertThat(
          onReader.map((row) => [row.identifier, row.version, row.standing]),
          setOf([
            [name, 0n, "live"],
            [plainName, 0n, "live"],
            [withdrawnName, 0n, "withdrawn"],
          ]),
          "each key's version, the one its create wrote, which a withdrawal and a revival state",
        );
        assert.sameDeepMembers(
          onReader,
          onWriter,
          "the reader's documentsOf answers as the writer's (QTI-service's GRADE, 2026-12-12)",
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
          yield* db.workload.floorWrite.once({
            facts: {},
            params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
          });
        }),
        loader,
        { local: true },
      );

      yield* Effect.provide(
        Effect.gen(function* publish() {
          const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});

          yield* Effect.forEach(
            names,
            (identifier) => db.workload.createItemPublished.once(createdItem(identifier)),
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
                      strings: 1n,
                      value: '{"level":"x"}',
                    })),
                    MetadataString: batch.map((identifier) => ({
                      depth: 1n,
                      identifier,
                      kind: "item",
                      path: "level",
                      place: 0n,
                      seq: 1n,
                      strings: 1n,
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
