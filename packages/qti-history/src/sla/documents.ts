/**
 * The documents the SLA harness writes and reads (`#qti-history/sla/measure.ts`), each a
 * one-document Timeback package shaped to a worst case the census states: an item of a given size,
 * media references and stimulus refs, or a test of a given number of item refs. Each is admitted
 * through pantry's own admission (`admitEntries`, then `admitPackage`), so its Qti facts are the
 * extractor's, as the bulk load's and a live publish's are; and Timeback's facts beside them are
 * read off the stored canonical text as the publisher states them: the version and its body, the
 * text's JSON (QTI-service's form carries the text whole as `rawXml`), every media and reference
 * slot of the text and of its JSON in text order, each external reference's target and served href,
 * and the package's bundle.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import type { QtiPackage } from "@qti-pie/qti/import/admit.ts";
import { admitEntries } from "@qti-pie/qti/import/admit.ts";
import type { Insert } from "@qti-pie/qti/import/extract.ts";
import {
  extractorVersion,
  packageDigestOf,
  packageNameOf,
  textDigestOf,
} from "@qti-pie/qti/import/extract.ts";
import { admitPackage, programNamed } from "@qti-pie/qti/import/program.ts";
import { digestOf } from "@qti-pie/qti/package/media.ts";
import type { PackageFile } from "@qti-pie/qti/package/read.ts";
import { PackagePath } from "@qti-pie/qti/qti/limits.ts";
import { Effect, Option } from "effect";
import type { BundleStructure } from "#qti-history/bundle.ts";
import { bundleDigestOf, noStructure } from "#qti-history/bundle.ts";
import { folded, titleOrderOf } from "#qti-history/fold.ts";
import { documentTimeKey } from "#qti-history/schema.ts";
import { listFactsOf } from "#qti-history/list-facts.ts";
import type { PublishedFacts } from "#qti-history/publish.ts";
import { documentPaths, storedJsonOf } from "#qti-history/publish.ts";
import { createInputOf } from "#qti-history/put-input.ts";
import { sentKeyOf } from "#qti-history/sent.ts";
import { sourcePlaceholderOf } from "#qti-history/splice.ts";

/**
 * QTI 3.0.1's assessment namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The shape of a worst-case document: an item's canonical size in UTF-8 bytes (its body's filler
 * text grows to reach it), its media references (`img src`, each its own file of the package) and
 * its stimulus refs; or a test's item refs, one section's.
 */
export type DocumentShape =
  | {
      readonly bytes: number;
      readonly kind: "item";
      readonly media: number;
      /**
       * The body's paragraph in place of its filler, a text of no markup, so a test stores a
       * source of the characters it chooses; `bytes` is then not read.
       */
      readonly prose?: string;
      readonly stimulusRefs: number;
    }
  | {
      readonly itemRefs: readonly string[];
      readonly kind: "test";
      /**
       * Each ref's identifier as the stored text writes it, where the converter renamed it (two
       * refs of one item): the item's key where none is given.
       */
      readonly refNames?: readonly string[];
      /**
       * Whether every ref after the first stands in a section `N` nested in the one section `S`.
       */
      readonly nested?: boolean;
    };

/**
 * A PNG of one transparent pixel, every media file's bytes: a media file's size is the store's,
 * never the database's, which holds its digest and path.
 */
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

/**
 * The stored href of an external reference to a key, as the converter writes it.
 *
 * @param kind - The key's kind.
 * @param identifier - The key's identifier.
 * @returns The `urn:timeback:` href.
 */
const urnOf = (kind: "item" | "stimulus", identifier: string) =>
  `urn:timeback:${kind}:${identifier}`;

/**
 * The stimulus a worst-case item's `k`th stimulus ref names.
 *
 * @param k - The ref's place.
 * @returns The stimulus's identifier.
 */
const stimulusOf = (k: number) => `sla-stimulus-${String(k)}`;

/**
 * Letters a deterministic xorshift draws, which no compressor folds much: a text's filler, so a
 * large item is large on disk too, out of line in TOAST as a real one is.
 *
 * @param length - How many letters.
 * @returns The letters, broken by a space every eighth.
 */
const fillerOf = (length: number) => {
  let state = 2463534242;

  return Array.from({ length }, (_, at) => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;

    return at % 8 === 7 ? " " : String.fromCharCode(97 + ((state >>> 0) % 26));
  }).join("");
};

/**
 * The text of a worst-case item before its filler: its stimulus refs, a choice interaction scored
 * by its correct response, and a paragraph of each image.
 *
 * @param name - The item's identifier.
 * @param shape - Its shape.
 * @param filler - The body's filler text.
 * @returns Its text.
 */
const itemText = (
  name: string,
  shape: Extract<DocumentShape, { readonly kind: "item" }>,
  filler: string,
) =>
  [
    `<qti-assessment-item xmlns="${asi}" identifier="${name}" title="${name}" adaptive="false" time-dependent="false" xml:lang="en">`,
    `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>`,
    `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`,
    ...Array.from(
      { length: shape.stimulusRefs },
      (_, k) =>
        `<qti-assessment-stimulus-ref identifier="s${String(k)}" href="${urnOf("stimulus", stimulusOf(k))}" title="s${String(k)}"/>`,
    ),
    `<qti-item-body><p>${filler}</p>`,
    ...Array.from(
      { length: shape.media },
      (_, k) => `<p><img src="m${String(k)}.png" alt="figure ${String(k)}"/></p>`,
    ),
    `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>Which?</qti-prompt>`,
    `<qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice>`,
    `</qti-choice-interaction></qti-item-body>`,
    `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>`,
    `</qti-assessment-item>`,
  ].join("");

/**
 * The text of a worst-case test: one part, one section of every item ref, each naming its item by
 * the converter's `urn:timeback:item:` href.
 *
 * @param name - The test's identifier.
 * @param itemRefs - The items' identifiers, in order.
 * @param refNames - Each ref's identifier as written, where it is not its item's key.
 * @param nested - Whether every ref after the first stands in a section nested in the first.
 * @returns Its text.
 */
