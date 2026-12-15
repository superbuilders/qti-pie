/**
 * The import's package boundary (`#qti/import/package.ts`): before any write, a batch is held to
 * what the store holds under its names. The oracle is the decision itself, case by case: a name the
 * store holds for the digest the batch states is `unchanged` and reaches no write; a name the store
 * holds for another digest, or one the batch states for two, refuses the batch naming exactly
 * those packages, nothing written; every other name is written. A batch mixing the three keeps each
 * package's own outcome, and none is dropped unnamed.
 *
 * The host's read is only an early answer: the database is the one judge. Two publications that
 * race both read a name as absent and both write it, and the later one meets `Package`'s key
 * (`key qti_documents.Package`, grizzle's `R.Refused`, its witness the key `{ package }` alone).
 * That refusal names the package and nothing of the digest stored, so it never proves the stored
 * package is this one: the same package twice and two contents under one name both answer the
 * key's typed refusal naming the package, never success and never a bare error, and the import run
 * again settles the first as `unchanged` by its read. The refusal values here are grizzle's own
 * (`R.refused`, as its write builds one from the key's DETAIL), fed through the import's mapping.
 *
 * PENDING(the generated uploader binding: grizzle's 5 GZ0090 at `#qti/qti/logins.schema.ts`:287,
 * :296 and :314): the live race, over `importCallsOf` bound to the generated `UploaderPrograms` on
 * a private cluster pg holds, two fibers importing at once after both read the name absent:
 * (i) the same package twice, one `accepted` and the other refused by `Package`'s key naming it,
 * then `unchanged` when imported again; (ii) two contents under one name, one `accepted` and the
 * other refused by `Package`'s key naming it, then `PackageNameHeld` when imported again. With the
 * binding, the key's id is read from the generated insert write's refusal map, not the literal
 * {@link packageKey}: grizzle names a refusal `<kind> <layer>.<name>` ("key qti_documents.Package"
 * for a primary key), the same stable string that map is keyed by (N-SURFACE, 15 Dec;
 * Analysis.Catalogue.constraintId).
 *
 * @module
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import * as gRun from "@bjornpagen/grizzle/run";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect, Result } from "effect";
import type { QtiPackage } from "#qti/import/admit.ts";
import { packageNameOf, textDigestOf } from "#qti/import/extract.ts";
import { admitPackage } from "#qti/import/program.ts";
import {
  importAdmittedThrough,
  importPackagesThrough,
  unchangedNamesOf,
} from "#qti/import/package.ts";
import type {
  ImportCallError,
  ImportCalls,
  Imported,
  PackagesRefused,
  StoredPackageRows,
  UnrefusedCallError,
} from "#qti/import/package.ts";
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

/**
 * `Package`'s key, as grizzle's `R.Refused` names a uniqueness refusal of it: `key`, the schema of
 * the stored level (`qti_documents`), the relation.
 */
const packageKey = "key qti_documents.Package";

/**
 * Grizzle's refusal of a write by `Package`'s key at the given names, built as its write builds one
 * from the key's DETAIL: each violating key `{ package }` with its JSON, the digest as base64.
 *
 * @param names - The names the key refused.
 * @returns The refusal.
 */
const packageKeyRefused = (names: readonly gRun.Sha256[]) =>
  gRun.refused(
    packageKey,
    names.map((name) => ({ package: name })),
    (key) => gRun.json.object([["package", gRun.json.of.sha256(key.package)]]),
  );

/**
 * Stand-in calls over a race: the read finds the store holding `stored` (for a racing
 * publication, none of the batch), and the write answers `answer` (the database's refusal, or the
 * names it founded).
 *
 * @param stored - What the read finds.
 * @param answer - The write's answer.
 * @returns The calls.
 */
const racedCalls = <P>(
  stored: StoredPackageRows,
  answer: Effect.Effect<readonly gRun.Sha256[], ImportCallError>,
): ImportCalls<P, never> => ({
  itemTraits: () => Effect.succeed([]),
  storedContent: () => Effect.succeed(new Set()),
  storedPackages: () => Effect.succeed(stored),
  write: () => answer,
});

/**
 * What an import's batch answered, as plain data: each package's outcome by its name, or the
 * packages a refusal names with the refusal's origin (the database's constraint and witness, or
 * the import's own name clash), or any other failure's tag.
 *
 * @param result - The import's result.
 * @returns Its data.
 */
