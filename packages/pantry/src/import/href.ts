/**
 * The one resolver of an href the importer has (readings `href-resolution` and `file-references`):
 * an href's value read in its attribute's whitespace class, its path merged with its base, the
 * `xml:base` in scope or its document's own path, its dot segments removed, and each segment
 * percent-decoded (RFC 3986, §2.1, §5.2 and §6.2.2.2); a PCI module's and a `qti-package:` item
 * ref's own forms beside it. The law oracle's own resolver (`#pantry/test/resolution.ts`) is the
 * differential that holds this one to RFC 3986.
 *
 * @module
 * @see {@link https://www.rfc-editor.org/rfc/rfc3986#section-5.2 | RFC 3986, §5.2}
 */
import type * as g from "@bjornpagen/grizzle";
import { regex } from "arkregex";
import { resolveWithin } from "@bjornpagen/grizzle-text/uri";
import { Option, Result } from "effect";
import { nameOfHex } from "#pantry/qti/limits.ts";
import { manifestPath } from "#pantry/vocab/terms/package.ts";

/**
 * Read the text an href resolves from: its value, as its attribute's type reads it (XML Schema
 * Part 2, §4.3.6; `Attribute.value`, `valueAt` of `#pantry/import/names.ts`) or as a text census
 * element's class reads its text, with the XML whitespace around it set aside. The value is already
 * read in its class; the trim is no second class but HTML's reading of a URL attribute's value as
 * "a valid URL potentially surrounded by spaces" (HTML, "URLs"), which the `replace`-class URL
 * attributes (`URLDType`, an `xs:normalizedString`; HTML's `src` and `poster`) and the
 * `preserve`-class `object@data` (`xs:string`) may hold around the URL. On an `xs:anyURI` (every
 * QTI `href` and `xml:base`), whose `collapse` leaves no whitespace at either end, it does nothing.
 *
 * @param value - The href's value.
 * @returns It, with no tab, line feed, carriage return or space at either end.
 */
export const hrefTextOf = (value: string): string =>
  value.replace(regex("^[\t\n\r ]+", "u"), "").replace(regex("[\t\n\r ]+$", "u"), "");

/**
 * Why the importer reads no name from an href, each a stated limit of the representation, refused
 * under "Href form" (reading `href-resolution`), never under a law of QTI or Content Packaging:
 *
 * - `percent`: a `%` that starts no percent-encoding (`a%zz.png`, a `%` at the end). RFC 3986, §2.1,
 *   gives such a `%` no octet, so the path names nothing; the URL Standard keeps it as written, as
 *   a validation error. An `xs:anyURI`'s value domain refuses it first.
 * - `octets`: percent-encoded octets that spell no UTF-8 (`%FF`, `%C3` alone). XLink's escaping
 *   writes a name's characters as their UTF-8 octets (RFC 3986, §2.5), and an entry's path is
 *   Unicode text, so the octets name no entry this representation can compare: the file they name
 *   depends on the archive's own name encoding (a zip without its UTF-8 flag names in code page
 *   437).
 * - `separator`: a segment that decodes to a `/` or U+0000 (`a%2Fb.png`, `%00`). An encoded `/` is
 *   data within its segment (RFC 3986, §2.2), naming a file whose name holds `/`, and a resolved
 *   path is one text whose segments are separated by `/`, so it cannot hold that segment apart;
 *   PostgreSQL text holds no U+0000.
 * - `backslash`: a `\` in the path. XLink's escaping makes it the name's octet `%5C`, and the URL
 *   Standard reads it as `/` in a URL of a special scheme, so the two sources an href answers to
 *   name different files by it.
 * - `control`: a tab, line feed or carriage return the attribute's type preserves inside the path
 *   (`object@data`, an `xs:string`). XLink's escaping makes it a name's octet, and the URL Standard
 *   removes it from the URL.
 * - `colon`: a `:` in the first segment of a path with no scheme (`1:a.png`). RFC 3986, §4.2, makes
 *   it no relative reference ("would be mistaken for a scheme name"), and the URL Standard reads it
 *   as a path.
 * - `package`: an item ref's `href` of the scheme `qti-package:` (spec reading `package-item-ref`)
 *   that names no item of a package this representation can name: no `/` after the package's name,
 *   a name that decodes to no `PackageName` (an NCName, `#pantry/qti/limits.ts`), or a path after
 *   it that is empty, starts with `/`, has a scheme or climbs above that package's root
 *   ({@link packageItemRefOf}).
 *
 * A `srcset` meets these limits by each image candidate's URL, which the importer resolves as one
 * href (`srcsetCandidatesOf` of `#pantry/import/pieces.ts`).
 */
