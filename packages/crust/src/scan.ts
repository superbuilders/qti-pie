/**
 * Crust's tokenizer: one pass over a document's text that holds it to XML's well-formedness and
 * hands each construct it reads to a {@link ScanSink}, which builds the tree.
 *
 * The cost of a scan is one pass over the text and an object a construct: markup is found by
 * native searches (`indexOf` for the next `<`, `&`, `]]>` and quote, each search resumed past the
 * last, so each covers the text once), a run of text or an attribute value with nothing to
 * expand is one slice, and one native search finds the first character outside `Char` before the
 * scan starts. That character is reported where it stands: a failure the scan meets after it, the
 * sink's among them, gives way to it, so the first failure in document order is the one reported.
 *
 * The scan reads the text the prolog's lexer (`#crust/dtd.ts`) has already read up to
 * {@link Prolog.bodyStart}: the XML declaration and the document type declaration are taken as
 * the lexer found them, and every comment and processing instruction around them is read here.
 * Under an XML declaration whose version is not `1.0`, the scan holds the text to XML 1.1: NEL
 * and U+2028 end a line, and the C0 and C1 controls may be written only as references.
 *
 * @module
 * @see {@link https://www.w3.org/TR/2008/REC-xml-20081126/ | XML 1.0 (Fifth Edition)}
 * @see {@link https://www.w3.org/TR/2006/REC-xml11-20060816/ | XML 1.1 (Second Edition)}
 */
import { regex } from "arkregex";
import { Option } from "effect";
import { PREDEFINED } from "#crust/dtd.ts";
import type { Prolog } from "#crust/dtd.ts";
import { WellFormednessError } from "#crust/errors.ts";
import type { ReaderRefusal } from "#crust/errors.ts";
import { NAME, NAME_CHAR } from "#crust/names.ts";
import type { UnresolvedAttribute } from "#crust/namespaces.ts";
import { positionOf } from "#crust/position.ts";

/**
 * Why a scan stopped: the text is not well-formed, or the sink refused what it was handed.
 */
export type ScanFailure = WellFormednessError | ReaderRefusal;

/**
 * What a scan hands each construct it reads to, in document order. A start tag and an instruction
 * may be refused, which stops the scan unless a character outside `Char` stands before the
 * construct's end; every other construct is taken.
 */
export interface ScanSink {
  /**
   * Take the document's comment, inside the root element or around it.
   */
  readonly comment: (text: string) => void;
  /**
   * Take a CDATA section inside the root element, its line ends made line feeds.
   */
  readonly cdata: (value: string) => void;
  /**
   * Take the document type declaration, at its place among the prolog's comments and
   * instructions.
   */
  readonly doctype: () => void;
  /**
   * Take the end of the innermost open element, by its end tag or an empty-element tag's close.
   */
  readonly endTag: () => void;
  /**
   * Take a processing instruction: its target, its data without the white space after the target,
   * and the offset just past its `?>`.
   */
  readonly instruction: (target: string, data: string, end: number) => ScanFailure | undefined;
  /**
   * Take a start tag or an empty-element tag: the element's name, its attributes in the order
   * written, each value normalized and its references replaced, the offset of its `<` and the
   * offset just past its `>`.
   */
  readonly startTag: (
    name: string,
    attributes: UnresolvedAttribute[],
    start: number,
    end: number,
  ) => ScanFailure | undefined;
  /**
   * Take a run of character data inside the root element, never empty, its references replaced
   * and its line ends made line feeds.
   */
  readonly text: (value: string) => void;
}

/**
 * A code unit that may be a character XML 1.0 allows nowhere in a document (`Char`, section 2.2):
 * a C0 control but TAB, LF and CR, U+FFFE or U+FFFF, or a surrogate, which is one only when no
 * other completes it ({@link Scan.#firstNonCharacter}).
 */
const NOT_CHAR_10 = regex(
  "[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\uD800-\\uDFFF\\uFFFE\\uFFFF]",
  "g",
);

/**
 * A code unit that may be a character XML 1.1 allows nowhere as itself (`Char` and
 * `RestrictedChar`, section 2.2): a C0 control but TAB, LF and CR, a C1 control but NEL, U+FFFE or
 * U+FFFF, or a surrogate no other completes.
 */
const NOT_CHAR_11 = regex(
  "[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F-\\u0084\\u0086-\\u009F\\uD800-\\uDFFF\\uFFFE\\uFFFF]",
  "g",
);

/**
 * A line end XML 1.0 makes a line feed (section 2.11): CR LF, or a CR alone.
 */
