/**
 * The files a stored document names: every attribute the grammar's reference census lists
 * (`ReferenceAttribute`, spec reading `file-references`) and every element whose text is a
 * reference (`textReferenceKinds`), each resolved against its element's base, the document's own
 * path or the `xml:base` in scope (readings `href-resolution` and `pci-module-locations`).
 *
 * Admission reads them to hold each referenced entry to the media policy, and the extractor writes
 * each one that names an entry as a `MediaReference` row.
 *
 * @module
 */
import { Option } from "effect";
import { normalizedIn } from "#pantry/grammar/domains.ts";
import type { WhiteSpaceClass } from "#pantry/grammar/domains.ts";
import { attributeValueOf, ownTextOf, walk } from "#pantry/grammar/judge.ts";
import { grammar } from "#pantry/grammar/production.ts";
import {
  baseIn,
  documentBase,
  hrefTextOf,
  packageItemRefOf,
  resolveFromRoot,
  resolveIn,
} from "#pantry/import/href.ts";
import type { HrefBase, HrefResolution, PackageItemResolution } from "#pantry/import/href.ts";
import type { Composed } from "#pantry/model/composed.ts";
import type { XdmDocument } from "#pantry/model/xdm.ts";

/**
 * One file reference of a document: the element that holds it, its preorder position and its
 * parent's kind, the attribute that names it (none for an element's text), and its resolution.
 */
export interface FileReference {
  /**
   * The media type the referencing element declares of the file, as written: a card file's
   * `mime-type` (`qti-file-href`), a `source`'s or an `object`'s `type` (QTI 3.0.1 MimeTypeDType,
   * information model §6.6); none where it declares none.
   */
  readonly declared: Option.Option<string>;
  readonly kind: string;
  readonly name: Option.Option<string>;
  readonly parentKind: string;
  readonly resolution: HrefResolution | PackageItemResolution;
  /**
   * Whether a player is served the file: false for the files only the delivery engine reads, an
   * adaptive section's settings, usage data and metadata (QTI 3.0.1 §5.3.2–4), which the ledger
   * sends to the CAT engine and no browser loads.
   */
  readonly served: boolean;
  readonly start: bigint;
  /**
   * The reference as the document writes it, before resolution: the attribute's value, one
   * `srcset` candidate's URL, or a text-reference element's text.
   */
  readonly written: string;
}

/**
 * The refs of an adaptive section whose files only the delivery engine reads (QTI 3.0.1 §5.3.2–4):
 * its settings, usage data and metadata, which the ledger sends to the CAT engine.
 */
const engineRefKinds: ReadonlySet<string> = new Set([
  "qti-adaptive-settings-ref",
  "qti-metadata-ref",
  "qti-usagedata-ref",
]);

/**
 * The adaptive engine's reference (QTI 3.0.1 §5.1, CAT 1.0): its `href` is the engine's identity,
 * which the registry compares as text with its roster of engines (reading `cat-engine-ref`) and
 * sends to no browser, and it may name no entry of the package, so it is no file reference at all:
 * neither the media policy nor File exists reads it, and no `MediaReference` row is written of it.
 * The test's facts carry its text (`AdaptiveSection.engine`, `#pantry/import/extract-test.ts`).
 */
const identityRefKinds: ReadonlySet<string> = new Set(["qti-adaptive-engine-ref"]);

/**
 * An assessment test's item reference (QTI 3.0.1 §5.13), whose `href` may name an item of another
 * package by the scheme `qti-package:` (spec reading `package-item-ref`).
 */
const itemRefKind = "qti-assessment-item-ref";

/**
 * The census's form of each listed attribute, by `kind name`.
 */
const censusForms: ReadonlyMap<string, string> = (() => {
  const forms = new Map<string, string>();
  for (const { form, kind, name } of grammar.references.referenceAttribute.rows) {
    forms.set(`${kind} ${name}`, form);
  }

  return forms;
})();

/**
 * The whitespace class each text-reference kind's text is read in.
 */
const textWhiteSpaces: ReadonlyMap<string, WhiteSpaceClass> = new Map(
  grammar.textReferenceKinds.map(({ kind, whiteSpace }) => [kind, whiteSpace] as const),
);

/**
 * HTML's ASCII whitespace, what "parse a srcset attribute" skips and splits at.
 */
const isSpace = (character: string | undefined): boolean =>
  character === "\t" ||
  character === "\n" ||
  character === "\f" ||
  character === "\r" ||
  character === " ";