export type Limit =
  | "backslash"
  | "colon"
  | "control"
  | "octets"
  | "package"
  | "percent"
  | "separator";

/**
 * How an href resolves, the `HrefScope` its row holds (`#pantry/qti/package.ts`): in the
 * package, to the entry path it names; outside it; to its own document; or not at all, under a
 * {@link Limit}.
 */
export type HrefResolution =
  | { readonly path: string; readonly scope: "entry" }
  | { readonly scope: "document" | "external" }
  | { readonly limit: Limit; readonly scope: "unresolved" };

/**
 * The base an element's hrefs resolve against (RFC 3986, §5.1; `xml:base`, xml.xsd: "provides a
 * URI to be used as the base for interpreting any relative URIs in the scope of the element on
 * which it appears; its value is inherited"): a path in the package, as its segments in their
 * written form, the last its file's name or empty for a directory; a location outside the package;
 * or a base the importer reads no path from, under its {@link Limit}.
 */
export type HrefBase =
  | { readonly _tag: "package"; readonly segments: readonly string[] }
  | { readonly _tag: "external" }
  | { readonly _tag: "unresolved"; readonly limit: Limit };

/**
 * A URI's scheme at the start of an href (RFC 3986, §3.1): `ALPHA *( ALPHA / DIGIT / "+" / "-" /
 * "." ) ":"`.
 */
const schemeStart = regex("^[A-Za-z][A-Za-z0-9+.-]*:", "u");

/**
 * A `%` that starts no percent-encoding, `"%" HEXDIG HEXDIG` (RFC 3986, §2.1).
 */
const strayPercent = regex("%(?![0-9A-Fa-f]{2})", "u");

/**
 * A segment made of dots alone, each written as `.` or as its percent-encoding `%2E`, an
 * unreserved character, which RFC 3986, §2.3 and §6.2.2.2, reads as the character itself.
 */
const dotsOnly = regex("^(?:\\.|%2[Ee])+$", "u");

/**
 * Write an entry path's segment, a name, in the written form a base's segments are held in, a
 * URI's path segment (RFC 3986, §3.3): each `%` as `%25`, and each `?` and `#`, which an entry's
 * name may hold and a URI reads as its query's and its fragment's start, as `%3F` and `%23`, so
 * that decoding the segment gives the name back.
 *
 * @param name - The segment, as the entry's path holds it.
 * @returns Its written form.
 */
const writtenNameOf = (name: string): string =>
  name.replaceAll("%", "%25").replaceAll("?", "%3F").replaceAll("#", "%23");

/**
 * The base of a document's hrefs where no `xml:base` is in scope: the document's own path in the
 * package (RFC 3986, §5.1.3, the URI it was retrieved from), the manifest's directory being the
 * package root.
 *
 * @param path - The document's path, an entry's.
 * @returns Its base.
 */
export const documentBase = (path: string): HrefBase => ({
  _tag: "package",
  segments: path.split("/").map(writtenNameOf),
});

/**
 * A segment made of dots alone written as RFC 3986's dot segment, each `%2E` as the `.` it encodes
 * (§2.3 and §6.2.2.2 read an unreserved character's encoding as the character itself), so that
 * resolution removes it as `.` or `..`; any other segment as written.
 *
 * @param segment - The segment, written.
 * @returns The segment, its dots decoded where it is made of dots alone.
 */
const dotsDecodedOf = (segment: string): string =>
  dotsOnly.test(segment) ? segment.replaceAll(regex("%2[Ee]", "gu"), ".") : segment;