const LINE_END_10 = regex("\r\n?", "g");

/**
 * A line end XML 1.1 makes a line feed (section 2.11): CR followed by LF or NEL, a CR alone, NEL
 * or U+2028.
 */
const LINE_END_11 = regex("\r[\n\\u0085]?|[\\u0085\\u2028]", "g");

/**
 * A character an XML 1.0 attribute value makes a space (section 3.3.3): a line end, which counts
 * once, TAB or LF.
 */
const VALUE_SPACE_10 = regex("\r\n?|[\t\n]", "g");

/**
 * A character an XML 1.1 attribute value makes a space: an XML 1.1 line end, TAB or LF.
 */
const VALUE_SPACE_11 = regex("\r[\n\\u0085]?|[\t\n\\u0085\\u2028]", "g");

/**
 * A character other than white space, as XML 1.0 counts it (`S`, [3]).
 */
const NOT_SPACE_10 = regex("[^ \t\n\r]", "");

/**
 * A character other than white space, as XML 1.1 counts it, NEL and U+2028 being line ends.
 */
const NOT_SPACE_11 = regex("[^ \t\n\r\\u0085\\u2028]", "");

/**
 * A name (`Name`, [5]) at the search's position.
 */
const NAME_AT = regex.as(NAME, "uy");

/**
 * One character that may continue a name (`NameChar`, [4a]) at the search's position.
 */
const NAME_CHAR_AT = regex.as(`[${NAME_CHAR}]`, "uy");

/**
 * The digits of a hexadecimal character reference after `&#x`.
 */
const HEX_DIGITS = regex("^[0-9A-Fa-f]+$", "");

/**
 * The digits of a decimal character reference after `&#`.
 */
const DECIMAL_DIGITS = regex("^[0-9]+$", "");

/**
 * The whole of a name (`Name`, [5]).
 */
const WHOLE_NAME = regex.as(`^${NAME}$`, "u");

/**
 * The most attributes a start tag's check for a repeated name compares pairwise; past it the check
 * goes through a set, so its cost stays linear in the attributes.
 *
 * @limitKind measured
 * @owner crust's tokenizer (src/scan.ts, Scan's repeatedAttribute)
 * @unit attributes of one start tag
 * @scope the duplicate-name check of each start tag the scan reads
 * @evidence work/dupes.ts in packages/crust (uncommitted run output, `node work/dupes.ts` in a
 *   one-core unit): each form timed over 2,000,000 attribute names for 2 to 64 attributes
 * @observed 2026-12-11, about 16:00 UTC
 * @environment metis-box: AWS Graviton, 64 cores, 512 GiB, Ubuntu 26.04 arm64, the run as the
 *   machine's priority unit at CPUQuota=100%; Node 26.15.0
 * @workload distinct names of 13 to 15 characters, sliced from one source text as the scan slices
 *   them, every comparison reaching the end (no name repeated)
 * @result per check: 16 attributes, 287 ns pairwise against 353 ns through a set; 24, 621 against
 *   570; 2, 8 against 44; 64, 5,591 against 1,266
 * @decision the largest measured count at which pairwise is still cheaper; between 16 and 24 is
 *   unmeasured, and either form there costs within a fifth of the other
 * @revalidate a Node upgrade, or another machine or architecture
 */
const pairwiseAttributesMax = 16;

/**
 * Tell whether an ASCII code unit may begin a name: a letter, `_` or `:`.
 *
 * @param unit - The code unit.
 * @returns True for one that may.
 */
const startsAsciiName = (unit: number): boolean => {
  const letter = unit | 0x20;

  return (letter >= 0x61 && letter <= 0x7a) || unit === 0x5f || unit === 0x3a;
};

/**
 * Tell whether an ASCII code unit may continue a name: one that may begin it, a digit, `-` or `.`.
 *
 * @param unit - The code unit.
 * @returns True for one that may.
 */
const continuesAsciiName = (unit: number): boolean =>
  startsAsciiName(unit) || (unit >= 0x30 && unit <= 0x39) || unit === 0x2d || unit === 0x2e;

/**
 * Tell whether a code point is a character a reference may name (`Char`, section 2.2; Legal
 * Character, section 4.1): XML 1.1 lets a reference name any character but NUL.
 *
 * @param point - The code point.
 * @param version11 - Whether the document is held to XML 1.1.
 * @returns True for one a reference may name.
 */
const isReferable = (point: number, version11: boolean): boolean =>
  (version11 ? point >= 0x1 : point === 0x9 || point === 0xa || point === 0xd || point >= 0x20) &&
  (point <= 0xd7_ff ||
    (point >= 0xe0_00 && point <= 0xff_fd) ||
    (point >= 0x1_00_00 && point <= 0x10_ff_ff));