const testText = (
  name: string,
  itemRefs: readonly string[],
  refNames: readonly string[],
  nested: boolean,
) => {
  const refs = itemRefs.map(
    (item, k) =>
      `<qti-assessment-item-ref identifier="${refNames[k] ?? item}" href="${urnOf("item", item)}"/>`,
  );
  const [first = "", ...rest] = refs;

  return [
    `<qti-assessment-test xmlns="${asi}" identifier="${name}" title="${name}">`,
    `<qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual">`,
    `<qti-assessment-section identifier="S" title="S" visible="true">`,
    ...(nested
      ? [
          first,
          `<qti-assessment-section identifier="N" title="N" visible="true">`,
          ...rest,
          `</qti-assessment-section>`,
        ]
      : refs),
    `</qti-assessment-section></qti-test-part></qti-assessment-test>`,
  ].join("");
};

/**
 * The manifest of a one-document package, QTI 3.0.1's, listing the document and its media files.
 *
 * @param type - The resource's type.
 * @param href - The document's path.
 * @param media - The media files' paths.
 * @returns Its text.
 */
const manifestOf = (type: string, href: string, media: readonly string[]) =>
  `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R" type="${type}" href="${href}"><file href="${href}"/>${media.map((path) => `<file href="${path}"/>`).join("")}</resource></resources></manifest>`;

/**
 * Admit a one-document package as pantry's import admits it, under pantry's own name for it
 * (`packageNameOf`), which a publish re-states under its bundle's digest (`programNamed`).
 *
 * @param path - The document's path.
 * @param type - The manifest's resource type.
 * @param text - The document's text.
 * @param media - The media files' paths.
 * @returns The package as admission kept it, and its program.
 */
const admitted = (path: string, type: string, text: string, media: readonly string[]) =>
  Effect.gen(function* admittedPackage() {
    const encoder = new TextEncoder();
    const entries: PackageFile[] = [
      {
        bytes: encoder.encode(manifestOf(type, path, media)),
        kind: "manifest",
        path: PackagePath.make("imsmanifest.xml"),
      },
      { bytes: encoder.encode(text), kind: "file", path: PackagePath.make(path) },
      ...media.map((file): PackageFile => ({
        digest: digestOf(png),
        kind: "media",
        path: PackagePath.make(file),
        root: Option.none(),
      })),
    ];
    const kept: QtiPackage = yield* admitEntries(entries);

    return yield* admitPackage(kept, packageNameOf(kept));
  });

/**
 * A text's UTF-8 bytes.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
const utf8 = (text: string) => new TextEncoder().encode(text);

/**
 * A document's source as the store holds it (Echo): its stored text with each media path written as
 * its file's placeholder (`sourcePlaceholderOf` of `#qti-history/splice.ts`), as munge writes a
 * sent source's addresses, and each placeholder a slot of the source, in byte order.
 *
 * @param stored - The document's stored text.
 * @param media - Each media file's path and digest.
 * @returns The source's `SourceBytes` and `SourceSlot` rows, its digest and its text.
 */
const sourceRowsOf = (
  stored: string,
  media: readonly { readonly digest: g.Sha256; readonly path: string }[],
) => {
  const placed = media
    .map((file) => ({ ...file, at: stored.indexOf(`src="${file.path}"`) }))
    .filter((file) => file.at >= 0)
    .toSorted((left, right) => left.at - right.at);
  const pieces: string[] = [];
  const found: { readonly digest: g.Sha256; readonly from: number; readonly to: number }[] = [];
  let cursor = 0;
  let octets = 0;
  for (const file of placed) {
    const head = stored.slice(cursor, file.at + 'src="'.length);
    const placeholder = sourcePlaceholderOf(file.digest);
    pieces.push(head, placeholder);
    octets += utf8(head).length;
    found.push({ digest: file.digest, from: octets, to: octets + utf8(placeholder).length });
    octets += utf8(placeholder).length;
    cursor = file.at + 'src="'.length + file.path.length;
  }
  pieces.push(stored.slice(cursor));
  const text = pieces.join("");
  const bytes = utf8(text);
  const source = g.Sha256.ofBytes(bytes);

  return {
    SourceBytes: [{ bytes, octets: BigInt(bytes.length), slots: BigInt(found.length) }],
    SourceSlot: found.map((slot, place) => ({
      after: place === 0 ? 0n : BigInt(found[place - 1]?.to ?? 0),
      encoding: "xmlAttribute" as const,
      from: BigInt(slot.from),
      mediaDigest: slot.digest,
      octets: BigInt(bytes.length),
      place: BigInt(place),
      slots: BigInt(found.length),
      source,
      to: BigInt(slot.to),
    })),
    source,
    text,
  };
};

/**
 * QTI-service's JSON of a source as the store holds it (`storedJsonOf` of
 * `#qti-history/publish.ts`): its identifier and the source as `rawXml`, written as the source's
 * placeholder, and that slot, the JSON's one, filled with the served source; keyed by its own
 * digest.
 *
 * @param identifier - The document's identifier.
 * @param text - The source.
 * @returns The JSON's `ContentJson`, `ContentRawXml` and `JsonSlot` rows, and its digest.
 */
const contentJsonOf = (identifier: string, text: string) => {
  const stored = storedJsonOf(
    JSON.stringify({ identifier, rawXml: text }),
    new Map(),
    Option.some(text),
  );
  const [slot] = stored.slots;
  const octets = BigInt(stored.bytes.length);
  const contentDigest = g.Sha256.ofBytes(stored.bytes);

  return {
    ContentJson: [{ octets, slots: 1n, text: stored.bytes, xmlSlots: 1n }],
    ContentRawXml: [{ contentDigest, place: 0n }],
    JsonSlot: [
      {
        after: 0n,
        contentDigest,
        encoding: "jsonValue" as const,
        fill: "xml" as const,
        from: BigInt(slot?.from ?? 0),
        octets,
        place: 0n,
        slots: 1n,
        to: BigInt(slot?.to ?? 0),
      },
    ],
    contentDigest,
  };
};

