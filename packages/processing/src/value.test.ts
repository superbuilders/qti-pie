import { assert, describe, it } from "@effect/vitest";
import { valueText } from "#processing/digest.ts";
import { writeValue } from "#processing/lexical.ts";
import {
  container,
  identicalSingle,
  isText,
  nullOf,
  recordOf,
  sameScalar,
  sameSingle,
  sameValueType,
  valueTypeOf,
  single,
  singleKey,
  textValue,
} from "#processing/value.ts";
import type { QtiFile, Single, Text } from "#processing/value.ts";
import { everyMember } from "#processing/test/exhausted.ts";

/**
 * A text the tests know is not empty.
 *
 * @param written - The text.
 * @returns It, as a Text.
 */
const text = (written: string): Text => {
  assert.isTrue(isText(written));

  return isText(written) ? written : assert.fail("empty text");
};

describe("values", () => {
  it("an empty string, identifier or URI is NULL of its single type (§2.2.2)", () => {
    assert.deepStrictEqual(
      textValue("string", ""),
      nullOf({ base: "string", cardinality: "single" }),
    );
    assert.deepStrictEqual(
      textValue("identifier", ""),
      nullOf({ base: "identifier", cardinality: "single" }),
    );
    assert.deepStrictEqual(textValue("uri", ""), nullOf({ base: "uri", cardinality: "single" }));
    assert.deepStrictEqual(textValue("string", " "), single("string", text(" ")));
  });

  it("an empty container is NULL of its type, and a non-empty one keeps its order", () => {
    assert.deepStrictEqual(
      container("multiple", "integer", []),
      nullOf({ base: "integer", cardinality: "multiple" }),
    );
    assert.deepStrictEqual(container("ordered", "integer", [2n, 1n, 2n]), {
      base: "integer",
      kind: "ordered",
      values: [2n, 1n, 2n],
    });
  });

  it("a record with no field is the NULL record, and a later field of a name replaces one (reading `record-without-base-type`)", () => {
    assert.deepStrictEqual(recordOf([]), nullOf({ cardinality: "record" }));

    const record = recordOf([
      { name: "b", value: single("integer", 1n) },
      { name: "a", value: single("boolean", true) },
      { name: "b", value: single("integer", 2n) },
    ]);
    assert.deepStrictEqual(record, {
      fields: [
        { name: "a", value: single("boolean", true) },
        { name: "b", value: single("integer", 2n) },
      ],
      kind: "record",
    });
    assert.deepStrictEqual(valueTypeOf(record), { cardinality: "record" });
  });

  it("a NULL keeps the type it was made with", () => {
    const declared = { base: "float", cardinality: "ordered" } as const;
    assert.isTrue(sameValueType(valueTypeOf(nullOf(declared)), declared));
    assert.isFalse(sameValueType(declared, { base: "float", cardinality: "multiple" }));
    assert.isFalse(sameValueType(declared, { cardinality: "record" }));
  });

  it("compares scalars as qti-match compares members: a pair unordered, NaN unmatched, −0 as 0 (§8.14)", () => {
    const [a, b] = [text("A"), text("B")];
    assert.isTrue(sameScalar("pair", { first: a, second: b }, { first: b, second: a }));
    assert.isFalse(sameScalar("directedPair", { source: a, target: b }, { source: b, target: a }));
    assert.isTrue(sameScalar("directedPair", { source: a, target: b }, { source: a, target: b }));
    assert.isFalse(sameScalar("float", Number.NaN, Number.NaN));
    assert.isTrue(sameScalar("float", -0, 0));
    assert.isTrue(sameScalar("integer", 2n ** 80n, 2n ** 80n));
    assert.isTrue(sameScalar("point", { x: 1n, y: 2n }, { x: 1n, y: 2n }));
    assert.isFalse(sameScalar("point", { x: 1n, y: 2n }, { x: 2n, y: 1n }));

    const file = { contentType: text("text/plain"), digest: { sha256: "0".repeat(64) }, name: a };
    assert.isTrue(sameScalar("file", file, { ...file, digest: { sha256: "0".repeat(64) } }));
    assert.isFalse(sameScalar("file", file, { ...file, name: b }));
    assert.isFalse(sameScalar("file", file, { ...file, digest: { sha256: "1".repeat(64) } }));
  });
});

/**
 * Text, which must not be empty.
 *
 * @param written - The text.
 * @returns It, as a Text.
 */
const keyText = (written: string): Text => (isText(written) ? written : assert.fail("empty text"));

/**
 * Singles of every base type at sameness's edges: a float's and a duration's −0 beside its 0, NaN,
 * a pair either way round, a directed pair reversed, one text under three base types, one file
 * under two names.
 */