/**
 * Write a code point as `U+` and four or more hexadecimal digits.
 *
 * @param point - The code point.
 * @returns Its name.
 */
const codePointName = (point: number): string =>
  `U+${point.toString(16).toUpperCase().padStart(4, "0")}`;

/**
 * Show the character at an offset for a message: `"x"`, its code point for a control, a space or
 * U+FEFF, which show nothing, or "the end of the document".
 *
 * @param text - The text.
 * @param offset - The offset.
 * @returns The character, as a message shows it.
 */
const shown = (text: string, offset: number): string => {
  const point = text.codePointAt(offset);
  if (point === undefined) {
    return "the end of the document";
  }

  return point <= 0x20 || (point >= 0x7f && point <= 0x9f) || point === 0xfe_ff
    ? codePointName(point)
    : `"${String.fromCodePoint(point)}"`;
};

/**
 * One scan of a document's text: where it stands, the elements open, and the next place of each
 * character it searches for, so each native search resumes past the last.
 */
class Scan {
  readonly #lineEnds: boolean;
  readonly #nonCharacter: number;
  readonly #open: string[] = [];
  readonly #openStart: number[] = [];
  readonly #prolog: Prolog;
  readonly #references: ReadonlyMap<string, string>;
  readonly #seen = new Set<string>();
  readonly #sink: ScanSink;
  readonly #text: string;
  readonly #version11: boolean;
  #ampersand = -1;
  #failure: ScanFailure | undefined;
  /**
   * The first `<` past the last attribute value read, `Infinity` where none is: the scan's next
   * markup once that tag ends, so the scan resumes from it rather than search again.
   */
  #less = -1;
  /**
   * The first LF and the first TAB at or past the last attribute value read, `Infinity` where none
   * is.
   */
  #lineFeed = -1;
  #tab = -1;
  #rootClosed = false;
  #rootSeen = false;
  #sectionEnd = -1;

  constructor(
    text: string,
    prolog: Prolog,
    references: ReadonlyMap<string, string>,
    sink: ScanSink,
  ) {
    this.#text = text;
    this.#prolog = prolog;
    this.#references = references;
    this.#sink = sink;
    this.#version11 = Option.exists(prolog.declaration, ({ version }) => version !== "1.0");
    this.#lineEnds = this.#version11 ? text.search(LINE_END_11) !== -1 : text.includes("\r");
    this.#nonCharacter = this.#firstNonCharacter();
  }

  /**
   * The offset of the first character outside `Char`, -1 where there is none: one native search,
   * resumed past each surrogate pair it stops at.
   */
  #firstNonCharacter(): number {
    const text = this.#text;
    const search = this.#version11 ? NOT_CHAR_11 : NOT_CHAR_10;
    search.lastIndex = 0;
    for (let found = search.exec(text); found !== null; found = search.exec(text)) {
      const unit = text.charCodeAt(found.index);
      const next = text.charCodeAt(found.index + 1);
      if (!(unit >= 0xd8_00 && unit <= 0xdb_ff && next >= 0xdc_00 && next <= 0xdf_ff)) {
        return found.index;
      }

      search.lastIndex = found.index + 2;
    }

