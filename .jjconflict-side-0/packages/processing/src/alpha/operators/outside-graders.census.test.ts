/**
 * The registry against the census: every outside-grader operator TimeBack's store writes resolves
 * to exactly one entry, and the family lists no instance the store (or AlphaTest's own essay items,
 * which the census covers) does not write. A census definition with no entry would refuse its items
 * (unknown-operator, 501) and pin every student who meets one; an entry keyed twice would resolve
 * to whichever the lookup's Map took last (REV-QTI A11).
 */
import { assert, describe, it } from "@effect/vitest";
import { censusOperators } from "#processing/alpha/operators/outside-graders.census.ts";
import { registered } from "#processing/registry.ts";
import type { CustomOperator, OperatorKey } from "#processing/operator.ts";

/**
 * The entries a census row names: by the SHA-256 of its definition, else (no definition) by its
 * class.
 *
 * @param row - The row.
 * @returns Every entry it names.
 */
const entriesOf = (row: (typeof censusOperators)[number]): readonly CustomOperator[] =>
  registered.filter(({ key }) =>
    row.digest === undefined
      ? key.kind === "class" && key.class === row.class
      : key.kind === "sha256" && key.digest === row.digest,
  );

/**
 * A key as one text, unique across kinds.
 *
 * @param key - The key.
 * @returns Its text.
 */
const keyText = (key: OperatorKey): string => {
  switch (key.kind) {
    case "class": {
      return `class:${key.class}`;
    }
    case "uri": {
      return `uri:${key.definition}`;
    }
    case "sha256": {
      return `sha256:${key.digest}`;
    }
  }
};

describe("the outside-grader registry against TimeBack's store-wide census", () => {
  it("resolves every census operator to exactly one entry", () => {
    const unresolved = censusOperators.filter((row) => entriesOf(row).length !== 1);
    assert.deepStrictEqual(
      unresolved.map((row) => `${row.class} ${row.digest ?? "(class)"} on ${row.items} items`),
      [],
    );
  });

  it("resolves every ExternalApiScore definition to an outside-grader instance, never a class-keyed entry", () => {
    for (const row of censusOperators.filter(
      (each) => each.class === "com.alpha-1edtech.ExternalApiScore",
    )) {
      const [entry] = entriesOf(row);
      assert.strictEqual(entry?.kind, "recorded");
      assert.strictEqual(entry?.key.kind, "sha256");
    }

    assert.isFalse(
      registered.some(
        ({ key }) => key.kind === "class" && key.class === "com.alpha-1edtech.ExternalApiScore",
      ),
    );
  });

  it("lists no instance of the family the census does not hold", () => {
    const census = new Set(
      censusOperators.flatMap((row) => (row.digest === undefined ? [] : [row.digest])),
    );
    const stale = registered.flatMap(({ key }) =>
      key.kind === "sha256" && !census.has(key.digest) ? [`${key.name} ${key.digest}`] : [],
    );
    assert.deepStrictEqual(stale, []);
  });

  it("keys no definition twice, across every kind of key", () => {
    const keys = registered.map(({ key }) => keyText(key));
    const twice = keys.filter((key, at) => keys.indexOf(key) !== at);
    assert.deepStrictEqual(twice, []);
  });
});
