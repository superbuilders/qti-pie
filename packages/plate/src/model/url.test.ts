import { availableParallelism } from "node:os";
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { word } from "@bjornpagen/testing/dictionary";
import { array, element as member, int, map } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect, Formatter, Option, Result } from "effect";
import { mathmlNamespace, qtiNamespace } from "#plate/document/source.ts";
import {
  addressUrl,
  assetPaths,
  classifyUrl,
  classifyUrlAt,
  formatUrl,
  isPackagePath,
  urlContextOf,
} from "#plate/model/url.ts";
import { boxHolds } from "#plate/test/box.ts";
import { assetsOf, packagePathOf } from "#plate/test/fixtures.ts";
import type { KeptUrl, UrlContext } from "#plate/model/url.ts";
import { asiUrlAttributes, htmlAttributes } from "#plate/model/url.dictionary.ts";
import type { AsiUrlAttribute, HtmlAttribute } from "#plate/model/url.dictionary.ts";

/**
 * A URL attribute value's classification, as {@link classifyUrl} gives it.
 */
type ClassifiedUrl = ReturnType<typeof classifyUrl>;

/**
 * A kept package path.
 */
type PackageUrl = Extract<KeptUrl, { readonly kind: "package" }>;

/**
 * A dropped value.
 */
type DroppedUrl = Extract<ClassifiedUrl, { readonly kind: "dropped" }>;

/**
 * The feature key of a URL that resolves outside the package.
 */
const outsidePackageFeature = "url-outside-package";

/**
 * The contexts that hold one URL, as opposed to a `srcset` list.
 */
const singleContexts = ["link", "resource", "embed"] as const;

/**
 * Construct a kept package-relative URL for a test.
 *
 * @param path Its written form below the package directory.
 * @returns The classification.
 */
const inPackage = (path: string): PackageUrl => ({ base: "item", kind: "package", path });

/**
 * Construct a kept path from the package root, a PCI's module location, for a test.
 *
 * @param path Its written form below the package root.
 * @returns The classification.
 */
const fromRoot = (path: string): PackageUrl => ({ base: "root", kind: "package", path });

/**
 * Construct a dropped URL for a test.
 *
 * @param feature The feature key it is dropped with.
 * @returns The classification.
 */
const dropped = (feature: string): DroppedUrl => ({ feature, kind: "dropped" });

/**
 * Name an element or an attribute.
 *
 * @param namespace Its namespace, `""` for none.
 * @param local Its local name.
 * @returns The expanded name.
 */
const name = (namespace: string, local: string) => ({ local, namespace });

/**
 * Look up the context of an attribute in no namespace on an element of a namespace.
 *
 * @param namespace The element's namespace.
 * @param element The element's local name.
 * @param attribute The attribute's local name.
 * @returns Its context, none when it is no URL attribute there.
 */
const contextAt = (namespace: string, element: string, attribute: string) =>
  urlContextOf(name(namespace, element), name("", attribute));

/**
 * How long one case of a search here may run before it is stopped and reported.
 */
const caseHang = Duration.seconds(30);

/**
 * A context that holds one URL.
 */
type SingleContext = (typeof singleContexts)[number];

/**
 * A case of a box of values held in each single context.
 */
interface ContextCase {
  readonly context: SingleContext;
  readonly value: string;
}

/**
 * Draw a case of the rooted box: one or two of the slash and the backslash, then a path of one or
 * two of `a` and `x`, in each single context.
 */
const rootedCase: Gen<ContextCase> = (source) => {
  const slashes = source.draw(array(member(["/", "\\"] as const), { max: 2, min: 1 }));
  const path = source.draw(array(member(["a", "x"] as const), { max: 2, min: 1 }));

  return {
    context: source.draw(member(singleContexts)),
    value: `${slashes.join("")}${path.join("/")}`,
  };
};

/**
 * How many cases {@link rootedCase} draws.
 */
const ROOTED_CASES = (2 + 4) * (2 + 4) * 3;

/**
 * The segments a path of the walked box passes through: a name, and dot segments written every
 * way the URL Standard reads one.
 */
const DOT_PIECES = ["a", ".", "..", "%2e", "%2E%2e", ".%2e"] as const;

/**
 * Draw a case of the walked box: up to three of {@link DOT_PIECES} and a last segment of `x`, `.`
 * or `..`, separated by slashes or by backslashes, bare or after `https:`, in each single context.
 */
const walkedCase: Gen<ContextCase> = (source) => {
  const prefix = source.draw(member(["", "https:"] as const));
  const separator = source.draw(member(["/", "\\"] as const));
  const middle = source.draw(array(member(DOT_PIECES), { max: 3, min: 0 }));
  const last = source.draw(member(["x", ".", ".."] as const));

  return {
    context: source.draw(member(singleContexts)),
    value: `${prefix}${[...middle, last].join(separator)}`,
  };
};

/**
 * How many cases {@link walkedCase} draws.
 */
const WALKED_CASES = 2 * 2 * (1 + 6 + 6 ** 2 + 6 ** 3) * 3 * 3;

/**
 * What a walk reaches that a classifier could write wrong.
 */
const walkSituations = ["climbs above", "stays below", "a directory"] as const;

/**
 * A {@link walkSituations} member.
 */
type WalkSituation = (typeof walkSituations)[number];

/**
 * Whether a segment is a single-dot segment as the URL Standard reads one: `.`, or `%2e` in any
 * case.
 *
 * @param segment The segment.
 * @returns Whether it is.
 */
const isSingleDot = (segment: string): boolean =>
  segment === "." || segment.toLowerCase() === "%2e";

/**
 * Whether a segment is a double-dot segment as the URL Standard reads one: `..`, `.%2e`, `%2e.`
 * or `%2e%2e`, in any case.
 *
 * @param segment The segment.
 * @returns Whether it is.
 */
const isDoubleDot = (segment: string): boolean => {
  const lower = segment.toLowerCase();

  return lower === ".." || lower === ".%2e" || lower === "%2e." || lower === "%2e%2e";
};

/**
 * A relative path's walk from the item's directory: how many directories above it the walk
 * climbs, and the segments it keeps below.
 */
interface Walked {
  readonly climbs: number;
  readonly kept: readonly string[];
}

/**
 * A relative path's walk from the item's directory, as the classifier writes it.
 */
interface Walk {
  readonly path: string;
  readonly situations: readonly WalkSituation[];
}

