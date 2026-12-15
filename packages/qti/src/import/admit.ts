/**
 * Admission (design T, section (e), step 2): a package's entries in, the package as the store keeps
 * it out, or one named refusal. Each document the manifest names is read once, normalized to NFC,
 * canonicalized, and judged by the grammar in the host (`#qti/grammar/judge.ts`), then the
 * package's own laws are judged over its manifest and its entries: every listed document an entry
 * of its type's root, every file the manifest or a document names in the package an entry, and
 * every referenced media file one the player's media policy serves. What it returns is what the
 * extractor (`#qti/import/extract.ts`) reads: each document's canonical text and its tree read
 * from that text, and each other entry's bytes with the type it is served as.
 *
 * The stored text is a function of the source: the source's characters normalized to NFC (grizzle
 * installs no NFC check, so admission is the one place a stored text is held to it), then written
 * as Canonical XML 1.0 with comments (`canonicalize` of `@qti-pie/crust/canonical.ts`), which drops
 * the XML declaration and the DOCTYPE and writes every CDATA section as text. The tree every fact
 * is extracted from is the tree of that canonical text, so a fact's `start` is a function of the
 * stored text alone, and an extractor run again over `Content.text` finds the same facts.
 *
 * @module
 */
import { availableParallelism } from "node:os";
import { regex } from "arkregex";
import { Array as Arr, Effect, Option, Result } from "effect";
import type { FileSystem, PlatformError } from "effect";
import { canonicalize } from "@qti-pie/crust/canonical.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Attribute, Child, Element, Misc, XmlDocument } from "@qti-pie/crust/tree.ts";
import { collapsed } from "@qti-pie/crust/text.ts";
import { strayDetailsOf } from "@qti-pie/plate/stray-details";
import type { DetailsBreach } from "@qti-pie/plate/stray-details";
import { readTypedText } from "@qti-pie/processing/lexical.ts";
import type { LexicalRead } from "@qti-pie/processing/lexical.ts";
import { baseTypes } from "@qti-pie/processing/value.ts";
import type { BaseType } from "@qti-pie/processing/value.ts";
import { attributeValueOf, judgeDocument, judgment, ownTextOf, walk } from "#qti/grammar/judge.ts";
import type { LawName } from "#qti/grammar/judge.ts";
import type { Breach } from "#qti/grammar/judge.ts";
import { breachLine, noBound, textExplained } from "#qti/grammar/explained.ts";
import { grammar } from "#qti/grammar/production.ts";
import { baseIn, documentBase, entryPathOf, hrefTextOf, resolveIn } from "@qti-pie/crust/href.ts";
import type { HrefBase } from "@qti-pie/crust/href.ts";
import {
  configurationFileOf,
  configurationOf,
  defaultPrimaryConfiguration,
  defaultSecondaryConfiguration,
  moduleFileOf,
  moduleLocationsOf,
} from "@qti-pie/crust/pci.ts";
import type { PciConfiguration } from "@qti-pie/crust/pci.ts";
import { htmlEntitiesRewritten } from "#qti/import/entities.ts";
import { codecRefusalOf, containerRefusalOf, ImportRefused, ruleOrder } from "#qti/import/rules.ts";
import type { Rule } from "#qti/import/rules.ts";
import { shredGrammarOf } from "#qti/model/composed.ts";
import type { Composed } from "#qti/model/composed.ts";
import { shred } from "#qti/model/shred.ts";
import { handleNameOf } from "#qti/model/xdm.ts";
import type { ExpandedName, XdmChild, XdmDocument, XdmElement } from "#qti/model/xdm.ts";
import { rubricBlockMisfit, rubricForms } from "@qti-pie/processing";
import type { RubricNode } from "@qti-pie/processing";
import { PackageReadError, readEntries } from "#qti/package/read.ts";
import type { HeldFile, PackageFile, PackageLocation } from "#qti/package/read.ts";
import { MediaStore } from "#qti/package/media.ts";
import type { MediaUnstored } from "#qti/package/media.ts";
import { vocabularyNamespaces } from "#qti/vocab/namespaces.ts";
import { judgeOriginOf, readerOriginOf } from "#qti/package/refusal-origin.ts";
import { configurationMediaTypes } from "#qti/qti/configuration-media-policy.ts";
import { kindedMediaTypes } from "#qti/qti/kinded-media-policy.ts";
import { extensionMediaTypes } from "#qti/qti/media-policy.ts";
import { PackagePath } from "#qti/qti/limits.ts";
import { lawTable } from "#qti/vocab/laws.ts";
import { manifestPath } from "#qti/vocab/terms/package.ts";
import type * as g from "@bjornpagen/grizzle/schema";

/**
 * The roots a stored document has: an item, a stimulus or a test (`DocumentRoot`).
 */
export type DocumentRoot = "item" | "stimulus" | "test";

/**
 * Each resource type whose resources name a stored document, with the root kind its document holds
 * and the root it is stored as.
 */
const rootsByType: ReadonlyMap<string, { readonly kind: string; readonly root: DocumentRoot }> =
  new Map([
    ["imsqti_item_xmlv3p0", { kind: "qti-assessment-item", root: "item" }],
    ["imsqti_stimulus_xmlv3p0", { kind: "qti-assessment-stimulus", root: "stimulus" }],
    ["imsqti_test_xmlv3p0", { kind: "qti-assessment-test", root: "test" }],
  ]);

/**
 * The resource types whose href names a document of a root of their own (QTI 3.0 packaging, the
 * composed grammar's `RootOfType`): the item's, the stimulus's and the test's, and the external
 * metadata record's, a `lom:lom`.
 */
const typedResourceTypes: ReadonlySet<string> = new Set(
  grammar.package.rootOfType.rows.map(({ type }): string => type),
);

/**
 * Whether a root's kind is a root of a resource type (`RootOfType`).
 *
 * @param root - The root's kind.
 * @param type - The resource's type.
 * @returns Whether `RootOfType` pairs them.
 */
const rootBearsType = (root: string, type: string): boolean =>
  Option.isSome(grammar.package.rootOfType.lookup({ root, type }));

/**
 * A text as the store keeps it, read back: its canonical text, NFC, and the tree shred reads from
 * it, every node numbered as `Node.start` numbered it.
 */
export interface CanonicalDocument {
  readonly path: PackagePath;
  readonly text: string;
  readonly tree: XdmDocument<Composed>;
}

/**
 * A stored document: its canonical text and tree, its root, and its root's `identifier`.
 */
export interface AdmittedDocument extends CanonicalDocument {
  readonly identifier: string;
  readonly root: DocumentRoot;
}

/**
 * The type an entry is served as: a type of the player's media policy, or `withheld` for an entry
 * no document references whose type the policy does not serve, stored and exported, never served.
 */
export type MediaType =
  | (typeof extensionMediaTypes)[keyof typeof extensionMediaTypes]
  | (typeof configurationMediaTypes)[keyof typeof configurationMediaTypes]
  | keyof typeof kindedMediaTypes
  | "withheld";

/**
 * An entry that is no stored document: its path, the SHA-256 its bytes are held under in the media
 * store, and the type it is served as.
 */
export interface MediaEntry {
  readonly digest: g.Sha256;
  readonly mediaType: MediaType;
  readonly path: PackagePath;
}

/**
 * A package as admission keeps it ({@link admitEntries}): its manifest's canonical text and tree,
 * its stored documents in the manifest's order, and every other entry.
 */
export interface QtiPackage {
  readonly documents: readonly AdmittedDocument[];
  readonly manifest: CanonicalDocument;
  readonly media: readonly MediaEntry[];
  /**
   * The root of each entry a test's `qti-usagedata-ref` names, as `{namespace}local`, read once at
   * admission: the usage data the ledger sends a CAT engine is a document rooted at
   * `ud:usageData` (QTI 3.0.1 §5.3.4), which the test's facts judge (`testFactsOf`). An entry no
   * reader reads as XML has no root here.
   */
  readonly usageDataRoots: ReadonlyMap<string, string>;
}

/**
 * The grammar shred reads every document by, built once per process.
 */
const shredGrammar = shredGrammarOf(grammar);

/**
 * The UTF-8 decoder a canonical text is read back by.
 */
const utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

/**
 * Normalize a string to NFC, returning the same string where it already is.
 *
 * @param text - The string.
 * @returns Its NFC form.
 */
const nfc = (text: string): string => text.normalize("NFC");

/**
 * Normalize each item of a list to NFC, copying the list only where an item changes.
 *
 * @param items - The list.
 * @param normalized - An item in NFC: the item itself where it already is.
 * @returns The list itself where no item changed, else a copy holding each normalized item.
 */