/**
 * The URLs of a `srcset`'s image candidates, as HTML's "parse a srcset attribute" reads them
 * (HTML Standard, §4.8.4.3.10): skip whitespace and commas; collect a run of non-whitespace
 * characters, its trailing commas given back; then skip its descriptors up to the first comma
 * outside parentheses. A candidate's URL alone names a file (spec reading `source-attributes`).
 *
 * @param value - The `srcset` as written.
 * @returns Its candidates' URLs, in order.
 */
export const srcsetUrlsOf = (value: string): readonly string[] => {
  const urls: string[] = [];
  let at = 0;
  while (at < value.length) {
    while (at < value.length && (isSpace(value[at]) || value[at] === ",")) {
      at += 1;
    }

    if (at >= value.length) {
      break;
    }

    const from = at;
    while (at < value.length && !isSpace(value[at])) {
      at += 1;
    }

    let end = at;
    while (end > from && value[end - 1] === ",") {
      end -= 1;
    }

    const url = value.slice(from, end);
    if (end < at) {
      urls.push(url);
      continue;
    }

    urls.push(url);
    let inParens = false;
    while (at < value.length) {
      const character = value[at];
      if (character === "(") {
        inParens = true;
      } else if (character === ")") {
        inParens = false;
      } else if (character === "," && !inParens) {
        at += 1;
        break;
      }

      at += 1;
    }
  }

  return urls;
};

/**
 * Each tree's file references, read once per tree and path: admission and the extractor read them
 * several times.
 */
const referencesCache = new WeakMap<
  XdmDocument<Composed>,
  { readonly path: string; readonly references: readonly FileReference[] }
>();

/**
 * Read a document's file references, in document order: each listed attribute's value resolved as
 * its form says (`uri` against its element's base, `package` and `module` against the package's
 * root, `srcset` by each candidate's URL), an item ref's `qti-package:` href as the item of the
 * package it names, and each text-reference element's text in its class.
 *
 * @param document - The document's tree and path.
 * @param document.path - Its path in its package.
 * @param document.tree - Its tree.
 * @returns Its references.
 */
export const fileReferencesOf = (document: {
  readonly path: string;
  readonly tree: XdmDocument<Composed>;
}): readonly FileReference[] => {
  const held = referencesCache.get(document.tree);
  if (held !== undefined && held.path === document.path) {
    return held.references;
  }

  const references: FileReference[] = [];
  referencesCache.set(document.tree, { path: document.path, references });
  const bases = new Map<string, HrefBase>();
  const root = documentBase(document.path);

  walk(document.tree, ({ element, kind, parentKind, path, start }) => {
    if (identityRefKinds.has(kind)) {
      return;
    }

    const parent = bases.get(path.slice(0, path.lastIndexOf("/"))) ?? root;
    const base = Option.match(attributeValueOf(element, "xml:base"), {
      onNone: () => parent,
      onSome: (value) => baseIn(hrefTextOf(value), parent),
    });
    bases.set(path, base);
    const declared = Option.orElse(attributeValueOf(element, "mime-type"), () =>
      kind === "source" || kind === "object" ? attributeValueOf(element, "type") : Option.none(),
    );
    const served = !engineRefKinds.has(kind);
    const push = (
      name: Option.Option<string>,
      resolution: FileReference["resolution"],
      written: string,
    ) => references.push({ declared, kind, name, parentKind, resolution, served, start, written });

    for (const attribute of element.attributes) {
      if (attribute.name._tag !== "closed") {
        continue;
      }

      const name = attribute.name.handle;
      const form = censusForms.get(`${kind} ${name}`);
      if (form === undefined) {
        continue;
      }

      const value = Option.getOrElse(attributeValueOf(element, name), () => attribute.lexical);
      if (form === "srcset") {
        for (const url of srcsetUrlsOf(value)) {
          push(Option.some(name), resolveIn(url, base), url);
        }

        continue;
      }

      const href = hrefTextOf(value);
      const packaged =
        kind === itemRefKind && name === "href" ? packageItemRefOf(href) : Option.none();
      push(
        Option.some(name),
        Option.getOrElse(packaged, (): FileReference["resolution"] =>
          form === "module" || form === "package"
            ? resolveFromRoot(form, href)
            : resolveIn(href, base),
        ),
        value,
      );
    }

    const whiteSpace = textWhiteSpaces.get(kind);
    if (whiteSpace !== undefined) {
      const text = normalizedIn(ownTextOf(element), whiteSpace);
      push(Option.none(), resolveIn(hrefTextOf(text), base), text);
    }
  });

  return references;
};