/**
 * Walk a relative path from the item's directory as the URL Standard's path state does (section
 * 4.4): a backslash is a slash in a special URL, a single-dot segment is dropped, a double-dot one
 * drops the segment before it or, with none, climbs one directory above. The package path the
 * classifier writes for it below the item's directory is one `../` for each directory climbed,
 * then the segments kept, a `/` after them where the path ends in a dot segment and so names a
 * directory, and `./` for the directory itself.
 *
 * @param relative The path, with no scheme.
 * @returns Its package path and the situations it reaches.
 */
const walkOf = (relative: string): Walk => {
  const segments = relative.replaceAll("\\", "/").split("/");
  const start: Walked = { climbs: 0, kept: [] };
  const { climbs, kept } = Arr.reduce(segments, start, (walk, segment): Walked => {
    if (isSingleDot(segment)) {
      return walk;
    }

    if (isDoubleDot(segment)) {
      return Arr.isReadonlyArrayNonEmpty(walk.kept)
        ? { climbs: walk.climbs, kept: walk.kept.slice(0, -1) }
        : { climbs: walk.climbs + 1, kept: walk.kept };
    }

    return { climbs: walk.climbs, kept: [...walk.kept, segment] };
  });
  const last = segments.at(-1) ?? "";
  const directory = isSingleDot(last) || isDoubleDot(last);
  const path = `${"../".repeat(climbs)}${kept.join("/")}${directory && kept.length > 0 ? "/" : ""}`;
  const situations: readonly (readonly [WalkSituation, boolean])[] = [
    ["climbs above", climbs > 0],
    ["stays below", climbs === 0],
    ["a directory", directory],
  ];

  return {
    path: path === "" ? "./" : path,
    situations: situations.flatMap(([situation, held]) => (held ? [situation] : [])),
  };
};

/**
 * The segments a path of the package-path box is made of: a name, the empty segment, both dot
 * segments, a percent-encoded letter, a space, and a name with two points inside it.
 */
const PATH_PIECES = ["a", "", ".", "..", "%41", " ", "a..b"] as const;

/**
 * Draw a path of the package-path box: every path of one to four of {@link PATH_PIECES}, joined by
 * slashes.
 */
const packagePath: Gen<string> = map(array(member(PATH_PIECES), { max: 4, min: 1 }), (segments) =>
  segments.join("/"),
);

/**
 * How many paths {@link packagePath} draws.
 */
const PACKAGE_PATHS = 7 + 7 ** 2 + 7 ** 3 + 7 ** 4;

/**
 * The segments a reference of the reference box passes through before its file: a name, both dot
 * segments, `..` percent-encoded, a segment that looks like an authority, one that looks like a
 * port, and a name with a space.
 */
const REFERENCE_PIECES = ["media", ".", "..", "%2e%2e", "@evil.com", ":8080", "a b"] as const;

/**
 * Draw a reference of the reference box: up to two of {@link REFERENCE_PIECES}, then `a.png`.
 */
const referenceValue: Gen<string> = map(
  array(member(REFERENCE_PIECES), { max: 2, min: 0 }),
  (segments) => [...segments, "a.png"].join("/"),
);

/**
 * How many references {@link referenceValue} draws.
 */
const REFERENCES = 1 + 7 + 7 ** 2;

/**
 * A case of the address box: a package path, the query and fragment after it, and the item's
 * location.
 */
interface AddressCase {
  readonly location: string;
  readonly params: string;
  readonly path: string;
}

/**
 * Draw a case of the address box: an item at the package root, in `items` or in `items/deep`, and
 * a package path of up to two of `media`, `..`, `a%20b` and `%C3%A9` before `a.png`, bare or after
 * `./`, with no query or fragment, `?v=1`, `#x` or `?v=1#x`.
 */
const addressCase: Gen<AddressCase> = (source) => {
  const depth = source.draw(int(0, 2));
  const start = source.draw(member(["", "./"] as const));
  const middle = source.draw(
    array(member(["media", "..", "a%20b", "%C3%A9"] as const), { max: 2, min: 0 }),
  );

  return {
    location: [...["items", "deep"].slice(0, depth), "q1.xml"].join("/"),
    params: source.draw(member(["", "?v=1", "#x", "?v=1#x"] as const)),
    path: `${start}${[...middle, "a.png"].join("/")}`,
  };
};

/**
 * How many cases {@link addressCase} draws.
 */
const ADDRESS_CASES = 3 * 2 * (1 + 4 + 4 ** 2) * 4;

/**
 * A case of the directory box: a reference, and the location of the item that holds it.
 */
interface DirectoryCase {
  readonly location: string;
  readonly reference: string;
}

/**
 * Draw a case of the directory box: an item at the package root, in `items` or in `items/deep`,
 * and a reference of one to three of `.`, `..`, `items` and `a.png`, a slash after it or not, so a
 * path that ends in a directory, one that names a file and one that climbs above the package root.
 */
const directoryCase: Gen<DirectoryCase> = (source) => {
  const depth = source.draw(int(0, 2));
  const segments = source.draw(
    array(member([".", "..", "items", "a.png"] as const), { max: 3, min: 1 }),
  );

  return {
    location: [...["items", "deep"].slice(0, depth), "q1.xml"].join("/"),
    reference: `${segments.join("/")}${source.draw(member(["", "/"] as const))}`,
  };
};

/**
 * How many cases {@link directoryCase} draws.
 */
const DIRECTORY_CASES = 3 * (4 + 4 ** 2 + 4 ** 3) * 2;

/**
 * Give the situation a reference of the directory box reaches, by the files the oracle resolves it
 * to: none above the package root, a directory where one ends in a slash or is the root, else a
 * file.
 *
 * @param files The files, from the package root.
 * @returns The situation.
 */
const directorySituationOf = (
  files: readonly string[],
): "a directory" | "a file" | "above the root" => {
  if (files.length === 0) {
    return "above the root";
  }

  return files.some((file) => file === "" || file.endsWith("/")) ? "a directory" : "a file";
};

/**
 * A case of the attribute box: an HTML attribute and the value it holds.
 */
interface AttributeCase {
  readonly attribute: HtmlAttribute;
  readonly value: string;
}

/**
 * Draw a URL of the attribute box: none, a slash, a remote origin or another scheme before up to
 * two of `media`, `..` and `a%20b` and then `a.png`, with no fragment or `#v`.
 */
const attributeUrl: Gen<string> = (source) => {
  const start = source.draw(member(["", "/", "https://r.example/", "mailto:"] as const));
  const middle = source.draw(array(member(["media", "..", "a%20b"] as const), { max: 2, min: 0 }));
  const fragment = source.draw(member(["", "#v"] as const));

  return `${start}${[...middle, "a.png"].join("/")}${fragment}`;
};

