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
import { normalizedIn } from "#qti/grammar/domains.ts";
import type { WhiteSpaceClass } from "#qti/grammar/domains.ts";
import { attributeValueOf, ownTextOf, walk } from "#qti/grammar/judge.ts";
import { grammar } from "#qti/grammar/production.ts";
import { baseIn, documentBase, hrefTextOf, resolveIn } from "@qti-pie/crust/href.ts";
import { packageItemRefOf } from "#qti/import/href.ts";
import { configurationFileOf, moduleFileOf } from "@qti-pie/crust/pci.ts";
import { referenceAttributes } from "#qti/import/reference-attributes.ts";
import { srcsetUrlsOf } from "#qti/import/srcset.ts";
import type { HrefBase, HrefResolution } from "@qti-pie/crust/href.ts";
import type { PackageItemResolution } from "#qti/import/href.ts";
import type { Composed } from "#qti/model/composed.ts";
import type { XdmDocument } from "#qti/model/xdm.ts";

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
 * The test's facts carry its text (`AdaptiveSection.engine`, `#qti/import/extract-test.ts`).
 */
const identityRefKinds: ReadonlySet<string> = new Set(["qti-adaptive-engine-ref"]);

/**
 * An assessment test's item reference (QTI 3.0.1 §5.13), whose `href` may name an item of another
 * package by the scheme `qti-package:` (spec reading `package-item-ref`).
 */
const itemRefKind = "qti-assessment-item-ref";

/**
 * The census's form of each listed attribute, by its element's kind, then its name: a kind that
 * lists none has no entry, so its elements are passed over without reading an attribute.
 */
const censusForms: ReadonlyMap<string, ReadonlyMap<string, string>> = (() => {
  const forms = new Map<string, Map<string, string>>();
  for (const { form, kind, name } of referenceAttributes) {
    forms.getOrInsertComputed(kind, () => new Map()).set(name, form);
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
    const forms = censusForms.get(kind);
    const whiteSpace = textWhiteSpaces.get(kind);
    if (forms === undefined && whiteSpace === undefined) {
      return;
    }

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
      const form = forms?.get(name);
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
          form === "module"
            ? moduleFileOf(href)
            : form === "package"
              ? configurationFileOf(href)
              : resolveIn(href, base),
        ),
        value,
      );
    }

    if (whiteSpace !== undefined) {
      const text = normalizedIn(ownTextOf(element), whiteSpace);
      push(Option.none(), resolveIn(hrefTextOf(text), base), text);
    }
  });

  return references;
};