/**
 * The package's root as the absolute URI a reference is resolved against (RFC 3986, §5.1): a scheme
 * no href is read under, since an href with a scheme is external before it is resolved, and an
 * empty authority, so the package root is its path's root, as `file:///` roots a file system, and
 * a base whose first segment is empty is still a path, never an authority.
 */
const packageUri = "package:///";

/**
 * Name the limit a written path meets before it is merged, if any: a stray `%`, a backslash, a
 * tab, line feed or carriage return, or a `:` in its first segment.
 *
 * @param path - The path piece of an href with no scheme.
 * @returns The limit, or none.
 */
const writtenLimitOf = (path: string): Limit | undefined => {
  if (strayPercent.test(path)) {
    return "percent";
  }

  if (path.includes("\\")) {
    return "backslash";
  }

  if (regex("[\t\n\r]", "u").test(path)) {
    return "control";
  }

  return regex("^[^/]*:", "u").test(path) ? "colon" : undefined;
};

/**
 * What an href's path comes to against a base before any segment is decoded.
 */
type Step =
  | { readonly _tag: "document" }
  | { readonly _tag: "external" }
  | { readonly _tag: "unresolved"; readonly limit: Limit }
  | { readonly _tag: "segments"; readonly segments: readonly string[] };

/**
 * Read the path piece of an href (reading `href-resolution`): up to its first `?` or `#`, where its
 * query or fragment starts (RFC 3986, §3.3).
 *
 * @param value - The href's value.
 * @returns Its path.
 */
export const hrefPathOf = (value: string): string => {
  const at = value.search(regex("[?#]", "u"));

  return at === -1 ? value : value.slice(0, at);
};

/**
 * Resolve an href's path against a base, as far as its written segments (RFC 3986, §5.2.2 to
 * §5.2.4): a scheme, or a path that starts with `/`, is external (readings `absolute-hrefs` and
 * `href-resolution`); an empty path names its own document (§4.4); a relative path against an
 * external base is external, and against an unresolved one unresolved; a path that meets a
 * {@link Limit} as written is unresolved; and any other is resolved within the package by RFC 3986's
 * own resolution (grizzle-text's `resolveWithin`): merged with the base's directory and its dot
 * segments removed, each `..` dropping the segment before it and one that climbs above the package
 * root resolving outside the package.
 *
 * @param value - The href's value, read by its whitespace class.
 * @param base - The base in scope.
 * @returns The step.
 */
const stepOf = (value: string, base: HrefBase): Step => {
  const path = hrefPathOf(value);
  if (schemeStart.test(value) || path.startsWith("/")) {
    return { _tag: "external" };
  }

  if (path === "") {
    return { _tag: "document" };
  }

  if (base._tag !== "package") {
    return base;
  }

  const limit = writtenLimitOf(path);
  if (limit !== undefined) {
    return { _tag: "unresolved", limit };
  }

  const resolved = resolveWithin(
    `${packageUri}${base.segments.map(dotsDecodedOf).join("/")}`,
    path.split("/").map(dotsDecodedOf).join("/"),
  );

  return resolved._tag === "Within"
    ? { _tag: "segments", segments: resolved.target.slice(packageUri.length).split("/") }
    : { _tag: "external" };
};

/**
 * The strict UTF-8 decoder a resolved segment's octets are read by: it refuses an invalid
 * sequence rather than replace it, and keeps a leading U+FEFF as a character of the name, where
 * the default decoder would drop it as a byte order mark.
 */
const utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

/**
 * Encode text as UTF-8, each character's octets as XLink's escaping writes them.
 */
const encoder = new TextEncoder();

/**
 * Percent-decode one segment (RFC 3986, §2.1): each `%HH` its octet and every other character its
 * UTF-8 octets, read back as UTF-8.
 *
 * @param segment - The segment, written, every `%` the start of a percent-encoding.
 * @returns The name it spells, or the limit it meets: octets that are no UTF-8, or a name holding
 *   `/` or U+0000.
 */
