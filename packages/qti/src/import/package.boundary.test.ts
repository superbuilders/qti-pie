/**
 * The import's package boundary (`#qti/import/package.ts`): before any write, a batch is held to
 * what the store holds under its names. The oracle is the decision itself, case by case: a name the
 * store holds for the digest the batch states is `unchanged` and reaches no write; a name the store
 * holds for another digest, or one the batch states for two, refuses the batch naming exactly
 * those packages, nothing written; every other name is written. A batch mixing the three keeps each
 * package's own outcome, and none is dropped unnamed.
 *
 * @module
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect, Result } from "effect";
import type { QtiPackage } from "#qti/import/admit.ts";
import { packageNameOf, textDigestOf } from "#qti/import/extract.ts";
import { importPackagesThrough, unchangedNamesOf } from "#qti/import/package.ts";
import type { ImportCalls, StoredPackageRows } from "#qti/import/package.ts";
import { nameHexOf } from "#qti/qti/limits.ts";
import { memoryMediaStore } from "#qti/package/media.ts";
import { admitInMemory, base, item, packageOf } from "#qti/test/probe.ts";

/**
 * A package's name.
 */
const a = textDigestOf("a");

/**
 * A second package's name.
 */
const b = textDigestOf("b");

/**
 * A third package's name.
 */
const c = textDigestOf("c");

/**
 * A digest of stored entries.
 */
const one = textDigestOf("1");

/**
 * A second digest of stored entries.
 */
const two = textDigestOf("2");

/**
 * A third digest of stored entries.
 */
const three = textDigestOf("3");

/**
 * The decision's answer as plain data: the names no write takes, or the packages refused and each
 * clash, by its holder, the digest holding the name and the digest offered.
 *
 * @param decided - The decision.
 * @returns Its data.
 */
const answerOf = (decided: ReturnType<typeof unchangedNamesOf>) =>
  Result.isSuccess(decided)
    ? { unchanged: [...decided.success].toSorted() }
    : {
        clashes:
          decided.failure.refusal._tag === "PackageNameHeld"
            ? decided.failure.refusal.clashes.map(({ by, held, offered, package: name }) => [
                by,
                name,
                held,
                offered,
              ])
            : [],
        refused: decided.failure.packages,
      };

describe("import/package.ts, the package boundary decided", () => {
  it("takes no write for a name the store holds for the digest the batch states", () => {
    assert.deepStrictEqual(
      answerOf(unchangedNamesOf([{ digest: one, package: a }], [{ digest: one, package: a }])),
      { unchanged: [nameHexOf(a)] },
    );
  });

  it("refuses a name the store holds for another digest, naming it", () => {
    assert.deepStrictEqual(
      answerOf(unchangedNamesOf([{ digest: two, package: a }], [{ digest: one, package: a }])),
      {
        clashes: [["store", nameHexOf(a), one.toHex(), two.toHex()]],
        refused: [nameHexOf(a)],
      },
    );
  });

  it("refuses a name the batch states for two digests, naming it", () => {
    assert.deepStrictEqual(
      answerOf(
        unchangedNamesOf(
          [
            { digest: one, package: a },
            { digest: two, package: a },
          ],
          [],
        ),
      ),
      {
        clashes: [["batch", nameHexOf(a), one.toHex(), two.toHex()]],
        refused: [nameHexOf(a)],
      },
    );
  });

  it("writes every name of a mixed batch but the stored identical ones", () => {
    assert.deepStrictEqual(
      answerOf(
        unchangedNamesOf(
          [
            { digest: one, package: a },
            { digest: two, package: b },
            { digest: one, package: a },
          ],
          [{ digest: one, package: a }],
        ),
      ),
      { unchanged: [nameHexOf(a)] },
    );
  });

  it("refuses a mixed batch naming its clashes alone", () => {
    assert.deepStrictEqual(
      answerOf(
        unchangedNamesOf(
          [
            { digest: one, package: a },
            { digest: two, package: b },
            { digest: one, package: c },
          ],
          [
            { digest: one, package: a },
            { digest: three, package: c },
          ],
        ),
      ),
      {
        clashes: [["store", nameHexOf(c), three.toHex(), one.toHex()]],
        refused: [nameHexOf(c)],
      },
    );
  });
});