const nfcList = <A>(items: readonly A[], normalized: (item: A) => A): readonly A[] => {
  let copied: A[] | undefined;
  for (const [at, item] of items.entries()) {
    const held = normalized(item);
    if (held !== item) {
      copied ??= items.slice();
      copied[at] = held;
    }
  }

  return copied ?? items;
};

/**
 * Normalize every character a document holds to NFC (Unicode Standard Annex #15): each text run,
 * attribute value, comment and instruction's data. Names are kept: a name is matched by the
 * grammar as written. A node whose characters are already NFC is kept as it is, not copied, so a
 * document already in NFC costs one read of its characters.
 *
 * @param document - The document as crust read it.
 * @returns It, its characters in NFC.
 */
const nfcDocument = (document: XmlDocument): XmlDocument => {
  const attribute = (node: Attribute): Attribute => {
    const value = nfc(node.value);

    return value === node.value ? node : { ...node, value };
  };
  const element = (node: Element): Element => {
    const attributes = nfcList(node.attributes, attribute);
    const children = nfcList(node.children, child);

    return attributes === node.attributes && children === node.children
      ? node
      : { ...node, attributes, children };
  };
  const child = (node: Child): Child => {
    switch (node.kind) {
      case "element": {
        return element(node);
      }
      case "text": {
        const value = nfc(node.value);

        return value === node.value ? node : { ...node, value };
      }
      case "comment":
      case "pi": {
        return misc(node);
      }
      case "entityRef": {
        return node;
      }
    }
  };
  const misc = (node: Misc): Misc => {
    if (node.kind === "comment") {
      const text = nfc(node.text);

      return text === node.text ? node : { ...node, text };
    }

    const data = nfc(node.data);

    return data === node.data ? node : { ...node, data };
  };

  return {
    ...document,
    epilog: nfcList(document.epilog, misc),
    prolog: document.prolog.flatMap((node) => (node.kind === "doctype" ? [] : [misc(node)])),
    root: element(document.root),
  };
};

/**
 * Whether a document holds an unexpanded entity reference, in content or in an attribute's value:
 * one its DOCTYPE's external subset names and no declaration the reader read gives a value. The
 * canonical text keeps it as written and drops the DOCTYPE, so the text read back would refuse it
 * (crust's `undeclared-entity`): the tree the store keeps is the canonical text's tree exactly
 * where the document holds none.
 *
 * @param document - The document.
 * @returns Whether it holds one.
 */
const holdsReference = (document: XmlDocument): boolean => {
  const stack: Element[] = [document.root];
  for (let element = stack.pop(); element !== undefined; element = stack.pop()) {
    if (element.attributes.some((attribute) => attribute.references.length > 0)) {
      return true;
    }

    for (const child of element.children) {
      if (child.kind === "entityRef") {
        return true;
      }

      if (child.kind === "element") {
        stack.push(child);
      }
    }
  }

  return false;
};

/**
 * A refusal of one document, under one rule, its detail naming the document: a refusal of the
 * reader, before any law is judged.
 *
 * @param path - The document.
 * @param rule - The rule.
 * @param detail - What broke it.
 * @returns The refusal.
 */
const refusedAt = (path: string, rule: Rule, detail: string): ImportRefused =>
  new ImportRefused({ detail: `${path}: ${detail}`, origin: readerOriginOf(path), rules: [rule] });

/**
 * One breach admission found: the entry it broke in, the rule it is refused under, the law of the
 * law table where a law of the grammar names it, and what broke.
 */
export interface Problem {
  readonly detail: string;
  readonly entry: string;
  readonly law: Option.Option<LawName>;
  readonly rule: Rule;
}

/**
 * A grammar breach as a {@link Problem} of its document.
 *
 * @param path - The document.
 * @param breach - The breach.
 * @returns The problem.
 */
const problemOf = (path: string, { law, node, read }: Breach): Problem => {
  const reading = Object.entries(read)
    .map(([key, value]) => `${key}=${value}`)
    .join(", ");
  const explained =
    law === "TextDomain"
      ? Option.some(
          breachLine({
            document: path,
            explanation: textExplained(
              grammar,
              {
                governs:
                  read["governs"] === undefined || read["governs"] === ""
                    ? Option.none()
                    : Option.some(read["governs"]),
                kind: read["kind"] ?? "",
              },
              read["value"] ?? "",
              noBound,
            ),
            law,
            node,
            rule: lawTable[law].rule,
          }),
        )
      : Option.none();

  return {
    detail: Option.getOrElse(
      explained,
      () => `${node} breaks "${law}"${reading === "" ? "" : ` (${reading})`}`,
    ),
    entry: path,
    law: Option.some(law),
    rule: lawTable[law].rule,
  };
};

/**
 * A package law's breach, named by its rule alone.
 *
 * @param entry - The entry it broke in.
 * @param rule - The rule.
 * @param detail - What broke, and the repair.
 * @returns The problem.
 */
const ruled = (entry: string, rule: Rule, detail: string): Problem => ({
  detail,
  entry,
  law: Option.none(),
  rule,
});

/**
 * The refusal of a package's problems, every one admission found once each document was read: all
 * their rules, listed by `ruleOrder`, as a database refusal names every law it found broken; the
 * first problem in the package's order in its detail, with how many more there are; and the laws
 * the grammar named.
 *
 * @param problems - The problems, at least one, in the package's order.
 * @returns The refusal.
 */
export const problemsRefusalOf = (problems: Arr.NonEmptyReadonlyArray<Problem>): ImportRefused => {
  const [first] = problems;

  return new ImportRefused({
    detail: `${first.entry}: ${first.detail}${problems.length > 1 ? `, and ${String(problems.length - 1)} more breach(es)` : ""}`,
    origin: judgeOriginOf(
      first.entry,
      Arr.dedupe(problems.flatMap(({ law }) => Option.toArray(law))),
    ),
    rules: Arr.sort(Arr.dedupe(problems.map(({ rule }) => rule)), ruleOrder),
  });
};

/**
 * What each rule of plate's disclosure pair says of a pair that breaks it, and its repair
 * (`DetailsBreach` of `@qti-pie/plate/stray-details`).
 */
const detailsBreachText: Readonly<Record<DetailsBreach, string>> = {
  attribute:
    "a div of the pair carries an attribute other than class, id, dir, lang, xml:lang, data-qti-suppress-tts and author data-*. Remove it",
  "body-content":
    "a child after the summary is one details does not admit. Write the body as details' children",
  conditional:
    "the pair holds a feedback's or a template's conditional content. Move the conditional content out of the pair",
  interaction:
    "the pair stands inside an interaction, its prompt among it, or holds one: a closed disclosure would hide a control of the question, and in a prompt it puts a control inside the text that names the interaction and hides its body from that name. Move the pair before the interaction",
  "summary-content":
    "the summary holds an element a summary takes no part of here. Write the summary as phrasing content with no link, label, object, audio or video",
  "summary-first":
    "plate-details stands on no div, or its first child is no div carrying plate-summary alone. Lead the div with its summary div",
};

/**
 * Read one entry as the store keeps it: its bytes read once, each HTML5 named character reference
 * the document does not declare written as its characters (`htmlEntitiesRewritten`, the
 * coordinator's ruling for the 938 TimeBack items that use `&nbsp;` and its kin; an unknown name
 * stays and the reader refuses it under `undeclared-entity`), every character normalized to NFC,
 * the whole canonicalized; the tree the grammar judges and the extractor reads is the normalized
 * tree shred reads, which is the canonical text's own tree: Canonical XML keeps every node but the
 * DOCTYPE, which the normalized tree drops too, and writes each CDATA section as the text it holds,
 * which shred joins with its neighbours as a reader of the canonical text reads them one run
 * (`#qti/import/admit.test.ts` holds the two trees equal over the corpus). A document holding an
 * entity reference its stored text could not read back is refused ({@link holdsReference}). A text
 * the canonical form cannot write, or whose canonical form is no NFC text, is refused under
 * `reader-refusal`. A canonical text that uses plate's disclosure pair's classes where plate reads
 * no lawful pair is refused under `plate-details`, judged by plate's own law over the tree plate
 * reads from the same text (`strayDetailsOf` of `@qti-pie/plate/stray-details`), so no document
 * admission keeps is one plate leaves unrendered for its pairs.
 *
 * @param file - The entry.
 * @returns The canonical document; the reader's, the codec's or the canonical form's refusal.
 */