/**
 * Draw a srcset of the attribute box: one or two candidates, each `a.png`, `../a.png` or
 * `../../b.png`, bare or on a remote origin, with its density, 1x then 2x.
 */
const attributeSrcset: Gen<string> = map(
  array(
    (source) =>
      `${source.draw(member(["", "https://r.example/"] as const))}${source.draw(member(["a.png", "../a.png", "../../b.png"] as const))}`,
    { max: 2, min: 1 },
  ),
  (urls) => urls.map((url, at) => `${url} ${String(at + 1)}x`).join(", "),
);

/**
 * Draw a case of the attribute box: each of {@link htmlAttributes}, holding a srcset where it is a
 * srcset and a URL of {@link attributeUrl} elsewhere.
 */
const attributeCase: Gen<AttributeCase> = (source) => {
  const attribute = source.draw(word(htmlAttributes));

  return {
    attribute,
    value: source.draw(attribute.context === "srcset" ? attributeSrcset : attributeUrl),
  };
};

/**
 * How many cases {@link attributeCase} draws: six attributes by 4 * 13 * 2 URLs, and the srcset
 * attribute by 6 + 6 * 6 lists.
 */
const ATTRIBUTE_CASES = 6 * 4 * (1 + 3 + 3 ** 2) * 2 + (6 + 6 * 6);

/**
 * The components of a URI reference, as RFC 3986 Appendix B's regular expression splits it, an
 * absent component `undefined`.
 */
interface Components {
  readonly authority: string | undefined;
  readonly fragment: string | undefined;
  readonly path: string;
  readonly query: string | undefined;
  readonly scheme: string | undefined;
}

/**
 * Split a URI reference into its five components (RFC 3986, Appendix B).
 *
 * @param reference The reference.
 * @returns Its components.
 * @see https://www.rfc-editor.org/rfc/rfc3986#appendix-B
 */
const componentsOf = (reference: string): Components => {
  const {
    authority,
    fragment,
    path = "",
    query,
    scheme,
  } = regex(
    "^(?:(?<scheme>[^#/:?]+):)?(?://(?<authority>[^#/?]*))?(?<path>[^#?]*)(?:\\?(?<query>[^#]*))?(?:#(?<fragment>.*))?",
    "u",
  ).exec(reference)?.groups ?? {};

  return { authority, fragment, path, query, scheme };
};

/**
 * Remove a path's dot segments, RFC 3986 section 5.2.4's loop as written.
 *
 * @param path The path.
 * @returns The output buffer.
 * @see https://www.rfc-editor.org/rfc/rfc3986#section-5.2.4
 */
const removeDotSegments = (path: string): string => {
  let input = path;
  let output = "";
  while (input !== "") {
    if (input.startsWith("../")) {
      input = input.slice(3);
    } else if (input.startsWith("./")) {
      input = input.slice(2);
    } else if (input.startsWith("/./")) {
      input = input.slice(2);
    } else if (input === "/.") {
      input = "/";
    } else if (input.startsWith("/../")) {
      input = input.slice(3);
      output = output.slice(0, Math.max(0, output.lastIndexOf("/")));
    } else if (input === "/..") {
      input = "/";
      output = output.slice(0, Math.max(0, output.lastIndexOf("/")));
    } else if (input === "." || input === "..") {
      input = "";
    } else {
      const end = input.indexOf("/", 1);
      const segment = end === -1 ? input : input.slice(0, end);
      output += segment;
      input = input.slice(segment.length);
    }
  }

  return output;
};

/**
 * Transform a reference's components into its target's, RFC 3986 section 5.2.2's strict
 * transform with section 5.2.3's merge, as written.
 *
 * @param b The base URI's components.
 * @param r The reference's components.
 * @returns The target's components.
 * @see https://www.rfc-editor.org/rfc/rfc3986#section-5.2.2
 */
const transformed = (b: Components, r: Components): Components => {
  if (r.scheme !== undefined) {
    return { ...r, path: removeDotSegments(r.path) };
  }

  if (r.authority !== undefined) {
    return { ...r, path: removeDotSegments(r.path), scheme: b.scheme };
  }

  if (r.path === "") {
    return { ...b, fragment: r.fragment, query: r.query ?? b.query };
  }

  const merged =
    b.authority !== undefined && b.path === ""
      ? `/${r.path}`
      : `${b.path.slice(0, b.path.lastIndexOf("/") + 1)}${r.path}`;

  return {
    ...b,
    fragment: r.fragment,
    path: removeDotSegments(r.path.startsWith("/") ? r.path : merged),
    query: r.query,
  };
};

/**
 * Resolve a URI reference against a base URI by RFC 3986 section 5.2, then recompose it (section
 * 5.3). It shares no code with `url.ts` and reads no WHATWG URL.
 *
 * @param base The base URI.
 * @param reference The reference.
 * @returns The target URI.
 * @see https://www.rfc-editor.org/rfc/rfc3986#section-5.3
 */
const resolveReference = (base: string, reference: string): string => {
  const target = transformed(componentsOf(base), componentsOf(reference));

  return [
    target.scheme === undefined ? "" : `${target.scheme}:`,
    target.authority === undefined ? "" : `//${target.authority}`,
    target.path,
    target.query === undefined ? "" : `?${target.query}`,
    target.fragment === undefined ? "" : `#${target.fragment}`,
  ].join("");
};

/**
 * The directory the oracle places a package's root at. No generated reference spells its name, so
 * a reference that climbs out of it never climbs back in.
 */
const oracleRoot = "http://host/package-root/";

/**
 * Give the file a relative reference in an item names, by RFC 3986: the reference's percent-encoded
 * unreserved characters normalized first (section 6.2.2.2, so `%2e` is a `.`), resolved against the
 * item's URI under {@link oracleRoot}, then each segment percent-decoded (section 2.1). Reading
 * `href-resolution` states each step for pantry and plate alike: a path that climbs above the
 * package root resolves outside it, and names no file of it.
 *
 * @param location The item's path from the package root.
 * @param reference The reference, a relative path with no query or fragment.
 * @returns The path it reaches from the package root, a directory's with its slash and the root's
 *   empty, or none when it leaves the package.
 */
const targetByRfc3986 = (location: string, reference: string): readonly string[] => {
  const unreserved = reference.replaceAll(
    regex("%(?<hex>[\\dA-Fa-f]{2})", "gu"),
    (escape, hex: string) => {
      const character = String.fromCodePoint(Number.parseInt(hex, 16));

      return regex("^[\\w.~-]$", "u").test(character) ? character : escape;
    },
  );
  const target = resolveReference(`${oracleRoot}${location}`, unreserved);

  return target.startsWith(oracleRoot)
    ? [target.slice(oracleRoot.length).split("/").map(decodeURIComponent).join("/")]
    : [];
};