    return -1;
  }

  /**
   * Scan the whole text.
   *
   * @returns The first failure in document order; `undefined` for a well-formed document.
   */
  run(): ScanFailure | undefined {
    const text = this.#text;
    let position = this.#declarationEnd();
    while (position >= 0) {
      const ahead = this.#less >= position ? this.#less : text.indexOf("<", position);
      const less = ahead === Number.POSITIVE_INFINITY ? -1 : ahead;
      const end = less === -1 ? text.length : less;
      if (end > position && !this.#characters(position, end)) {
        return this.#failure;
      }

      if (less === -1) {
        return this.#finish();
      }

      position = this.#markup(less);
    }

    return this.#failure;
  }

  /**
   * Where the body's scan starts: past the XML declaration the prolog's lexer read. A U+FEFF
   * left at the start is no byte order mark, which decoding removed, but a character before the
   * root element, and is refused there.
   */
  #declarationEnd(): number {
    return Option.isSome(this.#prolog.declaration) ? this.#text.indexOf("?>") + 2 : 0;
  }

  /**
   * Record a well-formedness failure at an offset, or the character outside `Char` that stands
   * before it, the earlier of the two.
   *
   * @returns -1, the offset a markup reader returns for a failure.
   */
  #fail(offset: number, message: string): -1 {
    const at = positionOf(this.#text, offset);
    this.#failure = this.#earliest(
      new WellFormednessError({
        ...at,
        message: `${String(at.line)}:${String(at.column)}: ${message}`,
      }),
      offset,
    );

    return -1;
  }

  /**
   * The failure a scan reports for one met at an offset: the character outside `Char` that stands
   * before it, if one does, else the failure itself.
   */
  #earliest(failure: ScanFailure, offset: number): ScanFailure {
    return this.#nonCharacter !== -1 && this.#nonCharacter < offset
      ? this.#nonCharacterFailure()
      : failure;
  }

  /**
   * The failure for the first character outside `Char`, which XML 1.1 lets a reference write
   * when it is a control.
   */
  #nonCharacterFailure(): WellFormednessError {
    const at = this.#nonCharacter;
    const point = this.#text.codePointAt(at) ?? 0;
    const where = positionOf(this.#text, at);
    const referable = this.#version11 && isReferable(point, true);

    return new WellFormednessError({
      ...where,
      message: `${String(where.line)}:${String(where.column)}: the document holds ${codePointName(point)}, a character XML ${this.#version11 ? "1.1" : "1.0"} ${referable ? "allows only as a character reference" : "allows nowhere in a document"} (Char, section 2.2). ${referable ? `Write it as &#x${point.toString(16).toUpperCase()}; or remove it.` : "Remove it from the source."}`,
    });
  }

  /**
   * The end of a scan that reached the end of the text: a character outside `Char`, a missing
   * root element, or an element left open is its failure, the first in document order.
   */
  #finish(): ScanFailure | undefined {
    if (this.#nonCharacter !== -1) {
      return this.#nonCharacterFailure();
    }

    const end = this.#text.length;
    const open = this.#open.at(-1);
    if (!this.#rootSeen || open !== undefined) {
      this.#fail(
        end,
        open === undefined
          ? "the document has no root element. An XML document holds exactly one element that contains the rest; add one."
          : `the element <${open}> is not closed before the end of the document. Close it with </${open}>.`,
      );

      return this.#failure;
    }

    return undefined;
  }

  /**
   * Tell whether the code unit at an offset is white space (`S`, [3]), NEL and U+2028 among it in
   * an XML 1.1 document, where they end a line.
   */
  #isSpace(offset: number): boolean {
    const unit = this.#text.charCodeAt(offset);
    if (unit === 0x20) {
      return true;
    }

    if (unit < 0x20) {
      return unit === 0x0a || unit === 0x09 || unit === 0x0d;
    }

    return this.#version11 && (unit === 0x85 || unit === 0x20_28);
  }

  /**
   * The first offset at or past `offset` that is not white space.
   */
  #skipSpace(offset: number): number {
    let at = offset;
    while (this.#isSpace(at)) {
      at += 1;
    }

    return at;
  }

  /**
   * The end of the name that begins at an offset (`Name`, [5]): the offset itself where no name
   * begins. A name of ASCII is read a code unit at a time; one holding any other character is
   * read again whole by the production's class.
   */
  #nameEnd(offset: number): number {
    const text = this.#text;
    let unit = text.charCodeAt(offset);
    if (startsAsciiName(unit)) {
      let at = offset + 1;
      unit = text.charCodeAt(at);
      while (continuesAsciiName(unit)) {
        at += 1;
        unit = text.charCodeAt(at);
      }

      if (!(unit >= 0x80)) {
        return at;
      }
    } else if (!(unit >= 0x80)) {
      return offset;
    }

    NAME_AT.lastIndex = offset;

    return NAME_AT.test(text) ? NAME_AT.lastIndex : offset;
  }

  /**
   * Tell whether the character at an offset may continue a name (`NameChar`, [4a]).
   */
  #continuesName(offset: number): boolean {
    const unit = this.#text.charCodeAt(offset);
    if (unit < 0x80) {
      return continuesAsciiName(unit);
    }

    NAME_CHAR_AT.lastIndex = offset;

    return NAME_CHAR_AT.test(this.#text);
  }

  /**
   * Make a run's line ends line feeds (section 2.11), where the document holds any.
   */
  #lineFeeds(value: string): string {
    return this.#lineEnds
      ? value.replaceAll(this.#version11 ? LINE_END_11 : LINE_END_10, "\n")
      : value;
  }

  /**
   * Read the character data between two offsets: inside the root element, a run for the sink,
   * its references replaced, holding no `]]>`; around it, white space alone.
   *
   * @returns Whether the run is well-formed; the failure is recorded otherwise.
   */
  #characters(start: number, end: number): boolean {
    const text = this.#text;
    if (this.#open.length === 0) {
      const run = text.slice(start, end);
      const other = run.search(this.#version11 ? NOT_SPACE_11 : NOT_SPACE_10);
      if (other !== -1) {
        this.#fail(
          start + other,
          `the document holds ${shown(text, start + other)} ${this.#rootSeen ? "after" : "before"} its root element, where only white space, comments and processing instructions may stand (XML 1.0 [1] and [27]). Move the text inside the root element, or remove it.`,
        );

        return false;
      }

      return true;
    }

    if (this.#sectionEnd < start) {
      const found = text.indexOf("]]>", start);
      this.#sectionEnd = found === -1 ? Number.POSITIVE_INFINITY : found;
    }

    if (this.#sectionEnd < end) {
      this.#fail(
        this.#sectionEnd,
        `the text of <${this.#open.at(-1) ?? ""}> holds "]]>", which XML 1.0 forbids in character data ([14]). Write "]]&gt;" instead.`,
      );

      return false;
    }

    const value = this.#expanded(start, end, false);
    if (value === undefined) {
      return false;
    }

    this.#sink.text(value);

    return true;
  }

  /**
   * The value of text or an attribute value between two offsets: its line ends made line feeds
   * in text and spaces in a value, with TAB and LF spaces too in a value (section 3.3.3), and
   * each reference replaced by its character or its entity's replacement, which no normalization
   * touches.
   *
   * @returns The value; `undefined` for a malformed reference, the failure recorded.
   */
  #expanded(start: number, end: number, attribute: boolean): string | undefined {
    const text = this.#text;
    if (this.#ampersand < start) {
      const found = text.indexOf("&", start);
      this.#ampersand = found === -1 ? Number.POSITIVE_INFINITY : found;
    }

    if (this.#ampersand >= end) {
      return attribute && !this.#holdsBreak(start, end)
        ? text.slice(start, end)
        : this.#normalized(text.slice(start, end), attribute);
    }

    let value = "";
    let from = start;
    while (this.#ampersand < end) {
      const ampersand = this.#ampersand;
      value += this.#normalized(text.slice(from, ampersand), attribute);
      const semicolon = text.indexOf(";", ampersand + 1);
      if (semicolon === -1) {
        this.#fail(
          ampersand,
          `"&" begins a reference that no ";" ends. Write "&amp;" for a literal "&".`,
        );

        return undefined;
      }

      const replacement = this.#reference(ampersand, semicolon);
      if (replacement === undefined) {
        return undefined;
      }

      value += replacement;
      from = semicolon + 1;
      const found = text.indexOf("&", from);
      this.#ampersand = found === -1 ? Number.POSITIVE_INFINITY : found;
    }

    return value + this.#normalized(text.slice(from, end), attribute);
  }

  /**
   * A run of text or of an attribute value as written, its white space normalized as
   * {@link Scan.#expanded} says.
   */
  #normalized(value: string, attribute: boolean): string {
    if (!attribute) {
      return this.#lineFeeds(value);
    }

    const spaces = this.#version11 ? VALUE_SPACE_11 : VALUE_SPACE_10;
    if (value.search(spaces) !== -1) {
      return value.replaceAll(spaces, " ");
    }

    return value;
  }

  /**
   * Tell whether the source text between two offsets holds a character an attribute value makes
   * a space: TAB, LF or a line end. LF and TAB are found by native searches resumed past the last,
   * a line end only in a document that holds one.
   */
  #holdsBreak(start: number, end: number): boolean {
    const text = this.#text;
    if (this.#lineFeed < start) {
      const found = text.indexOf("\n", start);
      this.#lineFeed = found === -1 ? Number.POSITIVE_INFINITY : found;
    }

    if (this.#tab < start) {
      const found = text.indexOf("\t", start);
      this.#tab = found === -1 ? Number.POSITIVE_INFINITY : found;
    }

    if (this.#lineFeed < end || this.#tab < end) {
      return true;
    }

    if (!this.#lineEnds) {
      return false;
    }

    for (let index = start; index < end; index += 1) {
      const unit = text.charCodeAt(index);
      if (unit === 0x0d || (this.#version11 && (unit === 0x85 || unit === 0x20_28))) {
        return true;
      }
    }

    return false;
  }

  /**
   * The replacement of the reference between `&` and `;`: a character reference's character, a
   * predefined entity's, or the stand-in the reader gave an undeclared entity.
   *
   * @returns The replacement; `undefined` for a malformed reference, the failure recorded.
   */
  #reference(ampersand: number, semicolon: number): string | undefined {
    const name = this.#text.slice(ampersand + 1, semicolon);
    if (name.startsWith("#")) {
      const hex = name.startsWith("#x");
      const digits = name.slice(hex ? 2 : 1);
      const point = (hex ? HEX_DIGITS : DECIMAL_DIGITS).test(digits)
        ? Number.parseInt(digits, hex ? 16 : 10)
        : Number.NaN;
      if (!isReferable(point, this.#version11)) {
        this.#fail(
          ampersand,
          `the character reference &${name}; names no character XML ${this.#version11 ? "1.1" : "1.0"} allows (Legal Character, section 4.1, and [66]). Write a reference to an allowed character, "&#x" and hexadecimal digits or "&#" and decimal ones, or "&amp;" for a literal "&".`,
        );

        return undefined;
      }

      return String.fromCodePoint(point);
    }

    const replacement = PREDEFINED.get(name) ?? this.#references.get(name);
    if (replacement !== undefined) {
      return replacement;
    }

    this.#fail(
      ampersand,
      WHOLE_NAME.test(name)
        ? `the entity reference &${name}; names an entity the document does not declare. Declare it in the internal subset, or write the text it stands for.`
        : `"&" begins a reference whose name, ${JSON.stringify(name)}, is no XML name ([5]). Write "&amp;" for a literal "&".`,
    );

    return undefined;
  }

  /**
   * Read the markup that begins with `<` at an offset.
   *
   * @returns The offset after it; -1 for markup that is not well-formed, the failure recorded.
   */
  #markup(less: number): number {
    switch (this.#text.charCodeAt(less + 1)) {
      case 0x2f: {
        return this.#endTag(less);
      }
      case 0x21: {
        return this.#declaration(less);
      }
      case 0x3f: {
        return this.#instruction(less);
      }
      default: {
        return this.#startTag(less);
      }
    }
  }

  /**
   * Read a start tag or an empty-element tag (sections 3.1, [40] and [44]).
   */
  #startTag(less: number): number {
    const text = this.#text;
    const nameEnd = this.#nameEnd(less + 1);
    if (nameEnd === less + 1) {
      return this.#fail(
        less,
        `"<" is followed by ${shown(text, less + 1)}, but it must open a tag, a comment, a CDATA section or a processing instruction. Write "&lt;" for a literal "<".`,
      );
    }

    const name = text.slice(less + 1, nameEnd);
    if (this.#rootClosed) {
      return this.#fail(
        less,
        `the element <${name}> starts after the root element has ended, but an XML document holds exactly one root element ([1]). Wrap both elements in one root element.`,
      );
    }

    const attributes: UnresolvedAttribute[] = [];
    let at = nameEnd;
    let end: number;
    let empty = false;
    for (;;) {
      const spaced = this.#isSpace(at);
      at = this.#skipSpace(at);
      const unit = text.charCodeAt(at);
      if (unit === 0x3e) {
        end = at + 1;
        break;
      }

      if (unit === 0x2f) {
        if (text.charCodeAt(at + 1) !== 0x3e) {
          return this.#fail(
            at,
            `in the start tag <${name}>, "/" is followed by ${shown(text, at + 1)}, but it may only end an empty-element tag as "/>". Remove it, or write "/>".`,
          );
        }

        end = at + 2;
        empty = true;
        break;
      }

      if (Number.isNaN(unit)) {
        return this.#fail(
          less,
          `the start tag <${name}> is not closed before the end of the document. End it with ">".`,
        );
      }

      const attributeEnd = this.#nameEnd(at);
      if (attributeEnd === at || !spaced) {
        return this.#fail(
          at,
          attributeEnd === at
            ? `the start tag <${name}> holds ${shown(text, at)} where an attribute name, ">" or "/>" belongs ([40]). Remove it.`
            : `in the start tag <${name}>, the attribute ${text.slice(at, attributeEnd)} follows ${attributes.length === 0 ? "the element's name" : "the previous attribute's value"} with no white space between them ([40]). Add a space before it.`,
        );
      }

      const attribute = text.slice(at, attributeEnd);
      const equals = this.#skipSpace(attributeEnd);
      if (text.charCodeAt(equals) !== 0x3d) {
        return this.#fail(
          equals,
          `the attribute ${attribute} of <${name}> has no value ([41]). Write ${attribute}="…".`,
        );
      }

      const open = this.#skipSpace(equals + 1);
      const quote = text.charCodeAt(open);
      if (quote !== 0x22 && quote !== 0x27) {
        return this.#fail(
          open,
          `the value of attribute ${attribute} of <${name}> is not in quotes ([10]). Put it in double or single quotes.`,
        );
      }

      const close = text.indexOf(quote === 0x22 ? '"' : "'", open + 1);
      if (close === -1) {
        return this.#fail(
          open,
          `the value of attribute ${attribute} of <${name}> has no closing quote before the end of the document. Close it with ${quote === 0x22 ? "'\"'" : `"'"`}.`,
        );
      }

      if (this.#less <= open) {
        const found = text.indexOf("<", open + 1);
        this.#less = found === -1 ? Number.POSITIVE_INFINITY : found;
      }

      if (this.#less < close) {
        return this.#fail(
          this.#less,
          `the value of attribute ${attribute} of <${name}> holds "<", which no attribute value may hold ([10]). Write "&lt;" instead.`,
        );
      }

      const value = this.#expanded(open + 1, close, true);
      if (value === undefined) {
        return -1;
      }

      attributes.push({ qname: attribute, references: [], value });
      at = close + 1;
    }

    const repeated = this.#repeatedAttribute(attributes);
    if (repeated !== undefined) {
      return this.#fail(
        less,
        `the start tag <${name}> holds the attribute ${repeated} twice, which XML 1.0 forbids (Unique Att Spec, section 3.1). Remove one of them.`,
      );
    }

    const refused = this.#sink.startTag(name, attributes, less, end);
    if (refused !== undefined) {
      this.#failure = this.#earliest(refused, end);

      return -1;
    }

    this.#rootSeen = true;
    if (empty) {
      this.#sink.endTag();
      this.#rootClosed = this.#open.length === 0;
    } else {
      this.#open.push(name);
      this.#openStart.push(less + 1);
    }

    return end;
  }

  /**
   * The first attribute name a start tag writes a second time, in the order written; `undefined`
   * where every name is written once. Up to {@link pairwiseAttributesMax} attributes are compared
   * pairwise, more through a set, so the check is linear in the attributes however many there are.
   */
  #repeatedAttribute(attributes: readonly UnresolvedAttribute[]): string | undefined {
    if (attributes.length <= pairwiseAttributesMax) {
      for (let later = 1; later < attributes.length; later += 1) {
        const name = attributes[later]?.qname ?? "";
        for (let earlier = 0; earlier < later; earlier += 1) {
          const other = attributes[earlier]?.qname ?? "";
          if (other.length === name.length && other === name) {
            return name;
          }
        }
      }

      return undefined;
    }

    const seen = this.#seen;
    seen.clear();
    for (const { qname } of attributes) {
      if (seen.has(qname)) {
        return qname;
      }

      seen.add(qname);
    }

    return undefined;
  }

  /**
   * Read an end tag (section 3.1, [42]): it closes the innermost open element, by its name.
   */
  #endTag(less: number): number {
    const text = this.#text;
    const open = this.#open.at(-1);
    const start = less + 2;
    if (
      open === undefined ||
      !this.#repeats(this.#openStart.at(-1) ?? 0, start, open.length) ||
      this.#continuesName(start + open.length)
    ) {
      let written = start;
      while (this.#continuesName(written)) {
        written += 1;
      }

      const tag = `</${text.slice(start, written)}>`;

      return this.#fail(
        less,
        open === undefined
          ? `the end tag ${tag} closes no open element. Remove it.`
          : `the end tag ${tag} does not close the open element <${open}> (Element Type Match, section 3). Close <${open}> with </${open}> first.`,
      );
    }

    const close = this.#skipSpace(start + open.length);
    if (text.charCodeAt(close) !== 0x3e) {
      return this.#fail(
        close,
        `the end tag </${open}> holds ${shown(text, close)} after its name ([42]). End it with ">".`,
      );
    }

    this.#open.pop();
    this.#openStart.pop();
    this.#sink.endTag();
    this.#rootClosed = this.#open.length === 0;

    return close + 1;
  }

  /**
   * Tell whether the text at `at` repeats the `length` code units at `from`: an end tag's name
   * read against its start tag's, both in the source text.
   */
  #repeats(from: number, at: number, length: number): boolean {
    const text = this.#text;
    for (let index = 0; index < length; index += 1) {
      if (text.charCodeAt(from + index) !== text.charCodeAt(at + index)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Read markup that begins `<!`: a comment, a CDATA section or the document type declaration.
   */
  #declaration(less: number): number {
    const text = this.#text;
    if (text.startsWith("<!--", less)) {
      const dashes = text.indexOf("--", less + 4);
      if (dashes === -1) {
        return this.#fail(
          less,
          `the comment is not closed before the end of the document. End it with "-->".`,
        );
      }

      if (text.charCodeAt(dashes + 2) !== 0x3e) {
        return this.#fail(
          dashes,
          `the comment holds "--" before its end, which XML 1.0 forbids ([15]). Remove the "--", or end the comment with "-->".`,
        );
      }

      this.#sink.comment(this.#lineFeeds(text.slice(less + 4, dashes)));

      return dashes + 3;
    }

    if (text.startsWith("<![CDATA[", less)) {
      if (this.#open.length === 0) {
        return this.#fail(
          less,
          `the document holds a CDATA section ${this.#rootSeen ? "after" : "before"} its root element, where only white space, comments and processing instructions may stand (XML 1.0 [1]). Move it inside the root element, or remove it.`,
        );
      }

      const close = text.indexOf("]]>", less + 9);
      if (close === -1) {
        return this.#fail(
          less,
          `the CDATA section is not closed before the end of the document. End it with "]]>".`,
        );
      }

      this.#sink.cdata(this.#lineFeeds(text.slice(less + 9, close)));

      return close + 3;
    }

    const doctype = this.#prolog.doctype;
    if (
      text.startsWith("<!DOCTYPE", less) &&
      Option.isSome(doctype) &&
      !this.#rootSeen &&
      less === this.#prolog.bodyStart - doctype.value.length
    ) {
      this.#sink.doctype();

      return this.#prolog.bodyStart;
    }

    return this.#fail(
      less,
      text.startsWith("<!DOCTYPE", less)
        ? `the document type declaration stands after the root element or after another one, but a document has at most one, before its root element ([22]). Move it before the root element, or remove it.`
        : `"<!" is followed by ${shown(text, less + 2)}, but it may only open a comment "<!--", a CDATA section "<![CDATA[" or the document type declaration. Write "&lt;!" for literal text.`,
    );
  }

  /**
   * Read a processing instruction (section 2.6, [16]): its target, then its data after the white
   * space that follows the target, up to `?>`. The target `xml`, in any case, is reserved: the XML
   * declaration, which only the document's start may hold, is read by the prolog's lexer.
   */
  #instruction(less: number): number {
    const text = this.#text;
    const targetEnd = this.#nameEnd(less + 2);
    const after = text.charCodeAt(targetEnd);
    if (targetEnd === less + 2 || !(after === 0x3f || this.#isSpace(targetEnd))) {
      return this.#fail(
        targetEnd === less + 2 ? less : targetEnd,
        targetEnd === less + 2
          ? `the processing instruction has no target: "<?" is followed by ${shown(text, less + 2)} ([16] and [17]). Write a name right after "<?".`
          : `the processing instruction's target ${text.slice(less + 2, targetEnd)} is followed by ${shown(text, targetEnd)}, but white space or "?>" must follow it ([16]). Add a space after the target.`,
      );
    }

    const target = text.slice(less + 2, targetEnd);
    if (target.toLowerCase() === "xml") {
      return this.#fail(
        less,
        `the processing instruction's target ${target} is reserved for the XML declaration, which only the start of the document may hold ([17] and [23]). Move the declaration to the start, or rename the target.`,
      );
    }

    const dataStart = after === 0x3f ? targetEnd : this.#skipSpace(targetEnd);
    const close = text.indexOf("?>", dataStart);
    if (close === -1) {
      return this.#fail(
        less,
        `the processing instruction ${target} is not closed before the end of the document. End it with "?>".`,
      );
    }

    const refused = this.#sink.instruction(
      target,
      this.#lineFeeds(text.slice(dataStart, close)),
      close + 2,
    );
    if (refused !== undefined) {
      this.#failure = this.#earliest(refused, close + 2);

      return -1;
    }

    return close + 2;
  }
}

/**
 * Scan a document's text, handing each construct to `sink` in document order.
 *
 * @param text - The document's text with its declared entities substituted.
 * @param prolog - The prolog its lexer read: the declaration's version and span, and the
 *   document type declaration's text, which ends at {@link Prolog.bodyStart}.
 * @param references - The stand-in character of each entity the document references without
 *   declaring it, by name.
 * @param sink - What takes each construct.
 * @returns The first failure in document order: a `WellFormednessError` for text that is not
 *   well-formed, at its line and column, or what the sink refused; `undefined` when the document
 *   is well-formed and the sink took all of it.
 */
export const scan = (
  text: string,
  prolog: Prolog,
  references: ReadonlyMap<string, string>,
  sink: ScanSink,
): ScanFailure | undefined => new Scan(text, prolog, references, sink).run();