/**
 * A body as the store holds it, its bytes, of no media slot.
 *
 * @param identifier - The document's identifier.
 * @returns Its `BodyContent` row and digest.
 */
const bodyRowsOf = (identifier: string) => {
  const body = utf8(JSON.stringify({ identifier, title: identifier }));

  return {
    BodyContent: [{ body, octets: BigInt(body.length), slots: 0n }],
    bodyDigest: g.Sha256.ofBytes(body),
  };
};

/**
 * A document of a worst-case shape as one publish writes it: its key, pantry's facts of its
 * package, and Timeback's facts of its version 0, every relation of a published write but the
 * change and the key, which a live write computes and the loader states ({@link loadedChangeOf}).
 */
export interface Published {
  readonly identifier: string;
  readonly kind: "item" | "test";
  readonly qti: Insert;
  /**
   * A test's structure as its source holds it (an item's is empty), which a test's publish states
   * ({@link structureFactsOf}) and its bundle reads.
   */
  readonly structure: BundleStructure;
  readonly timeback: {
    readonly BodyContent: ReturnType<typeof bodyRowsOf>["BodyContent"];
    readonly BodySlot: readonly never[];
    readonly ChoiceRename: readonly never[];
    readonly ContentJson: ReturnType<typeof contentJsonOf>["ContentJson"];
    readonly ContentRawXml: ReturnType<typeof contentJsonOf>["ContentRawXml"];
    readonly DocumentMetadata: readonly never[];
    readonly DocumentOwner: readonly never[];
    readonly DocumentVersion: readonly {
      readonly content: "kept";
      readonly identifier: string;
      readonly kind: "item" | "test";
      readonly number: bigint;
      readonly seq: bigint;
    }[];
    readonly GapRename: readonly never[];
    readonly JsonSlot: ReturnType<typeof contentJsonOf>["JsonSlot"];
    readonly JsonSlotMedia: readonly never[];
    readonly MediaFile: readonly { readonly extension: string; readonly mediaDigest: g.Sha256 }[];
    readonly MetadataString: readonly never[];
    readonly ReferenceTarget: readonly {
      readonly identifier: string;
      readonly kind: "item" | "stimulus";
      readonly name: "href";
      readonly package: g.Sha256;
      readonly path: string;
      readonly refKind: "itemRef" | "stimulusRef";
      readonly scope: "external";
      readonly start: bigint;
    }[];
    readonly ResponseRename: readonly never[];
    readonly ResponseShape: readonly never[];
    readonly ResponseValueShift: readonly never[];
    readonly SourceBytes: ReturnType<typeof sourceRowsOf>["SourceBytes"];
    readonly SourceSlot: ReturnType<typeof sourceRowsOf>["SourceSlot"];
    readonly TestTool: readonly never[];
    readonly TestTools: readonly never[];
    readonly TitleBytes: readonly { readonly bytes: Uint8Array<ArrayBuffer> }[];
    readonly VersionDocument: readonly {
      readonly digest: g.Sha256;
      readonly extractor: typeof extractorVersion;
      readonly identifier: string;
      readonly kind: "item" | "test";
      readonly name: string;
      readonly number: bigint;
      readonly package: g.Sha256;
      readonly path: string;
      readonly renamedResponses: bigint;
      readonly renames: bigint;
      readonly repairs: bigint;
      readonly rootTitleDigest: g.Sha256;
      readonly seq: bigint;
      readonly source: g.Sha256;
      readonly sourceIdentifier: string;
      readonly titleDigest: g.Sha256;
    }[];
    readonly VersionJson: readonly {
      readonly bodyDigest: g.Sha256;
      readonly contentDigest: g.Sha256;
      readonly identifier: string;
      readonly kind: "item" | "test";
      readonly number: bigint;
    }[];
    readonly VersionInteraction: readonly {
      readonly identifier: string;
      readonly kind: "item";
      readonly number: bigint;
      readonly type: "choice";
    }[];
    readonly VersionListing: readonly {
      readonly identifier: string;
      readonly kind: "item" | "test";
      readonly number: bigint;
      readonly titleFolded: string;
      readonly titleOrder: string;
    }[];
    readonly VersionItemCount: readonly {
      readonly identifier: string;
      readonly items: bigint;
      readonly kind: "item" | "test";
      readonly number: bigint;
    }[];
    readonly VersionItemType: readonly {
      readonly identifier: string;
      readonly itemType: string;
      readonly kind: "item" | "test";
      readonly number: bigint;
    }[];
    readonly VersionPrompt: readonly never[];
    readonly VersionRepair: readonly never[];
    readonly VersionTestMode: readonly never[];
    readonly MetadataFacet: readonly never[];
  };
  /**
   * The stored canonical text's size in UTF-8 bytes.
   */
  readonly textBytes: number;
}

/**
 * Build a document of a shape, under its key, as one publish writes it into a package: admitted
 * by pantry, with Timeback's facts read off its stored text. An item's filler is sized by its
 * shape alone, never by its key's name, so every key of one shape holds the same filler and
 * {@link rekeyed} reproduces its admission exactly; an item is thereby its shape's size plus twice
 * its name, in its `identifier` and `title`.
 *
 * The package is named by its bundle's digest (`bundleDigestOf` of `#qti-history/bundle.ts`), as
 * every publish names it: admitted under pantry's name, its bundle read off its rows, then
 * re-stated under that digest.
 *
 * @param identifier - The key's identifier, and the document's (its name).
 * @param shape - The document's shape.
 * @returns The document's facts.
 */
