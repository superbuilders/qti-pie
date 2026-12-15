/**
 * The grammar a namespace name is read by: RFC 3986's `URI-reference`, which Namespaces in XML 1.0
 * (Third Edition) asks of an XML 1.0 document's namespace declarations, and RFC 3987's
 * `IRI-reference`, which Namespaces in XML 1.1 (Second Edition) asks of an XML 1.1 document's.
 *
 * Each is one pattern source, built from RFC 3986 Appendix A's productions by {@link referenceOf}:
 * RFC 3987 section 2.2 widens `unreserved` to `iunreserved`, adding `ucschar`, and `query` to
 * `iquery`, adding `iprivate`, and changes no other production. The URI pattern is ASCII alone, so
 * pantry's `NamespaceUri` column pattern reads it as PostgreSQL does.
 *
 * Beside the grammar, URI reference resolution as RFC 3986 states it (section 5.2), crust's own, a
 * copy of grizzle v1's `@bjornpagen/grizzle-text/uri`, which grizzle Next no longer exports: a
 * reference read against a base URI gives its target, the reference's components where it states
 * them and the base's where it does not, its path merged with the base's and its dot segments
 * removed, then recomposed (section 5.3) (`resolveReference`). It is the strict resolver: a
 * reference with a scheme is that scheme's, even the base's own. Every step is the RFC's
 * pseudocode, by its names, over a string read by its own scan of the components Appendix B's
 * expression splits a reference into, so it constructs no RegExp and runs wherever JavaScript
 * does, a browser included. Beside it, resolution within a base (`resolveWithin`), as plate
 * reads it: the same resolution, which answers a reference whose `..` segments climb past its
 * path's root, where the RFC clamps them at it, as above the base; and the path a
 * percent-encoded path spells (`decodedPath`, sections 2.1 and 2.5).
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc3986#appendix-A | RFC 3986, Appendix A}
 * @see {@link https://www.rfc-editor.org/rfc/rfc3987#section-2.2 | RFC 3987, section 2.2}
 * @see {@link https://www.rfc-editor.org/rfc/rfc3986#section-5.2 | RFC 3986, section 5.2}
 */
import { regex } from "arkregex";
import { utf8Text } from "@bjornpagen/grizzle-text/decode";
import type { NamespacesVersion } from "#crust/namespaces.ts";

/**
 * RFC 3986's `unreserved` as the body of a class: `ALPHA / DIGIT / "-" / "." / "_" / "~"`.
 */
const uriUnreserved = "A-Za-z0-9\\-._~";

/**
 * RFC 3986's `sub-delims` as the body of a class.
 */
const uriSubDelims = "!$&'()*+,;=";

/**
 * RFC 3986's `pct-encoded`: `"%" HEXDIG HEXDIG`, a hex digit of either case (RFC 5234 §2.3 reads
 * ABNF's quoted `"A"` to `"F"` without regard to case).
 */
const uriPctEncoded = "%[0-9A-Fa-f]{2}";

/**
 * RFC 3986's `dec-octet`, 0 to 255 with no leading zero.
 */
const uriDecOctet = "(?:[0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])";

/**
 * RFC 3986's `h16`, one to four hex digits.
 */
const uriH16 = "[0-9A-Fa-f]{1,4}";

/**
 * RFC 3986's `ls32`: `( h16 ":" h16 ) / IPv4address`.
 */
const uriLs32 = `(?:${uriH16}:${uriH16}|${uriDecOctet}\\.${uriDecOctet}\\.${uriDecOctet}\\.${uriDecOctet})`;

/**
 * RFC 3986's `IPv6address`, its nine alternatives in the Appendix's order.
 */
const uriIpv6 = `(?:(?:${uriH16}:){6}${uriLs32}|::(?:${uriH16}:){5}${uriLs32}|(?:${uriH16})?::(?:${uriH16}:){4}${uriLs32}|(?:(?:${uriH16}:){0,1}${uriH16})?::(?:${uriH16}:){3}${uriLs32}|(?:(?:${uriH16}:){0,2}${uriH16})?::(?:${uriH16}:){2}${uriLs32}|(?:(?:${uriH16}:){0,3}${uriH16})?::${uriH16}:${uriLs32}|(?:(?:${uriH16}:){0,4}${uriH16})?::${uriLs32}|(?:(?:${uriH16}:){0,5}${uriH16})?::${uriH16}|(?:(?:${uriH16}:){0,6}${uriH16})?::)`;

