/**
 * `xs:boolean`'s lexical rule (XML Schema Part 2 §3.2.2.1), the one reading plate makes of a value
 * QTI types `xs:boolean`: the value's outer XML whitespace goes (its `whiteSpace` facet is
 * `collapse`, and a valid value has no inner space), then `true` or `1` is true and `false` or `0`
 * is false, and anything else lies outside the lexical space.
 *
 * **Why a leaf.** Alpha's test laws (`#plate/alpha/mastery-gate.ts`) read `allow-review` through
 * it, and a host outside qti-pie imports those laws from their path with no package installed, so
 * it imports nothing. Its whitespace is XML 1.0's four characters (space, tab, carriage return,
 * line feed), the set grizzle-text's `trimmed` removes; a no-break space stays part of the value.
 *
 * @module
 */

/**
 * XML 1.0's whitespace characters: space, tab, carriage return and line feed.
 */
const xmlSpace: ReadonlySet<string> = new Set([" ", "\t", "\r", "\n"]);

/**
 * A value with its outer XML whitespace removed: grizzle-text's `trimmed`, restated because a leaf
 * imports no package, and held equal to it by `xs-boolean.test.ts` over every string of up to four
 * characters drawn from the four XML whitespace characters, a no-break space and a letter.
 */
export const trimmedXmlSpace = (written: string): string => {
  let start = 0;
  let end = written.length;

  while (start < end && xmlSpace.has(written.charAt(start))) {
    start += 1;
  }

  while (end > start && xmlSpace.has(written.charAt(end - 1))) {
    end -= 1;
  }

  return written.slice(start, end);
};

/**
 * An `xs:boolean` value as XSD reads it, `undefined` when the value is outside its lexical space.
 */
export const xsBooleanValueOf = (written: string): boolean | undefined => {
  const lexical = trimmedXmlSpace(written);

  if (lexical === "true" || lexical === "1") {
    return true;
  }

  return lexical === "false" || lexical === "0" ? false : undefined;
};
