/**
 * The package-media level, `QtiMedia`: what an application stacks over `Qti` with grizzle's
 * `schema.extend` to serve a package's files, and the one authority on which files it serves and
 * as what media type. The policy is the player's, closed relations the schema states and no
 * program writes: {@link MediaType}, each extension whose files are one type whatever names them
 * (`extensionMediaTypes`), and {@link KindedMediaType}, each extension whose type the reference
 * decides (`kindedMediaTypes`: `webm`, which holds sound alone or moving pictures), with the type
 * of each kind, audio or video.
 *
 * - **{@link ServedFile}**: each media file a document names, a reference, an image candidate of a
 *   `srcset` or a text reference resolved to a `Media` entry of the package, that the policy types,
 *   with its digest, which the application serves it under, and its media type, the one home of a
 *   file's served type: what an application sends as its `Content-Type`. A player is given exactly
 *   these files' addresses.
 * - **{@link WithheldFile}**: each media file a document names that the policy does not type, of an
 *   extension neither relation lists. The application stores it, as a `Media` row, and serves it to
 *   no player: the player renders the document without it.
 * - **{@link FileKind}**: each kind the references of a file of a kinded extension fix it as: a media
 *   element's `src` ({@link MediaElement}), a `source`'s `src` as its parent's kind, and a declared
 *   type ({@link DeclaredType}: a `source`'s or an `object`'s `type`, a card file's `mime-type`),
 *   as the kind of the type it names. A spoken card's recording, `mime-type="audio/webm"`, is
 *   audio, so `audio/webm`.
 *
 * **Its laws, the policy's, never QTI's.** A file of a kinded extension is served as the type of
 * one kind, or its package is refused, naming the file and the repair:
 *
 * - **Media kind fixed**: every entry of a kinded extension has a kind ({@link KindedFile} contained
 *   in {@link FileKind}); a `.webm` an `img`, an `a` or a calculator's file names alone, or nothing
 *   names, has no type a player could be served;
 * - **Media kind one**: no entry has two ({@link FileKind} keyed by its package and path), a `.webm`
 *   an `<audio>` and a `<video>` both play;
 * - **Media type declared**: a declared type of such a file is a type the policy serves its extension
 *   as ({@link KindedDeclaration} contained in {@link AgreedDeclaration}), so the type served
 *   agrees with every declaration.
 *
 * Every other file the level types or withholds and refuses nothing for: what follows holds of
 * every extension but a kinded one.
 *
 * **Why the level refuses no other package.** The QTI database imports packages, and the QTI 3.0
 * Conformance and Certification document asks an importer to tell valid content from invalid (§2.2,
 * "Importing systems must be able to differentiate between valid and invalid instances of QTI
 * content") and to meet a feature it does not support without failing (§3, "All QTI 3.0 certified
 * applications must be able to operate without failure when features beyond the minimum required
 * features are included in the content ... the applications must be able to ignore or remove the
 * unsupported data"; §4.4, "Applications that do not support specific features can leave the
 * exchangeable materials unaltered, but not implement the unsupported features"). Nothing there
 * lets a system refuse a valid package, and the information model types every address it holds as
 * an `xs:anyURI` or a `URLDType` with no restriction to the package's files (`FileHrefDType`,
 * `<xs:restriction base="xs:anyURI" />`, xsd:24100-24102), so the level's former laws refused valid
 * QTI and are gone, each replaced by what a player is given:
 *
 * - An address outside the package (a URL with a scheme, `data:` among them, an absolute or a network
 *   path), and a calculator's or a digital material's file there (information model §5.80.3, "This
 *   is the URI for the associated content file"): stored unresolved (`HrefScope` `external`), named
 *   by no {@link ServedFile}; the player fetches no address it is not given (plate drops a remote
 *   URL in every context it would fetch, `#plate/model/url.ts`);
 * - A file of an extension the policy does not list, a stylesheet, a lexicon or a spelling of a type
 *   the policy does not write: stored and withheld ({@link WithheldFile});
 * - A file no document names: stored, never served, since no document names it;
 * - A `style` that would fetch, foreign markup the XSD's `##other` wildcards admit, an extension of
 *   the loose LOM binding (QTI 3.0 Metadata §3.6: "it permits extensions"), a kept entity reference
 *   and a document type declaration's external identifier: stored as written, and rendered by no
 *   player, which writes no author style and no element or attribute its tables do not declare, and
 *   reads the document's rows, never its document type declaration's subsets.
 *
 * Invalid QTI is still refused, by `Qti`'s own laws: a path that resolves in the package and names
 * no file of it breaks File exists (IMS Content Packaging 1.2, InterchangePackage (d)), whatever
 * field names it.
 *
 * An extension is the text after the last `.` of the target's last segment, where that `.` is not
 * the segment's first character, as Node's `path.posix.extname` reads that segment
 * ({@link typedMedia}), so a path that ends with `/` has none; matched without regard to
 * ASCII case, since no specification gives an extension's case a meaning, so `photo.JPG` is served
 * under a policy that lists `jpg`. A media type may be listed under several extensions, `jpg` and
 * `jpeg` both `image/jpeg`. An extension is fixed or kinded, never both (`kindedOnly`, a type error
 * otherwise), so a file's type has one source.
 *
 * A level reaches the relations below it through a query (README, "Levels"): every relation of it
 * is derived, over `Qti`'s tables and the policy's, and the importer writes no row of them.
 *
 * @see {@link https://www.imsglobal.org/spec/qti/v3p0/conf | QTI 3.0 Conformance and Certification, §2.2, §3, §4.4}
 * @see {@link https://nodejs.org/api/path.html#pathextnamepath | Node.js, path.extname}
 */
