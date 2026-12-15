/**
 * The extractor (design T, section (a)): a package as admission kept it (`#qti/import/admit.ts`)
 * in, every row of design T's `Qti` it is stored as out. Each document's facts are one
 * deterministic function of its canonical text and its location (principle 6): the extractor reads
 * the tree of the stored text alone, numbers each element's `start` as `Node.start` numbered it
 * (`walk` of `#qti/grammar/judge.ts`), and names itself on every `Document` row
 * (`extractorVersion`), so a changed extractor is a new version and never leaves stale facts under
 * a document an older one wrote.
 *
 * Only the facts a reader names are rows: the package, its texts, its documents and media, each
 * document's media references and digital materials, its declarations, interactions and choices,
 * its references to other documents; an item's mode; a test's structure
 * (`#qti/import/extract-test.ts`); and the processing facts the registry and the served rubrics
 * read (`#qti/import/extract-processing.ts`). Every row states its own `package`, so one write
 * founds any number of packages.
 *
 * @module
 */
import { regex } from "arkregex";
import * as g from "@bjornpagen/grizzle/schema";
import { Sha256 } from "@bjornpagen/grizzle/run";
import { createHash } from "node:crypto";
import { Option } from "effect";
import { handleOf } from "#qti/import/handles.ts";
import { collapsed } from "@qti-pie/crust/text.ts";
import { booleanOf } from "#qti/grammar/domains.ts";
import { attributeValueOf, isElement, kindOf, ownTextOf, visitedOf } from "#qti/grammar/judge.ts";
import type { Visited } from "#qti/grammar/judge.ts";
import type { AdmittedDocument, MediaEntry, QtiPackage } from "#qti/import/admit.ts";
import { testFactsOf } from "#qti/import/extract-test.ts";
import type { ItemSummary } from "#qti/import/extract-test.ts";
import { processingFactsOf } from "#qti/import/extract-processing.ts";
import { fileReferencesOf } from "#qti/import/references.ts";
import { pciModulesRead } from "#qti/import/pci-modules.ts";
import { entryPathOf } from "@qti-pie/crust/href.ts";
import { moduleFileOf } from "@qti-pie/crust/pci.ts";
import type { PciConfiguration } from "@qti-pie/crust/pci.ts";
import type { Composed } from "#qti/model/composed.ts";
import type { XdmElement } from "#qti/model/xdm.ts";
import {
  baseTypeValues,
  cardinalityValues,
  externalScoredValues,
  interactionKindValues,
} from "#qti/qti/rosters.ts";
import type { CallerRowsOf } from "#qti/level.schema.ts";
import type { QtiLevel } from "#qti/qti/schema.schema.ts";
import { manifestPath } from "#qti/vocab/terms/package.ts";

/**
 * The extractor version every `Document` row names (`ExtractorVersion`).
 */
export const extractorVersion = "t1";

/**
 * Every relation the writes insert (`insertPackageWrite` of `#qti/qti/logins.schema.ts`), each
 * once.
 */
export const writtenRelations = [
  "AdaptivePoolItem",
  "AdaptiveRef",
  "AdaptiveRefTarget",
  "AdaptiveSection",
  "Choice",
  "Content",
  "CustomOperatorCall",
  "CustomOperatorDefinition",
  "CustomOperatorOperand",
  "DeclarationName",
  "DigitalMaterial",
  "Document",
  "DocumentReference",
  "ForeignPrefixedRead",
  "Interaction",
  "InteractionExpectedLength",
  "InteractionExpectedLines",
  "ItemMode",
  "ItemRefSection",
  "ItemRefTrait",
  "LateSubmission",
  "MaxAttempts",
  "MaxTime",
  "Media",
  "MediaReference",
  "MinTime",
  "NormalMaximum",
  "OperandLiteral",
  "OperandVariable",
  "OutcomeExternalScored",
  "OutcomeHiddenFromCandidate",
  "Package",
  "PackageManifest",
  "PackagedReference",
  "PciModuleFile",
  "RubricBlockView",
  "Scope",
  "ScorerRubric",
  "Section",
  "SectionShuffle",
  "SessionControl",
  "Subsection",
  "TestIdentifier",
  "TestMember",
  "TestPart",
  "TestPartTitle",
  "TestRoot",
  "TypedDeclarationName",
  "UncountingEndAttempt",
  "UndeliverableTest",
  "UnlimitedAttempts",
] as const;

/**
 * A relation the writes insert.
 */
export type WrittenRelation = (typeof writtenRelations)[number];

/**
 * The rows one write inserts, relation by relation, every row stating its own package.
 */
export type Insert = {
  readonly [K in WrittenRelation]: ReadonlyArray<CallerRowsOf<QtiLevel<string>>[K]>;
};

/**
 * One relation's row.
 */
type RowOf<K extends WrittenRelation> = Insert[K][number];

