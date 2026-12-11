/**
 * The documents the SLA harness writes and reads (`#timeback/sla/measure.ts`), each a one-document
 * Timeback package shaped to a worst case the census states: an item of a given size, media
 * references and stimulus refs, or a test of a given number of item refs. Each is admitted through
 * pantry's own admission (`admitEntries`, then `admitPackage`), so its Qti facts are the
 * extractor's, as the bulk load's and a live publish's are; and Timeback's facts beside them are
 * read off the stored canonical text as the publisher states them: the version and its body, the
 * text's JSON (QTI-service's form carries the text whole as `rawXml`), every media and reference
 * slot of the text and of its JSON in text order, each external reference's target and served
 * href, and the package's bundle.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import type { QtiPackage } from "@qti-pie/pantry/import/admit.ts";
import { admitEntries } from "@qti-pie/pantry/import/admit.ts";
import type { Insert } from "@qti-pie/pantry/import/extract.ts";
import { extractorVersion, packageDigestOf, textDigestOf } from "@qti-pie/pantry/import/extract.ts";
import { admitPackage } from "@qti-pie/pantry/import/program.ts";
import { digestOf } from "@qti-pie/pantry/package/media.ts";
import type { PackageFile } from "@qti-pie/pantry/package/read.ts";
import { PackagePath, StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { Effect, Option } from "effect";
import type { BundleStructure } from "#timeback/bundle.ts";
import { bundleDigestOf, noStructure } from "#timeback/bundle.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import { storedJsonOf } from "#timeback/splice.ts";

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
 * The href a reply serves in place of a stored reference, as the source document had it.
 *
 * @param kind - The key's kind.
 * @param identifier - The key's identifier.
 * @returns The served href.
 */
const servedOf = (kind: "item" | "stimulus", identifier: string) =>
  `https://qti.alpha-1edtech.ai/api/${kind === "item" ? "assessment-items" : "stimuli"}/${identifier}`;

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
 * Admit a one-document package as pantry's import admits it.
 *
 * @param pkg - The package's name.
 * @param path - The document's path.
 * @param type - The manifest's resource type.
 * @param text - The document's text.
 * @param media - The media files' paths.
 * @returns The package as admission kept it, and its program.
 */
const admitted = (
  pkg: string,
  path: string,
  type: string,
  text: string,
  media: readonly string[],
) =>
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
    const kept: QtiPackage = yield* admitEntries(entries, StoredName.make(pkg));

    return yield* admitPackage(kept);
  });

/**
 * One slot of a stored text: where an address or an href is written into it, in the text's UTF-8
 * bytes.
 */
interface Found {
  readonly fill: "media" | "reference";
  readonly from: number;
  readonly to: number;
  /**
   * The media file's path, a media slot's.
   */
  readonly target: string;
  /**
   * The reference's element position and attribute, a reference slot's.
   */
  readonly start: bigint;
}

/**
 * The slots of a text, in text order: each media path and each reference's href as it is written
 * there, found by its attribute's spelling in that text.
 *
 * @param text - The text.
 * @param quote - The attribute's quote as the text spells it: `"` in XML, `\"` inside a JSON
 *   string.
 * @param media - The media files' paths.
 * @param references - The external references: their stored href and their element's position.
 * @returns The slots, in text order.
 */
const slotsOf = (
  text: string,
  quote: string,
  media: readonly string[],
  references: readonly { readonly href: string; readonly start: bigint }[],
): readonly Found[] => {
  const at = (attribute: string, value: string) => {
    const spelled = `${attribute}=${quote}${value}${quote}`;
    const found = text.indexOf(spelled);
    if (found < 0) {
      throw new Error(`the stored text holds no ${spelled}`);
    }

    return found + attribute.length + 1 + quote.length;
  };

  const inText = [
    ...media.map((target): Found => {
      const from = at("src", target);

      return { fill: "media", from, start: 0n, target, to: from + target.length };
    }),
    ...references.map(({ href, start }): Found => {
      const from = at("href", href);

      return { fill: "reference", from, start, target: "", to: from + href.length };
    }),
  ].toSorted((left, right) => left.from - right.from);
  let index = 0;
  let offset = 0;
  const byteOf = (unit: number) => {
    offset += Buffer.byteLength(text.slice(index, unit), "utf8");
    index = unit;

    return offset;
  };

  return inText.map((slot) => ({ ...slot, from: byteOf(slot.from), to: byteOf(slot.to) }));
};