import * as g from "@bjornpagen/grizzle";
import { Array as Arr, Record as Rec } from "effect";
import { AttributeName, NodeKind } from "#pantry/grammar/install.ts";
import { Attribute } from "#pantry/qti/attributes.ts";
import { kindedMediaTypes } from "#pantry/qti/kinded-media-policy.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { extensionMediaTypes } from "#pantry/qti/media-policy.ts";
import { Node } from "#pantry/qti/node.ts";
import { CandidatePath, Media, ReferencePath, TextReferencePath } from "#pantry/qti/package.ts";
import { Qti } from "#pantry/qti/schema.ts";

/**
 * A file extension's text as the policy writes it: lowercase ASCII letters and digits, without its
 * dot, as an entry's path writes it after its last `.` (`photo.jpg` is `jpg`). An entry's extension
 * is matched against it in ASCII lower case, so one row serves `photo.jpg` and `photo.JPG`.
 */
const MediaExtensionText = g.str.regex("^[a-z0-9]{1,127}$");

/**
 * The most bytes a media type holds, a type and a subtype a `/` apart, each a restricted name of at
 * most 127 characters, every one ASCII: what {@link MediaTypeName}'s pattern admits, and the bound
 * a text that names a media type is held to where it holds none of the pattern.
 *
 * @limitKind published
 * @owner RFC 6838 (IETF, Media Type Specifications and Registration Procedures)
 * @unit UTF-8 bytes
 * @scope one media type, a type and a subtype with no parameter
 * @constraint compile-time constant
 * @source https://www.rfc-editor.org/rfc/rfc6838#section-4.2
 * @quote restricted-name = restricted-name-first *126restricted-name-chars
 * @verified 2026-11-21
 */
export const mediaTypeBytes = 127 + 1 + 127;

/**
 * The media type a policy serves a file with, as an HTTP `Content-Type` names it: a type and a
 * subtype, each a restricted name (RFC 6838, §4.2), in lower case, the form the registry writes,
 * with no parameter, of at most {@link mediaTypeBytes}.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc6838#section-4.2 | RFC 6838, §4.2 Naming Requirements}
 */
const MediaTypeName = g.str.regex(
  "^[a-z0-9][a-z0-9!#$&^_.+-]{0,126}/[a-z0-9][a-z0-9!#$&^_.+-]{0,126}$",
);

/**
 * The `MediaExtension` roster, whose order means nothing: the extensions of
 * {@link extensionMediaTypes}, each of which fixes its files' type alone, the key of
 * {@link MediaType}.
 */
const MediaExtension = g.closed.unordered("MediaExtension", Rec.keys(extensionMediaTypes));