/**
 * The declaration kinds, by the element that declares a variable of each (QTI 3.0.1 §5.33, §5.93,
 * §5.120, §5.142).
 */
const declarationKinds: ReadonlyMap<string, RowOf<"DeclarationName">["declarationKind"]> = new Map([
  ["qti-context-declaration", "context"],
  ["qti-outcome-declaration", "outcome"],
  ["qti-response-declaration", "response"],
  ["qti-template-declaration", "template"],
]);

/**
 * The choices an interaction holds, each named by its `identifier` within its interaction's
 * response (reading `choice-identifier-scope`): every class of choice QTI 3.0.1 states.
 */
const choiceKinds: ReadonlySet<string> = new Set([
  "qti-associable-hotspot",
  "qti-gap",
  "qti-gap-img",
  "qti-gap-text",
  "qti-hotspot-choice",
  "qti-hottext",
  "qti-inline-choice",
  "qti-simple-associable-choice",
  "qti-simple-choice",
]);

/**
 * A digest from Node's hex of it, by grizzle's one door a digest enters by from a text.
 *
 * @param hex - The digest's lowercase hex, as Node's `digest("hex")` writes it.
 * @returns The digest.
 * @throws A defect where the hex is none, which Node's hash never writes.
 */
const digestOfHex = (hex: string): Sha256 => {
  const read = Sha256.fromHex(hex);
  if (read.tag === "Refused") {
    throw new Error(`Node's SHA-256 wrote ${hex}, which is no digest's hex: ${read.fault}`);
  }

  return read.value;
};

/**
 * The SHA-256 of bytes, as PostgreSQL's `sha256` computes it, by Node's native hash: a publish
 * hashes every text and media file it stores, and grizzle's own digest is a portable one.
 *
 * @param bytes - The bytes.
 * @returns Their digest.
 */
export const sha256Of = (bytes: Uint8Array): Sha256 =>
  digestOfHex(createHash("sha256").update(bytes).digest("hex"));

/**
 * The SHA-256 of a text's UTF-8 bytes, as PostgreSQL's `sha256` of the text computes `Content`'s
 * generated digest.
 *
 * @param text - The text.
 * @returns Its digest.
 */
export const textDigestOf = (text: string): Sha256 =>
  digestOfHex(createHash("sha256").update(text, "utf8").digest("hex"));

/**
 * A package's digest (`Package.digest`, SCHEMA-AUDIT's ruling): the SHA-256 of its stored entries,
 * each its path and its digest, sorted by path, one line each, `path`, a tab, the digest's hex and
 * a line feed: its documents' texts, its media's bytes, and the manifest's text where the package
 * stores it. Two packages under one name are one exactly when every entry is, so a subset or a
 * superset of a stored package under its name meets `Package`'s key with another digest and is
 * refused, and an exact repeat changes nothing.
 *
 * @param entries - Each stored entry's path and digest.
 * @returns The digest.
 */