export const publishedOf = (identifier: string, shape: DocumentShape) =>
  Effect.gen(function* publishedDocument() {
    const media =
      shape.kind === "item"
        ? Array.from({ length: shape.media }, (_, k) => `m${String(k)}.png`)
        : [];
    const path = shape.kind === "item" ? "i.xml" : "t.xml";
    const type = shape.kind === "item" ? "imsqti_item_xmlv3p0" : "imsqti_test_xmlv3p0";
    const text =
      shape.kind === "item"
        ? itemText(
            identifier,
            shape,
            shape.prose ??
              fillerOf(
                Math.max(0, shape.bytes - new TextEncoder().encode(itemText("", shape, "")).length),
              ),
          )
        : testText(identifier, shape.itemRefs, shape.refNames ?? [], shape.nested === true);
    const program = yield* admitted(path, type, text, media);
    const stored = program.documents[0]?.text ?? "";
    const qti = program.insert;
    const document = qti.Document[0];
    if (document === undefined) {
      return yield* Effect.die(new Error(`${identifier}: admission stored no document`));
    }
    const digest = document.digest;
    const targetsByStart = new Map(
      (shape.kind === "item"
        ? Array.from({ length: shape.stimulusRefs }, (_, k) => ({
            identifier: stimulusOf(k),
            kind: "stimulus" as const,
          }))
        : shape.itemRefs.map((item) => ({ identifier: item, kind: "item" as const }))
      ).map((target, k) => [k, target] as const),
    );
    const externals = qti.DocumentReference.filter((row) => row.scope === "external").toSorted(
      (left, right) => (left.start < right.start ? -1 : left.start > right.start ? 1 : 0),
    );
    const references = externals.map((row, k) => {
      const target = targetsByStart.get(k);
      if (target === undefined) {
        throw new Error(`${identifier}: external reference ${String(k)} has no target`);
      }

      return { ...target, href: urnOf(target.kind, target.identifier), row };
    });
    const sourceRows = sourceRowsOf(
      stored,
      qti.Media.map((row) => ({ digest: row.mediaDigest, path: row.path })),
    );
    const json = contentJsonOf(identifier, sourceRows.text);
    const { BodyContent, bodyDigest } = bodyRowsOf(identifier);
    const listFacts = listFactsOf({
      body: { identifier, title: identifier },
      columns: Option.none(),
      interactionType: "choice",
      itemRefs: shape.kind === "test" ? shape.itemRefs : [],
      kind: shape.kind,
    });
    const bundled = references.map(({ identifier: target, kind, row }) => ({
      identifier: target,
      kind,
      name: "href" as const,
      path,
      refKind: row.kind === "itemRef" ? ("itemRef" as const) : ("stimulusRef" as const),
      scope: "external" as const,
      start: row.start,
    }));
    const scopeStart = (scopeKind: "part" | "section") =>
      qti.Scope.filter((row) => row.scopeKind === scopeKind)
        .map((row) => row.start)
        .reduce((least, start) => (start < least ? start : least), 2n ** 62n);
    const nested = shape.kind === "test" && shape.nested === true;
    const structure: BundleStructure =
      shape.kind === "test"
        ? {
            attributes: [
              {
                name: "identifier",
                scopeKind: "part",
                start: scopeStart("part"),
                value: utf8("P"),
              },
              {
                name: "navigationMode",
                scopeKind: "part",
                start: scopeStart("part"),
                value: utf8("linear"),
              },
              {
                name: "submissionMode",
                scopeKind: "part",
                start: scopeStart("part"),
                value: utf8("individual"),
              },
              {
                name: "identifier",
                scopeKind: "section",
                start: scopeStart("section"),
                value: utf8("S"),
              },
              {
                name: "title",
                scopeKind: "section",
                start: scopeStart("section"),
                value: utf8("S"),
              },
            ],
            nested: nested
              ? references.slice(1).map(({ row }) => ({ section: utf8("N"), start: row.start }))
              : [],
            outcomes: [],
            parts: [{ part: 0n, start: scopeStart("part") }],
            refs: references.map(({ identifier: target, row }, k) => ({
              identifier: target,
              part: 0n,
              place: BigInt(k),
              section: 0n,
              start: row.start,
            })),
            rules: [],
            sections: [
              {
                fixed: false,
                ordinal: 0n,
                part: 0n,
                partStart: scopeStart("part"),
                required: false,
                start: scopeStart("section"),
                visible: true,
              },
            ],
          }
        : noStructure;
    const pkg = bundleDigestOf({
      digest,
      extractor: extractorVersion,
      media: qti.Media.map((row) => ({ mediaDigest: row.mediaDigest, path: row.path })),
      structure,
      targets: bundled.map(({ identifier: target, kind, name, start }) => ({
        identifier: target,
        kind,
        name,
        start,
      })),
    });
    const targets = bundled.map((target) => ({ ...target, package: pkg }));
    const key = { identifier, kind: shape.kind } as const;
    const published: Published = {
      ...key,
      qti: programNamed(program, pkg).insert,
      structure,
      textBytes: new TextEncoder().encode(stored).length,
      timeback: {
        BodyContent,
        BodySlot: [],
        ChoiceRename: [],
        ContentJson: json.ContentJson,
        ContentRawXml: json.ContentRawXml,
        DocumentMetadata: [],
        DocumentOwner: [],
        DocumentVersion: [{ ...key, content: "kept", number: 0n, seq: 0n }],
        GapRename: [],
        JsonSlot: json.JsonSlot,
        JsonSlotMedia: [],
        MediaFile: [
          ...new Map(
            qti.Media.map((row) => [
              g.Sha256.toHex(row.mediaDigest),
              { extension: row.path.split(".").at(-1) ?? "", mediaDigest: row.mediaDigest },
            ]),
          ).values(),
        ],
        MetadataFacet: [],
        MetadataString: [],
        ReferenceTarget: targets,
        ResponseRename: [],
        ResponseShape: [],
        ResponseValueShift: [],
        SourceBytes: sourceRows.SourceBytes,
        SourceSlot: sourceRows.SourceSlot,
        TestTool: [],
        TestTools: [],
        TitleBytes: [{ bytes: utf8(identifier) }],
        VersionDocument: [
          {
            ...key,
            digest,
            extractor: extractorVersion,
            name: identifier,
            number: 0n,
            package: pkg,
            path,
            renamedResponses: 0n,
            renames: 0n,
            repairs: 0n,
            rootTitleDigest: g.Sha256.ofBytes(utf8(identifier)),
            seq: 0n,
            source: sourceRows.source,
            sourceIdentifier: identifier,
            titleDigest: g.Sha256.ofBytes(utf8(identifier)),
          },
        ],
        VersionInteraction:
          shape.kind === "item" ? [{ identifier, kind: "item", number: 0n, type: "choice" }] : [],
        VersionItemCount: listFacts.itemCounts.map((count) => ({ ...key, ...count, number: 0n })),
        VersionItemType: listFacts.itemTypes.map((one) => ({ ...key, ...one, number: 0n })),
        VersionJson: [{ ...key, bodyDigest, contentDigest: json.contentDigest, number: 0n }],
        VersionListing: [
          {
            ...key,
            number: 0n,
            titleFolded: folded(identifier),
            titleOrder: titleOrderOf(new TextEncoder().encode(identifier)),
          },
        ],
        VersionPrompt: [],
        VersionRepair: [],
        VersionTestMode: [],
      },
    };

    return published;
  });