/**
 * Give the file a relative reference in an item names, by RFC 3986 ({@link targetByRfc3986}): none
 * where it reaches a directory or the package root, which no entry of a package is (reading
 * `href-resolution`, "which no entry is").
 *
 * @param location The item's path from the package root.
 * @param reference The reference, a relative path with no query or fragment.
 * @returns The file's path from the package root, or none when it names no file of the package.
 */
const fileByRfc3986 = (location: string, reference: string): readonly string[] =>
  targetByRfc3986(location, reference).filter((path) => path !== "" && !path.endsWith("/"));

/**
 * Whether a value is a relative path: no scheme (RFC 3986 section 3.1: a letter, then letters,
 * digits, `+`, `-` or `.`, then a colon, before any `/`, `?` or `#`) and no slash first.
 *
 * @param value The value.
 * @returns Whether it is a relative path.
 */
const isRelativePath = (value: string): boolean => {
  const colon = value.indexOf(":");
  const beforeColon = new Set(value.slice(0, Math.max(colon, 0)));
  const hasScheme =
    colon > 0 && !beforeColon.has("/") && !beforeColon.has("?") && !beforeColon.has("#");

  return !hasScheme && !value.startsWith("/");
};

/**
 * The file a URL value names from `items/q1.xml`, by the oracle: a relative path's, its fragment
 * apart, as the suite's RFC 3986 transcription resolves it ({@link fileByRfc3986}); none for a
 * value with a scheme or a slash first.
 *
 * @param url The value.
 * @returns The file, none where it names none.
 */
const fileFromItem = (url: string): readonly string[] =>
  isRelativePath(url) ? fileByRfc3986("items/q1.xml", url.split("#")[0] ?? url) : [];

/**
 * The files an attribute's value names, by the oracle: none for an attribute that holds no URL, a
 * value with a scheme or a slash first; a relative path's file, its fragment apart, as the suite's
 * RFC 3986 transcription resolves it from `items/q1.xml` ({@link fileByRfc3986}); and a srcset's
 * candidates' files in order where every candidate names one, none where any does not.
 *
 * @param attribute The attribute.
 * @param value Its value.
 * @returns The files, from the package root.
 */
const attributeFiles = (attribute: HtmlAttribute, value: string): readonly string[] => {
  if (attribute.context === "none") {
    return [];
  }

  if (attribute.context !== "srcset") {
    return fileFromItem(value);
  }

  const files = value.split(", ").map((entry) => fileFromItem(entry.split(" ")[0] ?? entry));

  return files.every((named) => named.length === 1) ? files.flat() : [];
};

describe("urlContextOf", () => {
  it("names each body attribute's context, and none for param@value or an undeclared pair", () => {
    assert.deepStrictEqual(
      contextAt(qtiNamespace, "source", "srcset"),
      Option.some<UrlContext>("srcset"),
    );
    assert.deepStrictEqual(
      contextAt(qtiNamespace, "img", "longdesc"),
      Option.some<UrlContext>("link"),
    );
    assert.deepStrictEqual(
      contextAt(qtiNamespace, "object", "data"),
      Option.some<UrlContext>("embed"),
    );
    assert.deepStrictEqual(contextAt(qtiNamespace, "param", "value"), Option.none());
    assert.deepStrictEqual(contextAt(qtiNamespace, "a", "src"), Option.none());
  });

  it("names MathML 3's URL attributes: href on every element, altimg, and mglyph's, annotation's, annotation-xml's and share's src", () => {
    assert.deepStrictEqual(
      contextAt(mathmlNamespace, "mi", "href"),
      Option.some<UrlContext>("link"),
    );
    assert.deepStrictEqual(
      contextAt(mathmlNamespace, "math", "href"),
      Option.some<UrlContext>("link"),
    );
    assert.deepStrictEqual(
      contextAt(mathmlNamespace, "math", "altimg"),
      Option.some<UrlContext>("resource"),
    );
    assert.deepStrictEqual(
      contextAt(mathmlNamespace, "mglyph", "src"),
      Option.some<UrlContext>("resource"),
    );
    assert.deepStrictEqual(
      contextAt(mathmlNamespace, "annotation", "src"),
      Option.some<UrlContext>("resource"),
    );
    assert.deepStrictEqual(
      contextAt(mathmlNamespace, "annotation-xml", "src"),
      Option.some<UrlContext>("resource"),
      "MathML 3 §5.2.3 and its RNG's annotation.attributes give annotation-xml a src, which a browser fetches",
    );
    assert.deepStrictEqual(
      contextAt(mathmlNamespace, "share", "src"),
      Option.some<UrlContext>("link"),
    );
    assert.deepStrictEqual(contextAt(mathmlNamespace, "ci", "definitionURL"), Option.none());
  });
});

describe("classifyUrl", () => {
  it.effect(
    `drops every value that starts with a slash or a backslash as url-outside-package in every context: ${String(ROOTED_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(rootedCase, ROOTED_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every value of one or two of the slash and the backslash before a path of one or two of a and x, in the link, resource and embed contexts",
              caseHang,
              coverage: requiredInSpace<"rooted" | "a host">(["rooted", "a host"]),
              generator: rootedCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "the URL Standard's relative states (section 4.4): a value with no scheme is read against the item's directory, a slash or a backslash, the separator a special URL reads for it, first starts the path at the root, and two start a host, so either names a file outside the package, url-outside-package, in every context, the link context's remote URLs being only values that are absolute by themselves",
              },
              suite: "plate/url/rooted",
            },
            ({ context, value }, c) =>
              Effect.sync(() => {
                const second = value.charAt(1);
                c.note(second === "/" || second === "\\" ? "a host" : "rooted");

                assert.deepStrictEqual(
                  classifyUrl(context, value),
                  dropped(outsidePackageFeature),
                  `${JSON.stringify(value)} in ${context}`,
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    `keeps every relative path of dot segments as the package path its walk names, one ../ for each directory it climbs above the item's: ${String(WALKED_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(walkedCase, WALKED_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every path of up to three of a, ., .., %2e, %2E%2e and .%2e and a last segment of x, . or .., separated by slashes or by backslashes, bare or after https:, in the link, resource and embed contexts",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<WalkSituation>(walkSituations),
              generator: walkedCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "the URL Standard's path state (section 4.4), transcribed here: a special URL reads a backslash as a slash, https: before a path of a base of that scheme is a relative reference, a single-dot segment (., %2e) is dropped and a double-dot one (.., .%2e, %2e., %2e%2e) drops the segment before it; the classifier writes the package path below the item's directory, one ../ for each directory the walk climbs above it, a path ending in a dot segment a directory, ./ the directory itself",
              },
              suite: "plate/url/walked",
            },
            ({ context, value }, c) =>
              Effect.sync(() => {
                const walked = walkOf(value.startsWith("https:") ? value.slice(6) : value);
                c.noteAll(walked.situations);

                assert.deepStrictEqual(
                  classifyUrl(context, value),
                  inPackage(walked.path),
                  `${JSON.stringify(value)} in ${context}`,
                );
              }),
          ),
        ),
      ),
  );
});