export const canonicalOf = Effect.fnUntraced(function* canonicalOf(
  file: Pick<HeldFile, "bytes" | "path">,
): Effect.fn.Return<CanonicalDocument, ImportRefused> {
  const read = yield* readXml(htmlEntitiesRewritten(file.bytes)).pipe(
    Effect.mapError((refused) => codecRefusalOf(refused, file.path)),
  );
  if (holdsReference(read)) {
    return yield* refusedAt(
      file.path,
      "reader-refusal",
      "undeclared-entity: it references an entity its DOCTYPE's external subset declares, and the stored text keeps no DOCTYPE, so the reference could never be read back. Write the entity's characters in its place",
    );
  }

  const first = yield* canonicalTextOf(file.path, read);
  const reread = yield* readCanonical(file.path, first.bytes);
  const [text, stored, held] = isNfcDocument(reread)
    ? [first.text, reread, true]
    : yield* Effect.flatMap(canonicalTextOf(file.path, reread), (second) =>
        Effect.map(
          readCanonical(file.path, second.bytes),
          (again) => [second.text, again, isNfcDocument(again)] as const,
        ),
      );
  if (!held || text !== nfc(text)) {
    return yield* refusedAt(
      file.path,
      "reader-refusal",
      "its canonical text is no NFC text: a combining character follows markup it would join. Write the character before the markup, or as a character reference inside the text",
    );
  }

  const strays = strayDetailsOf(stored.root);
  const stray = strays.find(({ breach }) => Option.isSome(breach)) ?? strays[0];
  if (stray !== undefined) {
    return yield* refusedAt(
      file.path,
      "plate-details",
      `${stray.path} carries plate-details or plate-summary where plate reads no lawful pair: ${Option.match(stray.breach, { onNone: () => "a summary outside a pair, or another use of the classes beside the pair, leaves every pair of the document unread", onSome: (breach) => detailsBreachText[breach] })}${strays.length > 1 ? `, and ${String(strays.length - 1)} more stray(s)` : ""}`,
    );
  }

  const tree = yield* shred(stored, shredGrammar).pipe(
    Effect.mapError((refused) => codecRefusalOf(refused, file.path)),
  );

  return { path: file.path, text, tree };
});

/**
 * A document's canonical text: its characters normalized to NFC, then written as Canonical XML 1.0
 * with comments. A namespace declared by a relative URI, which Canonical XML 1.0 cannot write
 * (§2.1), is refused under `namespace-name`, the rule of reading `namespace-uri`; any other text it
 * cannot write under `reader-refusal`.
 *
 * @param path - The document's path, which a refusal names.
 * @param document - The document as crust read it.
 * @returns The text, and its UTF-8 bytes, which the reader reads back; the canonical form's
 *   refusal.
 */
const canonicalTextOf = (
  path: string,
  document: XmlDocument,
): Effect.Effect<{ readonly bytes: Uint8Array; readonly text: string }, ImportRefused> =>
  Effect.map(
    Effect.fromResult(canonicalize(nfcDocument(document))).pipe(
      Effect.mapError((refused) =>
        refusedAt(
          path,
          refused._tag === "RelativeNamespace" ? "namespace-name" : "reader-refusal",
          refused.message,
        ),
      ),
    ),
    (bytes) => ({ bytes, text: utf8.decode(bytes) }),
  );

/**
 * Read a canonical text back into the tree a reader of the stored text builds: the tree every
 * judgment and every fact reads, so a fact's position is the stored text's by construction.
 *
 * @param path - The document's path, which a refusal names.
 * @param bytes - The canonical text's UTF-8 bytes, as the canonical form wrote them.
 * @returns Its tree; the reader's refusal.
 */
const readCanonical = (
  path: string,
  bytes: Uint8Array,
): Effect.Effect<XmlDocument, ImportRefused> =>
  readXml(bytes).pipe(Effect.mapError((refused) => codecRefusalOf(refused, path)));

/**
 * Whether every character a document's tree holds is in NFC, each text run, attribute value,
 * comment and instruction's data as a reader of its text reads it: a canonical text can be NFC as a
 * string and still read as a run that is not, where an escaped `>` is followed by a combining
 * character its escape kept apart.
 *
 * @param document - The tree.
 * @returns Whether it is.
 */
const isNfcDocument = (document: XmlDocument): boolean => {
  const held = (text: string): boolean => text === nfc(text);
  const stack: Child[] = [
    document.root,
    ...document.prolog.flatMap((node) => (node.kind === "doctype" ? [] : [node])),
    ...document.epilog,
  ];
  for (let node = stack.pop(); node !== undefined; node = stack.pop()) {
    switch (node.kind) {
      case "element": {
        if (!node.attributes.every(({ value }) => held(value))) {
          return false;
        }

        for (const child of node.children) {
          stack.push(child);
        }

        break;
      }
      case "text": {
        if (!held(node.value)) {
          return false;
        }

        break;
      }
      case "comment": {
        if (!held(node.text)) {
          return false;
        }

        break;
      }
      case "pi": {
        if (!held(node.data)) {
          return false;
        }

        break;
      }
      case "entityRef": {
        break;
      }
    }
  }

  return true;
};

/**
 * A resource as the package laws read it: its type, its href resolved, and its files' hrefs
 * resolved.
 */
interface Resource {
  readonly files: readonly Option.Option<string>[];
  readonly href: Option.Option<string>;
  readonly identifier: string;
  readonly path: string;
  readonly type: string;
}

/**
 * The manifest's resources, in its order, each href resolved against its base: the manifest's own
 * path at its root, each element's `xml:base` below (XML Base).
 *
 * @param manifest - The manifest's tree.
 * @returns Its resources.
 */
const resourcesOf = (manifest: XdmDocument<Composed>): readonly Resource[] => {
  const resources: {
    files: Option.Option<string>[];
    href: Option.Option<string>;
    identifier: string;
    path: string;
    type: string;
  }[] = [];
  const bases = new Map<string, HrefBase>();
  const baseOf = (path: string): HrefBase => {
    const parent = path.slice(0, path.lastIndexOf("/"));

    return bases.get(parent) ?? documentBase(manifestPath);
  };

  walk(manifest, ({ element, kind, path }) => {
    const inherited = baseOf(path);
    const own = attributeValueOf(element, "xml:base");
    const base = Option.match(own, {
      onNone: () => inherited,
      onSome: (value) => baseIn(hrefTextOf(value), inherited),
    });
    bases.set(path, base);
    const resolve = (name: string) =>
      Option.flatMap(attributeValueOf(element, name), (value) =>
        entryPathOf(resolveIn(hrefTextOf(value), base)),
      );
    if (kind === "cp:resource") {
      resources.push({
        files: [],
        href: resolve("href"),
        identifier: Option.getOrElse(attributeValueOf(element, "identifier"), () => ""),
        path,
        type: Option.getOrElse(attributeValueOf(element, "type"), () => ""),
      });
    } else if (kind === "cp:file") {
      const owner = resources.at(-1);
      if (owner !== undefined && path.startsWith(`${owner.path}/`)) {
        owner.files.push(resolve("href"));
      }
    }
  });

  return resources;
};

/**
 * Read a document's root element's `identifier`, collapsed.
 *
 * @param tree - The document.
 * @returns The identifier, `""` where the root carries none.
 */
const rootIdentifierOf = (tree: XdmDocument<Composed>): string =>
  Option.getOrElse(attributeValueOf(tree.root, "identifier"), () => "");

/**
 * Admit a package's entries, in two passes, as the database judged a package after
 * its reader had read every document: first the manifest and every document its resources name
 * that an entry holds, each read once and canonicalized ({@link canonicalOf}), the reader's or the
 * codec's first refusal refusing the package; then every law, its breaches gathered across the
 * package and refused together ({@link problemsRefusalOf}):
 *
 * - The grammar's, over the manifest and every document (`#qti/grammar/judge.ts`);
 * - "Document entry" (`entry-kind`): a resource of a type `RootOfType` names a root of (an item's, a
 *   stimulus's, a test's or an external metadata record's) names an entry at its href, and, where
 *   several resources name one entry, each whose type its root does not bear names no document;
 * - "RootOfType" (`root-type-reverse`): such an entry's root is a root of some resource's type that
 *   names it; the document is read as the first such resource's type, and stored where that is an
 *   item's, a stimulus's or a test's (a metadata record stays a media entry);
 * - "Structure identifier" (`structure-identifier`): no two parts, sections, section refs or item
 *   refs of a test share an identifier;
 * - "File exists" (`file-exists`): a `cp:file` whose href resolves in the package names an entry, and
 *   so does each reference a stored document resolves in the package (`fileReferencesOf`);
 * - The strict subset ({@link strictSubset});
 * - The typed values ({@link typedValuesOf});
 * - The media policy ({@link mediaOf}).
 *
 * Every entry that is neither the manifest nor a stored document is a media entry, of the type the
 * policy serves it as, or `withheld` where no document references it and the policy serves no type
 * of its extension.
 *
 * @param entries - The package's entries, as `readEntries` read them.
 * @returns The package; the reader's or the codec's first refusal, or the refusal of every law's
 *   breaches.
 */