/**
 * Mint a document time, the domain's value of microseconds since the epoch.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * The change 0 a bulk load states of a published document's key, as TimeBack recorded it: live, at
 * version 0, of no owner, metadata or tools, from TimeBack's store (`source` `timeback`, `floor`
 * 0), its times the given instant.
 *
 * @param published - The document.
 * @param micros - Its times, in microseconds since the epoch.
 * @param ordinal - Its key's place in TimeBack's insert order, TimeBack's row identity.
 * @returns The change's row and the key's.
 */
export const loadedChangeOf = (published: Published, micros: bigint, ordinal: bigint) => ({
  change: {
    createdAt: documentTime(micros),
    floor: 0n,
    hasMetadata: false,
    hasOwner: false,
    hasTools: false,
    identifier: published.identifier,
    kind: published.kind,
    metadataSeq: 0n,
    ownerSeq: 0n,
    seq: 0n,
    source: "timeback",
    standing: "live",
    toolsSeq: 0n,
    updatedAt: documentTime(micros),
    version: 0n,
  } as const,
  key: {
    identifier: published.identifier,
    identifierFolded: folded(published.identifier),
    kind: published.kind,
    name: published.identifier,
    ordinal,
    ordinalFloor: 0n,
  },
  revision: {
    floor: 0n,
    identifier: published.identifier,
    kind: published.kind,
    revision: 0n,
    seq: 0n,
    source: "timeback",
  } as const,
});

/**
 * A small item of another key, re-keyed from a template admission rather than admitted again: the
 * bulk fill of a metadata call's keys writes hundreds of thousands of them, and admission takes
 * milliseconds an item on one thread. The template is an item of no media, stimulus ref or slot
 * (`publishedOf` of `{ bytes: 0, media: 0, stimulusRefs: 0 }`), whose identifier appears in its
 * text only as the root's `identifier` and `title`; its re-keyed facts are those admission writes
 * of the same item under the new key, every digest computed as admission computes it (a
 * one-document package's digest is `packageDigestOf` of its one entry), which the harness checks
 * against one admission before it fills.
 *
 * @param template - The template, admitted.
 * @param identifier - The new key's identifier.
 * @returns The item under the new key, in the package its bundle's digest names.
 */
export const rekeyed = (template: Published, identifier: string): Published => {
  const [content] = template.qti.Content;
  const [document] = template.qti.Document;
  if (content === undefined || document === undefined) {
    throw new Error("a template stores one document");
  }
  const text = content.text.replaceAll(`"${template.identifier}"`, `"${identifier}"`);
  const digest = textDigestOf(text);
  const sourceRows = sourceRowsOf(text, []);
  const json = contentJsonOf(identifier, sourceRows.text);
  const { BodyContent, bodyDigest } = bodyRowsOf(identifier);
  const pkg = bundleDigestOf({
    digest,
    extractor: extractorVersion,
    media: [],
    structure: noStructure,
    targets: [],
  });
  const placed = <R extends { readonly package: g.Sha256 }>(rows: readonly R[]): R[] =>
    rows.map((row) => ({ ...row, package: pkg }));
  const { qti } = template;

  return {
    identifier,
    kind: template.kind,
    qti: {
      ...qti,
      Choice: placed(qti.Choice),
      Content: [{ text }],
      DeclarationName: placed(qti.DeclarationName),
      Document: [{ ...document, digest, identifier, package: pkg }],
      Interaction: placed(qti.Interaction),
      ItemMode: placed(qti.ItemMode),
      Package: [{ digest: packageDigestOf([{ digest, path: document.path }]), package: pkg }],
      Scope: placed(qti.Scope),
      TypedDeclarationName: placed(qti.TypedDeclarationName),
    },
    structure: noStructure,
    textBytes: new TextEncoder().encode(text).length,
    timeback: {
      ...template.timeback,
      BodyContent,
      ContentJson: json.ContentJson,
      ContentRawXml: json.ContentRawXml,
      DocumentVersion: template.timeback.DocumentVersion.map((row) => ({ ...row, identifier })),
      GapRename: [],
      JsonSlot: json.JsonSlot,
      SourceBytes: sourceRows.SourceBytes,
      SourceSlot: sourceRows.SourceSlot,
      TitleBytes: [{ bytes: new TextEncoder().encode(identifier) }],
      VersionDocument: template.timeback.VersionDocument.map((row) => ({
        ...row,
        digest,
        identifier,
        name: identifier,
        package: pkg,
        rootTitleDigest: g.Sha256.ofBytes(new TextEncoder().encode(identifier)),
        source: sourceRows.source,
        sourceIdentifier: identifier,
        titleDigest: g.Sha256.ofBytes(new TextEncoder().encode(identifier)),
      })),
      VersionInteraction: template.timeback.VersionInteraction.map((row) => ({
        ...row,
        identifier,
      })),
      VersionItemCount: template.timeback.VersionItemCount.map((row) => ({ ...row, identifier })),
      VersionItemType: template.timeback.VersionItemType.map((row) => ({ ...row, identifier })),
      VersionJson: template.timeback.VersionJson.map((row) => ({
        ...row,
        bodyDigest,
        contentDigest: json.contentDigest,
        identifier,
      })),
      VersionListing: template.timeback.VersionListing.map((row) => ({
        ...row,
        identifier,
        titleFolded: folded(identifier),
        titleOrder: titleOrderOf(new TextEncoder().encode(identifier)),
      })),
    },
  };
};