const decodedSegmentOf = (segment: string): Result.Result<string, Limit> => {
  const octets: number[] = [];
  for (const [token] of segment.matchAll(regex("%[0-9A-Fa-f]{2}|.", "gsu"))) {
    const spelled = token.startsWith("%")
      ? [Number.parseInt(token.slice(1), 16)]
      : encoder.encode(token);
    for (const octet of spelled) {
      octets.push(octet);
    }
  }

  return Result.match(
    Result.try(() => utf8.decode(Uint8Array.from(octets))),
    {
      onFailure: (): Result.Result<string, Limit> => Result.fail("octets"),
      onSuccess: (name): Result.Result<string, Limit> =>
        name.includes("/") || name.includes("\u0000")
          ? Result.fail("separator")
          : Result.succeed(name),
    },
  );
};

/**
 * Resolve an href against its base (readings `href-resolution` and `file-references`):
 * {@link stepOf}, then each remaining segment percent-decoded, so `my%20sign.png` and `my sign.png`
 * both name the entry `my sign.png`.
 *
 * @param value - The text the href resolves from ({@link hrefTextOf}).
 * @param base - The base in scope.
 * @returns Its resolution.
 */
export const resolveIn = (value: string, base: HrefBase): HrefResolution => {
  const step = stepOf(value, base);
  if (step._tag === "document" || step._tag === "external") {
    return { scope: step._tag };
  }

  if (step._tag === "unresolved") {
    return { limit: step.limit, scope: "unresolved" };
  }

  const names: string[] = [];
  for (const segment of step.segments) {
    const decoded = decodedSegmentOf(segment);
    if (Result.isFailure(decoded)) {
      return { limit: decoded.failure, scope: "unresolved" };
    }

    names.push(decoded.success);
  }

  return { path: names.join("/"), scope: "entry" };
};

/**
 * Take the base an `xml:base` sets for its element's scope (xml.xsd; RFC 3986, §5.1.1): its value
 * resolved against the base in scope as an href's is, its segments left as written, since only a
 * reference's own resolution is decoded. An `xml:base` whose path is empty leaves the base as it
 * is.
 *
 * @param value - The text the `xml:base` resolves from ({@link hrefTextOf}).
 * @param base - The base in scope at its element's parent.
 * @returns The element's base.
 */
export const baseIn = (value: string, base: HrefBase): HrefBase => {
  const step = stepOf(value, base);
  if (step._tag === "document") {
    return base;
  }

  return step._tag === "segments" ? { _tag: "package", segments: step.segments } : step;
};

/**
 * The entry path a resolution names, none for one outside the package.
 *
 * @param resolution - The resolution.
 * @returns Its path where its scope is `entry`, and none for every other scope.
 */
export const entryPathOf = (resolution: HrefResolution): Option.Option<string> =>
  resolution.scope === "entry" ? Option.some(resolution.path) : Option.none();

/**
 * The base a `package` or `module` value resolves against: the content package's root, the
 * manifest's directory, whatever its document's path or the `xml:base` in scope (spec reading
 * `pci-module-locations`: "Relative URLs indicate relative paths in the QTI content package",
 * information model §5.77.1; "Otherwise it should be assumed to be a QTI content package relative
 * path", the implementation guide §3.7.12.2).
 */
const packageRoot: HrefBase = documentBase(manifestPath);

/**
 * The extension an AMD loader gives a module location: "The URL should not include the file
 * extension, '.js' will be assumed" (the implementation guide, appendix D).
 */
const moduleExtension = ".js";

/**
 * Name the file a `module` value loads (spec reading `pci-module-locations`): the entry its path
 * resolves to, with `.js` appended unless its name already ends in `.js`, which the guide's "should
 * not" leaves an author free to write (the corpus's `modules/lib/eve.js`). Any other resolution is
 * the value's as resolved.
 *
 * @param resolution - The value resolved against the package's root.
 * @returns The file it names.
 */
const moduleFileOf = (resolution: HrefResolution): HrefResolution =>
  resolution.scope === "entry" && !resolution.path.endsWith(moduleExtension)
    ? { path: `${resolution.path}${moduleExtension}`, scope: "entry" }
    : resolution;