/**
 * {@link extensionMediaTypes} as a closed relation, one row per extension: the extension, its text
 * as a path writes it, `name`, and the media type every file of it is served as. The schema states
 * it, a migration alone changes it, and no program writes it, so a change of policy is a migration
 * that derives every package's served files again, and what a player is served is a function of
 * its package's own rows and the policy alone.
 */
export const MediaType = g.closed.relation(
  "MediaType",
  { extension: g.closedId(MediaExtension), name: MediaExtensionText, type: MediaTypeName },
  ["extension"],
  Arr.map(Rec.toEntries(extensionMediaTypes), ([extension, type]) => ({
    extension,
    name: extension,
    type,
  })),
);

/**
 * The kinds of media a reference fixes a file as, each a top-level media type (RFC 6838 §4.2.2,
 * `audio`, "audio data"; §4.2.5, `video`, "time-varying-picture image"): what HTML's two media
 * elements play (HTML, "The audio element: represents a sound or audio stream"; "The video
 * element: used for playing videos or movies, and audio files with captions").
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc6838#section-4.2 | RFC 6838, §4.2}
 * @see {@link https://html.spec.whatwg.org/multipage/media.html | HTML, media elements}
 */
const mediaKinds = ["audio", "video"] as const;

/**
 * A media kind.
 */
type MediaKindName = (typeof mediaKinds)[number];

/**
 * The `MediaKind` roster: {@link mediaKinds}.
 */
const MediaKind = g.closed.unordered("MediaKind", mediaKinds);

/**
 * An extension of {@link kindedMediaTypes}, held to be none of {@link extensionMediaTypes}: an
 * extension is fixed or kinded, never both, so a file's type has one source.
 *
 * @param extension - The extension.
 * @returns It, where it is no fixed extension; a type error otherwise.
 */
const kindedOnly = <E extends string>(
  extension: E extends keyof typeof extensionMediaTypes ? never : E,
): string => extension;

/**
 * The extensions of {@link kindedMediaTypes}, each once.
 */
const kindedExtensions = Arr.dedupe(
  Arr.map(Rec.values(kindedMediaTypes), (extension) => kindedOnly(extension)),
);

/**
 * The `KindedExtension` roster, whose order means nothing: the extensions whose files' type the
 * reference decides, the key of {@link KindedExtensionName}.
 */
const KindedExtension = g.closed.unordered("KindedExtension", kindedExtensions);

/**
 * Each kinded extension's text as a path writes it, keyed by the extension: what an entry's
 * extension, in ASCII lower case, is matched against.
 */
export const KindedExtensionName = g.closed.relation(
  "KindedExtensionName",
  { extension: g.closedId(KindedExtension), name: MediaExtensionText },
  ["extension"],
  Arr.map(kindedExtensions, (extension) => ({ extension, name: extension })),
);

/**
 * A kinded media type's kind, its top-level type.
 *
 * @param type - The media type, a key of {@link kindedMediaTypes}.
 * @returns Its kind.
 * @throws {Error} When its top-level type is no media kind: a defect of the policy's data.
 */
const kindOf = (type: string): MediaKindName => {
  const kind = mediaKinds.find((each) => type.startsWith(`${each}/`));
  if (kind === undefined) {
    throw new Error(
      `The kinded media policy lists ${type}, whose top-level type is no media kind (${mediaKinds.join(", ")}). List a type whose top-level type is one, or add the kind with the elements that fix it.`,
    );
  }

  return kind;
};

/**
 * {@link kindedMediaTypes} as a closed relation, keyed by the extension and the kind: the media
 * type a file of a kinded extension is served as where its references fix it as that kind. A
 * declared type agrees with a file exactly where it is the row's `type` at the file's extension.
 */
export const KindedMediaType = g.closed.relation(
  "KindedMediaType",
  {
    extension: g.closedId(KindedExtension),
    kind: g.closedId(MediaKind),
    type: MediaTypeName,
  },
  ["extension", "kind"],
  Arr.map(Rec.toEntries(kindedMediaTypes), ([type, extension]) => ({
    extension,
    kind: kindOf(type),
    type,
  })),
);

/**
 * The elements whose own reference fixes its file's kind, and the kind: HTML's two media elements,
 * by their `src` and by the `src` of a `source` child (HTML, "The source element": "allows authors
 * to specify multiple alternative media resources for media elements"), keyed by the element's
 * kind.
 *
 * @see {@link https://html.spec.whatwg.org/multipage/embedded-content.html#the-source-element | HTML, the source element}
 */