/**
 * A document's facts as one comparable text: every digest as its hex and every bigint as its
 * digits, so a re-keyed document and an admitted one compare by value.
 *
 * @param published - The document.
 * @returns Its text.
 */
export const factsText = (published: Published) =>
  JSON.stringify(published, (_, value: unknown) =>
    typeof value === "bigint"
      ? `${value.toString()}n`
      : value instanceof Uint8Array
        ? Buffer.from(value).toString("hex")
        : value,
  );

/**
 * The Timeback facts a published write states beside pantry's, as each loaded or live publish
 * names them. A harness document's sent text is its stored source, which no writer sends, so it
 * states no sent bytes (`RawXmlBytes`, `VersionRawXml`): a slotted one is read in its source, as a
 * version the raw pass has not reached is.
 *
 * @param documents - The documents.
 * @returns Their Timeback rows, relation by relation.
 */
export const timebackFactsOf = (documents: readonly Published[]) => ({
  BodyContent: documents.flatMap((one) => one.timeback.BodyContent),
  BodySlot: documents.flatMap((one) => one.timeback.BodySlot),
  ChoiceRename: documents.flatMap((one) => one.timeback.ChoiceRename),
  ContentJson: documents.flatMap((one) => one.timeback.ContentJson),
  ContentRawXml: documents.flatMap((one) => one.timeback.ContentRawXml),
  DocumentMetadata: documents.flatMap((one) => one.timeback.DocumentMetadata),
  DocumentOwner: documents.flatMap((one) => one.timeback.DocumentOwner),
  DocumentVersion: documents.flatMap((one) => one.timeback.DocumentVersion),
  GapRename: documents.flatMap((one) => one.timeback.GapRename),
  JsonSlot: documents.flatMap((one) => one.timeback.JsonSlot),
  JsonSlotMedia: documents.flatMap((one) => one.timeback.JsonSlotMedia),
  MediaAbsent: [],
  MediaAddress: [],
  MediaContentName: [],
  MediaFile: documents.flatMap((one) => one.timeback.MediaFile),
  MediaUrl: [],
  MetadataFacet: documents.flatMap((one) => one.timeback.MetadataFacet),
  MetadataString: documents.flatMap((one) => one.timeback.MetadataString),
  ModulePath: [],
  RawXmlBytes: [],
  ReferenceTarget: documents.flatMap((one) => one.timeback.ReferenceTarget),
  ResponseRename: documents.flatMap((one) => one.timeback.ResponseRename),
  ResponseShape: documents.flatMap((one) => one.timeback.ResponseShape),
  ResponseValueShift: documents.flatMap((one) => one.timeback.ResponseValueShift),
  SourceBytes: documents.flatMap((one) => one.timeback.SourceBytes),
  SourceSlot: documents.flatMap((one) => one.timeback.SourceSlot),
  TestTool: documents.flatMap((one) => one.timeback.TestTool),
  TestTools: documents.flatMap((one) => one.timeback.TestTools),
  TitleBytes: documents.flatMap((one) => one.timeback.TitleBytes),
  VersionDocument: documents.flatMap((one) => one.timeback.VersionDocument),
  VersionInteraction: documents.flatMap((one) => one.timeback.VersionInteraction),
  VersionItemCount: documents.flatMap((one) => one.timeback.VersionItemCount),
  VersionItemType: documents.flatMap((one) => one.timeback.VersionItemType),
  VersionJson: documents.flatMap((one) => one.timeback.VersionJson),
  VersionListing: documents.flatMap((one) => one.timeback.VersionListing),
  VersionPrompt: documents.flatMap((one) => one.timeback.VersionPrompt),
  VersionRawXml: [],
  VersionRepair: documents.flatMap((one) => one.timeback.VersionRepair),
  VersionTestMode: documents.flatMap((one) => one.timeback.VersionTestMode),
});
/**
 * The rubric facts an item's publish states (`rubricFacts` of `#qti-history/logins.ts`): none,
 * since a harness item applies no rubric version.
 *
 * @returns The facts, each relation's rows empty.
 */
export const noRubricFacts = () => ({
  RubricAllAny: [],
  RubricApplied: [],
  RubricCap: [],
  RubricCriterion: [],
  RubricKOfN: [],
  RubricRole: [],
  RubricUse: [],
  RubricVersion: [],
  RubricWeight: [],
});

/**
 * The structure facts of a test's publish: its `TestStructure` row and each of its families' rows,
 * at its package and path.
 *
 * @param test - The test.
 * @returns The facts, as a ChangeSet inserts them.
 */
export const structureFactsOf = (test: Published) => {
  const [stored] = test.qti.Package;
  if (stored === undefined) {
    throw new Error(`${test.identifier}: a published test holds its package`);
  }
  const at = { package: stored.package, path: "t.xml" } as const;

  return {
    StructureAttribute: test.structure.attributes.map((attribute) => ({ ...at, ...attribute })),
    StructureItemRef: test.structure.refs.map((ref) => ({
      ...at,
      ...ref,
      kind: "item" as const,
      name: "href" as const,
      scopeKind: "member" as const,
    })),
    StructureNestedRef: test.structure.nested.map((ref) => ({ ...at, ...ref })),
    StructureOutcome: test.structure.outcomes.map((outcome) => ({ ...at, ...outcome })),
    StructurePart: test.structure.parts.map((part) => ({
      ...at,
      ...part,
      scopeKind: "part" as const,
    })),
    StructureRule: test.structure.rules.map((rule) => ({ ...at, ...rule })),
    StructureSection: test.structure.sections.map((section) => ({
      ...at,
      ...section,
      scopeKind: "section" as const,
    })),
    TestStructure: [{ ...at, root: "test" as const }],
  };
};