export const admitEntries = Effect.fn("import.admitEntries")(function* admitEntries(
  entries: readonly PackageFile[],
): Effect.fn.Return<QtiPackage, ImportRefused> {
  const manifestEntry = entries.find((entry): entry is HeldFile => entry.kind === "manifest");
  if (manifestEntry === undefined) {
    return yield* Effect.fail(
      containerRefusalOf(
        new PackageReadError({ dir: "the package", path: manifestPath, rule: "manifest-root" }),
      ),
    );
  }

  const manifest = yield* canonicalOf(manifestEntry);
  const byPath = new Map<string, PackageFile>(entries.map((entry) => [entry.path, entry] as const));
  const resources = resourcesOf(manifest.tree);
  const problems: Problem[] = [];
  const named = new Set<string>([manifestEntry.path]);
  const listing = new Map<string, { readonly entry: PackageFile; readonly by: Resource[] }>();
  for (const resource of resources) {
    for (const file of resource.files) {
      if (Option.isSome(file) && !byPath.has(file.value)) {
        problems.push(
          ruled(
            manifestPath,
            "file-exists",
            `the resource ${resource.identifier}'s file ${file.value} is no entry of the package. Add the file, or remove its cp:file`,
          ),
        );
      }
    }

    if (!typedResourceTypes.has(resource.type) || Option.isNone(resource.href)) {
      continue;
    }

    const entry = byPath.get(resource.href.value);
    if (entry === undefined) {
      problems.push(
        ruled(
          manifestPath,
          "entry-kind",
          `the resource ${resource.identifier} names ${resource.href.value}, which is no entry of the package. Add the document, or remove the resource`,
        ),
      );
      continue;
    }

    const listed = listing.get(entry.path);
    if (listed === undefined) {
      listing.set(entry.path, { by: [resource], entry });
    } else {
      listed.by.push(resource);
    }
  }

  const listed = [...listing.values()];
  const read = yield* Effect.forEach(listed, ({ entry }) =>
    entry.kind === "media"
      ? Effect.succeed(Option.none<CanonicalDocument>())
      : Effect.map(canonicalOf(entry), Option.some),
  );
  const documents: AdmittedDocument[] = [];
  for (const breach of judgeDocument(manifest.tree)) {
    problems.push(problemOf(manifest.path, breach));
  }

  for (const [index, { by, entry }] of listed.entries()) {
    const first = by[0];
    const held = read[index] ?? Option.none<CanonicalDocument>();
    if (first === undefined) {
      continue;
    }

    const rootKind = Option.match(held, {
      onNone: () =>
        entry.kind === "media"
          ? Option.getOrElse(Option.map(entry.root, kindOfRoot), () => "")
          : "",
      onSome: (document) => document.tree.root.kind,
    });
    const bearing = by.filter(({ type }) => rootBearsType(rootKind, type));
    const typing = bearing[0] ?? first;
    if (bearing.length === 0) {
      problems.push(
        ruled(
          entry.path,
          "root-type-reverse",
          `its root is ${rootKind}, and its resource's type ${typing.type} names no such root. List it under the type of its root`,
        ),
      );
    } else {
      for (const other of by.filter((resource) => !bearing.includes(resource))) {
        problems.push(
          ruled(
            manifestPath,
            "entry-kind",
            `the resource ${other.identifier} names ${entry.path}, whose root ${rootKind} its type ${other.type} does not read. Name the document from a resource of its root's type alone`,
          ),
        );
      }
    }

    const typed = rootsByType.get(typing.type);
    if (typed === undefined) {
      continue;
    }

    if (Option.isNone(held)) {
      return yield* Effect.die(
        new Error(
          `${entry.path} is a document of the package (its resource is of type ${typing.type}), and its caller gave it as a media entry: admission reads a document's bytes, so pass the manifest and every document of an item's, a stimulus's or a test's resource with its bytes (heldEntriesOf)`,
        ),
      );
    }

    const document = held.value;
    named.add(document.path);
    for (const breach of judgeDocument(document.tree)) {
      problems.push(problemOf(document.path, breach));
    }

    documents.push({ ...document, identifier: rootIdentifierOf(document.tree), root: typed.root });
  }

  for (const document of documents) {
    const missing = new Set<string>();
    for (const { kind, resolution } of fileReferencesOf(document)) {
      if (
        resolution.scope === "entry" &&
        !byPath.has(resolution.path) &&
        !missing.has(resolution.path)
      ) {
        missing.add(resolution.path);
        problems.push(
          ruled(
            document.path,
            "file-exists",
            `its ${kind} names ${resolution.path}, which is no entry of the package. Add the file, or remove the reference`,
          ),
        );
      }
    }

    for (const problem of repeatedStructureIdentifiersOf(document)) {
      problems.push(problem);
    }

    for (const problem of externalMediaOf(document)) {
      problems.push(problem);
    }

    for (const problem of strictSubset(document, byPath)) {
      problems.push(problem);
    }

    for (const problem of typedValuesOf(document)) {
      problems.push(problem);
    }
  }

  const media = mediaOf(entries, named, documents);
  for (const problem of media.problems) {
    problems.push(problem);
  }

  if (Arr.isReadonlyArrayNonEmpty(problems)) {
    return yield* Effect.fail(problemsRefusalOf(problems));
  }

  if (media.held.length > 0) {
    return yield* Effect.die(
      new Error(
        `${media.held.join(", ")}: no document of the package, and its caller gave its bytes. Admission takes every entry but the manifest and the documents by its digest in the media store, so put its bytes there first and pass a media entry (heldEntriesOf)`,
      ),
    );
  }

  const usageDataRoots = new Map<string, string>();
  for (const document of documents) {
    for (const { kind, resolution } of fileReferencesOf(document)) {
      const entry = resolution.scope === "entry" ? byPath.get(resolution.path) : undefined;
      if (kind !== "qti-usagedata-ref" || entry === undefined || usageDataRoots.has(entry.path)) {
        continue;
      }

      if (entry.kind === "media") {
        for (const root of Option.toArray(entry.root)) {
          usageDataRoots.set(entry.path, root);
        }
      }
    }
  }

  return { documents, manifest, media: media.entries, usageDataRoots };
});

/**
 * The declarations whose values a `qti-value` writes: a response's correct and default value, and
 * an outcome's, a template's and a context's default value.
 */
const declarationKinds: ReadonlySet<string> = new Set([
  "qti-context-declaration",
  "qti-outcome-declaration",
  "qti-response-declaration",
  "qti-template-declaration",
]);

/**
 * The containers of a declaration's `qti-value`s.
 */
const valueContainers: ReadonlySet<string> = new Set(["qti-correct-response", "qti-default-value"]);

/**
 * An element's attribute as written, none when absent.
 *
 * @param element - The element.
 * @param name - The attribute's handle.
 * @returns Its lexical form.
 */
const writtenAttribute = (element: XdmElement<Composed>, name: string): Option.Option<string> =>
  Option.fromUndefinedOr(
    element.attributes.find((held) => held.name._tag === "closed" && held.name.handle === name)
      ?.lexical,
  );

/**
 * An element's element children of one kind, in order.
 *
 * @param element - The element.
 * @param kind - The kind.
 * @returns Them.
 */
const childrenOfKind = (
  element: XdmElement<Composed>,
  kind: string,
): readonly XdmElement<Composed>[] =>
  element.children.filter(
    (child): child is XdmElement<Composed> => child._tag === "element" && child.kind === kind,
  );

/**
 * A base type's name as a declaration writes it, collapsed, none where it names no base type (its
 * value domain's breach, the grammar's).
 *
 * @param element - The element that writes `base-type`.
 * @returns The base type.
 */
const baseTypeOf = (element: XdmElement<Composed>): Option.Option<BaseType> =>
  Option.flatMap(writtenAttribute(element, "base-type"), (written) =>
    Option.fromUndefinedOr(baseTypes.find((base) => base === collapsed(written))),
  );

/**
 * Hold a stored document's typed values to processing's lexical readers, the one law of what a
 * value of a base type is, which plate reads every value through (`readTypedText`,
 * of `@qti-pie/processing/lexical.ts`), so admission keeps no value plate
 * refuses:
 *
 * - "Typed value" (`typed-copy`): each `qti-value` of a declaration's `qti-default-value` is a value
 *   of the declaration's base type, or, in a record, of the base type the value writes. A file has
 *   no lexical form, so no default `qti-value` of a file declaration is admitted.
 *
 * A key's values, a response's `qti-correct-response` and its `qti-mapping`'s `map-key`s, are
 * admitted as written: admission takes every TimeBack item, and a key that cannot be graded is
 * refused where it is read, at the compile (QTI-service and QTICONVERT, 2026-12-11; HC-READINGS).
 *
 * - "Value cardinality" (`value-cardinality`): each `qti-value` of a record's correct or default
 *   value is a field, writing its `field-identifier` and its `base-type` (§8.17, §7.46), which
 *   plate reads each field by.
 *
 * A declaration other than a record's that writes no base type, or one outside the list, types
 * none of its values here: the grammar judges its `base-type`, and plate reads no value of it.
 *
 * @param document - The stored document's path and tree.
 * @param document.path - Its path.
 * @param document.tree - Its tree.
 * @returns Its breaches, in document order.
 */