/**
 * Build the pattern source of a reference over an `unreserved` class: RFC 3986's `URI-reference`
 * when the class is RFC 3986's, RFC 3987's `IRI-reference` when it is `iunreserved` and the query
 * also admits `iprivate`.
 *
 * The productions are RFC 3986's, unanchored. `host` is an `IP-literal` (`"[" ( IPv6address /
 * IPvFuture ) "]"`, the `"v"` of `IPvFuture` of either case, its characters RFC 3986's
 * `unreserved` in an IRI too) or a `reg-name`; its third alternative, `IPv4address`, is left out,
 * because every one is a `reg-name` too, of digits and `.`, so the language is the same.
 * `"//" authority path-abempty` is the branch `hier-part` and `relative-part` share. A `URI` is
 * `scheme ":" hier-part` and a `relative-ref` a `relative-part`, each path's empty alternative its
 * group's `?`, then the `[ "?" query ] [ "#" fragment ]` both end with. A `relative-part`'s
 * `path-noscheme` begins with a `segment-nz-nc`, a segment with no `:`, so no relative reference
 * reads as a scheme.
 *
 * @param unreserved - The `unreserved` class's body.
 * @param privateUse - The class body `iquery` adds, empty for a URI.
 * @returns The pattern source, typed as its literal text, so a caller such as grizzle's
 *   `str.regex` checks the pattern when it is compiled.
 */
const referenceOf = <U extends string, P extends string>(unreserved: U, privateUse: P) => {
  const pchar = `(?:[${unreserved}${uriSubDelims}:@]|${uriPctEncoded})` as const;
  const host =
    `(?:\\[(?:${uriIpv6}|[Vv][0-9A-Fa-f]+\\.[${uriUnreserved}${uriSubDelims}:]+)\\]|(?:[${unreserved}${uriSubDelims}]|${uriPctEncoded})*)` as const;
  const networkPath =
    `//(?:(?:[${unreserved}${uriSubDelims}:]|${uriPctEncoded})*@)?${host}(?::[0-9]*)?(?:/${pchar}*)*` as const;
  const pathAbsolute = `/(?:${pchar}+(?:/${pchar}*)*)?` as const;

  return `(?:[A-Za-z][A-Za-z0-9+\\-.]*:(?:${networkPath}|${pathAbsolute}|${pchar}+(?:/${pchar}*)*)?|(?:${networkPath}|${pathAbsolute}|(?:[${unreserved}${uriSubDelims}@]|${uriPctEncoded})+(?:/${pchar}*)*)?)(?:\\?(?:${pchar}|[/?${privateUse}])*)?(?:#(?:${pchar}|[/?])*)?` as const;
};

/**
 * RFC 3987's `ucschar` as the body of a class, for a pattern read with the `u` flag.
 */
const ucschar =
  "\\u{A0}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFEF}\\u{10000}-\\u{1FFFD}\\u{20000}-\\u{2FFFD}\\u{30000}-\\u{3FFFD}\\u{40000}-\\u{4FFFD}\\u{50000}-\\u{5FFFD}\\u{60000}-\\u{6FFFD}\\u{70000}-\\u{7FFFD}\\u{80000}-\\u{8FFFD}\\u{90000}-\\u{9FFFD}\\u{A0000}-\\u{AFFFD}\\u{B0000}-\\u{BFFFD}\\u{C0000}-\\u{CFFFD}\\u{D0000}-\\u{DFFFD}\\u{E1000}-\\u{EFFFD}";

/**
 * RFC 3987's `iprivate` as the body of a class, for a pattern read with the `u` flag.
 */
const iprivate = "\\u{E000}-\\u{F8FF}\\u{F0000}-\\u{FFFFD}\\u{100000}-\\u{10FFFD}";

/**
 * RFC 3986's `URI-reference`, unanchored, of US-ASCII alone: the one source of the pattern
 * crust's reader holds an XML 1.0 namespace name to and pantry's `NamespaceUri` column holds a
 * stored one to.
 */
export const uriReference = referenceOf(uriUnreserved, "");

/**
 * The start of RFC 3986's `absolute-URI` (section 4.3), unanchored: a `scheme` (section 3.1), a
 * letter then letters, digits, `+`, `-` and `.`, and a colon. Every URI reference that does not
 * begin so is a `relative-ref` (section 4.2), so a namespace name that does not is a relative
 * namespace URI, which Canonical XML 1.0 cannot canonicalize (section 2.1): the one source of the
 * test canonicalization refuses such a name by and of pantry's `NamespaceUri` column pattern, which
 * refuses one at admission.
 */