const answeredOf = (
  result: Result.Result<Arr.NonEmptyReadonlyArray<Imported>, PackagesRefused | UnrefusedCallError>,
) => {
  if (Result.isSuccess(result)) {
    return {
      imported: result.success.map(({ outcome, package: name }) => [outcome, nameHexOf(name)]),
    };
  }
  const failure = result.failure;
  if (failure._tag !== "PackagesRefused") {
    return { failed: failure._tag };
  }

  return {
    origin:
      failure.refusal._tag === "ImportRefused" ? failure.refusal.origin : failure.refusal._tag,
    refused: failure.packages,
  };
};

describe("import/package.ts, a race the database judges", () => {
  it.effect(
    "refuses the same package published twice at once by the key's refusal, then settles it unchanged",
    () =>
      Effect.gen(function* samePackageTwice() {
        const pkg = yield* packageAt(1);
        const name = packageNameOf(pkg);
        const program = yield* admitPackage(pkg, name);
        const raced = yield* Effect.result(
          importAdmittedThrough(racedCalls([], Effect.fail(packageKeyRefused([name]))), [
            { program, source: "the later publication" },
          ]),
        );

        assert.deepStrictEqual(answeredOf(raced), {
          origin: {
            _tag: "Database",
            constraint: packageKey,
            law: { _tag: "Unnamed", name: "Package" },
            sources: [],
            witness: {
              _tag: "Confirmed",
              rows: [JSON.stringify({ package: name.toBase64() })],
            },
          },
          refused: [nameHexOf(name)],
        });

        const again = yield* Effect.result(
          importAdmittedThrough(
            racedCalls([{ digest: name, package: name }], Effect.fail(packageKeyRefused([name]))),
            [{ program, source: "the later publication, again" }],
          ),
        );
        assert.deepStrictEqual(answeredOf(again), { imported: [["unchanged", nameHexOf(name)]] });
      }),
  );

  it.effect(
    "refuses a second content under one name at once by the key's refusal, then by its name clash",
    () =>
      Effect.gen(function* twoContentsOneName() {
        const first = yield* packageAt(1);
        const second = yield* packageAt(2);
        const name = packageNameOf(first);
        const other = yield* admitPackage(second, name);
        const raced = yield* Effect.result(
          importAdmittedThrough(racedCalls([], Effect.fail(packageKeyRefused([name]))), [
            { program: other, source: "the other content" },
          ]),
        );

        assert.deepStrictEqual(
          answeredOf(raced),
          {
            origin: {
              _tag: "Database",
              constraint: packageKey,
              law: { _tag: "Unnamed", name: "Package" },
              sources: [],
              witness: {
                _tag: "Confirmed",
                rows: [JSON.stringify({ package: name.toBase64() })],
              },
            },
            refused: [nameHexOf(name)],
          },
          "the law's own refusal, naming the package",
        );

        const again = yield* Effect.result(
          importAdmittedThrough(
            racedCalls([{ digest: name, package: name }], Effect.fail(packageKeyRefused([name]))),
            [{ program: other, source: "the other content, again" }],
          ),
        );
        assert.deepStrictEqual(answeredOf(again), {
          origin: "PackageNameHeld",
          refused: [nameHexOf(name)],
        });
      }),
  );

  it.effect("names the raced package alone in a batch with another, storing none", () =>
    Effect.gen(function* racedInBatch() {
      const raced = yield* packageAt(1);
      const fresh = yield* packageAt(2);
      const racedName = packageNameOf(raced);
      const answer = yield* Effect.result(
        importPackagesThrough(racedCalls([], Effect.fail(packageKeyRefused([racedName]))), [
          raced,
          fresh,
        ]).pipe(Effect.provide(memoryMediaStore)),
      );

      assert.deepStrictEqual(
        Result.isFailure(answer) && answer.failure._tag === "PackagesRefused"
          ? answer.failure.packages
          : [],
        [nameHexOf(racedName)],
      );
    }),
  );

  it.effect("refuses, naming every package, where a racing commit left the key no row", () =>
    Effect.gen(function* concurrentChange() {
      const first = yield* packageAt(1);
      const second = yield* packageAt(2);
      const answer = yield* Effect.result(
        importPackagesThrough(racedCalls([], Effect.fail(packageKeyRefused([]))), [
          first,
          second,
        ]).pipe(Effect.provide(memoryMediaStore)),
      );

      assertThat<Iterable<string>>(
        Result.isFailure(answer) && answer.failure._tag === "PackagesRefused"
          ? answer.failure.packages
          : [],
        multisetOf([nameHexOf(packageNameOf(first)), nameHexOf(packageNameOf(second))]),
      );
    }),
  );
});
