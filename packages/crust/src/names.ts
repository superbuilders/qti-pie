import { regex } from "arkregex";
import { Option } from "effect";

/**
 * The characters that may start an XML name (XML 1.0 section 2.3, `NameStartChar`), as the inside
 * of a `u`-mode character class.
 */
const NAME_START = String.raw`:A-Z_a-zÀ-ÖØ-öø-˿Ͱ-ͽͿ-῿‌‍⁰-↏Ⰰ-⿯、-퟿豈-﷏ﷰ-�\u{10000}-\u{EFFFF}`;

/**
 * The characters that may continue an XML name (`NameChar`), as the inside of a `u`-mode character
 * class.
 */
export const NAME_CHAR = String.raw`${NAME_START}\-.0-9·̀-ͯ‿⁀`;

/**
 * An XML name (XML 1.0 section 2.3, [5] `Name`), unanchored, as the source of a `u`-mode pattern.
 */
export const NAME = String.raw`[${NAME_START}][${NAME_CHAR}]*`;

/**
 * The first character of a name, as XML 1.0's [4] NameStartChar admits it.
 */
const nameStart = regex.as(`^[${NAME_START}]`, "u");

/**
 * A name's two parts, by Namespaces in XML 1.0's [7] QName: the prefix, empty for an unprefixed
 * name, and the local part.
 */
export interface QName {
  readonly local: string;
  readonly prefix: string;
}

/**
 * Tell whether a text begins with a NameStartChar ([4]): an ASCII letter or `_` answers at once,
 * as nearly every name a document holds begins, and any other first character is asked of the
 * production's own class.
 *
 * @param text - The text, not empty.
 * @returns True when its first character is a NameStartChar.
 */
const startsName = (text: string): boolean => {
  const unit = text.charCodeAt(0) | 0x20;

  return (unit >= 0x61 && unit <= 0x7a) || text.charCodeAt(0) === 0x5f || nameStart.test(text);
};

/**
 * Split a name the parser has read as an XML Name into its QName parts.
 *
 * A Name is a QName when it holds at most one colon, which neither begins nor ends it, and the
 * local part after it begins with a NameStartChar other than the colon ([7] to [9] and [4]
 * NCName): `a:1b` is a Name and no QName, its local part beginning with a digit.
 *
 * @param name - The name, an XML Name.
 * @returns The parts; `None` when the name is no QName.
 */
export const qnameOf = (name: string): Option.Option<QName> =>
  Option.fromUndefinedOr(qnamePartsOf(name));

/**
 * {@link qnameOf}'s parts, `undefined` for a name that is no QName: the reader's form, which asks
 * it of every element and attribute name it reads.
 *
 * @param name - The name, an XML Name.
 * @returns The parts; `undefined` when the name is no QName.
 */
export const qnamePartsOf = (name: string): QName | undefined => {
  const colon = name.indexOf(":");
  const prefix = colon === -1 ? "" : name.slice(0, colon);
  const local = colon === -1 ? name : name.slice(colon + 1);

  return !local.includes(":") &&
    local !== "" &&
    startsName(local) &&
    (colon === -1 || prefix !== "")
    ? { local, prefix }
    : undefined;
};

/**
 * Test whether a name the parser has read as an XML Name is an NCName: a Name with no colon.
 *
 * @param name - The name, an XML Name.
 * @returns Whether it holds no colon.
 */
const isNCName = (name: string): boolean => !name.includes(":");

/**
 * The production a name must match where it stands, in a document Namespaces in XML governs:
 *
 * - `QName`: an element type or attribute name, in a start or end tag and in the DOCTYPE, ELEMENT and
 *   ATTLIST declarations that name one (section 5, [12] to [21]);
 * - `NCName`: every other token XML 1.0 requires to be a Name, which section 7 asks to "match this
 *   specification's production for NCName": an entity's name, declared or referenced, a notation's
 *   name, declared or listed in a NOTATION type, and a processing instruction's target;
 * - `Name`: a keyword XML 1.0 reads as a Name, an attribute type's, which neither section names.
 *
 * @see {@link https://www.w3.org/TR/2009/REC-xml-names-20091208/#Conformance | Namespaces in XML 1.0 (Third Edition), section 7}
 */
export type Production = "Name" | "NCName" | "QName";

/**
 * How each production judges a name: the violation's description, `None` for a name it admits.
 */
const productions: Readonly<Record<Production, (name: string) => Option.Option<string>>> = {
  NCName: (name) =>
    isNCName(name)
      ? Option.none()
      : Option.some(
          `the name "${name}" holds a colon, which Namespaces in XML section 7 forbids in every entity name, notation name and processing instruction target`,
        ),
  Name: () => Option.none(),
  QName: (name) =>
    Option.isSome(qnameOf(name))
      ? Option.none()
      : Option.some(
          `the name "${name}" is not a qualified name, which Namespaces in XML section 5 asks of every element and attribute name`,
        ),
};

/**
 * Judge a name the parser has read as an XML Name by the production it must match where it stands.
 *
 * @param name - The name, an XML Name.
 * @param production - The production.
 * @returns The violation's description; `None` when the name matches.
 */
export const productionViolation = (name: string, production: Production): Option.Option<string> =>
  productions[production](name);

/**
 * One whole XML name ([5] Name).
 */
const wholeName = regex.as(`^${NAME}$`, "u");

/**
 * Whether a text is one whole XML name ([5] Name). It answers a boolean, where the pattern's own
 * `test` narrows the text it refuses to `never`: the pattern is built at run time, so its type
 * knows no shape of the names it admits.
 *
 * @param text - The text.
 * @returns Whether the text is a Name.
 */
const isWholeName = (text: string): boolean => wholeName.test(text);

/**
 * Judge a whole text as a name of the production it must match where it stands, as the reader
 * does: an XML Name ([5]) first, then the production ({@link productionViolation}).
 *
 * @param text - The text.
 * @param production - The production.
 * @returns The violation's description; `None` when the text is such a name.
 */
export const nameViolation = (text: string, production: Production): Option.Option<string> =>
  isWholeName(text)
    ? productionViolation(text, production)
    : Option.some(`"${text}" is no XML name ([5] Name)`);

/**
 * The target `xml` in any case.
 */
const reservedTarget = regex("^xml$", "iu");

/**
 * Whether a processing instruction's target is the one Name XML 1.0's [17] PITarget excludes: `xml`
 * in any case.
 *
 * @param target - The target.
 * @returns Whether it spells `xml`.
 */
export const isReservedTarget = (target: string): boolean => reservedTarget.test(target);
