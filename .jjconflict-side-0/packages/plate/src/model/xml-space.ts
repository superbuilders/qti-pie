/**
 * XML's whitespace rules a value's text is read and written under, grizzle-text's through crust:
 * a module of its own, so a module that reads a value (`#plate/model/values.ts`) loads no text
 * library, and the Hotspot's island and its responses context, which a host outside qti-pie's
 * workspace builds, load no crust.
 *
 * @module
 */
/**
 * Read an `xs:normalizedString`'s text as its value: "All occurrences of #x9 (tab), #xA (line feed)
 * and #xD (carriage return) are replaced with #x20 (space)", nothing trimmed (XML Schema 1.0 Part
 * 2, §4.3.6, whiteSpace `replace`). A `qti-value` is one, a `ValueDType`, which extends
 * `xs:normalizedString` (the ASI XSD), so its text is read through this before its base type's
 * lexical reader reads it (spec reading `typed-value-whitespace`): a string value holds no tab or
 * line break, as pantry stores it. It is grizzle-text's `replaced`, the one implementation crust
 * re-exports.
 */
export { replaced as replaceXmlSpace } from "@qti-pie/crust/text.ts";

/**
 * Remove outer XML whitespace from text: space, tab, carriage return and line feed, and no other
 * character, so a no-break space stays part of the value it pads. An XSD-typed attribute value
 * sheds it before its lexical check. It is grizzle-text's `trimmed`, the one implementation crust
 * re-exports.
 */
export { trimmed as trimXmlSpace } from "@qti-pie/crust/text.ts";
