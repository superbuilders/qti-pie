/**
 * Filling an island's labels: the texts plate writes for the child, which the server takes from
 * plate's message catalog and an island completes with what only the client knows, such as the
 * visible text of the chip a child just placed.
 *
 * A label is a template: `{name}` is a placeholder a value fills, and `{{` is a literal `{`, so an
 * author's own message the server hands in place of the catalog's is written as a template of no
 * placeholder ({@link literalLabel}) and shows exactly as the author wrote it, a `{n}` in it
 * among it.
 *
 * @module
 */
import { regex } from "arkregex";

/**
 * A `{name}` placeholder, as plate's message catalog writes them, or a `{{`, a literal `{`.
 */
const placeholder = regex("\\{\\{|\\{(?<name>[A-Za-z]+)\\}", "gu");

/**
 * Tell whether a label's template holds a placeholder a value fills.
 *
 * @param label The label's template.
 * @returns Whether it holds one.
 */
export const takesValues = (label: string): boolean =>
  [...label.matchAll(placeholder)].some(([whole]) => whole !== "{{");

/**
 * Write a text as a template of no placeholder, so filling it gives the text as written: each `{`
 * doubled.
 *
 * @param text The text, such as an author's own message.
 * @returns The template.
 */
export const literalLabel = (text: string): string => text.replaceAll("{", "{{");

/**
 * Fill a label's placeholders, leaving any the values do not name as written, and give each `{{`
 * as one `{`. A value is read from the values' own keys alone, so a placeholder named for a member
 * every object inherits, `{constructor}`, is no value's.
 *
 * @param label The label's template, with `{name}` placeholders.
 * @param values The text for each placeholder, by name.
 * @returns The label with every named placeholder filled.
 */
export const fillLabel = (
  label: string,
  values: Readonly<Record<string, string | number>>,
): string =>
  label.replaceAll(placeholder, (whole, name: string | undefined) => {
    if (name === undefined) {
      return "{";
    }

    const value = Object.hasOwn(values, name) ? values[name] : undefined;

    return value === undefined ? whole : String(value);
  });
