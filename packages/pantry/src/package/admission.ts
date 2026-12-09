/**
 * An admission package: a document written as a package of its own, so the database judges it
 * alone. The package holds the document at its own path, every file it names as the import
 * resolves its references (its `ReferencePath`, `TextReferencePath` and `CandidatePath` rows),
 * copied from the document's own package where that holds it and a placeholder of the file's kind
 * where it does not, and the manifest that lists them; so a document is judged by the laws over it,
 * never refused for a test or a document it sits beside. The admission run (`scripts/admit.ts`)
 * and qti-pie's specimen database suite write documents so, and specimen's floor its floor package
 * (`tools/specimen-floor.ts`); the judging is `#pantry/test/admission.ts`'s.
 *
 * A placeholder knows nothing of the file it stands for but its kind: an XML file a document names
 * and its package lacks is a stimulus. So a document whose `xi:include` names a fragment is
 * admitted with the fragment beside it where its href resolves, as pantry's `valid/response.xml`
 * names `shared-rules.xml`, kept beside it in `valid/`.
 *
 * @module
 */
import { Effect, FileSystem, Option, Path } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { vocabularyFacets } from "#pantry/grammar/facets.ts";
import { fragmentType } from "#pantry/grammar/include.ts";
import { readProgram } from "#pantry/import/program.ts";
import { StoredName } from "#pantry/qti/limits.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * The QTI 3.0.1 ASI namespace, the namespace of every root an admission package lists.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * Escape a value for an XML attribute written between double quotes: `&`, `<`, `>` and `"` as
 * entity references, and each tab, line feed and carriage return as a character reference, which
 * attribute-value normalization leaves alone where it turns a literal one into a space (XML 1.0
 * §3.3.3), so the parser reads back exactly the value written.
 *
 * @param value - The value.
 * @returns The attribute's text.
 */
const attributeText = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("\t", "&#9;")
    .replaceAll("\n", "&#10;")
    .replaceAll("\r", "&#13;");

/**
 * The resource type the content-packaging profile lists a document of each ASI root under: the ASI
 * vocabulary's package roots (`#pantry/grammar/facets.ts`), each root's first. A root the schema
 * types more than one way (a `qti-response-processing`, both `imsqti_rptemplate_xmlv3p0` and
 * `imsqti_resprocessing_xmlv3p0`) is admitted under either, so the first is taken.
 */
const rootTypes: ReadonlyMap<string, string> = new Map(
  vocabularyFacets.asi.package.roots.toReversed().map(({ root, type }) => [root, type]),
);

/**
 * The resource type of an item, which the main resource of a package is listed under where its
 * document has no ASI root to name its own.
 */
const itemType = "imsqti_item_xmlv3p0";

/**
 * The root element of a document in the ASI namespace, as crust's reader reads it.
 *
 * @param bytes The document's bytes.
 * @returns Its root's local name; none for a document that does not read, or whose root is in
 *   another namespace.
 */
export const asiRootOf = (bytes: Uint8Array): Effect.Effect<Option.Option<string>> =>
  Effect.match(readXml(bytes), {
    onFailure: () => Option.none(),
    onSuccess: ({ root }) => (root.namespace === asi ? Option.some(root.local) : Option.none()),
  });

/**
 * The resource type a document is listed under, by its ASI root: its package root's type, or, for
 * any other ASI root, an included fragment's (`fragmentType`).
 *
 * @param bytes The document's bytes.
 * @returns Its resource type; none for a document of another namespace, which is listed as a file.
 */
const resourceTypeOf = (bytes: Uint8Array): Effect.Effect<Option.Option<string>> =>
  Effect.map(
    asiRootOf(bytes),
    Option.map((local) => rootTypes.get(local) ?? fragmentType),
  );

/**
 * Encode a text as UTF-8.
 *
 * @param text The text.
 * @returns Its bytes.
 */
const encode = (text: string): Uint8Array => new TextEncoder().encode(text);

/**
 * A manifest's listing of one file of a resource.
 *
 * @param file The file's path.
 * @returns The `file` element.
 */
const fileOf = (file: string): string => `<file href="${attributeText(file)}"/>`;

/**
 * A one-pixel PNG, the placeholder of a picture no package holds.
 */
const png = Uint8Array.from(
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==",
    "base64",
  ),
);

/**
 * The placeholder of a file no package holds, by its extension: a picture of its kind, an empty
 * SVG, a stimulus, and one line of text for any other.
 *
 * @param file The file's path.
 * @returns The placeholder's bytes.
 */
const placeholderOf = (file: string): Uint8Array => {
  switch (file.slice(file.lastIndexOf(".") + 1).toLowerCase()) {
    case "png":
    case "gif":
    case "jpg":
    case "jpeg": {
      return png;
    }
    case "svg": {
      return encode('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>');
    }
    case "xml": {
      return encode(
        `<qti-assessment-stimulus xmlns="${asi}" identifier="stimulus" title="stimulus"><qti-stimulus-body><p>stimulus</p></qti-stimulus-body></qti-assessment-stimulus>`,
      );
    }
    default: {
      return encode("\n");
    }
  }
};

/**
 * One file of a package being written: its path and its bytes.
 */
interface Entry {
  readonly bytes: Uint8Array;
  readonly file: string;
}

/**
 * A document of a package being written, listed as a resource of its own under its type.
 */
interface DocumentEntry extends Entry {
  readonly type: string;
}

