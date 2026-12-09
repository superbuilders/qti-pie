/**
 * Text a test writes into an XML document by hand, escaped so the parser reads back exactly the
 * value written.
 */

/**
 * Escape a value for an XML attribute written between double quotes: `&`, `<`, `>` and `"` as
 * entity references, and each tab, line feed and carriage return as a character reference, which
 * attribute-value normalization leaves alone where it turns a literal one into a space (XML 1.0
 * §3.3.3).
 *
 * @param value - The value.
 * @returns The attribute's text.
 */
export const attributeText = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("\t", "&#9;")
    .replaceAll("\n", "&#10;")
    .replaceAll("\r", "&#13;");