export const MediaElement = g.closed.relation(
  "MediaElement",
  { kind: g.closedId(NodeKind), media: g.closedId(MediaKind) },
  ["kind"],
  [
    { kind: "audio", media: "audio" },
    { kind: "video", media: "video" },
  ],
);

/**
 * The elements that declare the media type of the file they name, and the attribute that declares
 * it, keyed by the element's kind: a `source`'s `type` and an `object`'s `type` (QTI 3.0.1's XSD,
 * each a `MimeTypeDType`, `imsqti_asiv3p0p1_v1p0.xsd`:32021 and :29943; HTML, "the type of the
 * media resource"), and a card file's `mime-type` (information model §6.6, a required
 * `MimeTypeDType`, xsd:34262). A declaration of a file of a kinded extension fixes its kind, and
 * must be a type the policy serves that extension as (Media type declared).
 */
export const DeclaredType = g.closed.relation(
  "DeclaredType",
  { declaration: g.closedId(AttributeName), kind: g.closedId(NodeKind) },
  ["kind"],
  [
    { declaration: "type", kind: "source" },
    { declaration: "type", kind: "object" },
    { declaration: "mime-type", kind: "qti-file-href.card" },
  ],
);

/**
 * The policy's level over `Qti`: the closed relations the level's derived relations read, a level
 * of its own since a derived relation reads only the levels below its own. It states no law.
 */
export const QtiMediaPolicy = g.schema.extend(
  [Qti],
  "QtiMediaPolicy",
  [
    MediaExtension,
    MediaType,
    MediaKind,
    KindedExtension,
    KindedExtensionName,
    KindedMediaType,
    MediaElement,
    DeclaredType,
  ],
  [],
);

/**
 * Every media file each document names, by the document's place and the file's path, with the
 * digest the application serves it under: the target of each reference, image candidate and text
 * reference resolved in the package (`ReferencePath`, `CandidatePath`, `TextReferencePath`) that
 * is a `Media` entry. A target that is a document (an item ref's item, an include's target) is no
 * media file and names none here.
 */
const namedMedia = g
  .query(QtiMediaPolicy)
  .rule((r) => {
    const { package: pkg, path, target } = g.v(ReferencePath, "reference");
    const { digest } = g.v(Media, "media");

    return r
      .match(ReferencePath, { package: pkg, path, target })
      .match(Media, { digest, package: pkg, path: target })
      .find({ digest, package: pkg, path, target });
  })
  .rule((r) => {
    const { package: pkg, path, target } = g.v(CandidatePath, "candidate");
    const { digest } = g.v(Media, "media");

    return r
      .match(CandidatePath, { package: pkg, path, target })
      .match(Media, { digest, package: pkg, path: target })
      .find({ digest, package: pkg, path, target });
  })
  .rule((r) => {
    const { package: pkg, path, target } = g.v(TextReferencePath, "text");
    const { digest } = g.v(Media, "media");

    return r
      .match(TextReferencePath, { package: pkg, path, target })
      .match(Media, { digest, package: pkg, path: target })
      .find({ digest, package: pkg, path, target });
  });

/**
 * The one slash written ahead of an entry's path, so its last segment follows a slash.
 */
const Slash = g.str.regex("^/$");

/**
 * Every media entry of a package of a kinded extension ({@link KindedExtensionName}), with the
 * extension: its path split as {@link typedMedia}'s first rule splits it, the extension in ASCII
 * lower case the row's `name`.
 */
const kindedEntry = g.query(QtiMediaPolicy).rule((r) => {
  const { package: pkg, path } = g.v(Media, "media");
  const lastSlash = r.splitLast(g.Text.concat(g.Type.literal(Slash, "/"), path), "/");
  const { after: segment } = g.v(lastSlash, "segment");
  const lastDot = r.splitLast(segment, ".");
  const { after: extension, before: stem } = g.v(lastDot, "dot");
  const { extension: kinded, name } = g.v(KindedExtensionName, "policy");

  return r
    .match(Media, { package: pkg, path })
    .match(lastSlash, { after: segment })
    .match(lastDot, { after: extension, before: stem })
    .where(r.ne(stem, ""))
    .match(KindedExtensionName, { extension: kinded, name })
    .where(r.eq(name, g.Text.lowerAscii(extension)))
    .find({ extension: kinded, package: pkg, path });
});