const typedValuesOf = (document: {
  readonly path: string;
  readonly tree: XdmDocument<Composed>;
}): readonly Problem[] => {
  const problems: Problem[] = [];
  const judged = (
    read: LexicalRead,
    law: "Typed value",
    where: string,
    base: BaseType,
    text: string,
  ): void => {
    if (read.kind === "refused") {
      problems.push({
        detail: `${where} breaks "${law}": ${JSON.stringify(text)} is no value of base type ${base}${read.reason === "no-lexical-form" ? ", which a document writes no value of" : ""}. Write a value of the base type, or remove it`,
        entry: document.path,
        law: Option.some(law),
        rule: lawTable[law].rule,
      });
    }
  };
  walk(document.tree, ({ element, kind, path }) => {
    if (!declarationKinds.has(kind)) {
      return;
    }

    const record = Option.exists(
      writtenAttribute(element, "cardinality"),
      (cardinality) => collapsed(cardinality) === "record",
    );
    const declared = record ? Option.none<BaseType>() : baseTypeOf(element);
    for (const container of element.children) {
      if (container._tag !== "element" || !valueContainers.has(container.kind)) {
        continue;
      }

      for (const [index, value] of childrenOfKind(container, "qti-value").entries()) {
        const where = `${path}/${container.kind}/qti-value[${String(index)}]`;
        if (
          record &&
          (Option.isNone(writtenAttribute(value, "base-type")) ||
            Option.isNone(writtenAttribute(value, "field-identifier")))
        ) {
          problems.push({
            detail: `${where} breaks "Value cardinality": a record's value is a field, which writes its field-identifier and its base-type. Write both`,
            entry: document.path,
            law: Option.some("Value cardinality"),
            rule: lawTable["Value cardinality"].rule,
          });
        }

        const base = record ? baseTypeOf(value) : declared;
        if (Option.isSome(base) && container.kind !== "qti-correct-response") {
          const text = ownTextOf(value);
          judged(readTypedText(base.value, text), "Typed value", where, base.value, text);
        }
      }
    }
  });

  return problems;
};

/**
 * The elements of a test whose identifiers share one namespace (QTI 3.0.1 §4.2.1: "The identifier
 * of the section or item reference must be unique within the test and must not be the identifier
 * of any testPart"; §5.159.1, the same of a test part; §7.5.3, each section ref's its own).
 */
const structureKinds: ReadonlySet<string> = new Set([
  "qti-assessment-item-ref",
  "qti-assessment-section",
  "qti-assessment-section-ref",
  "qti-test-part",
]);

/**
 * Every identifier a test's part, section, section ref or item ref repeats ("Structure
 * identifier", reading `test-identifier-namespace`), compared collapsed: the database holds the
 * stored parts, sections and members to it (`TestIdentifier`), and admission every one of them,
 * the section refs and the item refs no member stores among them.
 *
 * @param document - The stored document.
 * @returns Its breaches, in document order, none for a document that is no test.
 */
const repeatedStructureIdentifiersOf = (document: AdmittedDocument): readonly Problem[] => {
  if (document.root !== "test") {
    return [];
  }

  const first = new Map<string, string>();
  const problems: Problem[] = [];
  walk(document.tree, ({ element, kind, path }) => {
    if (!structureKinds.has(kind)) {
      return;
    }

    for (const written of Option.toArray(attributeValueOf(element, "identifier"))) {
      const identifier = collapsed(written);
      const named = first.get(identifier);
      if (named === undefined) {
        first.set(identifier, path);
        continue;
      }

      problems.push({
        detail: `${path} names the identifier ${identifier}, which ${named} names already: each part, section, section ref and item ref of a test needs an identifier of its own (QTI 3.0.1 §4.2.1, §5.159.1). Rename one`,
        entry: document.path,
        law: Option.some("Structure identifier"),
        rule: "structure-identifier",
      });
    }
  });

  return problems;
};

/**
 * The attributes that name a medium a player loads, by `kind name`: an image's, a sound's or a
 * film's source (`img`, `audio`, `video`, `source` `src`, and `source` `srcset`), an object's
 * `data`, a film's `poster`, and a PCI's module and configuration paths. A hyperlink (`a` `href`)
 * is navigation, never a medium; a stimulus ref by `urn:timeback:stimulus:<identifier>` names a
 * document resolved by Timeback, and an adaptive engine ref's `href` an engine's identity
 * (`#qti/import/references.ts`), so neither is one.
 */
const mediaAttributes: ReadonlySet<string> = new Set([
  "audio src",
  "img src",
  "object data",
  "qti-interaction-module fallback-path",
  "qti-interaction-module primary-path",
  "qti-interaction-modules primary-configuration",
  "qti-interaction-modules secondary-configuration",
  "source src",
  "source srcset",
  "video poster",
  "video src",
]);

/**
 * A reference as written that leaves the package: one with a URI scheme (RFC 3986 §3.1) or a
 * leading `/`, which names a path of a host, never of the package.
 */
const outsideForm = regex("^(?:[A-Za-z][A-Za-z0-9+.-]*:|/)", "u");

/**
 * The media types the policy serves: each extension's (`extensionMediaTypes`) and each kinded
 * extension's types (`kindedMediaTypes`), the media an `object` may declare.
 */
const mediaTypesServed: ReadonlySet<string> = new Set<string>([
  ...Object.values(extensionMediaTypes),
  ...Object.keys(kindedMediaTypes),
]);

/**
 * An absolute `https` URI as written: its scheme and an authority.
 */
const httpsAddress = regex("^https://[^/?#\\s]+", "iu");

/**
 * Whether a reference is an embedded page's address, admitted as written: an `object`'s `data`
 * whose required `type` (the ASI XSD's ObjectDType, MimeTypeDType) declares a type the media policy
 * serves no medium as, such as `text/html`, outside a `qti-media-interaction`, whose `object` is
 * the medium the candidate plays (information model §5.92) whatever it declares, named by an
 * absolute `https` URI. Decided by the element, its parent and its declared type alone, never its
 * host (QTI-service, 2026-12-11, EMBEDDED-WEB-PAGE). An object of a media type, one in a media
 * interaction, and a page by `http`, protocol-relative or `data:` address stay media, held to the
 * package.
 *
 * @param reference - The reference.
 * @returns Whether it is an embedded page's https address.
 */
const isEmbeddedPage = (reference: FileReference): boolean =>
  reference.kind === "object" &&
  Option.exists(reference.name, (attribute) => attribute === "data") &&
  reference.parentKind !== "qti-media-interaction" &&
  Option.exists(
    reference.declared,
    (declared) =>
      !mediaTypesServed.has(collapsed(declared).split(";")[0]?.trim().toLowerCase() ?? ""),
  ) &&
  httpsAddress.test(collapsed(reference.written));

/**
 * Every medium a document names outside its package (`media-external`): each attribute of
 * {@link mediaAttributes} whose value, or `srcset` candidate, has a URI scheme or a leading `/`.
 * Every medium lives in the one bucket addressed by its SHA-256, which only a package's own entries
 * fill (Bjorn's media rule), so a converter fetches each such file into the package and names it
 * by its path.
 *
 * @param document - The stored document.
 * @returns Its breaches, in document order.
 */
const externalMediaOf = (document: AdmittedDocument): readonly Problem[] =>
  fileReferencesOf(document).flatMap((reference) =>
    Option.exists(reference.name, (attribute) =>
      mediaAttributes.has(`${reference.kind} ${attribute}`),
    ) &&
    outsideForm.test(reference.written) &&
    !isEmbeddedPage(reference)
      ? [
          ruled(
            document.path,
            "media-external",
            `its ${reference.kind}'s ${Option.getOrElse(reference.name, () => "")} names ${reference.written}, outside the package: every medium is an entry of its package, stored in the one bucket by its digest. Put the file in the package and name it by its path; an object that embeds a page declares the page's type and names it by its https address`,
          ),
        ]
      : [],
  );

/**
 * The attributes of a `qti-interaction-modules` that name a PCI's configuration (QTI 3.0.1 §5.77.1,
 * §5.77.2).
 */
const configurationNames: ReadonlySet<string> = new Set([
  "primary-configuration",
  "secondary-configuration",
]);