/**
 * Resolve a `package` or `module` value against the package's root (spec reading
 * `pci-module-locations`), a `module` value to the file it loads ({@link moduleFileOf}).
 *
 * @param form - The value's form.
 * @param value - The value, read by its whitespace class.
 * @returns Its resolution.
 */
export const resolveFromRoot = (form: "module" | "package", value: string): HrefResolution => {
  const resolution = resolveIn(value, packageRoot);

  return form === "module" ? moduleFileOf(resolution) : resolution;
};

/**
 * The scheme of an item ref's `href` that names an item of another package (spec reading
 * `package-item-ref`), its ASCII letters in either case: "schemes are case-insensitive" (RFC 3986,
 * §3.1), and a scheme is ASCII alone, so no Unicode case folding reads one (the Kelvin sign is no
 * `k`). It is `packageHrefPattern` of `#pantry/qti/package.ts`, which the database reads a
 * `Reference`'s target by.
 */
const packageScheme = regex("^[Qq][Tt][Ii]-[Pp][Aa][Cc][Kk][Aa][Gg][Ee]:", "u");

/**
 * What an item ref's `href` of the scheme `qti-package:` names (spec reading `package-item-ref`):
 * an item document of another package, by that package's name and the document's path there, its
 * `PackageItemRef` (`#pantry/qti/package.ts`); or nothing this representation reads, under a
 * {@link Limit}, refused under "Href form".
 */
export type PackageItemResolution =
  | { readonly itemPackage: g.Sha256; readonly itemPath: string; readonly scope: "package" }
  | { readonly limit: Limit; readonly scope: "unresolved" };

/**
 * Read an item ref's `href` as the name of another package's item (spec reading
 * `package-item-ref`), where it has the scheme `qti-package:`: its path piece ({@link hrefPathOf})
 * after the scheme is the package's name as one segment, its 64 lowercase hex digits (`nameHexOf`
 * of `#pantry/qti/limits.ts`), percent-encoded as any segment is (RFC 3986, §2.1), then a `/`, then
 * the item document's path from that package's root, resolved as a `package` value is ({@link
 * resolveFromRoot}): its dot segments removed and each segment decoded. Its query and fragment name
 * nothing, as any item ref's do.
 *
 * A name that meets a {@link Limit} as written or decoded is unresolved under it; one that decodes
 * to no package name's hex ({@link nameOfHex}), or a path that is empty, starts with `/`, has a
 * scheme, climbs above the package's root or resolves to the root itself (`.`), names no item of a
 * package, under `package`.
 *
 * @param value - The text the href resolves from ({@link hrefTextOf}).
 * @returns What it names, none where it is of no scheme or another one.
 */
export const packageItemRefOf = (value: string): Option.Option<PackageItemResolution> => {
  const scheme = packageScheme.exec(value);
  if (scheme === null) {
    return Option.none();
  }

  const rest = hrefPathOf(value).slice(scheme[0].length);
  const slash = rest.indexOf("/");
  if (slash === -1) {
    return Option.some({ limit: "package", scope: "unresolved" });
  }

  const segment = rest.slice(0, slash);
  const name = strayPercent.test(segment)
    ? Result.fail<Limit>("percent")
    : decodedSegmentOf(segment);
  if (Result.isFailure(name)) {
    return Option.some({ limit: name.failure, scope: "unresolved" });
  }

  const itemPackage = nameOfHex(name.success);
  if (Option.isNone(itemPackage)) {
    return Option.some({ limit: "package", scope: "unresolved" });
  }

  const item = resolveIn(rest.slice(slash + 1), packageRoot);
  switch (item.scope) {
    case "entry": {
      return Option.some(
        item.path === ""
          ? { limit: "package", scope: "unresolved" }
          : { itemPackage: itemPackage.value, itemPath: item.path, scope: "package" },
      );
    }
    case "unresolved": {
      return Option.some(item);
    }
    case "document":
    case "external": {
      return Option.some({ limit: "package", scope: "unresolved" });
    }
  }
};