export const uriScheme = "[A-Za-z][A-Za-z0-9+\\-.]*:" as const;

/**
 * The namespace-name grammar of each edition of Namespaces in XML, anchored: RFC 3986's
 * `URI-reference` for 1.0 ("An XML namespace is identified by a URI reference [RFC3986]", section
 * 2.1), RFC 3987's `IRI-reference` for 1.1 ("The attribute's normalized value MUST be either an IRI
 * reference ... or an empty string", section 3).
 */
const namespaceNames = {
  "1.0": regex.as(`^${uriReference}$`, "u"),
  "1.1": regex.as(`^${referenceOf(`${uriUnreserved}${ucschar}`, iprivate)}$`, "u"),
} as const;

/**
 * Test whether a namespace declaration's normalized value is a namespace name: a URI reference
 * under Namespaces in XML 1.0, an IRI reference under 1.1.
 *
 * The empty value matches both grammars, but Namespaces in XML gives it its own meaning: it
 * undeclares the default namespace, or, in an XML 1.0 document, breaks No Prefix Undeclaring. So
 * the reader judges an empty value apart and asks this only of one that is not empty.
 *
 * @param value - The normalized value, not empty, character references replaced and white space
 *   kept as section 3.3.3's normalization leaves it.
 * @param namespaces - The edition of Namespaces in XML the document is held to.
 * @returns Whether the value is a reference of the edition's grammar.
 * @see {@link https://www.w3.org/TR/2009/REC-xml-names-20091208/#ns-decl | Namespaces in XML 1.0 (Third Edition), section 3}
 * @see {@link https://www.w3.org/TR/2006/REC-xml-names11-20060816/#ns-decl | Namespaces in XML 1.1 (Second Edition), section 3}
 */
export const isNamespaceName = (value: string, namespaces: NamespacesVersion): boolean =>
  namespaceNames[namespaces].test(value);

/**
 * A component a reference may leave out (§5.2.1): stated, its text, or unstated, which the resolver
 * tells apart from one stated empty, as `?` and `#` with nothing after them state one.
 */
type Part = { readonly kind: "stated"; readonly text: string } | { readonly kind: "unstated" };

const unstated: Part = { kind: "unstated" };

const stated = (text: string): Part => ({ kind: "stated", text });

/**
 * A part as recomposition writes it (§5.3): its text between `before` and `after`, or nothing where
 * it is unstated.
 */
const written = (part: Part, before: string, after: string): string =>
  part.kind === "stated" ? `${before}${part.text}${after}` : "";

/**
 * A reference's five components (§3, as Appendix B splits them), its path always stated, the rest
 * Parts.
 */
interface Components {
  readonly scheme: Part;
  readonly authority: Part;
  readonly path: string;
  readonly query: Part;
  readonly fragment: Part;
}

/**
 * The components of a reference, split as Appendix B's expression splits it,
 * `^(([^:/?#]+):)?(//([^/?#]*))?([^?#]*)(\?([^#]*))?(#(.*))?`: a scheme of no `:`, `/`, `?` or `#`
 * before the first `:`, an authority after `//` up to the next `/`, `?` or `#`, the path up to `?`
 * or `#`, the query after `?` up to `#` and the fragment after `#`. Every string splits so.
 */
const componentsOf = (reference: string): Components => {
  const hash = reference.indexOf("#");
  const fragment = hash < 0 ? unstated : stated(reference.slice(hash + 1));
  const beforeFragment = hash < 0 ? reference : reference.slice(0, hash);
  const mark = beforeFragment.indexOf("?");
  const query = mark < 0 ? unstated : stated(beforeFragment.slice(mark + 1));
  const hierarchical = mark < 0 ? beforeFragment : beforeFragment.slice(0, mark);
  const colon = hierarchical.indexOf(":");
  let firstDelimiter = hierarchical.length;
  for (const delimiter of ["/", "?", "#"]) {
    const at = hierarchical.indexOf(delimiter);
    if (at >= 0 && at < firstDelimiter) {
      firstDelimiter = at;
    }
  }
  const schemed = colon > 0 && colon < firstDelimiter;
  const scheme = schemed ? stated(hierarchical.slice(0, colon)) : unstated;
  const afterScheme = schemed ? hierarchical.slice(colon + 1) : hierarchical;
  if (!afterScheme.startsWith("//")) {
    return { authority: unstated, fragment, path: afterScheme, query, scheme };
  }
  const slash = afterScheme.indexOf("/", 2);
  const end = slash < 0 ? afterScheme.length : slash;
  return {
    authority: stated(afterScheme.slice(2, end)),
    fragment,
    path: afterScheme.slice(end),
    query,
    scheme,
  };
};