/**
 * The kind a configuration reference stands as among an entry's referencing kinds: an entry only
 * configurations name is served by `configurationMediaTypes`.
 */
const configurationReference = "pci-configuration";

/**
 * The entries a document's PCIs read as their implicit configurations: the defaults of
 * `@qti-pie/crust/pci.ts`, `modules/module_resolution.js` where some PCI's
 * `qti-interaction-modules` (or the PCI itself, holding none) names no `primary-configuration`, and
 * `modules/fallback_module_resolution.js` where one names no `secondary-configuration`
 * (implementation guide §3.7.12.1, §3.7.12.3), each once.
 *
 * @param document - The stored document.
 * @returns The configurations' paths, none where every PCI names its own.
 */
const implicitConfigurationsOf = (document: AdmittedDocument): readonly string[] => {
  const unnamed = new Set<string>();
  walk(document.tree, ({ element, kind }) => {
    if (kind !== "qti-portable-custom-interaction") {
      return;
    }

    const modules = element.children.find(
      (child): child is XdmElement<Composed> =>
        child._tag === "element" && child.kind === "qti-interaction-modules",
    );
    for (const name of ["primary-configuration", "secondary-configuration"]) {
      if (modules === undefined || Option.isNone(attributeValueOf(modules, name))) {
        unnamed.add(name);
      }
    }
  });

  return (
    [
      ["primary-configuration", defaultPrimaryConfiguration],
      ["secondary-configuration", defaultSecondaryConfiguration],
    ] as const
  ).flatMap(([name, configuration]) =>
    unnamed.has(name) ? Option.toArray(entryPathOf(configurationFileOf(configuration))) : [],
  );
};

/**
 * The types the policy serves a PCI's configuration as, by extension
 * (`configurationMediaTypes` of `#qti/qti/configuration-media-policy.ts`).
 */
const configurationTypes: ReadonlyMap<string, MediaType> = new Map(
  Object.entries(configurationMediaTypes),
);

/**
 * Whether an entry is one the player's media policy serves by its extension alone: an entry a
 * PCI's module or configuration names must be, since the frame loads it as served media.
 *
 * @param path - The entry's path.
 * @returns Whether the policy serves it.
 */
const servedByExtension = (path: string): boolean =>
  Object.hasOwn(extensionMediaTypes, extensionOf(path));

/**
 * The `use`s of a rubric block that shows a rubric version's text, one a form
 * (`@qti-pie/processing`'s `rubricForms`).
 */
const rubricTextUses: ReadonlySet<string> = new Set(rubricForms.map((form) => `ext:${form}`));

/**
 * An element's expanded name: a closed kind's, by the grammar's `ElementName`; a foreign
 * element's own.
 *
 * @param element - The element.
 * @returns Its name, none for a closed kind no name holds.
 */
const elementNameOf = (element: XdmElement<Composed>): Option.Option<ExpandedName> =>
  element._tag === "element"
    ? judgment.grammar.kinds.elementName.lookup({ kind: element.kind })
    : Option.some(element.name);

/**
 * Whether a child is a rubric block of a rubric text's use.
 *
 * @param child - The child.
 * @returns Whether it is.
 */
const isRubricTextBlock = (child: XdmChild<Composed>): child is XdmElement<Composed> =>
  child._tag !== "text" &&
  child._tag !== "ws" &&
  child._tag !== "comment" &&
  child._tag !== "pi" &&
  child._tag !== "entityRef" &&
  Option.exists(elementNameOf(child), ({ local }) => local === "qti-rubric-block") &&
  Option.exists(attributeValueOf(child, "use"), (use) => rubricTextUses.has(collapsed(use)));

/**
 * An element as the rubric text block law reads it (`@qti-pie/processing`'s
 * `rubricBlockMisfit`): its expanded name, each attribute's (`local`, or `{namespace}local`; an
 * open name, which no rubric text block may write, as its class), whether it declares a namespace,
 * and its content: character data with its value, and every other node as more.
 *
 * @param element - The element.
 * @returns It, so read.
 */
const rubricNodeOf = (
  element: XdmElement<Composed>,
): Extract<RubricNode, { readonly kind: "element" }> => {
  const name = Option.getOrElse(elementNameOf(element), () => ({ local: "", namespace: "" }));

  return {
    attributes: element.attributes.map(({ name: attribute }) => {
      if (attribute._tag !== "closed") {
        return `{open}${attribute._tag}`;
      }

      const { local, namespace } = handleNameOf(attribute.handle);

      return namespace === "" ? local : `{${namespace}}${local}`;
    }),
    children: element.children.map((child): RubricNode => {
      switch (child._tag) {
        case "text":
        case "ws": {
          return { kind: "text", value: child.value };
        }
        case "comment":
        case "entityRef":
        case "pi": {
          return { kind: "other" };
        }
        case "element":
        case "foreign-element":
        case "no-namespace-element":
        case "own-namespace-element": {
          return rubricNodeOf(child);
        }
      }
    }),
    declares: element.namespaces.length > 0,
    kind: "element",
    local: name.local,
    namespace: name.namespace,
  };
};

/**
 * Hold a stored document to the strict subset admission keeps beyond the grammar (design T,
 * "strict-subset census"), each refusal named by its rule:
 *
 * - `xi-include`: an `xi:include` element (0 of 3,474,331 TimeBack items hold one; a stored document
 *   is the document alone, so no include is performed). A namespace declaration of XInclude's
 *   namespace with no include is admitted.
 * - `digital-material-mime-type`: a `qti-digital-material` with no `mime-type` (0 refusals among
 *   TimeBack's items and the fixtures).
 * - PCI modules (reading `pci-module-locations`), each judged by the one resolution plate's frame
 *   host routes by (`@qti-pie/crust/pci.ts`), so a module is judged where it is admitted, never
 *   first where it is played: in an item, a `qti-portable-custom-interaction`'s configurations,
 *   each it writes or, absent, the guide's default (§3.7.12.1, §3.7.12.3), are read from the
 *   package (`MediaFile.configuration`); one it writes names a file of the package the player
 *   serves, and one the package holds is a module configuration (`pci-configuration-location`). Its
 *   entry `module` is a module it lists or a configuration's `paths` maps, "the name of an AMD
 *   module defined in the module resolution configuration" (§3.7.12.4) (`pci-entry-module`). Each
 *   module it names, lists or its configurations map has a location (`moduleLocationsOf`: its own
 *   `primary-path` and `fallback-path` where it writes either, else its configurations' `paths`),
 *   and every location it may select (each `primary-path` and `fallback-path` it writes, and every
 *   value its configurations' `paths` map) names a file of the package the media policy serves
 *   (`moduleFileOf`), not merely one, never an address outside it, an `https` one among them, since
 *   every executable comes from the package (`pci-module-location`). A PCI that names no entry
 *   loads every module it lists, as plate's frame does
 *   (`#plate/ui/portable-custom/frame-boot.ts`).
 * - `rubric-text-block`: a `qti-rubric-block` whose `use` is a rubric text's (`ext:criteria`,
 *   `ext:grading-prompt`) that shows more than its text or stands elsewhere than directly in an
 *   item's `qti-item-body` (`@qti-pie/processing`'s `rubricBlockMisfit`, the one law, which the
 *   compile reads too), so the text compared with its rubric version is all it shows.
 *
 * @param document - The document.
 * @param byPath - The package's entries, by path.
 * @returns Its breaches, in document order.
 */