/**
 * Pantry's facts of an item write (`insertItemWrite`), every relation it names.
 *
 * @param documents - The documents.
 * @returns Their rows.
 */
export const itemQtiOf = (documents: readonly Published[]) => ({
  Choice: documents.flatMap((one) => one.qti.Choice),
  Content: documents.flatMap((one) => one.qti.Content),
  CustomOperatorCall: documents.flatMap((one) => one.qti.CustomOperatorCall),
  CustomOperatorDefinition: documents.flatMap((one) => one.qti.CustomOperatorDefinition),
  CustomOperatorOperand: documents.flatMap((one) => one.qti.CustomOperatorOperand),
  DeclarationName: documents.flatMap((one) => one.qti.DeclarationName),
  DigitalMaterial: documents.flatMap((one) => one.qti.DigitalMaterial),
  Document: documents.flatMap((one) => one.qti.Document),
  DocumentReference: documents.flatMap((one) => one.qti.DocumentReference),
  Interaction: documents.flatMap((one) => one.qti.Interaction),
  InteractionExpectedLength: documents.flatMap((one) => one.qti.InteractionExpectedLength),
  InteractionExpectedLines: documents.flatMap((one) => one.qti.InteractionExpectedLines),
  ItemMode: documents.flatMap((one) => one.qti.ItemMode),
  Media: documents.flatMap((one) => one.qti.Media),
  MediaReference: documents.flatMap((one) => one.qti.MediaReference),
  NormalMaximum: documents.flatMap((one) => one.qti.NormalMaximum),
  OperandLiteral: documents.flatMap((one) => one.qti.OperandLiteral),
  OperandVariable: documents.flatMap((one) => one.qti.OperandVariable),
  OutcomeExternalScored: documents.flatMap((one) => one.qti.OutcomeExternalScored),
  OutcomeHiddenFromCandidate: documents.flatMap((one) => one.qti.OutcomeHiddenFromCandidate),
  Package: documents.flatMap((one) => one.qti.Package),
  RubricBlockView: documents.flatMap((one) => one.qti.RubricBlockView),
  Scope: documents.flatMap((one) => one.qti.Scope),
  ScorerRubric: documents.flatMap((one) => one.qti.ScorerRubric),
  TypedDeclarationName: documents.flatMap((one) => one.qti.TypedDeclarationName),
  UncountingEndAttempt: documents.flatMap((one) => one.qti.UncountingEndAttempt),
});

/**
 * Pantry's facts of a test write (`insertTestWrite`), every relation it names.
 *
 * @param document - The test.
 * @returns Its rows.
 */
export const testQtiOf = ({ qti }: Published) => ({
  AdaptivePoolItem: qti.AdaptivePoolItem,
  AdaptiveRef: qti.AdaptiveRef,
  AdaptiveRefTarget: qti.AdaptiveRefTarget,
  AdaptiveSection: qti.AdaptiveSection,
  Content: qti.Content,
  CustomOperatorCall: qti.CustomOperatorCall,
  CustomOperatorDefinition: qti.CustomOperatorDefinition,
  CustomOperatorOperand: qti.CustomOperatorOperand,
  DeclarationName: qti.DeclarationName,
  DigitalMaterial: qti.DigitalMaterial,
  Document: qti.Document,
  DocumentReference: qti.DocumentReference,
  ForeignPrefixedRead: qti.ForeignPrefixedRead,
  ItemRefSection: qti.ItemRefSection,
  ItemRefTrait: qti.ItemRefTrait,
  LateSubmission: qti.LateSubmission,
  MaxAttempts: qti.MaxAttempts,
  MaxTime: qti.MaxTime,
  Media: qti.Media,
  MediaReference: qti.MediaReference,
  MinTime: qti.MinTime,
  NormalMaximum: qti.NormalMaximum,
  OperandLiteral: qti.OperandLiteral,
  OperandVariable: qti.OperandVariable,
  OutcomeExternalScored: qti.OutcomeExternalScored,
  OutcomeHiddenFromCandidate: qti.OutcomeHiddenFromCandidate,
  Package: qti.Package,
  PackagedReference: qti.PackagedReference,
  RubricBlockView: qti.RubricBlockView,
  Scope: qti.Scope,
  ScorerRubric: qti.ScorerRubric,
  Section: qti.Section,
  SectionShuffle: qti.SectionShuffle,
  SessionControl: qti.SessionControl,
  Subsection: qti.Subsection,
  TestIdentifier: qti.TestIdentifier,
  TestMember: qti.TestMember,
  TestPart: qti.TestPart,
  TestPartTitle: qti.TestPartTitle,
  TestRoot: qti.TestRoot,
  TypedDeclarationName: qti.TypedDeclarationName,
  UndeliverableTest: qti.UndeliverableTest,
  UnlimitedAttempts: qti.UnlimitedAttempts,
});

/**
 * A harness document as its writer sent it: its stored source, which no media slot of its own
 * rewrites, so a PUT of it is no change.
 *
 * @param document - The document.
 * @returns Its text.
 */
const receivedOf = (document: Published) =>
  new TextDecoder().decode(document.timeback.SourceBytes[0]?.bytes ?? new Uint8Array());

/**
 * The text each document's version 0 passes for its sent digest (`VersionSent`).
 *
 * @param documents - The documents.
 * @returns One row a document.
 */
