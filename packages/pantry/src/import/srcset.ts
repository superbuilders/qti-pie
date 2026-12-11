/**
 * HTML's `srcset` attribute read as its image candidates' URLs, the one reading of it every reader
 * of pantry and its callers shares (QTICONVERT's munge among them): no dependency, so a converter
 * takes it without the grammar.
 *
 * @module
 */

/**
 * HTML's ASCII whitespace, what "parse a srcset attribute" skips and splits at.
 */
const isSpace = (character: string | undefined): boolean =>
  character === "\t" ||
  character === "\n" ||
  character === "\f" ||
  character === "\r" ||
  character === " ";

/**
 * The URLs of a `srcset`'s image candidates, as HTML's "parse a srcset attribute" reads them
 * (HTML Standard, §4.8.4.3.10): skip whitespace and commas; collect a run of non-whitespace
 * characters, its trailing commas given back; then skip its descriptors up to the first comma
 * outside parentheses. A candidate's URL alone names a file (spec reading `source-attributes`).
 *
 * @param value - The `srcset` as written.
 * @returns Its candidates' URLs, in order.
 */
export const srcsetUrlsOf = (value: string): readonly string[] => {
  const urls: string[] = [];
  let at = 0;
  while (at < value.length) {
    while (at < value.length && (isSpace(value[at]) || value[at] === ",")) {
      at += 1;
    }

    if (at >= value.length) {
      break;
    }

    const from = at;
    while (at < value.length && !isSpace(value[at])) {
      at += 1;
    }

    let end = at;
    while (end > from && value[end - 1] === ",") {
      end -= 1;
    }

    const url = value.slice(from, end);
    if (end < at) {
      urls.push(url);
      continue;
    }

    urls.push(url);
    let inParens = false;
    while (at < value.length) {
      const character = value[at];
      if (character === "(") {
        inParens = true;
      } else if (character === ")") {
        inParens = false;
      } else if (character === "," && !inParens) {
        at += 1;
        break;
      }

      at += 1;
    }
  }

  return urls;
};