const strictSubset = (
  document: AdmittedDocument,
  byPath: ReadonlyMap<string, PackageFile>,
): readonly Problem[] => {
  const configurationLocated = (value: string): boolean =>
    Option.exists(
      entryPathOf(configurationFileOf(value)),
      (target) => byPath.has(target) && configurationTypes.has(extensionOf(target)),
    );
  const located = (form: "module" | "package", value: string): boolean =>
    Option.exists(
      entryPathOf(form === "module" ? moduleFileOf(value) : configurationFileOf(value)),
      (target) => byPath.has(target) && servedByExtension(target),
    );
  const refusals: Problem[] = [];
  walk(document.tree, ({ element, kind, path }) => {
    for (const child of element.children) {
      if (isRubricTextBlock(child)) {
        const why = rubricBlockMisfit(
          rubricNodeOf(child),
          document.root === "item" && kind === "qti-item-body",
        );
        if (why !== undefined) {
          refusals.push(ruled(document.path, "rubric-text-block", `${path}: ${why}`));
        }
      }
    }

    if (kind === "xi:include") {
      refusals.push(
        ruled(
          document.path,
          "xi-include",
          `${path} is an xi:include: a stored document is the document alone. Write the included content in place`,
        ),
      );
    } else if (
      kind === "qti-digital-material" &&
      Option.isNone(attributeValueOf(element, "mime-type"))
    ) {
      refusals.push(
        ruled(
          document.path,
          "digital-material-mime-type",
          `${path} states no mime-type. State the material's MIME type`,
        ),
      );
    } else if (kind === "qti-portable-custom-interaction" && document.root === "item") {
      const modules = element.children.find(
        (child): child is XdmElement<Composed> =>
          child._tag === "element" && child.kind === "qti-interaction-modules",
      );
      const listed = (modules?.children ?? []).filter(
        (child): child is XdmElement<Composed> =>
          child._tag === "element" && child.kind === "qti-interaction-module",
      );
      const entry = Option.map(attributeValueOf(element, "module"), collapsed);
      const configurationsRead = (
        [
          ["primary-configuration", defaultPrimaryConfiguration],
          ["secondary-configuration", defaultSecondaryConfiguration],
        ] as const
      ).map(([name, fallback]) => {
        const written = Option.flatMap(Option.fromUndefinedOr(modules), (held) =>
          attributeValueOf(held, name),
        );
        const value = Option.getOrElse(written, () => fallback);
        const file = Option.flatMap(entryPathOf(configurationFileOf(value)), (target) =>
          Option.fromUndefinedOr(byPath.get(target)),
        );
        if (Option.isSome(written) && !located("package", value) && !configurationLocated(value)) {
          refusals.push(
            ruled(
              document.path,
              "pci-configuration-location",
              `${path}'s ${name} ${value} names no file of the package the player serves. Put the configuration in the package as a file the player serves, or remove it`,
            ),
          );
        }

        const configuration = Option.flatMap(file, (held) =>
          held.kind === "media" ? held.configuration : Option.none(),
        );
        if (Option.isSome(file) && Option.isNone(configuration)) {
          refusals.push(
            ruled(
              document.path,
              "pci-configuration-location",
              `${path}'s ${name} ${value} is no module configuration: a JSON object whose waitSeconds, where written, is a number of at least 0 and whose paths, where written, map each module name to its location (implementation guide §3.7.12.2). Write it so, or remove it`,
            ),
          );
        }

        return configuration;
      });
      const [primary = Option.none(), secondary = Option.none()] = configurationsRead;
      const ownOf = (held: XdmElement<Composed>) => ({
        fallbackPath: attributeValueOf(held, "fallback-path"),
        primaryPath: attributeValueOf(held, "primary-path"),
      });
      const listedIds = listed.map((held) =>
        collapsed(Option.getOrElse(attributeValueOf(held, "id"), () => "")),
      );
      const configuredIds = [primary, secondary].flatMap((configuration) =>
        Option.match(configuration, {
          onNone: () => [],
          onSome: ({ paths }) => Object.keys(paths ?? {}),
        }),
      );
      for (const configuration of [primary, secondary]) {
        for (const [id, value] of Object.entries(
          Option.getOrElse(
            Option.flatMap(configuration, ({ paths }) => Option.fromUndefinedOr(paths)),
            () => ({}),
          ),
        )) {
          if (!located("module", value)) {
            refusals.push(
              ruled(
                document.path,
                "pci-module-location",
                `${path}'s configuration maps module ${id} to ${value}, which names no file of the package the player serves. Put that .js file in the package, or map the module to one`,
              ),
            );
          }
        }
      }

      if (
        Option.isSome(entry) &&
        !listedIds.includes(entry.value) &&
        !configuredIds.includes(entry.value)
      ) {
        refusals.push(
          ruled(
            document.path,
            "pci-entry-module",
            `${path} names module ${entry.value}, which none of its qti-interaction-module ids is and no configuration's paths map. Name a module it lists or its configuration maps, or remove the module attribute`,
          ),
        );
      }

      for (const id of new Set([...Option.toArray(entry), ...listedIds, ...configuredIds])) {
        const own = Option.map(
          Option.fromUndefinedOr(listed.find((_, at) => listedIds[at] === id)),
          ownOf,
        );
        const locations = moduleLocationsOf(id, own, primary, secondary);
        const written = [
          ...Option.toArray(locations.primary),
          ...Option.toArray(locations.fallback),
        ];
        if (written.length === 0) {
          refusals.push(
            ruled(
              document.path,
              "pci-module-location",
              `${path}'s module ${id} has no location: neither its qti-interaction-module nor its configurations' paths name one. Name its .js file in the package by primary-path or fallback-path, or map it in a configuration's paths`,
            ),
          );
        }

        const ownWritten = Option.match(own, {
          onNone: () => [],
          onSome: ({ fallbackPath, primaryPath }) => [
            ...Option.toArray(primaryPath),
            ...Option.toArray(fallbackPath),
          ],
        });
        for (const value of ownWritten.filter((each) => !located("module", each))) {
          refusals.push(
            ruled(
              document.path,
              "pci-module-location",
              `${path}'s module ${id} may load from ${value}, which names no file of the package the player serves. Put that .js file in the package, a module hosted in the media store as its package path media/<sha256>.js, or remove the location`,
            ),
          );
        }
      }
    }
  });
  return refusals;
};

/**
 * The type the player's media policy serves each extension as, by the extension alone
 * (`extensionMediaTypes`).
 */
const servedTypes: ReadonlyMap<string, MediaType> = new Map(Object.entries(extensionMediaTypes));

/**
 * The extensions whose type the references that play them decide (`kindedMediaTypes`).
 */
const kindedExtensions: ReadonlySet<string> = new Set(Object.values(kindedMediaTypes));

/**
 * Each entry's extension, lower-cased: the characters after the last `.` of its last segment, none
 * where that segment holds no `.` past its first character (`.js` names no extension). The player's
 * media policy types an entry by it, and qti-history's publish names a munged media file's
 * `MediaFile.extension` by it, so the two never read one path apart.
 *
 * @param path - The entry's path.
 * @returns Its extension, `""` where it has none.
 */
export const extensionOf = (path: string): string => {
  const last = path.slice(path.lastIndexOf("/") + 1);
  const dot = last.lastIndexOf(".");

  return dot <= 0 ? "" : last.slice(dot + 1).toLowerCase();
};

/**
 * An entry path in the content-addressed form, `media/<64 lowercase hex>.<extension>`, in any
 * folder of the package: the hex its name states as the SHA-256 of its bytes.
 */
const digestNamed = regex("(?:^|/)media/(?<digest>[0-9a-f]{64})\\.[^/]+$", "u");

/**
 * The types a kinded extension's files are served as, by the kind of the element that plays them.
 */
const kindedByElement: ReadonlyMap<string, MediaType> = new Map([
  ["audio", "audio/webm"],
  ["video", "video/webm"],
]);

/**
 * Build every media entry: each entry that is neither the manifest nor a stored document, with its
 * digest and the type it is served as, refusing a referenced entry the policy does not serve
 * (`media-policy-type`) and a referenced kinded entry whose references fix no one kind
 * (`media-kind`), and an entry whose path names a digest, `media/<64 hex>.<ext>`, the one
 * content-addressed form, that is not the SHA-256 of its bytes, as the store took them
 * (`media-digest-name`: the digest the entry carries, which `heldEntriesOf` had the store compute
 * as it put the bytes, so no second read). An entry no document references is `withheld` where the
 * policy serves no type of its extension alone, a kinded one (`.webm`) among them: no player loads
 * it.
 *
 * @param entries - The package's entries.
 * @param named - The manifest's and the stored documents' paths.
 * @param documents - The stored documents, whose references fix what a media entry is played as.
 * @returns The media entries, in the entries' order, and the breaches of the policy.
 */