/**
 * Write a package's entries and the manifest that lists them: each of its documents as a resource
 * of its own, the first carrying every plain file, each later one a dependency of the first.
 *
 * @param out The package's folder.
 * @param documents The package's documents, each a resource of its own, in order.
 * @param plain The package's plain files, which the first document's resource lists.
 */
const writeEntries = Effect.fn("admission.entries")(function* writeEntries(
  out: string,
  documents: readonly [DocumentEntry, ...DocumentEntry[]],
  plain: readonly Entry[],
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const [main, ...rest] = documents;
  const resources = [
    `<resource identifier="R0" type="${attributeText(main.type)}" href="${attributeText(main.file)}">${[main, ...plain].map(({ file }) => fileOf(file)).join("")}${rest.map((_, index) => `<dependency identifierref="R${String(index + 1)}"/>`).join("")}</resource>`,
    ...rest.map(
      ({ file, type }, index) =>
        `<resource identifier="R${String(index + 1)}" type="${attributeText(type)}" href="${attributeText(file)}">${fileOf(file)}</resource>`,
    ),
  ];
  const manifest = `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M">
  <metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata>
  <organizations/>
  <resources>${resources.join("")}</resources>
</manifest>
`;

  yield* fs.remove(out, { force: true, recursive: true });
  yield* Effect.forEach(
    [{ bytes: encode(manifest), file: "imsmanifest.xml" }, ...documents, ...plain],
    ({ bytes, file }) =>
      Effect.andThen(
        fs.makeDirectory(path.dirname(path.join(out, file)), { recursive: true }),
        fs.writeFile(path.join(out, file), bytes),
      ),
    { discard: true },
  );
});

/**
 * One document to admit alone: its path in its package, its bytes, and the folder its package's
 * files are read from, none where the files it names are placeholders.
 */
export interface AdmissionDocument {
  readonly at: string;
  readonly bytes: Uint8Array;
  readonly folder: Option.Option<string>;
}

/**
 * Write a package of several documents, each a resource of its own, as an admission package is
 * written ({@link writeAdmissionPackage}): every document at its own path, then, round by round,
 * every file the package's documents name as the import resolves their references (the targets of
 * `readProgram`'s `ReferencePath`, `TextReferencePath` and `CandidatePath` rows), each copied from
 * its document's own package where that holds it
 * and a placeholder of its kind where it does not, until the documents name no file the package
 * lacks. Specimen's floor package, the floor's cases the lab plays through the database, is
 * written so.
 *
 * @param out The folder the package is written to.
 * @param candidates The documents, each at a path of its own.
 */
export const writePackageOf = Effect.fn("admission.packageOf")(function* writePackageOf(
  out: string,
  candidates: readonly [AdmissionDocument, ...AdmissionDocument[]],
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const [first, ...others] = yield* Effect.forEach(candidates, (candidate) =>
    Effect.map(resourceTypeOf(candidate.bytes), (type) => ({
      bytes: candidate.bytes,
      file: candidate.at,
      type,
    })),
  );
  /**
   * The first candidate is the package's main resource, an item where its root names no type of
   * its own; a later one whose root names none is a plain file of the main resource.
   */
  const main: DocumentEntry = { ...first, type: Option.getOrElse(first.type, () => itemType) };
  const folders = candidates.flatMap(({ folder }) => Option.toArray(folder));
  const entryOf = Effect.fnUntraced(function* entryOf(file: string) {
    let held = Option.none<Uint8Array>();
    for (const folder of folders) {
      if (Option.isNone(held)) {
        held = yield* Effect.option(fs.readFile(path.join(folder, file)));
      }
    }
    const bytes = Option.getOrElse(held, () => placeholderOf(file));

    return { bytes, file, type: yield* resourceTypeOf(bytes) };
  });
  const documents: DocumentEntry[] = [];
  const plain: Entry[] = [];
  const add = (entry: Entry & { readonly type: Option.Option<string> }): void => {
    Option.match(entry.type, {
      onNone: () => {
        plain.push({ bytes: entry.bytes, file: entry.file });
      },
      onSome: (type) => {
        documents.push({ bytes: entry.bytes, file: entry.file, type });
      },
    });
  };
  others.forEach(add);
  for (let more = true; more;) {
    yield* writeEntries(out, [main, ...documents], plain);

    const listed = new Set([main, ...documents, ...plain].map(({ file }) => file));
    const read = yield* Effect.option(
      readProgram(PackageLocation.Directory({ path: out }), StoredName.make("admission")),
    );
    const missing = Option.match(read, {
      onNone: (): readonly string[] => [],
      onSome: ({ inputs }): readonly string[] => [
        ...new Set(
          [
            ...inputs.ReferencePath.values(),
            ...inputs.TextReferencePath.values(),
            ...inputs.CandidatePath.values(),
          ]
            .map(({ target }) => target)
            .filter((file) => !listed.has(file)),
        ),
      ],
    });
    const added = yield* Effect.forEach(missing, (file) => entryOf(file));

    more = added.length > 0;
    added.forEach(add);
  }
});

/**
 * Write one document's admission package: its document, then, round by round, every file the
 * package's documents name as the import resolves their references (the targets of its
 * `ReferencePath`, `TextReferencePath` and `CandidatePath` rows), each copied from the candidate's
 * own package where it holds the file and a
 * placeholder of its kind where it does not, until the documents name no file the package lacks
 * ({@link writePackageOf} of the one document).
 *
 * @param out The folder the package is written to.
 * @param candidate The document.
 */
export const writeAdmissionPackage = (out: string, candidate: AdmissionDocument) =>
  writePackageOf(out, [candidate]);

