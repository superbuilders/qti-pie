/**
 * The marks `generate-pci-modules.ts` writes between (`#plate/alpha/pci-sources.ts`): a text goes
 * between a source's one pair of marks, and a source with a mark broken by an edit (one without
 * the other, the close before the open, a mark twice, or no marks where every source holds them)
 * fails the run, naming the file, rather than keeping its old text. The oracle is each source as
 * written here by hand.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { propertiesMarks, writtenBetween } from "#plate/alpha/pci-sources.ts";

const { close, open } = propertiesMarks;

describe("writtenBetween", () => {
  it("writes the text between the marks, in place of what stood there", () => {
    assert.strictEqual(
      writtenBetween(
        "a.ts",
        `before\n${open}old\n${close}after\n`,
        propertiesMarks,
        "new\n",
        "every",
      ),
      `before\n${open}new\n${close}after\n`,
    );
  });

  it("fails on an open mark alone, naming the file", () => {
    assert.throws(
      () => writtenBetween("a.ts", `before\n${open}old\n`, propertiesMarks, "new\n", "some"),
      "a.ts holds",
    );
  });

  it("fails on a close mark before the open", () => {
    assert.throws(
      () => writtenBetween("a.ts", `${close}old\n${open}`, propertiesMarks, "new\n", "some"),
      "the second after the first",
    );
  });

  it("fails on a pair of marks written twice", () => {
    assert.throws(
      () => writtenBetween("a.ts", `${open}${close}${open}${close}`, propertiesMarks, "", "some"),
      "2 times",
    );
  });

  it("keeps a source with neither mark where only some hold them, and fails it where every does", () => {
    assert.strictEqual(
      writtenBetween("a.ts", "plain\n", propertiesMarks, "new\n", "some"),
      "plain\n",
    );
    assert.throws(
      () => writtenBetween("a.ts", "plain\n", propertiesMarks, "new\n", "every"),
      "as every module's source holds them",
    );
  });
});