const mediaOf = (
  entries: readonly PackageFile[],
  named: ReadonlySet<string>,
  documents: readonly AdmittedDocument[],
): {
  readonly entries: readonly MediaEntry[];
  readonly held: readonly string[];
  readonly problems: readonly Problem[];
} => {
  const references = referencedMediaOf(documents);
  const out: MediaEntry[] = [];
  const held: string[] = [];
  const problems: Problem[] = [];
  for (const entry of entries) {
    if (named.has(entry.path)) {
      continue;
    }

    if (entry.kind !== "media") {
      held.push(entry.path);
      continue;
    }

    const stated = digestNamed.exec(entry.path)?.groups?.digest;
    if (stated !== undefined && stated !== entry.digest.toHex()) {
      problems.push(
        ruled(
          entry.path,
          "media-digest-name",
          `its name says its bytes' SHA-256 is ${stated}, and they hash to ${entry.digest.toHex()}. Name the file by the SHA-256 of its bytes, or put the bytes its name says`,
        ),
      );
    }

    const extension = extensionOf(entry.path);
    const referenced = references.get(entry.path);
    const configured = Option.filter(
      Option.fromUndefinedOr(configurationTypes.get(extension)),
      () =>
        referenced !== undefined &&
        [...referenced].every((kind) => kind === configurationReference),
    );
    const fixed = Option.getOrUndefined(
      Option.orElse(configured, () => Option.fromUndefinedOr(servedTypes.get(extension))),
    );
    let mediaType: MediaType;
    if (fixed !== undefined) {
      mediaType = fixed;
    } else if (kindedExtensions.has(extension) && referenced === undefined) {
      mediaType = "withheld";
    } else if (kindedExtensions.has(extension)) {
      const kinds = new Set(
        [...(referenced ?? [])].flatMap((kind) =>
          Option.toArray(Option.fromUndefinedOr(kindedByElement.get(kind))),
        ),
      );
      const [only, ...more] = kinds;
      if (only === undefined || more.length > 0) {
        problems.push(
          ruled(
            entry.path,
            "media-kind",
            `a .${extension} file is served as the kind its references play it as, and ${kinds.size === 0 ? "no audio or video element plays it" : "it is played both as audio and as video"}. Play it from one <audio> or one <video>, or keep a sound and a film in two files`,
          ),
        );
        continue;
      }

      mediaType = only;
    } else if (referenced === undefined) {
      mediaType = "withheld";
    } else {
      problems.push(
        ruled(
          entry.path,
          "media-policy-type",
          `a document references it and the player's media policy serves no file of the extension "${extension}". Convert it to a type the policy serves (${Object.keys(extensionMediaTypes).join(", ")}), or stop referencing it`,
        ),
      );
      continue;
    }

    out.push({ digest: entry.digest, mediaType, path: entry.path });
  }

  return { entries: out, held, problems };
};

/**
 * The entries the stored documents reference for a player, each with the kinds that play it: the
 * referencing element's kind (a `source` its parent's), and the top-level type a declared media
 * type names (a card file's `mime-type`, a `source`'s or an `object`'s `type`, `audio` or
 * `video`, the old "Media type declared"), by the grammar's reference census
 * (`ReferenceAttribute`), each resolved against its element's base. A file only the delivery
 * engine reads (an adaptive section's settings, usage data and metadata) is no player's reference:
 * it is stored, `withheld` where the policy serves no type of it, and never refused.
 *
 * @param documents - The stored documents.
 * @returns Each referenced entry's path with its referencing kinds.
 */
const referencedMediaOf = (
  documents: readonly AdmittedDocument[],
): ReadonlyMap<string, ReadonlySet<string>> => {
  const referenced = new Map<string, Set<string>>();
  for (const document of documents) {
    for (const reference of fileReferencesOf(document)) {
      if (reference.resolution.scope !== "entry" || !reference.served) {
        continue;
      }

      const kinds = referenced.get(reference.resolution.path) ?? new Set();
      kinds.add(
        reference.kind === "source"
          ? reference.parentKind
          : configurationNames.has(Option.getOrElse(reference.name, () => ""))
            ? configurationReference
            : reference.kind,
      );
      Option.map(reference.declared, (declared) => {
        const top = declared.trim().toLowerCase().split("/")[0];
        if (top === "audio" || top === "video") {
          kinds.add(top);
        }
      });
      referenced.set(reference.resolution.path, kinds);
    }

    for (const path of implicitConfigurationsOf(document)) {
      const kinds = referenced.get(path) ?? new Set();
      kinds.add(configurationReference);
      referenced.set(path, kinds);
    }
  }

  return referenced;
};

export { fileReferencesOf } from "#qti/import/references.ts";
import { fileReferencesOf } from "#qti/import/references.ts";
import type { FileReference } from "#qti/import/references.ts";

/**
 * Read the package at `location`, and admit it ({@link admitEntries}).
 *
 * @param location - The package's directory or `.zip` file.
 * @returns The package. Fails with `ImportRefused` naming the rule the reader, the container, the
 *   codec or a law refused it under, and with the platform's error when it cannot be read.
 */
export const readPackage = Effect.fn("import.readPackage")(function* readPackage(
  location: PackageLocation,
): Effect.fn.Return<
  QtiPackage,
  ImportRefused | MediaUnstored | PlatformError.PlatformError,
  FileSystem.FileSystem | MediaStore
> {
  const entries = yield* readEntries(location).pipe(
    Effect.catchTags({
      PackageReadError: (refused) => Effect.fail(containerRefusalOf(refused)),
      PackageTooLarge: (refused) => Effect.fail(containerRefusalOf(refused)),
      ZipRefusal: (refused) => Effect.fail(containerRefusalOf(refused)),
    }),
  );

  return yield* admitEntries(yield* heldEntriesOf(entries));
});

/**
 * A root's kind as the grammar names it, from its expanded name `{namespace}local`: the prefix the
 * namespace's kinds carry and the local name, `{namespace}local` itself for a namespace the
 * grammar holds no kinds of, which bears no resource type.
 */
const kindOfRoot = (expanded: string): string => {
  const close = expanded.indexOf("}");
  const namespace = expanded.slice(1, close);
  const local = expanded.slice(close + 1);
  const vocabulary = Object.values(vocabularyNamespaces).find(
    (held) => held.namespace === namespace,
  );

  return vocabulary === undefined ? expanded : `${vocabulary.prefix}${local}`;
};

/**
 * The paths of the entries a manifest names as documents admission reads whole: each resource of an
 * item's, a stimulus's or a test's type, at its href.
 *
 * @param manifest - The manifest, canonical.
 * @returns The paths.
 */
const documentPathsOf = (manifest: CanonicalDocument): ReadonlySet<string> =>
  new Set(
    resourcesOf(manifest.tree).flatMap((resource) =>
      rootsByType.has(resource.type) ? Option.toArray(resource.href) : [],
    ),
  );

/**
 * The extensions a PCI module configuration is written with: the guide's own `.js` (§3.7.12.1,
 * "module_resolution.js", a JSON document despite its name) and `.json`.
 */
const configurationExtensions: ReadonlySet<string> = new Set(["js", "json"]);

/**
 * Read an entry as a PCI module configuration (`configurationOf` of `@qti-pie/crust/pci.ts`), where
 * its extension is a configuration's and its bytes are UTF-8: a module file, no JSON object, reads
 * as none.
 *
 * @param entry - The entry, with its bytes.
 * @returns The configuration, none for any other file.
 */
const configurationEntryOf = (entry: HeldFile): Option.Option<PciConfiguration> =>
  configurationExtensions.has(extensionOf(entry.path))
    ? Option.flatMap(Result.getSuccess(Result.try(() => utf8.decode(entry.bytes))), configurationOf)
    : Option.none();

/**
 * A package's entries as admission takes them, from entries held whole ({@link HeldFile}, as
 * `readEntries` reads a directory or a ZIP): the manifest and each document its item, stimulus and
 * test resources name kept whole, and every other entry's bytes put in the media store, which
 * returns their digest, each a media entry (`MediaFile` of `#qti/package/read.ts`) with its XML
 * root where it is XML and its PCI module configuration where it is one. The one way a holder of
 * bytes (the command line, a test) gives admission a package: admission itself takes no media
 * bytes.
 *
 * @param held - The package's entries, with their bytes.
 * @returns The entries. Fails as the manifest's reader or codec refuses it, or as the store refuses
 *   a put.
 */
export const heldEntriesOf = Effect.fn("import.heldEntriesOf")(function* heldEntriesOf(
  held: readonly HeldFile[],
): Effect.fn.Return<readonly PackageFile[], ImportRefused | MediaUnstored, MediaStore> {
  const manifest = held.find(({ kind }) => kind === "manifest");
  const documents =
    manifest === undefined ? new Set<string>() : documentPathsOf(yield* canonicalOf(manifest));
  const store = yield* MediaStore;

  return yield* Effect.forEach(
    held,
    (entry): Effect.Effect<PackageFile, MediaUnstored> =>
      entry.kind === "manifest" || documents.has(entry.path)
        ? Effect.succeed(entry)
        : Effect.map(
            Effect.all([
              store.put(entry.bytes),
              extensionOf(entry.path) === "xml"
                ? Effect.map(Effect.option(readXml(entry.bytes)), (xml) =>
                    Option.map(xml, ({ root }) => `{${root.namespace}}${root.local}`),
                  )
                : Effect.succeed(Option.none<string>()),
            ]),
            ([digest, root]): PackageFile => ({
              configuration: configurationEntryOf(entry),
              digest,
              kind: "media",
              path: entry.path,
              root,
            }),
          ),
    { concurrency: availableParallelism() },
  );
});

/**
 * Admit a package whose entries its caller holds whole: {@link heldEntriesOf}, then
 * {@link admitEntries}.
 *
 * @param held - The package's entries, with their bytes.
 * @returns The package.
 */
export const admitHeldEntries = (held: readonly HeldFile[]) =>
  Effect.flatMap(heldEntriesOf(held), admitEntries);