/**
 * Each kind a reference fixes a file as, by the file's package and path, one row a kind:
 *
 * - A media element's `src` ({@link MediaElement}): `<audio src>` audio, `<video src>` video;
 * - A `source`'s `src`, as its parent media element's kind (HTML: a `source` "allows authors to
 *   specify multiple alternative media resources for media elements");
 * - A declared type ({@link DeclaredType}) on the element of a reference or a card file, as the kind
 *   of the {@link KindedMediaType} row whose type it names, in ASCII lower case (RFC 2045 §5.1:
 *   "matching of media type and subtype is ALWAYS case-insensitive").
 *
 * A file named by references of two kinds has two rows, which Media kind one refuses; a file named
 * by none of these has none, which Media kind fixed refuses where its extension is kinded.
 */
const kindWitness = g
  .query(QtiMediaPolicy)
  .rule((r) => {
    const { kind, package: pkg, target } = g.v(ReferencePath, "reference");
    const { media } = g.v(MediaElement, "element");

    return r
      .match(ReferencePath, { kind, name: "src", package: pkg, target })
      .match(MediaElement, { kind, media })
      .find({ kind: media, package: pkg, path: target });
  })
  .rule((r) => {
    const { package: pkg, path, start, target } = g.v(ReferencePath, "source");
    const { parentKind } = g.v(Node, "node");
    const { media } = g.v(MediaElement, "element");

    return r
      .match(ReferencePath, { kind: "source", name: "src", package: pkg, path, start, target })
      .match(Node, { package: pkg, parentKind, path, start })
      .match(MediaElement, { kind: parentKind, media })
      .find({ kind: media, package: pkg, path: target });
  })
  .rule((r) => {
    const { kind: element, package: pkg, path, start, target } = g.v(ReferencePath, "declared");
    const { declaration } = g.v(DeclaredType, "declaring");
    const { value } = g.v(Attribute, "declaration");
    const { kind, type } = g.v(KindedMediaType, "policy");

    return r
      .match(ReferencePath, { kind: element, package: pkg, path, start, target })
      .match(DeclaredType, { declaration, kind: element })
      .match(Attribute, { name: declaration, package: pkg, path, start, value })
      .match(KindedMediaType, { kind, type })
      .where(r.eq(type, g.Text.lowerAscii(value)))
      .find({ kind, package: pkg, path: target });
  })
  .rule((r) => {
    const { kind: element, package: pkg, path, start, target } = g.v(TextReferencePath, "declared");
    const { declaration } = g.v(DeclaredType, "declaring");
    const { value } = g.v(Attribute, "declaration");
    const { kind, type } = g.v(KindedMediaType, "policy");

    return r
      .match(TextReferencePath, { kind: element, package: pkg, path, start, target })
      .match(DeclaredType, { declaration, kind: element })
      .match(Attribute, { name: declaration, package: pkg, path, start, value })
      .match(KindedMediaType, { kind, type })
      .where(r.eq(type, g.Text.lowerAscii(value)))
      .find({ kind, package: pkg, path: target });
  });

/**
 * Every media entry of a package the policy types, with the media type a player is served it as,
 * the one home of a file's served type:
 *
 * - An entry of an extension a {@link MediaType} row lists, as that row's type: its path, rooted with
 *   a `/`, split at its last `/` into its last segment, which is split at its last `.` into a stem
 *   and an extension, neither empty, as Node's `path.posix.extname` reads an extension; the
 *   extension in ASCII lower case is the row's `name`, one equality. A path that holds no `.` in
 *   its last segment, one whose last segment begins with its only `.` or ends with a `.`, has none
 *   and no row;
 * - An entry of a kinded extension ({@link kindedEntry}), as the {@link KindedMediaType} row of its
 *   extension and the kind its references fix ({@link kindWitness}), which the level's laws hold to
 *   be exactly one.
 *
 * @see {@link https://nodejs.org/api/path.html#pathextnamepath | Node.js, path.extname}
 */