/**
 * A case of the no-file box: a path and what follows it.
 */
interface NoFileCase {
  readonly path: string;
  readonly suffix: string;
}

/**
 * Draw a case of the no-file box: a path that names the item's own document (empty), a directory
 * (`.`, `./`, `..`, `../`, `images/`), one above the package root (`../../`) or a file (`a.png`,
 * `images/a.png`), then nothing, a query or a fragment.
 */
const noFileCase: Gen<NoFileCase> = (source) => ({
  path: source.draw(
    member(["", ".", "./", "..", "../", "../../", "images/", "a.png", "images/a.png"] as const),
  ),
  suffix: source.draw(member(["", "?a=1", "#x"] as const)),
});

/**
 * How many cases {@link noFileCase} draws.
 */
const NO_FILE_CASES = 9 * 3;

describe("a package path that names no file", () => {
  it.effect(
    `is dropped where it reaches a directory or the item's own document, as url-invalid, and above the package root as url-outside-package: ${String(NO_FILE_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(noFileCase, NO_FILE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "in items/q1.xml, every one of the empty path, ., ./, .., ../, ../../, images/, a.png and images/a.png, then nothing, ?a=1 or #x, in the resource context",
              caseHang,
              coverage: requiredInSpace<"a file" | "no file" | "outside">([
                "a file",
                "no file",
                "outside",
              ]),
              generator: noFileCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "RFC 3986 by the suite's transcription (targetByRfc3986): a path that reaches a directory names no entry of a package (reading `href-resolution`, \"which no entry is\"), an empty one names the item's own document (section 4.4), and one that climbs above the package root leaves it",
              },
              suite: "plate/url/no-file",
            },
            ({ path, suffix }, c) =>
              Effect.sync(() => {
                const item = packagePathOf("items/q1.xml");
                const value = `${path}${suffix}`;
                const files = path === "" ? [] : fileByRfc3986("items/q1.xml", path);
                const outside = targetByRfc3986("items/q1.xml", path).length === 0;
                c.note(files.length > 0 ? "a file" : outside ? "outside" : "no file");

                if (files.length === 0) {
                  assert.deepStrictEqual(
                    classifyUrlAt(item, [], "resource", value),
                    dropped(outside ? outsidePackageFeature : "url-invalid"),
                  );
                }

                assert.deepStrictEqual<readonly string[]>(
                  assetPaths(item, name(qtiNamespace, "img"), "src", value),
                  files,
                );
              }),
          ),
        ),
      ),
  );

  it("drops a srcset whole where one candidate names no file", () => {
    assert.deepStrictEqual(
      classifyUrlAt(packagePathOf("items/q1.xml"), [], "srcset", "a.png 1x, images/ 2x"),
      dropped("url-invalid"),
      "a srcset is kept or dropped whole, and its candidate images/ names no file",
    );
  });
});

/**
 * A case of the base box: the `xml:base` values in scope, outermost first, and a reference.
 */
interface BaseCase {
  readonly bases: readonly string[];
  readonly value: string;
}

/**
 * Draw a case of the base box: no base, a directory, one above the item's, two nested, a document,
 * a fragment alone, one above the package root, a remote URL and a host-absolute path, then a file
 * beside, one directory up, or escaped with a fragment.
 */
const baseCase: Gen<BaseCase> = (source) => ({
  bases: source.draw(
    member([
      [],
      ["sub/"],
      ["../images/"],
      ["sub/", "deeper/"],
      ["sub/page.xml"],
      ["#x"],
      ["../../"],
      ["https://cdn.example/"],
      ["/root/"],
    ] as const),
  ),
  value: source.draw(member(["a.png", "../a.png", "a%20b.png#t=1"] as const)),
});

/**
 * How many cases {@link baseCase} draws.
 */
const BASE_CASES = 9 * 3;

/**
 * Give the file a reference names in `items/q1.xml` inside `xml:base`s, by the suite's RFC 3986
 * transcription: each base resolved against the one above it, the outermost against the item
 * (section 5.1), the reference's path against the innermost, then each segment percent-decoded;
 * none outside the package root or for a directory.
 *
 * @param bases The bases in scope, outermost first.
 * @param value The reference.
 * @returns The file's path from the package root, or none.
 */
const fileUnderBases = (bases: readonly string[], value: string): readonly string[] => {
  const base = bases.reduce(resolveReference, `${oracleRoot}items/q1.xml`);
  const target = resolveReference(base, value.split("#")[0] ?? "");
  const path = target.slice(oracleRoot.length);

  return target.startsWith(oracleRoot) && path !== "" && !path.endsWith("/")
    ? [path.split("/").map(decodeURIComponent).join("/")]
    : [];
};

describe("an xml:base in scope", () => {
  it.effect(
    `is the base a package path resolves against, the kept path written from the item's own directory: ${String(BASE_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(baseCase, BASE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "in items/q1.xml, under no base, sub/, ../images/, sub/ then deeper/, sub/page.xml, #x, ../../, https://cdn.example/ and /root/, each of a.png, ../a.png and a%20b.png#t=1",
              caseHang,
              coverage: requiredInSpace<"kept" | "outside">(["kept", "outside"]),
              generator: baseCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "reading `file-references`: a path is merged with the xml:base in scope, each resolved against the one above it, or else the document's own path (RFC 3986 sections 5.1 and 5.2, by the suite's transcription), and the value securing keeps names that file from the item's own directory, the base the page resolves against",
              },
              suite: "plate/url/xml-base",
            },
            ({ bases, value }, c) =>
              Effect.sync(() => {
                const item = packagePathOf("items/q1.xml");
                const files = fileUnderBases(bases, value);
                const kept = classifyUrlAt(item, bases, "resource", value);
                c.note(files.length === 0 ? "outside" : "kept");

                assert.deepStrictEqual<readonly string[]>(
                  kept.kind === "package"
                    ? assetPaths(item, name(qtiNamespace, "img"), "src", formatUrl(kept))
                    : [],
                  files,
                );
                assert.strictEqual(kept.kind, files.length === 0 ? "dropped" : "package");
              }),
          ),
        ),
      ),
  );

  it("resolves a srcset's candidates against it, but no PCI module location and no fragment alone", () => {
    const item = packagePathOf("items/q1.xml");

    assert.deepStrictEqual(
      classifyUrlAt(item, ["sub/"], "srcset", "a.png 1x, b.png 2x"),
      {
        candidates: [
          { descriptors: ["1x"], url: inPackage("sub/a.png") },
          { descriptors: ["2x"], url: inPackage("sub/b.png") },
        ],
        kind: "srcset",
      },
      "each srcset candidate resolves against the base in scope",
    );
    assert.deepStrictEqual(
      classifyUrlAt(item, ["sub/"], "package", "modules/m.js"),
      fromRoot("modules/m.js"),
      "reading `pci-module-locations`: a module location resolves against the package root, never an xml:base",
    );
    assert.deepStrictEqual(
      classifyUrlAt(item, ["sub/"], "link", "#q1"),
      { fragment: "q1", kind: "fragment" },
      "RFC 3986 section 4.4: a reference with an empty path names its own document whatever the base",
    );
  });
});