/**
 * A path with its dot segments removed (`walked`): the path remove_dot_segments gives, and how many
 * of its `..` segments climbed past its root, each one that found no segment before it to remove,
 * which the RFC drops.
 */
interface Walked {
  readonly path: string;
  readonly climbed: number;
}

/**
 * Remove_dot_segments (§5.2.4): the path's `.` and `..` segments interpreted and removed, by the
 * RFC's own loop over an input buffer and an output buffer, steps A to E, counting each `..` that
 * steps up past no segment: a leading `../` or `..` (steps A and D, which only a relative path's
 * start meets, no segment yet passed), or a `/../` or `/..` (step C) with no segment passed and not
 * yet stepped up from. The segments passed are counted (`depth`), not read from the output, which
 * cannot tell them: a relative path that step A leaves at a `/` holds an empty segment before it,
 * which the RFC's output writes as no segment and its `/` as a root (`.//..` passes the empty
 * segment and steps back up from it, a walk that climbs nothing). Only a literal `.` or `..` is a
 * dot segment, `%2E` and `%2E%2E` none.
 */
const walked = (path: string): Walked => {
  let input = path;
  let output = "";
  let climbed = 0;
  let depth = 0;
  /**
   * The output with its last segment removed, a step up from the last segment passed, or a climb
   * past none.
   */
  const up = (): string => {
    if (depth === 0) {
      climbed += 1;
    } else {
      depth -= 1;
    }
    return output.slice(0, Math.max(0, output.lastIndexOf("/")));
  };
  /**
   * A leading `../` or `./` removed (step A), the empty segment it leaves before a `/` passed.
   */
  const leading = (dots: number): void => {
    input = input.slice(dots + 1);
    if (input.startsWith("/")) {
      depth += 1;
    }
  };
  while (input.length > 0) {
    if (input.startsWith("../")) {
      leading(2);
      climbed += 1;
    } else if (input.startsWith("./")) {
      leading(1);
    } else if (input.startsWith("/./")) {
      input = input.slice(2);
    } else if (input === "/.") {
      input = "/";
    } else if (input.startsWith("/../")) {
      input = input.slice(3);
      output = up();
    } else if (input === "/..") {
      input = "/";
      output = up();
    } else if (input === "..") {
      input = "";
      climbed += 1;
    } else if (input === ".") {
      input = "";
    } else {
      const next = input.indexOf("/", input.startsWith("/") ? 1 : 0);
      const end = next < 0 ? input.length : next;
      output += input.slice(0, end);
      input = input.slice(end);
      depth += 1;
    }
  }
  return { climbed, path: output };
};

/**
 * Remove_dot_segments (§5.2.4): the path's `.` and `..` segments interpreted and removed
 * (`walked`).
 */
export const removeDotSegments = (path: string): string => walked(path).path;

/**
 * Merge (§5.2.3): a relative path against the base's, after the base's last `/`, or after `/` for
 * an empty one.
 */
const merge = (base: Components, path: string): string => {
  if (base.authority.kind === "stated" && base.path === "") {
    return `/${path}`;
  }
  const slash = base.path.lastIndexOf("/");
  return slash < 0 ? path : `${base.path.slice(0, slash + 1)}${path}`;
};

/**
 * Component recomposition (§5.3).
 */
const recomposed = (t: Components): string =>
  `${written(t.scheme, "", ":")}${written(t.authority, "//", "")}${t.path}${written(t.query, "?", "")}${written(t.fragment, "#", "")}`;

/**
 * The target of `reference` resolved against `base` (§5.2.2, Transform References, strict), and how
 * many `..` segments of the path its dot segments were removed from climbed past that path's root
 * (`walked`), none where no path is walked: the RFC's pseudocode, each branch its own.
 */