const typedMedia = g
  .query(QtiMediaPolicy)
  .rule((r) => {
    const { package: pkg, path } = g.v(Media, "media");
    const lastSlash = r.splitLast(g.Text.concat(g.Type.literal(Slash, "/"), path), "/");
    const { after: segment } = g.v(lastSlash, "segment");
    const lastDot = r.splitLast(segment, ".");
    const { after: extension, before: stem } = g.v(lastDot, "dot");
    const { name, type } = g.v(MediaType, "policy");

    return r
      .match(Media, { package: pkg, path })
      .match(lastSlash, { after: segment })
      .match(lastDot, { after: extension, before: stem })
      .where(r.ne(stem, ""))
      .match(MediaType, { name, type })
      .where(r.eq(name, g.Text.lowerAscii(extension)))
      .find({ package: pkg, path, type });
  })
  .rule((r) => {
    const { extension, package: pkg, path } = g.v(kindedEntry, "kinded");
    const { kind } = g.v(kindWitness, "witness");
    const { type } = g.v(KindedMediaType, "policy");

    return r
      .match(kindedEntry, { extension, package: pkg, path })
      .match(kindWitness, { kind, package: pkg, path })
      .match(KindedMediaType, { extension, kind, type })
      .find({ package: pkg, path, type });
  });

/**
 * Each media file a document names that the application serves, by the document's place and the
 * file's path, with the digest it serves it under and its media type: every named media file
 * ({@link namedMedia}) the policy types ({@link typedMedia}). A player is given these files'
 * addresses and no other, and an application serves each with this `type` as its `Content-Type`.
 */
export const ServedFile = g.derived(
  "ServedFile",
  g.query(QtiMediaPolicy).rule((r) => {
    const { digest, package: pkg, path, target } = g.v(namedMedia, "named");
    const { type } = g.v(typedMedia, "typed");

    return r
      .match(namedMedia, { digest, package: pkg, path, target })
      .match(typedMedia, { package: pkg, path: target, type })
      .find({ digest, package: pkg, path, target, type });
  }),
);

/**
 * Each media file a document names that the application withholds, by the document's place and the
 * file's path: every named media file ({@link namedMedia}) the policy does not type, of an
 * extension neither {@link MediaType} nor {@link KindedExtensionName} lists (a file of a kinded
 * extension is typed, or its package refused under Media kind fixed). It is stored and never
 * served, and a player renders the document without it, as QTI 3.0 Conformance §3 asks of a
 * feature an application does not support ("ignore or remove the unsupported data").
 */
export const WithheldFile = g.derived(
  "WithheldFile",
  g.query(QtiMediaPolicy).rule((r) => {
    const { package: pkg, path, target } = g.v(namedMedia, "named");

    return r
      .match(namedMedia, { package: pkg, path, target })
      .where(r.not(typedMedia, { package: pkg, path: target }))
      .find({ package: pkg, path, target });
  }),
);

/**
 * Each media entry of a kinded extension, by its package and path: every file whose type its
 * references decide, each of which Media kind fixed holds to a {@link FileKind}.
 */
export const KindedFile = g.derived(
  "KindedFile",
  g.query(QtiMediaPolicy).rule((r) => {
    const { package: pkg, path } = g.v(kindedEntry, "kinded");

    return r.match(kindedEntry, { package: pkg, path }).find({ package: pkg, path });
  }),
);

/**
 * Each kind the references of a media entry of a kinded extension fix it as, by its package and
 * path ({@link kindWitness}): one row a kind, which Media kind one holds to one an entry.
 */
export const FileKind = g.derived(
  "FileKind",
  g.query(QtiMediaPolicy).rule((r) => {
    const { package: pkg, path } = g.v(kindedEntry, "kinded");
    const { kind } = g.v(kindWitness, "witness");

    return r
      .match(kindedEntry, { package: pkg, path })
      .match(kindWitness, { kind, package: pkg, path })
      .find({ kind, package: pkg, path });
  }),
);

/**
 * Each element that declares the type of a file of a kinded extension ({@link DeclaredType}), by
 * its place and the file's path: a reference's element or a card file. Media type declared holds
 * each to an {@link AgreedDeclaration}.
 */