export const packageDigestOf = (
  entries: readonly { readonly digest: Sha256; readonly path: string }[],
): Sha256 =>
  textDigestOf(
    entries
      .map(({ digest, path }) => [path, digest.toHex()] as const)
      .toSorted(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
      .map(([path, hex]) => `${path}\t${hex}\n`)
      .join(""),
  );

/**
 * Read an attribute's value as its domain reads it, collapsed.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @returns Its value, none where the element writes none.
 */
const valueOf = (element: XdmElement<Composed>, name: string): Option.Option<string> =>
  Option.map(attributeValueOf(element, name), collapsed);

/**
 * Read a boolean attribute (XML Schema Part 2 §3.2.2), its default where it is unwritten.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @param otherwise - Its default.
 * @returns Its value.
 */
const booleanAt = (element: XdmElement<Composed>, name: string, otherwise: boolean): boolean =>
  Option.getOrElse(Option.flatMap(valueOf(element, name), booleanOf), () => otherwise);

/**
 * A non-negative integer's lexical form, as `xs:nonNegativeInteger` writes it, collapsed.
 */
const naturalForm = regex("^\\+?[0-9]+$", "u");

/**
 * Read a non-negative integer attribute.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @returns Its value, none where unwritten or no natural number.
 */
const naturalOf = (element: XdmElement<Composed>, name: string): Option.Option<bigint> =>
  Option.flatMap(valueOf(element, name), (value) =>
    naturalForm.test(value) ? Option.some(BigInt(value)) : Option.none(),
  );

/**
 * The facts of a document's declarations, items and tests alike (design T, "Declaration and
 * processing facts"): each declaration's name, kind and cardinality; its base type where its
 * cardinality is no record; an outcome's normal maximum, its external scorer, and whether its
 * `view` hides it from the candidate.
 */
interface DeclarationFacts {
  readonly DeclarationName: RowOf<"DeclarationName">[];
  readonly NormalMaximum: RowOf<"NormalMaximum">[];
  readonly OutcomeExternalScored: RowOf<"OutcomeExternalScored">[];
  readonly OutcomeHiddenFromCandidate: RowOf<"OutcomeHiddenFromCandidate">[];
  readonly TypedDeclarationName: RowOf<"TypedDeclarationName">[];
}

/**
 * An item's own facts: its interactions, their expected lengths and lines, their choices, its
 * uncounting end-attempt interactions, and its mode.
 */
interface ItemFacts {
  readonly Scope: RowOf<"Scope">[];
  readonly Choice: RowOf<"Choice">[];
  readonly Interaction: RowOf<"Interaction">[];
  readonly InteractionExpectedLength: RowOf<"InteractionExpectedLength">[];
  readonly InteractionExpectedLines: RowOf<"InteractionExpectedLines">[];
  readonly ItemMode: RowOf<"ItemMode">[];
  readonly UncountingEndAttempt: RowOf<"UncountingEndAttempt">[];
}

/**
 * Extract one document's declarations ({@link DeclarationFacts}).
 *
 * @param visited - Its elements, in document order.
 * @param pkg - Its package.
 * @param path - Its path.
 * @returns The facts.
 */
const declarationFactsOf = (
  visited: readonly Visited[],
  pkg: Sha256,
  path: string,
): DeclarationFacts => {
  const facts: DeclarationFacts = {
    DeclarationName: [],
    NormalMaximum: [],
    OutcomeExternalScored: [],
    OutcomeHiddenFromCandidate: [],
    TypedDeclarationName: [],
  };
  for (const { element, kind, start } of visited) {
    const declarationKind = declarationKinds.get(kind);
    const identifier = valueOf(element, "identifier");
    const cardinality = Option.flatMap(valueOf(element, "cardinality"), (value) =>
      handleOf(cardinalityValues, value),
    );
    if (declarationKind === undefined || Option.isNone(identifier) || Option.isNone(cardinality)) {
      continue;
    }

    const at = { package: pkg, path, start };
    const name = {
      ...at,
      cardinality: cardinality.value,
      declarationKind,
      identifier: identifier.value,
    };
    facts.DeclarationName.push(name);
    const baseType = Option.flatMap(valueOf(element, "base-type"), (value) =>
      handleOf(baseTypeValues, value),
    );
    if (name.cardinality !== "record" && Option.isSome(baseType)) {
      facts.TypedDeclarationName.push({
        ...name,
        baseType: baseType.value,
        cardinality: name.cardinality,
      });
    }

    if (declarationKind !== "outcome") {
      continue;
    }

    const outcome = { ...at, declarationKind: "outcome" as const };
    Option.map(valueOf(element, "normal-maximum"), (value) =>
      facts.NormalMaximum.push({ ...outcome, value: Number(value) }),
    );
    Option.map(
      Option.flatMap(valueOf(element, "external-scored"), (value) =>
        handleOf(externalScoredValues, value),
      ),
      (scoredBy) => facts.OutcomeExternalScored.push({ ...outcome, scoredBy }),
    );
    Option.map(valueOf(element, "view"), (view) => {
      if (!view.split(" ").includes("candidate")) {
        facts.OutcomeHiddenFromCandidate.push(outcome);
      }
    });
  }

  return facts;
};

/**
 * The elements whose presence makes an item score in partial credit (metis's pooled-item law): a
 * response declaration's `qti-mapping` or `qti-area-mapping` (QTI 3.0.1 §5.79, §5.11), and the
 * `qti-map-response` and `qti-map-response-point` expressions that apply one (§5.80, §5.81).
 */
const partialCreditKinds: ReadonlySet<string> = new Set([
  "qti-area-mapping",
  "qti-map-response",
  "qti-map-response-point",
  "qti-mapping",
]);

/**
 * The elements that play a medium, whose `autoplay` starts it unasked (HTML, media elements).
 */
const playingKinds: ReadonlySet<string> = new Set(["audio", "video"]);

/**
 * Extract an item's own facts ({@link ItemFacts}): each interaction by its kind and response, the
 * nearest interaction holding each choice (N8), and the item root's `adaptive` (default false,
 * §4.1.6), `time-dependent`, whether it holds template processing, whether it scores in partial
 * credit ({@link partialCreditKinds}) and whether any medium it plays autoplays ({@link
 * playingKinds}).
 *
 * @param document - The item.
 * @param visited - Its elements, in document order.
 * @param pkg - Its package.
 * @returns The facts.
 */
const itemFactsOf = (
  document: AdmittedDocument,
  visited: readonly Visited[],
  pkg: Sha256,
): ItemFacts => {
  const { path } = document;
  const facts: ItemFacts = {
    Choice: [],
    Interaction: [],
    InteractionExpectedLength: [],
    InteractionExpectedLines: [],
    ItemMode: [],
    Scope: [],
    UncountingEndAttempt: [],
  };
  const root: XdmElement<Composed> = document.tree.root;
  const rootStart = visited.find((held) => held.element === root)?.start ?? 0n;
  facts.Scope.push({ package: pkg, path, scopeKind: "item", start: rootStart });
  facts.ItemMode.push({
    adaptive: booleanAt(root, "adaptive", false),
    hasAutoplay: visited.some(
      ({ element, kind }) =>
        playingKinds.has(kind) && Option.isSome(attributeValueOf(element, "autoplay")),
    ),
    hasPartialCredit: visited.some(({ kind }) => partialCreditKinds.has(kind)),
    hasTemplateProcessing: root.children.some(
      (child) => isElement(child) && kindOf(child) === "qti-template-processing",
    ),
    package: pkg,
    path,
    root: "item",
    timeDependent: booleanAt(root, "time-dependent", false),
  });
  const interactions = new Map<string, { readonly response: string; readonly start: bigint }>();
  for (const { element, kind, path: at, start } of visited) {
    const interactionKind = handleOf(interactionKindValues, kind);
    if (Option.isSome(interactionKind)) {
      const response = valueOf(element, "response-identifier");
      if (Option.isNone(response)) {
        continue;
      }

      interactions.set(at, { response: response.value, start });
      const row = { package: pkg, path, start };
      facts.Interaction.push({
        ...row,
        declarationKind: "response",
        kind: interactionKind.value,
        responseIdentifier: response.value,
      });
      Option.map(naturalOf(element, "expected-length"), (value) =>
        facts.InteractionExpectedLength.push({ ...row, value }),
      );
      Option.map(naturalOf(element, "expected-lines"), (value) =>
        facts.InteractionExpectedLines.push({ ...row, value }),
      );
      if (kind === "qti-end-attempt-interaction" && !booleanAt(element, "count-attempt", true)) {
        facts.UncountingEndAttempt.push({ ...row, kind: "qti-end-attempt-interaction" });
      }

      continue;
    }

    if (!choiceKinds.has(kind)) {
      continue;
    }

    const identifier = valueOf(element, "identifier");
    const nearest = [...interactions.entries()]
      .filter(([held]) => at.startsWith(`${held}/`))
      .toSorted(([left], [right]) => right.length - left.length)[0];
    if (Option.isSome(identifier) && nearest !== undefined) {
      facts.Choice.push({
        identifier: identifier.value,
        interaction: nearest[1].start,
        package: pkg,
        path,
        responseIdentifier: nearest[1].response,
        start,
      });
    }
  }

  return facts;
};

/**
 * The reference facts of a document: each stimulus reference of an item and each item reference of
 * a test, by its `href` (design T, "References"): its kind and where it resolves, and for one into
 * its own package the document it names and that document's root.
 */
interface ReferenceFacts {
  readonly DocumentReference: RowOf<"DocumentReference">[];
  readonly PackagedReference: RowOf<"PackagedReference">[];
}

/**
 * A document's references: to other documents ({@link ReferenceFacts}), to its media, and its
 * digital materials.
 */
interface DocumentReferenceFacts extends ReferenceFacts {
  readonly DigitalMaterial: RowOf<"DigitalMaterial">[];
  readonly MediaReference: RowOf<"MediaReference">[];
}

/**
 * The reference kinds, by the element that writes the reference.
 */
const referenceKinds: ReadonlyMap<string, RowOf<"DocumentReference">["kind"]> = new Map([
  ["qti-assessment-item-ref", "itemRef"],
  ["qti-assessment-stimulus-ref", "stimulusRef"],
]);

/**
 * Extract a document's references to other documents ({@link ReferenceFacts}) and its media
 * references and digital materials: every file reference that resolves to a media entry of its
 * package is a `MediaReference`, keyed by its target, so a repeated file is one row.
 *
 * @param document - The document.
 * @param pkg - Its package.
 * @param stored - The package's stored documents' roots, by path.
 * @param media - The package's media entries, by path.
 * @returns The facts.
 */
const referenceFactsOf = (
  document: AdmittedDocument,
  pkg: Sha256,
  stored: ReadonlyMap<string, AdmittedDocument["root"]>,
  media: ReadonlyMap<string, MediaEntry>,
): DocumentReferenceFacts => {
  const { path } = document;
  const facts: DocumentReferenceFacts = {
    DigitalMaterial: [],
    DocumentReference: [],
    MediaReference: [],
    PackagedReference: [],
  };
  const targets = new Set<string>();
  for (const reference of fileReferencesOf(document)) {
    const kind = referenceKinds.get(reference.kind);
    const { resolution } = reference;
    if (kind !== undefined && Option.contains(reference.name, "href")) {
      const at = { kind, name: "href" as const, package: pkg, path, start: reference.start };
      const scope =
        resolution.scope === "entry"
          ? "entry"
          : resolution.scope === "document"
            ? "document"
            : "external";
      facts.DocumentReference.push({ ...at, scope });
      if (resolution.scope === "entry") {
        const targetRoot = stored.get(resolution.path);
        if (targetRoot !== undefined) {
          facts.PackagedReference.push({
            ...at,
            scope: "entry",
            target: resolution.path,
            targetRoot,
          });
        }
      }

      continue;
    }

    if (
      reference.served &&
      resolution.scope === "entry" &&
      media.has(resolution.path) &&
      !targets.has(resolution.path)
    ) {
      targets.add(resolution.path);
      facts.MediaReference.push({
        package: pkg,
        path,
        target: resolution.path,
      });
    }
  }

  return facts;
};

/**
 * Extract the module files of an item document's PCIs: each location of each module a PCI names,
 * lists or its configurations map ({@link pciModulesRead}, the reading admission judged), that
 * names a media entry of its package, with that entry's digest, each file once. The law that every
 * PCI module file is approved reads these rows ("PCI module approved").
 *
 * @param document - The item document.
 * @param visited - Its elements, in document order.
 * @param pkg - Its package's name.
 * @param media - The package's media entries, by path.
 * @param configurations - The package's PCI module configurations, by path.
 * @returns The rows.
 */
const pciModuleFilesOf = (
  document: AdmittedDocument,
  visited: readonly Visited[],
  pkg: Sha256,
  media: ReadonlyMap<string, MediaEntry>,
  configurations: ReadonlyMap<string, PciConfiguration>,
): RowOf<"PciModuleFile">[] => {
  const rows = new Map<string, RowOf<"PciModuleFile">>();
  for (const { element, kind } of visited) {
    if (kind !== "qti-portable-custom-interaction") {
      continue;
    }

    const read = pciModulesRead(element, (path) =>
      media.has(path)
        ? Option.some(Option.fromUndefinedOr(configurations.get(path)))
        : Option.none(),
    );
    for (const { locations } of read.modules) {
      for (const written of [
        ...Option.toArray(locations.primary),
        ...Option.toArray(locations.fallback),
      ]) {
        for (const target of Option.toArray(entryPathOf(moduleFileOf(written)))) {
          const entry = media.get(target);
          if (entry !== undefined && !rows.has(target)) {
            rows.set(target, { digest: entry.digest, package: pkg, path: document.path, target });
          }
        }
      }
    }
  }

  return [...rows.values()];
};

/**
 * Extract a document's digital materials (QTI 3.0.1 §5.39): each `qti-digital-material` whose file
 * href names a media entry of its package, with its `mime-type` and its href as written.
 *
 * @param document - The document.
 * @param visited - Its elements, in document order.
 * @param pkg - Its package.
 * @returns The rows.
 */
const digitalMaterialsOf = (
  document: AdmittedDocument,
  visited: readonly Visited[],
  pkg: Sha256,
): RowOf<"DigitalMaterial">[] => {
  const hrefs = new Map(
    fileReferencesOf(document).flatMap((reference) =>
      reference.parentKind === "qti-digital-material" && reference.resolution.scope === "entry"
        ? [[reference.start, reference.resolution.path] as const]
        : [],
    ),
  );
  const rows: RowOf<"DigitalMaterial">[] = [];
  for (const { element, kind, start } of visited) {
    if (kind !== "qti-digital-material") {
      continue;
    }

    const mimeType = valueOf(element, "mime-type");
    const href = element.children.find(
      (child): child is XdmElement<Composed> =>
        isElement(child) && kindOf(child) === "qti-file-href",
    );
    if (Option.isNone(mimeType) || href === undefined) {
      continue;
    }

    const hrefStart = visited.find((held) => held.element === href)?.start;
    const target = hrefStart === undefined ? undefined : hrefs.get(hrefStart);
    if (target !== undefined) {
      rows.push({
        href: ownTextOf(href),
        mimeType: mimeType.value,
        package: pkg,
        path: document.path,
        start,
        target: target,
      });
    }
  }

  return rows;
};

/**
 * An insert being built: every relation the writes insert, each its own array.
 */
export type InsertBuilt = { [K in WrittenRelation]: RowOf<K>[] };

/**
 * An empty insert: every relation the writes insert, with no row.
 *
 * @returns The insert, each relation's array its own.
 */
export const emptyInsert = (): InsertBuilt => ({
  AdaptivePoolItem: [],
  AdaptiveRef: [],
  AdaptiveRefTarget: [],
  AdaptiveSection: [],
  Choice: [],
  Content: [],
  CustomOperatorCall: [],
  CustomOperatorDefinition: [],
  CustomOperatorOperand: [],
  DeclarationName: [],
  DigitalMaterial: [],
  Document: [],
  DocumentReference: [],
  ForeignPrefixedRead: [],
  Interaction: [],
  InteractionExpectedLength: [],
  InteractionExpectedLines: [],
  ItemMode: [],
  ItemRefSection: [],
  ItemRefTrait: [],
  LateSubmission: [],
  MaxAttempts: [],
  MaxTime: [],
  Media: [],
  MediaReference: [],
  MinTime: [],
  NormalMaximum: [],
  OperandLiteral: [],
  OperandVariable: [],
  OutcomeExternalScored: [],
  OutcomeHiddenFromCandidate: [],
  Package: [],
  PackageManifest: [],
  PackagedReference: [],
  PciModuleFile: [],
  RubricBlockView: [],
  Scope: [],
  ScorerRubric: [],
  Section: [],
  SectionShuffle: [],
  SessionControl: [],
  Subsection: [],
  TestIdentifier: [],
  TestMember: [],
  TestPart: [],
  TestPartTitle: [],
  TestRoot: [],
  TypedDeclarationName: [],
  UncountingEndAttempt: [],
  UndeliverableTest: [],
  UnlimitedAttempts: [],
});

/**
 * Append each named relation's rows of `from` to `into`'s, a row at a time: a spread would pass
 * each as an argument.
 *
 * @param into - The insert being built.
 * @param from - Rows by relation.
 * @param relations - The relations to append.
 */
export const appendAll = <K extends WrittenRelation>(
  into: InsertBuilt,
  from: { readonly [P in K]: readonly RowOf<P>[] },
  relations: readonly K[],
): void => {
  for (const relation of relations) {
    const rows = into[relation];
    for (const row of from[relation]) {
      rows.push(row);
    }
  }
};

/**
 * The relations whose rows name an item's package beside their own (`itemPackage`): a test's item
 * refs, its adaptive pools' items, and its reads of a foreign item's variables.
 */
type ItemPackageRelation = "AdaptivePoolItem" | "ForeignPrefixedRead" | "TestMember";

/**
 * The fields of a row that hold a SHA-256.
 */
type DigestFieldsOf<R> = { [F in keyof R]-?: R[F] extends Sha256 ? F : never }[keyof R];

/**
 * Each digest field of a written relation that is a content digest, never a package's name.
 */
type ContentDigestField = "digest" | "mediaDigest" | "textDigest" | "idDigest" | "valueDigest";

/**
 * Every digest field of a written relation that {@link insertNamed} has not classified, as a
 * package's name (`package`, an `itemPackage` of an {@link ItemPackageRelation}) or a content
 * digest ({@link ContentDigestField}): none, so a field holding a package's name that a relation
 * gains fails to compile until renaming states what to do with it ({@link appendRenamed}'s
 * `relation` is `never` while any is unclassified).
 */
type UnclassifiedDigestField = {
  [K in WrittenRelation]: Exclude<
    DigestFieldsOf<RowOf<K>>,
    "package" | ContentDigestField | (K extends ItemPackageRelation ? "itemPackage" : never)
  >;
}[WrittenRelation];

/**
 * Append one relation's rows of `from` to `into`'s, each re-stated under `name`: its `package`,
 * where it states one. No other field of a relation outside {@link ItemPackageRelation} holds a
 * package's name ({@link UnclassifiedDigestField}).
 *
 * @param into - The insert being built.
 * @param from - The rows.
 * @param relation - The relation.
 * @param name - The new name.
 */
const appendRenamed = <K extends Exclude<WrittenRelation, ItemPackageRelation>>(
  into: InsertBuilt,
  from: Pick<Insert, K>,
  relation: [UnclassifiedDigestField] extends [never] ? K : never,
  name: Sha256,
): void => {
  const rows = into[relation];
  for (const row of from[relation]) {
    rows.push("package" in row ? { ...row, package: name } : row);
  }
};

/**
 * Whether a relation's rows name an item's package beside their own.
 *
 * @param relation - The relation.
 * @returns Whether it is an {@link ItemPackageRelation}.
 */
const namesItemPackage = (relation: WrittenRelation): relation is ItemPackageRelation =>
  relation === "AdaptivePoolItem" ||
  relation === "ForeignPrefixedRead" ||
  relation === "TestMember";

/**
 * A package's rows re-stated under another name, so a level above pantry that names a package by
 * the digest of more than its entries (Timeback's bundle, which reads the package's external
 * references from these very rows) names it after extraction. Every row's `package` becomes
 * `name`. A test's item ref and an adaptive pool's item name their item's package as `itemPackage`:
 * the package itself for an item ref into it, which becomes `name`, and another package for an
 * item ref `foreign` lists (by its document's path and its element's position), which stays; a
 * read of a foreign item's variable names that foreign package alone, so its `itemPackage` stays.
 * Which ref is foreign is read from extraction's own partition, never from the names' values, so
 * the rows under `name` are exactly those {@link factsOf} builds under it, whatever names the
 * package's foreign refs hold.
 *
 * @param insert - The rows, as {@link factsOf} built them under some name.
 * @param foreign - The package's foreign item refs, as {@link factsOf} built them.
 * @param name - The new name.
 * @returns The rows under `name`.
 */
export const insertNamed = (
  insert: Insert,
  foreign: readonly ForeignItemRef[],
  name: Sha256,
): Insert => {
  const foreignAt = new Set(foreign.map(({ path, start }) => `${path}\u0000${String(start)}`));
  const itemPackageOf = (row: {
    readonly itemPackage: Sha256;
    readonly path: string;
    readonly start: bigint;
  }): Sha256 => (foreignAt.has(`${row.path}\u0000${String(row.start)}`) ? row.itemPackage : name);
  const into = emptyInsert();
  for (const relation of writtenRelations) {
    if (!namesItemPackage(relation)) {
      appendRenamed(into, insert, relation, name);
    }
  }
  into.TestMember = insert.TestMember.map((row) => ({
    ...row,
    itemPackage: itemPackageOf(row),
    package: name,
  }));
  into.AdaptivePoolItem = insert.AdaptivePoolItem.map((row) => ({
    ...row,
    itemPackage: itemPackageOf(row),
    package: name,
  }));
  into.ForeignPrefixedRead = insert.ForeignPrefixedRead.map((row) => ({ ...row, package: name }));

  return into;
};

/**
 * Append rows to an array, one at a time: a spread would pass each as an argument.
 *
 * @param into - The array.
 * @param rows - The rows to append.
 */
const append = <Row>(into: Row[], rows: readonly Row[]): void => {
  for (const row of rows) {
    into.push(row);
  }
};

/**
 * The relations a document's declaration facts fill.
 */
const declarationRelations = [
  "DeclarationName",
  "NormalMaximum",
  "OutcomeExternalScored",
  "OutcomeHiddenFromCandidate",
  "TypedDeclarationName",
] as const satisfies readonly WrittenRelation[];

/**
 * The relations a document's processing facts fill (`processingFactsOf`).
 */
const processingRelations = [
  "CustomOperatorCall",
  "CustomOperatorDefinition",
  "CustomOperatorOperand",
  "OperandLiteral",
  "OperandVariable",
  "RubricBlockView",
  "ScorerRubric",
] as const satisfies readonly WrittenRelation[];

/**
 * The relations an item's own facts fill.
 */
const itemRelations = [
  "Scope",
  "Choice",
  "Interaction",
  "InteractionExpectedLength",
  "InteractionExpectedLines",
  "ItemMode",
  "UncountingEndAttempt",
] as const satisfies readonly WrittenRelation[];

/**
 * The relations a test's facts fill (`testFactsOf`).
 */
const testRelations = [
  "AdaptivePoolItem",
  "AdaptiveRef",
  "AdaptiveRefTarget",
  "AdaptiveSection",
  "ForeignPrefixedRead",
  "ItemRefSection",
  "ItemRefTrait",
  "LateSubmission",
  "MaxAttempts",
  "MaxTime",
  "MinTime",
  "Scope",
  "Section",
  "SectionShuffle",
  "SessionControl",
  "Subsection",
  "TestIdentifier",
  "TestMember",
  "TestPart",
  "TestPartTitle",
  "TestRoot",
  "UndeliverableTest",
  "UnlimitedAttempts",
] as const satisfies readonly WrittenRelation[];

/**
 * Whether an item's declarations leave it unscored, an item ref's `unscored` trait: it declares no
 * outcome `SCORE` of single cardinality and base type float.
 *
 * @param facts - The item's declarations.
 * @returns Whether it does.
 */
const unscoredOf = (facts: DeclarationFacts): boolean =>
  !facts.TypedDeclarationName.some(
    (row) =>
      row.identifier === "SCORE" &&
      row.declarationKind === "outcome" &&
      row.cardinality === "single" &&
      row.baseType === "float",
  );

/**
 * The foreign item refs of a package: each `qti-package:` item ref of a test, which names an item
 * of another package whose traits the publish reads before it writes (`foreignTraitsOf` of
 * `#qti/import/program.ts`).
 */
export interface ForeignItemRef {
  readonly itemPackage: Sha256;
  readonly itemPath: string;
  readonly path: string;
  readonly start: bigint;
}

/**
 * Each entry a package stores, its path and its digest: its documents' canonical texts, its media
 * files' bytes, and its manifest's text where it stores the manifest, unless it holds exactly one
 * document, whose manifest is derived on export. What `Package.digest` reads ({@link
 * packageDigestOf}).
 *
 * @param pkg - The package, as admission kept it.
 * @returns Its stored entries.
 */
const storedEntriesOf = (
  pkg: QtiPackage,
): readonly { readonly digest: Sha256; readonly path: string }[] => [
  ...pkg.documents.map(({ path, text }) => ({ digest: textDigestOf(text), path })),
  ...pkg.media.map(({ digest, path }) => ({ digest, path })),
  ...(pkg.documents.length === 1
    ? []
    : [{ digest: textDigestOf(pkg.manifest.text), path: manifestPath }]),
];

/**
 * The name pantry gives a package it imports itself: its `Package.digest`, the SHA-256 of its
 * stored entries ({@link packageDigestOf}), so two imports of one content are one package and its
 * second import inserts nothing. A level above pantry that stores more of a package than its
 * entries names it by the digest of all it stores instead (Timeback's bundle).
 *
 * @param pkg - The package, as admission kept it.
 * @returns Its name.
 */
export const packageNameOf = (pkg: QtiPackage): Sha256 => packageDigestOf(storedEntriesOf(pkg));

/**
 * Extract every row a package is stored as under its name: each stored text, sorted by digest so
 * two writes never deadlock on texts, the manifest's among them unless the package holds exactly
 * one document, whose manifest is derived on export; each document and its facts; each media
 * entry; and the foreign item refs whose traits the caller reads before it writes.
 *
 * @param pkg - The package, as admission kept it.
 * @param name - Its name: {@link packageNameOf}, or the digest a level above pantry names it by.
 * @returns The rows, and the foreign item refs.
 */
export const factsOf = (
  pkg: QtiPackage,
  name: Sha256,
): { readonly foreign: readonly ForeignItemRef[]; readonly insert: Insert } => {
  const insert = emptyInsert();
  const foreign: ForeignItemRef[] = [];

  const texts = new Map<string, string>();
  const stored = new Map<string, AdmittedDocument["root"]>(
    pkg.documents.map((document) => [document.path, document.root] as const),
  );
  const media = new Map<string, MediaEntry>(pkg.media.map((entry) => [entry.path, entry] as const));
  if (pkg.documents.length !== 1) {
    const digest = textDigestOf(pkg.manifest.text);
    texts.set(digest.toHex(), pkg.manifest.text);
    insert.PackageManifest.push({ digest, package: name });
  }

  for (const entry of pkg.media) {
    insert.Media.push({
      mediaDigest: entry.digest,
      mediaType: entry.mediaType,
      package: name,
      path: entry.path,
    });
  }

  const summaries = new Map<string, ItemSummary>();
  const visitedByPath = new Map<string, readonly Visited[]>();
  for (const document of pkg.documents) {
    const digest = textDigestOf(document.text);
    texts.set(digest.toHex(), document.text);
    insert.Document.push({
      digest,
      extractor: extractorVersion,
      identifier: document.identifier,
      package: name,
      path: document.path,
      root: document.root,
    });
    const visited = visitedOf(document.tree);
    visitedByPath.set(document.path, visited);
    const references = referenceFactsOf(document, name, stored, media);
    append(insert.MediaReference, references.MediaReference);
    append(insert.DigitalMaterial, digitalMaterialsOf(document, visited, name));
    if (document.root === "item") {
      append(
        insert.PciModuleFile,
        pciModuleFilesOf(document, visited, name, media, pkg.configurations),
      );
    }

    if (document.root === "stimulus") {
      continue;
    }

    append(insert.DocumentReference, references.DocumentReference);
    append(insert.PackagedReference, references.PackagedReference);
    const declarations = declarationFactsOf(visited, name, document.path);
    appendAll(insert, declarations, declarationRelations);
    appendAll(insert, processingFactsOf(document, name), processingRelations);
    if (document.root === "item") {
      const item = itemFactsOf(document, visited, name);
      appendAll(insert, item, itemRelations);

      const [mode] = item.ItemMode;
      summaries.set(document.path, {
        adaptive: mode?.adaptive ?? false,
        autoplay: mode?.hasAutoplay ?? false,
        fileDeclaration: declarations.TypedDeclarationName.some((row) => row.baseType === "file"),
        hasTemplateProcessing: mode?.hasTemplateProcessing ?? false,
        identifier: document.identifier,
        partialCredit: mode?.hasPartialCredit ?? false,
        unscored: unscoredOf(declarations),
        upload: item.Interaction.some((row) => row.kind === "qti-upload-interaction"),
      });
    }
  }

  for (const document of pkg.documents) {
    if (document.root !== "test") {
      continue;
    }

    const test = testFactsOf(document, {
      itemOf: (path) => Option.fromUndefinedOr(summaries.get(path)),
      package: name,
      usageDataRootOf: (path) => Option.fromUndefinedOr(pkg.usageDataRoots.get(path)),
    });
    append(foreign, test.foreign);
    appendAll(insert, test, testRelations);
  }

  insert.Package.push({ digest: packageDigestOf(storedEntriesOf(pkg)), package: name });

  for (const [, text] of [...texts].toSorted(([left], [right]) =>
    left < right ? -1 : left > right ? 1 : 0,
  )) {
    insert.Content.push({ text });
  }

  return { foreign, insert };
};