/**
 * The base item admitted, its prompt numbered so every package's text, and so its name, differs.
 *
 * @param at - Its number.
 * @returns The package.
 */
const packageAt = (at: number) =>
  admitInMemory(
    packageOf({ ...base, "item.xml": item.replace("Pick one.", `Pick one, ${String(at)}.`) }),
  );

/**
 * Stand-in calls over a store holding `stored`: each write records the names of the packages its
 * rows state and founds them; no text is stored and no item has traits.
 *
 * @param stored - What the store holds.
 * @param written - Where each write's names go, as hex.
 * @returns The calls.
 */
const callsOver = (
  stored: StoredPackageRows,
  written: string[][],
): ImportCalls<QtiPackage, never> => ({
  itemTraits: () => Effect.succeed([]),
  storedContent: () => Effect.succeed(new Set()),
  storedPackages: (names) =>
    Effect.succeed(
      stored.filter(({ package: name }) =>
        names.some((asked) => nameHexOf(asked) === nameHexOf(name)),
      ),
    ),
  write: (insert) => {
    written.push(insert.Package.map(({ package: name }) => nameHexOf(name)));

    return Effect.succeed(insert.Package.map(({ package: name }) => name));
  },
});

describe("import/package.ts, an import at the package boundary", () => {
  it.effect("writes nothing for a batch the store holds identically, each unchanged", () =>
    Effect.gen(function* identical() {
      const pkg = yield* packageAt(1);
      const name = packageNameOf(pkg);
      const written: string[][] = [];
      const imported = yield* importPackagesThrough(
        callsOver([{ digest: name, package: name }], written),
        [pkg],
      ).pipe(Effect.provide(memoryMediaStore));

      assert.deepStrictEqual(written, []);
      assert.deepStrictEqual(
        imported.map(({ outcome, package: stored }) => [outcome, nameHexOf(stored)]),
        [["unchanged", nameHexOf(name)]],
      );
    }),
  );

  it.effect("refuses a package whose name the store holds for another digest, writing none", () =>
    Effect.gen(function* differentDigest() {
      const pkg = yield* packageAt(1);
      const name = packageNameOf(pkg);
      const written: string[][] = [];
      const refused = yield* Effect.flip(
        importPackagesThrough(callsOver([{ digest: one, package: name }], written), [pkg]).pipe(
          Effect.provide(memoryMediaStore),
        ),
      );

      assert.deepStrictEqual(written, []);
      assert.deepStrictEqual(
        refused._tag === "PackagesRefused"
          ? [refused.packages, refused.refusal._tag]
          : [refused._tag],
        [[nameHexOf(name)], "PackageNameHeld"],
      );
    }),
  );

  it.effect("writes a mixed batch's new packages alone, the stored ones unchanged", () =>
    Effect.gen(function* mixed() {
      const packages = yield* Effect.forEach([1, 2, 3], packageAt);
      if (!Arr.isReadonlyArrayNonEmpty(packages)) {
        return assert.fail("no package admitted");
      }
      const names = packages.map(packageNameOf);
      const [first, second, third] = names;
      if (first === undefined || second === undefined || third === undefined) {
        return assert.fail("three packages admitted, fewer named");
      }
      const written: string[][] = [];
      const imported = yield* importPackagesThrough(
        callsOver([{ digest: second, package: second }], written),
        packages,
      ).pipe(Effect.provide(memoryMediaStore));

      const [call, ...more] = written;
      assert.deepStrictEqual(more, [], "one write");
      assertThat<Iterable<string>>(call ?? [], multisetOf([nameHexOf(first), nameHexOf(third)]));
      assert.deepStrictEqual(
        imported.map(({ outcome, package: stored }) => [outcome, nameHexOf(stored)]),
        [
          ["accepted", nameHexOf(first)],
          ["unchanged", nameHexOf(second)],
          ["accepted", nameHexOf(third)],
        ],
      );
    }),
  );
});