describe("a srcset's density descriptors", () => {
  it("skips a candidate whose density rounds to infinity, and keeps the one beside it", () => {
    assert.deepStrictEqual(
      classifyUrl("srcset", "a.png 1e999x, b.png 2x"),
      { candidates: [{ descriptors: ["2x"], url: inPackage("b.png") }], kind: "srcset" },
      "HTML's rules for parsing floating-point numbers return an error for a value that rounds to 2^1024 or beyond, and the srcset parser skips a candidate whose density is an error, so a browser reads b.png alone",
    );
    assert.deepStrictEqual(
      classifyUrl("srcset", "a.png 1e999x"),
      dropped("url-invalid"),
      "a browser reads no candidate from it, so it is the empty srcset every context drops",
    );
  });
});

describe("isPackagePath", () => {
  it.effect(
    `holds exactly for a path from the package root to a file, a space, a % or an empty interior segment in it included, over every path of up to four segments: ${String(PACKAGE_PATHS)} paths`,
    (ctx) =>
      Effect.andThen(
        boxHolds(packagePath, PACKAGE_PATHS),
        searched(
          ctx,
          exhaust(
            {
              box: "every path of 1 to 4 segments, each a, empty, ., .., %41, a space or a..b, joined by slashes",
              caseHang,
              coverage: requiredInSpace<"a package path" | "no package path">([
                "a package path",
                "no package path",
              ]),
              generator: packagePath,
              literal: (path) => JSON.stringify(path),
              oracle: {
                kind: "specification",
                name: "RFC 3986 section 3.3: path-rootless = segment-nz *( \"/\" segment ) and segment = *pchar, so a path's first segment has a character and a later one may have none; a file's path ends in a segment of its own, and names it with no dot segment",
              },
              suite: "plate/url/package-paths",
            },
            (path, c) =>
              Effect.sync(() => {
                const segments = path.split("/");
                const holds =
                  segments[0] !== "" &&
                  segments.at(-1) !== "" &&
                  segments.every((segment) => segment !== "." && segment !== "..");
                c.note(holds ? "a package path" : "no package path");

                assert.strictEqual(isPackagePath(path), holds, JSON.stringify(path));
              }),
          ),
        ),
      ),
  );
});

