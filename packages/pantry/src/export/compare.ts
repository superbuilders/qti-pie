/**
 * The comparison of an export with the source package it was made from (fin.md D6): every entry
 * the import read, by path, against the entry the export wrote at that path.
 *
 * An entry's bytes are compared first, and byte equality is reported as `byte-identical`. Where the
 * bytes differ, the entry is held to canonical equality: an entry that is well-formed XML on both
 * sides is equal when its Canonical XML 1.0 forms, comments kept, are (`canonical-equal`), which is
 * what an export of a stored canonical text promises where its source was NFC text; an entry that
 * is not XML on either side has its bytes as its canonical form, so it differs. The source and the
 * export are each a set of entries keyed by path ({@link Entries}), so an entry only the export
 * writes differs too.
 */
import { Array as Arr, Effect, Option } from "effect";
import type { FileSystem, PlatformError } from "effect";
import { readEntries } from "#pantry/package/read.ts";
import type { PackageLocation, PackageReadError } from "#pantry/package/read.ts";
import type { PackageTooLarge, ZipEntry, ZipRefusal } from "#pantry/package/zip.ts";
import { canonicalize } from "@qti-pie/crust/canonical.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import type { CanonicalLine, Difference, Outcome } from "#pantry/export/outcome.ts";
import { manifestPath } from "#pantry/vocab/terms/package.ts";

/**
 * The comparison of an export with its source: one outcome per path of the source, in the order
 * the source lists its paths, then one per path only the export writes, in the export's order.
 */
export type Report = readonly { path: string; outcome: Outcome }[];

/**
 * A package's entries, a set keyed by path: each path's bytes, listed in the order they were read,
 * which carries no meaning (IMS Content Packaging gives none to a zip's order, and the database
 * keeps none). A path is the key of a package's entries, so neither side of a comparison holds one
 * twice: the export writes one entry per stored document, media entry and manifest, each keyed by
 * package and path (`#pantry/qti/package.ts`), a directory holds one file at a path, and a zip that
 * holds two entries with one name is refused before it is read (`#pantry/package/zip.ts`).
 */
export type Entries = ReadonlyMap<string, Uint8Array>;

/**
 * Key a package's entries by path, as {@link Entries} holds them.
 *
 * @param entries - The entries, each path once.
 * @returns Each path's bytes, listed in the order the entries are.
 */
export const byPath = (entries: readonly ZipEntry[]): Entries =>
  new Map(entries.map(({ bytes, path }) => [path, bytes]));

/**
 * What can stop a comparison of two packages: a package with no manifest at its root or an entry
 * outside it, a zip the container rules refuse, or the file system.
 */
type CompareError = PackageReadError | PackageTooLarge | ZipRefusal | PlatformError.PlatformError;

/**
 * Find the first offset at which two byte strings differ.
 *
 * @param left - One byte string.
 * @param right - The other.
 * @returns The first index where they differ, the shorter length when one is a prefix of the
 *   other, or none when they are equal.
 */
const firstDifference = (left: Uint8Array, right: Uint8Array): Option.Option<number> => {
  const shared = Math.min(left.length, right.length);

  for (let offset = 0; offset < shared; offset += 1) {
    if (left[offset] !== right[offset]) {
      return Option.some(offset);
    }
  }

  return left.length === right.length ? Option.none() : Option.some(shared);
};

/**
 * Locate where two canonical forms first differ: the byte offset, and the first line of each that
 * differs, or `Ended` for a form with no such line.
 *
 * @param source - The source's canonical form.
 * @param exported - The export's canonical form.
 * @param offset - The first differing byte offset.
 * @returns The difference.
 */
const canonicalDifference = (
  source: Uint8Array,
  exported: Uint8Array,
  offset: number,
): Difference => {
  const decoder = new TextDecoder();
  const left = decoder.decode(source).split("\n");
  const right = decoder.decode(exported).split("\n");
  const line = left.findIndex((text, index) => text !== right[index]);
  const at = line === -1 ? left.length : line;
  const lineOf = (lines: readonly string[]): typeof CanonicalLine.Type =>
    Option.match(Arr.get(lines, at), {
      onNone: () => ({ _tag: "Ended" }),
      onSome: (text) => ({ _tag: "Line", text }),
    });

  return {
    _tag: "canonical",
    export: lineOf(right),
    line: at + 1,
    offset,
    source: lineOf(left),
  };
};

/**
 * Canonicalize an entry when it is well-formed XML.
 *
 * An entry crust's reader refuses, for its charset, its prolog, an entity reference or its
 * well-formedness, is no XML document, and none is its canonical form. A tree crust's reader built
 * holds only characters XML allows, and a document pantry admitted declares no relative namespace
 * URI, which Canonical XML 1.0 cannot canonicalize (§2.1), since "Namespace name" refuses one at
 * import (`NamespaceUri`, `#pantry/qti/chardata.ts`). So canonicalization's refusal of a source the
 * import stored, or of its export, is a defect.
 *
 * @param bytes - The entry's bytes.
 * @returns Its Canonical XML 1.0 form with comments, or none for bytes that are not an XML
 *   document.
 * @see {@link https://www.w3.org/TR/xml-c14n/ | Canonical XML 1.0}
 */
const canonicalOf = (bytes: Uint8Array) =>
  Effect.option(
    Effect.flatMap(readXml(bytes), (document) =>
      Effect.orDie(Effect.fromResult(canonicalize(document))),
    ),
  );