export const KindedDeclaration = g.derived(
  "KindedDeclaration",
  g
    .query(QtiMediaPolicy)
    .rule((r) => {
      const { kind, package: pkg, path, start, target } = g.v(ReferencePath, "declared");
      const { declaration } = g.v(DeclaredType, "declaring");

      return r
        .match(ReferencePath, { kind, package: pkg, path, start, target })
        .match(DeclaredType, { declaration, kind })
        .match(Attribute, { name: declaration, package: pkg, path, start })
        .match(kindedEntry, { package: pkg, path: target })
        .find({ package: pkg, path, start, target });
    })
    .rule((r) => {
      const { kind, package: pkg, path, start, target } = g.v(TextReferencePath, "declared");
      const { declaration } = g.v(DeclaredType, "declaring");

      return r
        .match(TextReferencePath, { kind, package: pkg, path, start, target })
        .match(DeclaredType, { declaration, kind })
        .match(Attribute, { name: declaration, package: pkg, path, start })
        .match(kindedEntry, { package: pkg, path: target })
        .find({ package: pkg, path, start, target });
    }),
);

/**
 * Each {@link KindedDeclaration} whose declared type, in ASCII lower case, is a type the policy
 * serves the file's extension as ({@link KindedMediaType}), by the element's place and the file's
 * path.
 */
export const AgreedDeclaration = g.derived(
  "AgreedDeclaration",
  g
    .query(QtiMediaPolicy)
    .rule((r) => {
      const { kind: element, package: pkg, path, start, target } = g.v(ReferencePath, "declared");
      const { declaration } = g.v(DeclaredType, "declaring");
      const { value } = g.v(Attribute, "declaration");
      const { extension } = g.v(kindedEntry, "kinded");
      const { type } = g.v(KindedMediaType, "policy");

      return r
        .match(ReferencePath, { kind: element, package: pkg, path, start, target })
        .match(DeclaredType, { declaration, kind: element })
        .match(Attribute, { name: declaration, package: pkg, path, start, value })
        .match(kindedEntry, { extension, package: pkg, path: target })
        .match(KindedMediaType, { extension, type })
        .where(r.eq(type, g.Text.lowerAscii(value)))
        .find({ package: pkg, path, start, target });
    })
    .rule((r) => {
      const {
        kind: element,
        package: pkg,
        path,
        start,
        target,
      } = g.v(TextReferencePath, "declared");
      const { declaration } = g.v(DeclaredType, "declaring");
      const { value } = g.v(Attribute, "declaration");
      const { extension } = g.v(kindedEntry, "kinded");
      const { type } = g.v(KindedMediaType, "policy");

      return r
        .match(TextReferencePath, { kind: element, package: pkg, path, start, target })
        .match(DeclaredType, { declaration, kind: element })
        .match(Attribute, { name: declaration, package: pkg, path, start, value })
        .match(kindedEntry, { extension, package: pkg, path: target })
        .match(KindedMediaType, { extension, type })
        .where(r.eq(type, g.Text.lowerAscii(value)))
        .find({ package: pkg, path, start, target });
    }),
);

/**
 * The level's laws by name, the module's header giving each.
 */
export const mediaLawsByName = {
  "Media kind fixed": declared("Media kind fixed", [
    g.contained(g.on(KindedFile, "package", "path"), g.on(FileKind, "package", "path")),
  ]),
  "Media kind one": declared("Media kind one", [g.key(g.on(FileKind, "package", "path"))]),
  "Media type declared": declared("Media type declared", [
    g.contained(
      g.on(KindedDeclaration, "package", "path", "start", "target"),
      g.on(AgreedDeclaration, "package", "path", "start", "target"),
    ),
  ]),
} as const;

/**
 * The package-media level over {@link QtiMediaPolicy}: {@link ServedFile} and {@link WithheldFile},
 * the kinds of each file of a kinded extension, and the laws that fix each such file's kind. An
 * application lists it, or a level of its own over it, in its grizzle installations' `schemas`, so
 * the installation holds `Qti`, the policy and these relations.
 */
export const QtiMedia = g.schema.extend(
  [QtiMediaPolicy],
  "QtiMedia",
  [ServedFile, WithheldFile, KindedFile, FileKind, KindedDeclaration, AgreedDeclaration],
  Object.values(mediaLawsByName).flat(),
);