describe("resolution against the item's location", () => {
  it("names and addresses an entry whose path holds an empty segment, as the package that holds it does", () => {
    assert.deepStrictEqual(
      assetPaths(packagePathOf("item.xml"), name(qtiNamespace, "img"), "src", "media//a.png"),
      [packagePathOf("media//a.png")],
      "S7's package: `item.xml` writes `<img src=\"media//a.png\">`, and its zip and its manifest's cp:file name the entry `media//a.png`, which pantry stores.",
    );
    assert.deepStrictEqual(
      addressUrl(
        inPackage("media//a.png"),
        packagePathOf("item.xml"),
        assetsOf([["media//a.png", "https://cdn.example/sha256/7"]]),
      ),
      Result.succeed("https://cdn.example/sha256/7"),
    );
  });

  it.effect(
    `names the file a package path names from the item's directory, each segment percent-decoded, its query and fragment apart, over every path of the address box in an item at each depth: ${String(ADDRESS_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(addressCase, ADDRESS_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every package path of up to two of media, .., a%20b and %C3%A9 before a.png, bare or after ./, with no query or fragment, ?v=1, #x or ?v=1#x, in an item at the package root, in items and in items/deep",
              caseHang,
              coverage: requiredInSpace<"addressed" | "above the root">([
                "addressed",
                "above the root",
              ]),
              generator: addressCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "RFC 3986, by the suite's transcription (fileByRfc3986): the path resolved against the item's location, each segment percent-decoded, names the file whose address assets gives, its query and fragment written after it; a path that climbs above the package root names no file, so addressUrl gives it missing, the item's directory and the path as written (reading `href-resolution`)",
              },
              suite: "plate/url/addressed",
            },
            ({ location, params, path }, c) =>
              Effect.sync(() => {
                const files = fileByRfc3986(location, path);
                c.note(files.length === 0 ? "above the root" : "addressed");

                assert.deepStrictEqual(
                  addressUrl(
                    inPackage(`${path}${params}`),
                    packagePathOf(location),
                    assetsOf(files.map((file) => [file, "https://cdn.example/f"])),
                  ),
                  files.length === 0
                    ? Result.fail({
                        kind: "missing",
                        path: [...location.split("/").slice(0, -1), path].join("/"),
                      })
                    : Result.succeed(`https://cdn.example/f${params}`),
                  `${path}${params} in ${location}`,
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    `names the file a path that names a file names, and no file for one that reaches a directory or climbs above the package root, over every reference of the directory box in an item at each depth: ${String(DIRECTORY_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(directoryCase, DIRECTORY_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every reference of one to three of ., .., items and a.png, a slash after it or not, in an item at the package root, in items and in items/deep",
              caseHang,
              coverage: requiredInSpace<"a directory" | "a file" | "above the root">([
                "a directory",
                "a file",
                "above the root",
              ]),
              generator: directoryCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "RFC 3986, by the suite's transcription (fileByRfc3986): the reference resolved against the item's location (section 5.2), so a path that ends in a slash or a dot segment reaches its directory, which no entry of a package is, and one that climbs above the package root leaves it: neither names a file of the package (reading `href-resolution`)",
              },
              suite: "plate/url/directories",
            },
            ({ location, reference }, c) =>
              Effect.sync(() => {
                c.note(directorySituationOf(targetByRfc3986(location, reference)));

                assert.deepStrictEqual<readonly string[]>(
                  assetPaths(packagePathOf(location), name(qtiNamespace, "img"), "src", reference),
                  fileByRfc3986(location, reference),
                  `${reference} in ${location}`,
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    `resolves the value check writes for a reference to the file the reference names, over every reference of up to two segments before a file: ${String(REFERENCES)} references`,
    (ctx) =>
      Effect.andThen(
        boxHolds(referenceValue, REFERENCES),
        searched(
          ctx,
          exhaust(
            {
              box: "every reference in items/q1.xml of up to two of media, ., .., %2e%2e, @evil.com, :8080 and a b, then a.png",
              caseHang,
              coverage: requiredInSpace<"in the package" | "above its root">([
                "in the package",
                "above its root",
              ]),
              generator: referenceValue,
              literal: (value) => JSON.stringify(value),
              oracle: {
                kind: "specification",
                name: "RFC 3986, by the suite's transcription (fileByRfc3986): the reference's percent-encoded unreserved characters normalized (section 6.2.2.2, so %2e is a .), resolved against the item's location (section 5.2), each segment percent-decoded (section 2.1); a segment that looks like an authority or a port is a name like any other, and a path that climbs above the package root names no file of it (reading `href-resolution`)",
              },
              suite: "plate/url/check-written",
            },
            (value, c) =>
              Effect.sync(() => {
                const files = fileByRfc3986("items/q1.xml", value);
                c.note(files.length === 0 ? "above its root" : "in the package");

                const kept = classifyUrl("resource", value);

                assert.deepStrictEqual(
                  kept.kind === "package"
                    ? assetPaths(
                        packagePathOf("items/q1.xml"),
                        name(qtiNamespace, "img"),
                        "src",
                        formatUrl(kept),
                      )
                    : kept,
                  files.map(packagePathOf),
                  JSON.stringify(value),
                );
              }),
          ),
        ),
      ),
  );
});

describe("addressUrl", () => {
  it("writes a path that climbs above the item's directory as the address of the file it names", () => {
    const beside = assetsOf([["images/a.png", "https://cdn.example/sha256/6"]]);
    assert.deepStrictEqual(
      addressUrl(inPackage("../images/a.png#x"), packagePathOf("items/q1.xml"), beside),
      Result.succeed("https://cdn.example/sha256/6#x"),
    );
    assert.deepStrictEqual(
      addressUrl(inPackage("../../images/a.png"), packagePathOf("items/q1.xml"), beside),
      Result.fail({ kind: "missing", path: "items/../../images/a.png" }),
    );
  });
});

describe("assetPaths", () => {
  it.effect(
    `names each file a URL attribute's package paths name, a srcset's in order, and none for any other value, over every value of the attribute box on each HTML attribute: ${String(ATTRIBUTE_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(attributeCase, ATTRIBUTE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "on each of htmlAttributes, in items/q1.xml: every value of none, a slash, https://r.example/ or javascript: before up to two of media, .. and a%20b and then a.png, with no fragment or #v; on a srcset, every list of one or two candidates, each a.png, ../a.png or ../../b.png, bare or remote, with its density",
              caseHang,
              coverage: requiredInSpace<"files" | "no file">(["files", "no file"]),
              generator: attributeCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "an attribute that holds no URL names no file; a value with a scheme (RFC 3986 section 3.1) or that starts with a slash names none, a remote link included, which no host serves from the package; a relative path names the file the suite's RFC 3986 transcription resolves from the item's location (fileByRfc3986), its fragment apart, none above the package root (reading `href-resolution`); a srcset names its candidates' files in order where every candidate names one, and none where any does not",
              },
              suite: "plate/url/asset-paths",
            },
            ({ attribute, value }, c) =>
              Effect.sync(() => {
                const files = attributeFiles(attribute, value);
                c.note(files.length === 0 ? "no file" : "files");

                assert.deepStrictEqual(
                  assetPaths(
                    packagePathOf("items/q1.xml"),
                    name(qtiNamespace, attribute.element),
                    attribute.attribute,
                    value,
                  ),
                  files,
                  `${attribute.element}@${attribute.attribute}="${value}"`,
                );
              }),
          ),
        ),
      ),
  );
});

describe("a MathML element's files", () => {
  it("are named by the element's expanded name, a formula's in MathML's namespace", () => {
    const item = packagePathOf("items/q1.xml");

    assert.deepStrictEqual(
      assetPaths(item, name(mathmlNamespace, "math"), "altimg", "eq.png"),
      [packagePathOf("items/eq.png")],
      "MathML 3 §2.2.1: math's altimg names an image, resolved against the item's location (RFC 3986 section 5.2)",
    );
    assert.deepStrictEqual(
      assetPaths(item, name(mathmlNamespace, "mglyph"), "src", "glyph.png"),
      [packagePathOf("items/glyph.png")],
      "MathML 3 §3.2.1.2: mglyph's src names an image",
    );
    assert.deepStrictEqual(
      assetPaths(item, name(qtiNamespace, "math"), "altimg", "eq.png"),
      [],
      "a math element in QTI's namespace is no MathML element",
    );
  });
});

describe("a PCI's module locations", () => {
  it("are paths from the package root for an item in a subfolder, by reading `pci-module-locations`", () => {
    /**
     * Implementation guide §3.7.12.2: "Otherwise it should be assumed to be a QTI content package
     * relative path", the default configuration read from "<content package base
     * href>/modules/module_resolution.js". Information model §5.77.1: "Relative URLs indicate
     * relative paths in the QTI content package".
     */
    const item = packagePathOf("items/counter.xml");

    assert.deepStrictEqual(
      assetPaths(
        item,
        name(qtiNamespace, "qti-interaction-modules"),
        "primary-configuration",
        "modules/module_resolution.js",
      ),
      [packagePathOf("modules/module_resolution.js")],
    );
    assert.deepStrictEqual(
      assetPaths(
        item,
        name(qtiNamespace, "qti-interaction-module"),
        "primary-path",
        "modules/counter.js",
      ),
      [packagePathOf("modules/counter.js")],
    );
    assert.deepStrictEqual(
      classifyUrlAt(item, [], "package", "modules/counter"),
      fromRoot("modules/counter"),
    );
    assert.deepStrictEqual(
      classifyUrlAt(item, [], "package", "../modules/counter"),
      dropped(outsidePackageFeature),
    );

    assert.deepStrictEqual(
      classifyUrl("package", "modules/counter.js"),
      fromRoot("modules/counter.js"),
    );
    assert.deepStrictEqual(
      addressUrl(
        fromRoot("modules/counter.js"),
        item,
        assetsOf([["modules/counter.js", "https://cdn.example/counter"]]),
      ),
      Result.succeed("https://cdn.example/counter"),
      "the shell's classification carries the package root as the module location's base, so it is addressed from the root, never from the item's directory",
    );
  });
});

