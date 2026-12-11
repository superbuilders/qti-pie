/**
 * The XPath F&O 3.1 operators against the specification's own examples (§5.4.10 fn:translate,
 * §5.4.4 fn:normalize-space, §5.6.6 fn:tokenize): the oracle is the text of the specifications,
 * never the implementation.
 */
import { describe, expect, it } from "@effect/vitest";
import { normalizeSpace } from "#processing/alpha/operators/normalize-space.ts";
import { separatorOf, tokenize } from "#processing/alpha/operators/tokenize.ts";
import { translate } from "#processing/alpha/operators/translate.ts";

describe("fn:normalize-space (F&O 3.1 §5.4.4)", () => {
  it("strips the edges and collapses each inner run, as the specification's example", () => {
    expect(
      normalizeSpace(
        " The    wealthy curled darlings\n\n                                         of    our    nation. ",
      ),
    ).toBe("The wealthy curled darlings of our nation.");
  });
  it("reads Unicode's White_Space, not XML's four characters alone", () => {
    expect(normalizeSpace("\u00A0a\u3000\u2028b\u0085")).toBe("a b");
  });
});

describe("fn:translate (F&O 3.1 §5.4.10)", () => {
  it("maps each code point by its first place, as the specification's examples", () => {
    expect(translate("bar", "abc", "ABC")).toBe("BAr");
    expect(translate("--aaa--", "abc-", "ABC")).toBe("AAA");
    expect(translate("abcdabc", "abc", "AB")).toBe("ABdAB");
  });
});

/**
 * A text's pieces between a pattern's separators, or none where the pattern is no separator.
 *
 * @param text - The text.
 * @param pattern - The pattern.
 * @returns The pieces, or none.
 */
const pieces = (text: string, pattern: string): readonly string[] | undefined => {
  const separator = separatorOf(pattern);

  return separator === undefined ? undefined : tokenize(text, separator);
};

describe("fn:tokenize (F&O 3.1 §5.6.6)", () => {
  it("splits at each leftmost separator, as the specification's examples", () => {
    expect(pieces("The cat sat on the mat", "\\s+")).toStrictEqual([
      "The",
      "cat",
      "sat",
      "on",
      "the",
      "mat",
    ]);
    expect(pieces("1, 15, 24, 50", ",\\s*")).toStrictEqual(["1", "15", "24", "50"]);
  });
  it("is NULL where a piece is empty, since an ordered container holds no NULL", () => {
    expect(pieces("1,15,,24,50,", ",")).toStrictEqual([]);
  });
  it("refuses a separator that matches the empty string (FORX0003) at admission", () => {
    expect(pieces("abba", ".?")).toBeUndefined();
  });
  it("chooses the first of two alternatives that match at a place, not the longest", () => {
    expect(pieces("abcd", "b|bc")).toStrictEqual(["a", "cd"]);
  });
  it("reads Appendix F's classes: \\s is XML's four white space characters, and ^ is a character", () => {
    expect(pieces("a\u00A0b c", "\\s")).toStrictEqual(["a\u00A0b", "c"]);
    expect(pieces("x^2", "^")).toStrictEqual(["x", "2"]);
  });
  it("refuses a pattern outside Appendix F's grammar", () => {
    expect(separatorOf("(")).toBeUndefined();
    expect(separatorOf("a{")).toBeUndefined();
  });
});