/**
 * Compare one entry the source and the export both hold.
 *
 * @param source - The bytes the import read.
 * @param exported - The bytes the export wrote.
 * @returns `byte-identical` for equal bytes; otherwise `canonical-equal` or a `canonical` difference
 *   when both are XML documents, `export-not-well-formed` when only the source is one, and a
 *   `bytes` difference when the source is none.
 */
const compareEntry = Effect.fnUntraced(function* compareEntry(
  source: Uint8Array,
  exported: Uint8Array,
): Effect.fn.Return<Outcome> {
  const offset = firstDifference(source, exported);
  if (Option.isNone(offset)) {
    return { kind: "byte-identical" };
  }

  const sourceForm = yield* canonicalOf(source);
  if (Option.isNone(sourceForm)) {
    return { difference: { _tag: "bytes", offset: offset.value }, kind: "differs" };
  }

  const exportForm = yield* canonicalOf(exported);
  if (Option.isNone(exportForm)) {
    return {
      difference: { _tag: "export-not-well-formed", offset: offset.value },
      kind: "differs",
    };
  }

  const [left, right] = [sourceForm.value, exportForm.value];

  return Option.match(firstDifference(left, right), {
    onNone: (): Outcome => ({ kind: "canonical-equal" }),
    onSome: (canonical): Outcome => ({
      difference: canonicalDifference(left, right, canonical),
      kind: "differs",
    }),
  });
});

/**
 * Compare an export with the source package it was made from.
 *
 * Each path of the source is looked up in the export: a path the export lacks is `missing`, and
 * any other is compared by {@link compareEntry}. Then each path only the export writes is `extra`,
 * so the report is one outcome per path.
 *
 * @param source - The entries the import read, by path.
 * @param exported - The entries the export wrote, in the order it wrote them.
 * @returns One outcome per path, the source's paths first.
 */
export const compareSource = Effect.fn("compare.compareSource")(function* compareSource(
  source: Entries,
  exported: Entries,
): Effect.fn.Return<Report> {
  const report: { path: string; outcome: Outcome }[] = [];
  for (const [path, bytes] of source) {
    const counterpart = exported.get(path);
    const outcome: Outcome =
      counterpart === undefined
        ? { difference: { _tag: "missing" }, kind: "differs" }
        : yield* compareEntry(bytes, counterpart);
    report.push({ outcome, path });
  }

  for (const path of exported.keys()) {
    if (!source.has(path)) {
      report.push({ outcome: { difference: { _tag: "extra" }, kind: "differs" }, path });
    }
  }

  yield* Effect.annotateCurrentSpan({
    differing: report.filter(({ outcome }) => outcome.kind === "differs").length,
    entries: report.length,
  });

  return report;
});

/**
 * Compare an export with the package it was made from, each a directory or a zip.
 *
 * Both sides are read whole by `readEntries`, so a directory and a zip of the same files compare
 * alike, and the export's entries are compared with the source's by {@link compareSource}.
 *
 * @param source - The source package.
 * @param exported - The export.
 * @returns One outcome per path; or a `PackageReadError` when either side has no manifest at its
 *   root, a `ZipRefusal`, or the file system's error.
 */
export const comparePackage = Effect.fn("compare.comparePackage")(function* comparePackage(
  source: PackageLocation,
  exported: PackageLocation,
): Effect.fn.Return<Report, CompareError, FileSystem.FileSystem> {
  yield* Effect.annotateCurrentSpan({ exportDir: exported.path, sourceDir: source.path });

  return yield* compareSource(
    byPath(yield* readEntries(source)),
    byPath(yield* readEntries(exported)),
  );
});

/**
 * Say where an entry differs, the one place a {@link Difference} is put in words.
 *
 * @param difference - The difference.
 * @returns The words after `differs at `.
 */
const whereOf = (difference: Difference): string => {
  const lineText = (line: typeof CanonicalLine.Type): string =>
    line._tag === "Line" ? JSON.stringify(line.text) : "ends";

  switch (difference._tag) {
    case "missing":
    case "extra":
      return difference._tag;
    case "bytes":
      return `byte ${String(difference.offset)}`;
    case "export-not-well-formed":
      return `byte ${String(difference.offset)}: the export is not well-formed XML`;
    case "canonical":
      return `byte ${String(difference.offset)}, line ${String(difference.line)}: source ${lineText(difference.source)}, export ${lineText(difference.export)}`;
  }
};

/**
 * Render a report as text: a line `<path>: <kind>[ at <where>]` for each path, then `all equal`
 * or `<n> differ`.
 *
 * @param report - The report to render.
 * @returns The lines joined by line feeds, with no trailing line feed.
 */
export const renderReport = (report: Report): string => {
  const lines = report.map(({ outcome, path }) =>
    outcome.kind === "differs"
      ? `${path}: differs at ${whereOf(outcome.difference)}`
      : `${path}: ${outcome.kind}`,
  );
  const differing = report.filter(({ outcome }) => outcome.kind === "differs").length;
  return [...lines, differing === 0 ? "all equal" : `${String(differing)} differ`].join("\n");
};

/**
 * The entries a round trip compares: every one, but the manifest of a one-document package, which
 * design T stores none of and derives on export from what it stores (`derivedManifestOf` of
 * `#pantry/export/package.ts`), so it is compared by nothing but the entries it lists.
 *
 * @param documents - How many documents the package stores.
 * @param entries - The source's or the export's entries.
 * @returns The entries compared.
 */
export const comparedEntriesOf = <Entry extends { readonly path: string }>(
  documents: number,
  entries: readonly Entry[],
): readonly Entry[] =>
  documents === 1 ? entries.filter(({ path }) => path !== manifestPath) : entries;