describe("resolution against the item's location, by RFC 3986", () => {
  it("names, for every path of up to four segments in items at four depths, the file RFC 3986 resolves it to", () => {
    /**
     * The names include the item's own folders and short names a resolver could mistake for its
     * own, so a climb back into the folder it left is told apart from a path that never left.
     */
    const segments = [".", "..", "%2e%2E", "a", "b", "root", "items", "c%20d.png"];
    const locations = ["q1.xml", "items/q1.xml", "items/deep/q1.xml", "a/b/q1.xml"];
    let paths: readonly string[] = [""];
    const references: string[] = [];
    for (let length = 1; length <= 4; length += 1) {
      paths = paths.flatMap((path) =>
        segments.map((segment) => (path === "" ? segment : `${path}/${segment}`)),
      );
      for (const path of paths) {
        references.push(path);
      }
      for (const path of paths) {
        references.push(`/${path}`);
      }
    }

    const disagreements = locations.flatMap((location) =>
      references.flatMap((reference) => {
        const plate = assetPaths(
          packagePathOf(location),
          name(qtiNamespace, "img"),
          "src",
          reference,
        );
        const rfc = fileByRfc3986(location, reference);

        return plate.length === rfc.length && plate.every((file, index) => file === rfc[index])
          ? []
          : [
              `${reference} in ${location}: plate ${JSON.stringify(plate)}, RFC ${JSON.stringify(rfc)}`,
            ];
      }),
    );

    assert.deepStrictEqual(disagreements, []);
    assert.isAbove(references.length, 9000);
  });
});

/**
 * Replace each tab, line feed and carriage return of a value with a space, XML Schema's `replace`.
 *
 * @param value The value.
 * @returns It replaced.
 */
const replacedSpace = (value: string): string => value.replaceAll(regex("[\t\n\r]", "gu"), " ");

/**
 * XML Schema 1.0 Part 2 §4.3.6's whiteSpace facets, by hand: `replace`, "All occurrences of #x9
 * (tab), #xA (line feed) and #xD (carriage return) are replaced with #x20 (space)"; `collapse`,
 * "After the processing implied by replace, contiguous sequences of #x20's are collapsed to a
 * single #x20, and initial and/or final #x20's are deleted"; `preserve`, "No normalization is
 * done".
 */
const facets = {
  collapse: (value: string) => replacedSpace(value).replaceAll(regex(" +", "gu"), " ").trim(),
  preserve: (value: string) => value,
  replace: replacedSpace,
} as const;

/**
 * The whiteSpace facet of each type the ASI XSD gives a URL attribute: `xs:anyURI` collapses (XML
 * Schema 1.0 Part 2 §3.2.17), `URLDType` is an `xs:normalizedString`, which replaces (§3.3.1), and
 * `xs:string` preserves (§3.2.1).
 */
const facetOfType = {
  URLDType: "replace",
  "xs:anyURI": "collapse",
  "xs:string": "preserve",
} as const satisfies Record<AsiUrlAttribute["type"], keyof typeof facets>;

/**
 * Tell whether plate meets a lexical value under a facet: every one but an `xs:string` that holds a
 * tab, a line feed or a carriage return inside, which names no file, since the database refuses it
 * under "Href form" (pantry's spec reading `href-resolution`).
 *
 * @param facet The facet of the attribute's type.
 * @param lexical The value as written.
 * @returns Whether plate meets it.
 */
const metByPlate = (facet: keyof typeof facets, lexical: string): boolean =>
  facet !== "preserve" ||
  !regex("[\t\n\r]", "u").test(lexical.replaceAll(regex("^[\t\n\r ]+|[\t\n\r ]+$", "gu"), ""));

/**
 * Set aside the whitespace around a value, as an HTML URL is "potentially surrounded by spaces".
 *
 * @param value The value.
 * @returns It without the whitespace around it.
 */
const setAside = (value: string): string =>
  value.replace(regex("^[\t\n\r ]+", "u"), "").replace(regex("[\t\n\r ]+$", "u"), "");

describe("a URL attribute's value, read by its type's whiteSpace facet", () => {
  it("names, for every URL attribute of the ASI XSD and every run of whitespace around and inside a name, the file the attribute's value names", () => {
    const around = ["", " ", "\t", "\n", "\r"];
    const inside = ["", " ", "  ", "\t", " \t", "\n\r"];
    const lexicals = around.flatMap((before) =>
      inside.flatMap((within) =>
        ["", " ", "\t"].map((after) => `${before}a${within}b.png${after}`),
      ),
    );
    const disagreements = asiUrlAttributes.flatMap(({ attribute, element, from, type }) => {
      const facet = facetOfType[type];
      const directory = from === "item" ? "items/" : "";

      return lexicals
        .filter((lexical) => metByPlate(facet, lexical))
        .flatMap((lexical) => {
          const value = setAside(facets[facet](lexical));
          /**
           * HTML splits a srcset at ASCII whitespace: a name with whitespace inside is a URL and a
           * descriptor no browser reads, so the candidate, the srcset's only one, names no file.
           */
          const expected =
            attribute === "srcset" && regex("[\t\n\r ]", "u").test(value)
              ? []
              : [`${directory}${value}`];
          const plate = assetPaths(
            packagePathOf("items/q1.xml"),
            { local: element, namespace: qtiNamespace },
            attribute,
            lexical,
          );

          return plate.length === expected.length &&
            plate.every((file, index) => file === expected[index])
            ? []
            : [
                `${element}@${attribute}=${JSON.stringify(lexical)}: plate ${JSON.stringify(plate)}, the ${facet}d value ${JSON.stringify(expected)}`,
              ];
        });
    });

    assert.deepStrictEqual(disagreements, []);
    assert.strictEqual(asiUrlAttributes.length * lexicals.length, 1530);
  });
});