/**
 * The rows of a text's slots, in one encoding: each slot, each media slot's file and each reference
 * slot's reference, keyed by the XML's digest.
 *
 * @param found - The slots, in text order.
 * @param bytes - The text's length in UTF-8 bytes.
 * @param xml - The digest of the stored XML the text is of.
 * @param encoding - How a value is written in the text.
 * @returns The slot, media and reference rows.
 */
const slotRowsOf = (
  found: readonly Found[],
  bytes: number,
  xml: g.Sha256,
  encoding: "xmlAttribute",
) => ({
  media: found.flatMap((slot, place) =>
    slot.fill === "media"
      ? [
          {
            extractor: extractorVersion,
            fill: "media",
            place: BigInt(place),
            target: slot.target,
            xml,
          } as const,
        ]
      : [],
  ),
  references: found.flatMap((slot, place) =>
    slot.fill === "reference"
      ? [
          {
            extractor: extractorVersion,
            fill: "reference",
            name: "href",
            place: BigInt(place),
            start: slot.start,
            xml,
          } as const,
        ]
      : [],
  ),
  slots: found.map(
    (slot, place) =>
      ({
        after: place === 0 ? 0n : BigInt(found[place - 1]?.to ?? 0),
        encoding,
        extractor: extractorVersion,
        fill: slot.fill,
        from: BigInt(slot.from),
        octets: BigInt(bytes),
        place: BigInt(place),
        slots: BigInt(found.length),
        to: BigInt(slot.to),
        xml,
      }) as const,
  ),
});

/**
 * QTI-service's JSON of a stored text as the store holds it ({@link storedJsonOf}): its identifier
 * and its XML as `rawXml`, written `""`, and that slot, the JSON's one, filled with the served XML.
 *
 * @param identifier - The document's identifier.
 * @param stored - The stored XML.
 * @param xml - The XML's digest the JSON is keyed by.
 * @returns The stored JSON and its slot's row.
 */