export const sentKeysOf = (documents: readonly Published[]) =>
  documents.map((document) => ({
    identifier: document.identifier,
    key: sentKeyOf(receivedOf(document)),
    kind: document.kind,
    number: 0n,
  }));

/**
 * The input of one `loadItemPublished` call: the items' packages, their versions, and the change 0
 * and key of each as TimeBack recorded it, at the call's instant, each key's ordinal a stand-in for
 * TimeBack's row identity: the call's instant and the item's place in the call, rising.
 *
 * @param items - The items.
 * @returns The call's input.
 */
export const loadInputOf = (items: readonly Published[]) => {
  const micros = BigInt(Date.now()) * 1000n;
  const loaded = items.map((item, k) => loadedChangeOf(item, micros, micros + BigInt(k)));

  return {
    facts: {
      insert: {
        ...itemQtiOf(items),
        ...timebackFactsOf(items),
        ...noRubricFacts(),
        ChangeRevision: loaded.map(({ revision }) => revision),
        DocumentChange: loaded.map(({ change }) => change),
        DocumentKey: loaded.map(({ key }) => key),
        RepairedRevision: [],
      },
    },
    params: { sentKeys: sentKeysOf(items) },
  } as const;
};

/**
 * The input of one `loadTestPublished` call: the test's package, its version, and its change 0 and
 * key as TimeBack recorded it, at the call's instant.
 *
 * @param test - The test.
 * @returns The call's input.
 */
export const loadTestInputOf = (test: Published) => {
  const micros = BigInt(Date.now()) * 1000n;
  const { change, key, revision } = loadedChangeOf(test, micros, micros);

  return {
    facts: {
      insert: {
        ...testQtiOf(test),
        ...timebackFactsOf([test]),
        ...structureFactsOf(test),
        ChangeRevision: [revision],
        DocumentChange: [change],
        DocumentKey: [key],
        RepairedRevision: [],
      },
    },
    params: { sentKeys: sentKeysOf([test]) },
  } as const;
};

/**
 * The input of a create of `document`, through the one mapping (`createInputOf` of
 * `#qti-history/put-input.ts`), setting nothing beside its version: an item's.
 *
 * @param document - The item.
 * @returns Its create's input.
 */
export const itemCreateOf = (document: Published) => {
  const create = createInputOf(publishedFactsOf(document), setsNothing);
  if (create.kind !== "item") {
    throw new Error(`${document.identifier}: an item's create`);
  }

  return create.input;
};

/**
 * {@link itemCreateOf} for a test.
 *
 * @param document - The test.
 * @returns Its create's input.
 */
export const testCreateOf = (document: Published) => {
  const create = createInputOf(publishedFactsOf(document), setsNothing);
  if (create.kind !== "test") {
    throw new Error(`${document.identifier}: a test's create`);
  }

  return create.input;
};

/**
 * What a harness create sets beside its version: nothing.
 */
const setsNothing = {
  metadata: Option.none(),
  owner: Option.none(),
  tools: Option.none(),
} as const;

/**
 * A harness document as {@link publishFactsOf} states a publish's facts, so a PUT of it takes the
 * one mapping (`putInputOf` of `#qti-history/put-input.ts`): its key and listing, pantry's facts,
 * its texts' facts (a test's with its structure), and its version's facts, of no rename, repair,
 * shape or shift.
 *
 * @param document - The document.
 * @returns Its facts as a publish states them.
 */
export const publishedFactsOf = (document: Published): PublishedFacts => {
  const [version] = document.timeback.VersionDocument;
  const [listing] = document.timeback.VersionListing;
  if (version === undefined || listing === undefined) {
    throw new Error("a published document holds one version and its listing");
  }
  const { timeback } = document;
  const { identifier: _identifier, kind: _kind, number: _number, seq: _seq, ...stated } = version;
  const structure =
    document.kind === "test"
      ? structureFactsOf(document)
      : {
          StructureAttribute: [],
          StructureItemRef: [],
          StructureNestedRef: [],
          StructureOutcome: [],
          StructurePart: [],
          StructureRule: [],
          StructureSection: [],
          TestStructure: [],
        };

  return {
    key: { identifier: document.identifier, kind: document.kind },
    listing: { titleFolded: listing.titleFolded, titleOrder: listing.titleOrder },
    puts: [],
    qti: document.qti,
    timeback: {
      ...structure,
      ...noRubricFacts(),
      BodyContent: [...timeback.BodyContent],
      BodySlot: [...timeback.BodySlot],
      ContentJson: [...timeback.ContentJson],
      ContentRawXml: [...timeback.ContentRawXml],
      JsonSlot: [...timeback.JsonSlot],
      JsonSlotMedia: [...timeback.JsonSlotMedia],
      MediaAbsent: [],
      MediaAddress: [],
      MediaContentName: [],
      MediaFile: [...timeback.MediaFile],
      MediaUrl: [],
      ModulePath: [],
      RawXmlBytes: [],
      ReferenceTarget: timeback.ReferenceTarget.map((target) => ({
        ...target,
        path: documentPaths[document.kind],
      })),
      SourceBytes: [...timeback.SourceBytes],
      SourceSlot: [...timeback.SourceSlot],
      TitleBytes: [...timeback.TitleBytes],
    },
    version: {
      document: { ...stated, path: documentPaths[document.kind] },
      gapRenames: [],
      interactions: timeback.VersionInteraction.map(({ type }) => ({ type })),
      itemCounts: timeback.VersionItemCount.map(({ items }) => ({ items })),
      itemTypes: timeback.VersionItemType.map(({ itemType }) => ({ itemType })),
      json: timeback.VersionJson.map(({ bodyDigest, contentDigest }) => ({
        bodyDigest,
        contentDigest,
      })),
      prompts: [],
      rawXml: [],
      renames: [],
      repairs: [],
      responseRenames: [],
      responseShifts: [],
      sentKey: sentKeyOf(receivedOf(document)),
      shapes: [],
      testModes: [],
    },
  };
};
