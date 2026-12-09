/**
 * The one parse of an entry's path (`parsePackagePath` of `#pantry/qti/limits.ts`), the language
 * the database holds `EntryPath` to, against the rule stated by hand from its sources, over every
 * text of up to five characters drawn from an alphabet that reaches each clause: APPNOTE 6.3.10
 * section 4.4.17.1 (no leading `/`, no drive letter, forward slashes only), RFC 3986 section 5.2.4
 * (a resolved path holds no `.` or `..` segment), one spelling per file (no empty segment), and
 * grizzle's text domain (no U+0000). Every path it admits is one plate's `isPackagePath` admits
 * (`#plate/model/url.ts`, restated: no empty first or last segment, no `.` or `..` segment).
 */
import { assert, describe, it } from "@effect/vitest";
import { Result } from "effect";
import { parsePackagePath } from "#pantry/qti/limits.ts";

/**
 * The characters the search spells texts of: a letter that can start a drive prefix, one that
 * cannot be a drive letter, each separator, the dot, the colon and U+0000.
 */
const alphabet = ["a", "1", "/", "\\", ".", ":", "\u0000"] as const;

/**
 * Every text of up to `length` characters of {@link alphabet}, the empty text included.
 *
 * @param length - The longest.
 * @returns The texts.
 */
const textsUpTo = (length: number): readonly string[] =>
  length === 0
    ? [""]
    : [
        ...textsUpTo(length - 1),
        ...textsUpTo(length - 1)
          .filter((text) => text.length === length - 1)
          .flatMap((text) => alphabet.map((character) => `${text}${character}`)),
      ];

/**
 * The rule by hand: a path of segments split at `/`, none empty, `.` or `..`, no backslash or
 * U+0000 anywhere, and no letter followed by a colon at its start.
 *
 * @param text - The text.
 * @returns Whether it is an entry path.
 */
const isEntryPath = (text: string): boolean => {
  const segments = text.split("/");
  const first = text.charAt(0);
  const drive = text.charAt(1) === ":" && first.toLowerCase() !== first.toUpperCase();

  return (
    !drive &&
    !text.includes("\\") &&
    !text.includes("\u0000") &&
    segments.every((segment) => segment !== "" && segment !== "." && segment !== "..")
  );
};

/**
 * Plate's `isPackagePath`, restated.
 *
 * @param text - The text.
 * @returns Whether plate names a file by it.
 */
const isPlatePath = (text: string): boolean => {
  const segments = text.split("/");

  return (
    segments[0] !== "" &&
    segments.at(-1) !== "" &&
    segments.every((segment) => segment !== "." && segment !== "..")
  );
};

describe("qti/entry-path", () => {
  it("parses exactly the entry paths the rule states, each one plate names a file by, over every text of up to five characters", () => {
    const texts = textsUpTo(5);

    for (const text of texts) {
      const parsed = parsePackagePath(text);

      assert.strictEqual(Result.isSuccess(parsed), isEntryPath(text), JSON.stringify(text));
      if (Result.isSuccess(parsed)) {
        assert.isTrue(isPlatePath(parsed.success), JSON.stringify(text));
      }
    }

    assert.isAbove(
      texts.filter(isEntryPath).length,
      0,
      "the search reaches admitted paths as well as refused ones",
    );
  });
});