const contentJsonOf = (identifier: string, stored: string, xml: g.Sha256) => {
  const { from, text, to } = storedJsonOf({ identifier, rawXml: stored }, stored);

  return {
    slot: {
      after: 0n,
      encoding: "jsonValue",
      extractor: extractorVersion,
      fill: "xml",
      from: BigInt(from),
      octets: BigInt(Buffer.byteLength(text, "utf8")),
      place: 0n,
      slots: 1n,
      to: BigInt(to),
      xml,
    } as const,
    text,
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
    readonly BodyContent: readonly { readonly body: string; readonly slots: bigint }[];
    readonly BodySlot: readonly never[];
    readonly ChoiceRename: readonly never[];
    readonly ResponseShape: readonly never[];
    readonly ContentJson: readonly {
      readonly extractor: typeof extractorVersion;
      readonly slots: bigint;
      readonly text: string;
      readonly xml: g.Sha256;
      readonly xmlSlots: bigint;
    }[];
    readonly DocumentMetadata: readonly never[];
    readonly DocumentOwner: readonly never[];
    readonly DocumentVersion: readonly {
      readonly content: "kept";
      readonly identifier: string;
      readonly kind: "item" | "test";
      readonly number: bigint;
      readonly seq: bigint;
    }[];
    readonly JsonSlot: readonly ReturnType<typeof contentJsonOf>["slot"][];
    readonly JsonSlotMedia: ReturnType<typeof slotRowsOf>["media"];
    readonly JsonSlotReference: ReturnType<typeof slotRowsOf>["references"];
    readonly MetadataString: readonly never[];
    readonly PackageBundle: readonly { readonly bundle: g.Sha256; readonly package: string }[];
    readonly ReferenceTarget: readonly {
      readonly identifier: string;
      readonly kind: "item" | "stimulus";
      readonly name: "href";
      readonly package: string;
      readonly path: string;
      readonly refKind: "itemRef" | "stimulusRef";
      readonly scope: "external";
      readonly served: string;
      readonly start: bigint;
    }[];
    readonly SourceBytes: readonly never[];
    readonly TestTool: readonly never[];
    readonly TestTools: readonly never[];
    readonly VersionDocument: readonly {
      readonly bodyDigest: g.Sha256;
      readonly digest: g.Sha256;
      readonly extractor: typeof extractorVersion;
      readonly identifier: string;
      readonly kind: "item" | "test";
      readonly name: string;
      readonly number: bigint;
      readonly package: string;
      readonly path: string;
      readonly seq: bigint;
      readonly source: g.Sha256;
      readonly rootTitle: Uint8Array<ArrayBuffer>;
      readonly sourceIdentifier: string;
      readonly title: Uint8Array<ArrayBuffer>;
    }[];
    readonly VersionListing: readonly {
      readonly identifier: string;
      readonly kind: "item" | "test";
      readonly number: bigint;
      readonly titleFolded: string;
      readonly titleOrder: string;
    }[];
    readonly VersionRepair: readonly never[];
    readonly XmlSlot: ReturnType<typeof slotRowsOf>["slots"];
    readonly XmlSlotMedia: ReturnType<typeof slotRowsOf>["media"];
    readonly XmlSlotReference: ReturnType<typeof slotRowsOf>["references"];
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
 * @param identifier - The key's identifier, and the document's (its name).
 * @param pkg - The package's name.
 * @param shape - The document's shape.
 * @returns The document's facts.
 */
export const publishedOf = (identifier: string, pkg: string, shape: DocumentShape) =>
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
            fillerOf(
              Math.max(0, shape.bytes - new TextEncoder().encode(itemText("", shape, "")).length),
            ),
          )
        : testText(identifier, shape.itemRefs, shape.refNames ?? [], shape.nested === true);
    const program = yield* admitted(pkg, path, type, text, media);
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
    const xmlFound = slotsOf(
      stored,
      '"',
      media,
      references.map(({ href, row }) => ({ href, start: row.start })),
    );
    const json = contentJsonOf(identifier, stored, digest);
    const xmlRows = slotRowsOf(xmlFound, Buffer.byteLength(stored, "utf8"), digest, "xmlAttribute");
    const body = JSON.stringify({ identifier, title: identifier });
    const bodyDigest = g.Sha256.ofBytes(new TextEncoder().encode(body));
    const targets = references.map(({ identifier: target, kind, row }) => ({
      identifier: target,
      kind,
      name: "href" as const,
      package: pkg,
      path,
      refKind: row.kind === "itemRef" ? ("itemRef" as const) : ("stimulusRef" as const),
      scope: "external" as const,
      served: servedOf(kind, target),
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
            outcomes: [],
            parts: [
              {
                identifier: "P",
                navigationMode: new TextEncoder().encode("linear"),
                part: 0n,
                start: scopeStart("part"),
                submissionMode: new TextEncoder().encode("individual"),
              },
            ],
            refs: references.map(({ identifier: target, row }, k) => ({
              direct: !nested || k === 0,
              identifier: target,
              ordinal: 0n,
              part: 0n,
              section: nested && k > 0 ? "N" : "S",
              start: row.start,
            })),
            rules: [],
            sections: [
              {
                fixed: false,
                identifier: "S",
                ordinal: 0n,
                part: 0n,
                partStart: scopeStart("part"),
                required: false,
                start: scopeStart("section"),
                title: new TextEncoder().encode("S"),
                visible: true,
              },
            ],
          }
        : noStructure;
    const bundle = bundleDigestOf({
      digest,
      extractor: extractorVersion,
      media: qti.Media.map((row) => ({ mediaDigest: row.mediaDigest, path: row.path })),
      structure,
      targets: targets.map(({ identifier: target, kind, name, served, start }) => ({
        identifier: target,
        kind,
        name,
        served,
        start,
      })),
    });
    const key = { identifier, kind: shape.kind } as const;
    const published: Published = {
      ...key,
      qti,
      structure,
      textBytes: new TextEncoder().encode(stored).length,
      timeback: {
        BodyContent: [{ body, slots: 0n }],
        BodySlot: [],
        ChoiceRename: [],
        ResponseShape: [],
        ContentJson: [
          {
            extractor: extractorVersion,
            slots: 1n,
            text: json.text,
            xml: digest,
            xmlSlots: BigInt(xmlFound.length),
          },
        ],
        DocumentMetadata: [],
        DocumentOwner: [],
        DocumentVersion: [{ ...key, content: "kept", number: 0n, seq: 0n }],
        JsonSlot: [json.slot],
        JsonSlotMedia: [],
        JsonSlotReference: [],
        MetadataString: [],
        PackageBundle: [{ bundle, package: pkg }],
        ReferenceTarget: targets,
        SourceBytes: [],
        TestTool: [],
        TestTools: [],
        VersionDocument: [
          {
            ...key,
            bodyDigest,
            digest,
            extractor: extractorVersion,
            name: identifier,
            number: 0n,
            package: pkg,
            path,
            seq: 0n,
            source: digest,
            rootTitle: new TextEncoder().encode(identifier),
            sourceIdentifier: identifier,
            title: new TextEncoder().encode(identifier),
          },
        ],
        VersionListing: [
          {
            ...key,
            number: 0n,
            titleFolded: folded(identifier),
            titleOrder: titleOrderOf(identifier),
          },
        ],
        VersionRepair: [],
        XmlSlot: xmlRows.slots,
        XmlSlotMedia: xmlRows.media,
        XmlSlotReference: xmlRows.references,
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
    revision: 1n,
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
 * @param pkg - The new package's name.
 * @returns The item under the new key, in the new package.
 */
export const rekeyed = (template: Published, identifier: string, pkg: string): Published => {
  const [content] = template.qti.Content;
  const [document] = template.qti.Document;
  if (content === undefined || document === undefined) {
    throw new Error("a template stores one document");
  }
  const text = content.text.replaceAll(`"${template.identifier}"`, `"${identifier}"`);
  const digest = textDigestOf(text);
  const body = JSON.stringify({ identifier, title: identifier });
  const json = contentJsonOf(identifier, text, digest);
  const placed = <R extends { readonly package: string }>(rows: readonly R[]): R[] =>
    rows.map((row) => ({ ...row, package: pkg }));
  const { qti } = template;

  return {
    identifier,
    kind: template.kind,
    structure: noStructure,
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
    textBytes: new TextEncoder().encode(text).length,
    timeback: {
      ...template.timeback,
      BodyContent: [{ body, slots: 0n }],
      ContentJson: template.timeback.ContentJson.map((row) => ({
        ...row,
        text: json.text,
        xml: digest,
      })),
      DocumentVersion: template.timeback.DocumentVersion.map((row) => ({ ...row, identifier })),
      JsonSlot: [json.slot],
      PackageBundle: [
        {
          bundle: bundleDigestOf({
            digest,
            extractor: extractorVersion,
            media: [],
            structure: noStructure,
            targets: [],
          }),
          package: pkg,
        },
      ],
      VersionDocument: template.timeback.VersionDocument.map((row) => ({
        ...row,
        bodyDigest: g.Sha256.ofBytes(new TextEncoder().encode(body)),
        digest,
        identifier,
        name: identifier,
        package: pkg,
        source: digest,
        rootTitle: new TextEncoder().encode(identifier),
        sourceIdentifier: identifier,
        title: new TextEncoder().encode(identifier),
      })),
      VersionListing: template.timeback.VersionListing.map((row) => ({
        ...row,
        identifier,
        titleFolded: folded(identifier),
        titleOrder: titleOrderOf(identifier),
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
 * names them.
 *
 * @param documents - The documents.
 * @returns Their Timeback rows, relation by relation.
 */
export const timebackFactsOf = (documents: readonly Published[]) => ({
  BodyContent: documents.flatMap((one) => one.timeback.BodyContent),
  BodySlot: documents.flatMap((one) => one.timeback.BodySlot),
  ChoiceRename: documents.flatMap((one) => one.timeback.ChoiceRename),
  ResponseShape: documents.flatMap((one) => one.timeback.ResponseShape),
  ContentJson: documents.flatMap((one) => one.timeback.ContentJson),
  DocumentMetadata: documents.flatMap((one) => one.timeback.DocumentMetadata),
  DocumentOwner: documents.flatMap((one) => one.timeback.DocumentOwner),
  DocumentVersion: documents.flatMap((one) => one.timeback.DocumentVersion),
  JsonSlot: documents.flatMap((one) => one.timeback.JsonSlot),
  JsonSlotMedia: documents.flatMap((one) => one.timeback.JsonSlotMedia),
  JsonSlotReference: documents.flatMap((one) => one.timeback.JsonSlotReference),
  MetadataString: documents.flatMap((one) => one.timeback.MetadataString),
  PackageBundle: documents.flatMap((one) => one.timeback.PackageBundle),
  ReferenceTarget: documents.flatMap((one) => one.timeback.ReferenceTarget),
  SourceBytes: documents.flatMap((one) => one.timeback.SourceBytes),
  TestTool: documents.flatMap((one) => one.timeback.TestTool),
  TestTools: documents.flatMap((one) => one.timeback.TestTools),
  VersionDocument: documents.flatMap((one) => one.timeback.VersionDocument),
  VersionListing: documents.flatMap((one) => one.timeback.VersionListing),
  VersionRepair: documents.flatMap((one) => one.timeback.VersionRepair),
  XmlSlot: documents.flatMap((one) => one.timeback.XmlSlot),
  XmlSlotMedia: documents.flatMap((one) => one.timeback.XmlSlotMedia),
  XmlSlotReference: documents.flatMap((one) => one.timeback.XmlSlotReference),
});
/**
 * The structure facts of a test's publish: its `TestStructure` row and each of its families' rows,
 * at its package and path.
 *
 * @param test - The test.
 * @returns The facts, as a ChangeSet inserts them.
 */
export const structureFactsOf = (test: Published) => {
  const at = { package: test.qti.Package[0]?.package ?? "", path: "t.xml" } as const;

  return {
    StructureItemRef: test.structure.refs.map((ref) => ({
      ...at,
      ...ref,
      kind: "item" as const,
      name: "href" as const,
      scopeKind: "member" as const,
    })),
    StructureOutcome: test.structure.outcomes.map((outcome) => ({ ...at, ...outcome })),
    StructurePart: test.structure.parts.map((part) => ({
      ...at,
      ...part,
      scopeKind: "part" as const,
    })),
    StructureRule: test.structure.rules.map((rule) => ({
      ...at,
      ...rule,
      rule: rule.rule === "branchRule" ? ("branchRule" as const) : ("preCondition" as const),
    })),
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
        DocumentChange: loaded.map(({ change }) => change),
        DocumentKey: loaded.map(({ key }) => key),
      },
    },
    params: {},
  } as const;
};

/**
 * The parameters of a create that publishes a document: its key and version 0, of no owner,
 * metadata or tools.
 *
 * @param document - The document.
 * @returns The parameters.
 */
export const createParamsOf = (document: Published) => ({
  hasMetadata: false,
  hasOwner: false,
  hasTools: false,
  identifier: document.identifier,
  identifierFolded: folded(document.identifier),
  kind: document.kind,
  name: document.identifier,
  version: 0n,
});