const keyed: readonly [Single, ...Single[]] = [
  single("float", 0),
  single("float", -0),
  single("float", Number.NaN),
  single("float", 1.5),
  single("duration", 0),
  single("duration", -0),
  single("duration", Number.NaN),
  single("integer", 0n),
  single("integer", 1n),
  single("boolean", true),
  single("boolean", false),
  single("identifier", keyText("a")),
  single("string", keyText("a")),
  single("uri", keyText("a")),
  single("identifier", keyText("b")),
  single("pair", { first: keyText("a"), second: keyText("b") }),
  single("pair", { first: keyText("b"), second: keyText("a") }),
  single("pair", { first: keyText("a"), second: keyText("c") }),
  single("directedPair", { source: keyText("a"), target: keyText("b") }),
  single("directedPair", { source: keyText("b"), target: keyText("a") }),
  single("point", { x: 1n, y: 2n }),
  single("point", { x: 2n, y: 1n }),
  single("file", {
    contentType: keyText("text/plain"),
    digest: { sha256: "0".repeat(64) },
    name: keyText("a"),
  }),
  single("file", {
    contentType: keyText("text/plain"),
    digest: { sha256: "0".repeat(64) },
    name: keyText("b"),
  }),
];

/**
 * Every ordered pair of a list's members, itself with itself too.
 *
 * @param members - The members.
 * @returns The pairs.
 */
const pairsOf = <A>(members: readonly [A, ...A[]]): readonly [[A, A], ...[A, A][]] => {
  const [first] = members;
  const pairs: [[A, A], ...[A, A][]] = [[first, first]];
  for (const left of members) {
    for (const right of members) {
      if (left !== first || right !== first) {
        pairs.push([left, right]);
      }
    }
  }

  return pairs;
};

describe("a single's key", () => {
  it.effect(
    "is another single's exactly where qti-match holds them the same, and none for a single that matches nothing",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "singles of every base type at sameness's edges",
          members: pairsOf(keyed),
          oracle: "sameSingle, qti-match's sameness (§5.84; reading `match-multiset`)",
          suite: "processing/value/single-key",
        },
        ([member, other]) => {
          const key = singleKey(member);
          assert.strictEqual(key === undefined, !sameSingle(member, member));
          assert.strictEqual(
            key !== undefined && key === singleKey(other),
            sameSingle(member, other),
          );
        },
      ),
  );
});

/**
 * A single's canonical text, none for a file, which has no lexical form.
 *
 * @param value - The single.
 * @returns Its text, or `undefined` for a file.
 */
const writtenOf = (value: Single): string | undefined =>
  value.base === "file" ? undefined : writeValue(value);

describe("a single's identity (edu-maintenance #3519, round 8)", () => {
  it.effect(
    "holds two singles identical exactly where qti-match holds them the same and their canonical texts agree: a float's and a duration's −0 not its 0, a pair in its order, NaN identical to nothing, a file as qti-match compares it",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "singles of every base type at sameness's edges",
          members: pairsOf(keyed),
          oracle:
            "sameSingle, qti-match's sameness (§5.84), with writeValue's canonical lexical form",
          suite: "processing/value/identical-single",
        },
        ([member, other]) => {
          assert.strictEqual(
            identicalSingle(member, other),
            sameSingle(member, other) && writtenOf(member) === writtenOf(other),
          );
        },
      ),
  );
});

/**
 * Files at each part's edges: two digests, and a content type and a name whose texts read the same
 * run together (`a` then `1:b`, `a1:` then `b`), so a key or an encoding that joined the parts
 * unframed would hold two of them one.
 */
const files = ((): readonly [QtiFile, ...QtiFile[]] => {
  const [first, ...rest] = ["0", "f"].flatMap((nibble) =>
    [keyText("a"), keyText("a1:")].flatMap((contentType) =>
      [keyText("1:b"), keyText("b")].map((name): QtiFile => ({
        contentType,
        digest: { sha256: nibble.repeat(64) },
        name,
      })),
    ),
  );

  return first === undefined ? assert.fail("the box holds files") : [first, ...rest];
})();

describe("a file's identity (reading `file-value-reference`)", () => {
  it.effect(
    "holds two files the same, keys them one and encodes them one for a grade's digest exactly where their digests, content types and names all agree",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every pair of files over two digests, two content types and two names whose texts run together",
          members: pairsOf(files),
          oracle:
            "the reading: a file is its digest, its content type and its name, compared part by part as strings",
          suite: "processing/value/file-identity",
        },
        ([left, right]) => {
          const same =
            left.digest.sha256 === right.digest.sha256 &&
            left.contentType === right.contentType &&
            left.name === right.name;
          assert.strictEqual(sameScalar("file", left, right), same);
          assert.strictEqual(
            singleKey(single("file", left)) === singleKey(single("file", right)),
            same,
          );
          assert.strictEqual(
            valueText(single("file", left)) === valueText(single("file", right)),
            same,
          );
        },
      ),
  );
});