const resolution = (
  base: string,
  reference: string,
): { readonly target: string; readonly climbed: number } => {
  const b = componentsOf(base);
  const r = componentsOf(reference);
  if (r.scheme.kind === "stated") {
    const path = walked(r.path);
    return { climbed: path.climbed, target: recomposed({ ...r, path: path.path }) };
  }
  if (r.authority.kind === "stated") {
    const path = walked(r.path);
    return {
      climbed: path.climbed,
      target: recomposed({ ...r, scheme: b.scheme, path: path.path }),
    };
  }
  if (r.path === "") {
    return {
      climbed: 0,
      target: recomposed({
        scheme: b.scheme,
        authority: b.authority,
        path: b.path,
        query: r.query.kind === "stated" ? r.query : b.query,
        fragment: r.fragment,
      }),
    };
  }
  const path = walked(r.path.startsWith("/") ? r.path : merge(b, r.path));
  return {
    climbed: path.climbed,
    target: recomposed({
      scheme: b.scheme,
      authority: b.authority,
      path: path.path,
      query: r.query,
      fragment: r.fragment,
    }),
  };
};

/**
 * The target of `reference` resolved against `base` (§5.2.2, Transform References, strict),
 * recomposed, every `..` that climbs past its path's root dropped, as the RFC states.
 */
export const resolveReference = (base: string, reference: string): string =>
  resolution(base, reference).target;

/**
 * A reference resolved within its base: `Within`, its target, the RFC's (resolveReference), where
 * no `..` segment of the path it walks climbs past that path's root; `AboveBase` where some do,
 * `climbed` how many, each a step above the base's root that the RFC's resolution drops, so a
 * hierarchy rooted at the base (a package's entries under its root) holds no target of it.
 */
export type WithinBase =
  | { readonly _tag: "Within"; readonly target: string }
  | { readonly _tag: "AboveBase"; readonly climbed: number };

/**
 * `reference` resolved within `base` (WithinBase): the RFC's resolution (§5.2.2), its target where
 * its walk stays at or below the base's root, or the count of `..` segments that climbed past it,
 * by the one walk resolveReference reads.
 */
export const resolveWithin = (base: string, reference: string): WithinBase => {
  const { target, climbed } = resolution(base, reference);
  return climbed === 0 ? { _tag: "Within", target } : { _tag: "AboveBase", climbed };
};

/**
 * The hex digits, either case.
 */
const hexDigits = "0123456789abcdefABCDEF";

/**
 * Whether `digits` are two hex digits, either case: the two after a `%` that begins a `%HH` (§2.1).
 */
const isHexPair = (digits: string): boolean =>
  digits.length === 2 &&
  hexDigits.includes(digits.charAt(0)) &&
  hexDigits.includes(digits.charAt(1));

/**
 * Whether a written segment is made of dots alone, one of them written `%2E`: a dot segment once
 * decoded.
 */
const isWrittenDots = (segment: string): boolean => {
  const literal = segment.replaceAll("%2E", "").replaceAll("%2e", "");
  return literal.length < segment.length && literal.replaceAll(".", "") === "";
};

/**
 * The path a percent-encoded URI path spells (RFC 3986 §2.1, §2.5), or undefined where it spells
 * none: a `%` that begins no `%HH` (§2.1 gives it no octet), escaped octets that are no UTF-8 (each
 * maximal run of escapes must be well-formed UTF-8 on its own, The Unicode Standard Table 3-7, a
 * literal character, whose own octets are UTF-8, ending a run), an escape of U+0000, which no text
 * holds, or of `/`, which would join two segments (§2.2: an encoded reserved character is data),
 * and a segment made of dots alone of which one is written `%2E`, which would decode to a dot
 * segment the written path does not hold. Every other character stands as written, a literal `/`,
 * `.` or `..` among them. The definition the engine's library function decodedPath
 * (physical/ddl/library.ts) computes in SQL, by the same reading: the text's pieces between its
 * `%`s, the first all literal, every other an escape's two hex digits then a literal, each run of
 * escapes read by the strict UTF-8 reader (utf8.ts utf8Text).
 */
export const decodedPath = (text: string): string | undefined => {
  if (text.split("/").some(isWrittenDots)) {
    return undefined;
  }
  const [first = "", ...escapes] = text.split("%");
  let path = first;
  let run: number[] = [];
  for (const piece of escapes) {
    const digits = piece.slice(0, 2);
    if (!isHexPair(digits)) {
      return undefined;
    }
    const octet = Number.parseInt(digits, 16);
    if (octet === 0x00 || octet === 0x2f) {
      return undefined;
    }
    run.push(octet);
    if (piece.length > 2) {
      const decoded = utf8Text(Uint8Array.from(run));
      if (decoded === undefined) {
        return undefined;
      }
      path += decoded + piece.slice(2);
      run = [];
    }
  }
  if (run.length === 0) {
    return path;
  }
  const decoded = utf8Text(Uint8Array.from(run));
  return decoded === undefined ? undefined : path + decoded;
};
