/**
 * `importPackages` splits a batch the transport refuses as too large (`#pantry/import/package.ts`):
 * grizzle refuses a call's input on the host, before any SQL, where its Bind message would pass
 * PostgreSQL's bound (`input` of reason `tooLarge`), so a batch is written in halves, recursing,
 * every package stored and none refused, and a single package past the bound is refused with
 * grizzle's error. The calls here (`ImportCalls`, the import's own seam) stand in for the
 * uploader workload's: they refuse as grizzle does past a bound of texts per call and found what
 * they are given; the oracle is the bound itself: every call it took
 * held at most the bound, and the calls together founded every package once.
 */
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect } from "effect";
import { packageNameOf } from "#pantry/import/extract.ts";
import { admitPackage } from "#pantry/import/program.ts";
import { nameHexOf } from "#pantry/qti/limits.ts";
import type { QtiPackage } from "#pantry/import/admit.ts";
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { importAdmittedThrough, importPackagesThrough } from "#pantry/import/package.ts";
import type { ImportCalls } from "#pantry/import/package.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { admitInMemory, base, item, packageOf } from "#pantry/test/probe.ts";

/**
 * The most texts the stand-in's transport carries in one call.
 */
const bound = 3;

/**
 * The refusal grizzle's transport makes of an input past its bound, before any SQL.
 */
const tooLarge: gRuntime.CallError = {
  _tag: "input",
  message: "the flight would write past the bound one write carries; split the input across calls",
  reason: { _tag: "tooLarge", bound: { bytes: bound + 1, kind: "flight", limit: bound } },
  retry: "never",
};

/**
 * Stand-in calls: each write refuses a call of more than {@link bound} texts as grizzle's transport
 * refuses an input past its bound, and otherwise founds the packages its rows state, recording each
 * call's texts; no text is stored and no item has traits.
 *
 * @param taken - Where each taken call's number of texts goes.
 * @returns The calls.
 */
const callsOf = (taken: number[]): ImportCalls<QtiPackage, never> => ({
  itemTraits: () => Effect.succeed([]),
  storedContent: () => Effect.succeed(new Set()),
  write: (insert) => {
    const texts = insert.Content.length;
    if (texts > bound) {
      return Effect.fail(tooLarge);
    }

    taken.push(texts);

    return Effect.succeed(insert.Package.map(({ package: pkg }) => pkg));
  },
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

describe("import/package.ts, a batch past the transport's bound", () => {
  it.effect("is split into calls each within the bound, every package founded once", () =>
    Effect.gen(function* split() {
      const packages = yield* Effect.forEach([1, 2, 3, 4, 5, 6, 7], packageAt);
      if (!Arr.isReadonlyArrayNonEmpty(packages)) {
        return assert.fail("no package admitted");
      }

      const calls: number[] = [];
      const imported = yield* importPackagesThrough(callsOf(calls), packages).pipe(
        Effect.provide(memoryMediaStore),
      );

      assert.deepStrictEqual(
        imported.map(({ outcome }) => outcome),
        packages.map(() => "accepted"),
      );
      assert.deepStrictEqual(
        calls.filter((texts) => texts > bound),
        [],
        `calls ${calls.join(", ")}`,
      );
      assert.strictEqual(
        calls.reduce((sum, texts) => sum + texts, 0),
        packages.length,
      );
    }),
  );

  it.effect(
    "hands every document of one content to the write, writes the package once, reports it for each",
    () =>
      Effect.gen(function* sameContent() {
        const pkg = yield* packageAt(1);
        const name = packageNameOf(pkg);
        const program = yield* admitPackage(pkg, name);
        const handed: string[] = [];
        const packageRows: number[] = [];
        const imported = yield* importAdmittedThrough(
          {
            itemTraits: () => Effect.succeed([]),
            storedContent: () => Effect.succeed(new Set<string>()),
            write: (insert, documents) => {
              for (const document of documents) {
                handed.push(document);
              }
              packageRows.push(insert.Package.length);

              return Effect.succeed(insert.Package.map(({ package: stored }) => stored));
            },
          },
          [
            { program, source: "first key" },
            { program, source: "second key" },
          ],
        ).pipe(Effect.provide(memoryMediaStore));

        assert.deepStrictEqual(handed, ["first key", "second key"]);
        assert.deepStrictEqual(packageRows, [1]);
        assert.deepStrictEqual(
          imported.map(({ outcome, package: stored }) => [outcome, nameHexOf(stored)]),
          [
            ["accepted", nameHexOf(name)],
            ["accepted", nameHexOf(name)],
          ],
        );
      }),
  );

  it.effect("refuses a single package past the bound with grizzle's error", () =>
    Effect.gen(function* single() {
      const pkg = yield* packageAt(1);
      const exit = yield* Effect.exit(
        importPackagesThrough(callsOf([]), [
          {
            ...pkg,
            documents: [...pkg.documents, ...pkg.documents, ...pkg.documents, ...pkg.documents].map(
              (document, at) => ({ ...document, text: `${document.text}<!--${String(at)}-->` }),
            ),
          },
        ]).pipe(Effect.provide(memoryMediaStore)),
      );
      assert.strictEqual(exit._tag, "Failure", String(exit));
    }),
  );
});
