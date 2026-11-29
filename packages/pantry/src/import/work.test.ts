/**
 * The import's read and its rows held to their work, counted, never timed: the planning budget's
 * package (`@qti-pie/plan-budget/content.ts`: a manifest, 3 tests and 230 items) read from its
 * directory with one listing of each directory and one read of each entry, and no other file
 * system call (the listing names each entry's type, so the read takes no `stat` of any entry,
 * `#pantry/package/read.ts`); and its read from its entries (`packageOf`) and its rows
 * (`importRowsOf`) each within their blocks of JavaScript, the count V8's block coverage gives,
 * which no load or machine moves (crust's `blocksOf`, `#pantry/test/counted.ts`).
 *
 * Before these budgets the read listed the directory recursively, took an `lstat` of every entry,
 * then an `lstat` and two `realpath`s of each again as it read it (about 2.1 s of a cold read of
 * this package in `lstat` alone), derived the shred grammar again for every document, numbered
 * every relation lookup's key through `Option`s, and walked each tree through a generator per
 * element: 17,634,461 blocks a read of this package from its directory, where the read from its
 * entries now takes the count {@link readBlocks} records.
 *
 * @module
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { blocksOf } from "@qti-pie/crust/test/blocks.ts";
import { choicePackage, writeChoicePackage } from "@qti-pie/plan-budget/content.ts";
import { Effect, FileSystem, PlatformError } from "effect";
import { readPackage } from "#pantry/import/read.ts";
import { budgetEntries } from "#pantry/test/counted.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";

/**
 * The most blocks of JavaScript one read of the planning budget's package from its entries takes
 * (`packageOf`, the `read` subject of `#pantry/test/counted.ts`): its documents decoded, parsed,
 * shredded and their references resolved.
 *
 * @limitKind measured
 * @owner pantry's import read (src/import/read.ts, packageOf)
 * @unit blocks of JavaScript, as V8's precise block coverage counts them under --max-opt=1
 * @scope one read of the planning budget's package from its entries, in a counting process of its
 *   own, after one read before it
 * @evidence the eight counts in out/lvc-work-budget/2026-11-29/read.txt of the edullm checkout on
 *   cassowary, written by running `node --max-opt=1 src/test/blocks.ts read 1` with
 *   NODE_V8_COVERAGE set to a scratch folder, eight times, from packages/pantry
 * @observed 2026-11-29 00:36 to 00:50 UTC
 * @environment cassowary (AWS arm64, 64 CPUs, 247 GiB, shared by many agents), Node 26.13.1, effect
 *   4.1.4, saxes 6.0.0, qti-pie lane LEDGER-VALUECELL on main 5ed49803
 * @workload the planning budget's package, 234 entries of 423,756 bytes, read once to warm and once
 *   counted
 * @result 10,662,734 blocks on each of eight runs, and once 10,661,328 (the first run after an
 *   install); of them saxes and xmlchars 3,982,761, the reader's own XML grammar
 * @decision the most observed, so the read may do no more work than it does now; whoever lowers the
 *   count lowers the record
 * @revalidate an upgrade of Node, effect, saxes or xmlchars, a change to the package's content, or
 *   a count past the record from no change of pantry's
 */
const readBlocks = 10_662_734;

/**
 * The most blocks of JavaScript one build of the planning budget's package's rows takes
 * (`importRowsOf`, the `rows` subject of `#pantry/test/counted.ts`).
 *
 * @limitKind measured
 * @owner pantry's import program (src/import/program.ts, importRowsOf)
 * @unit blocks of JavaScript, as V8's precise block coverage counts them under --max-opt=1
 * @scope one build of the planning budget's package's rows, in a counting process of its own,
 *   after one build before it
 * @evidence the eight counts in out/lvc-work-budget/2026-11-29/rows-car2.txt of the edullm checkout
 *   on cassowary, written by running `node --max-opt=1 src/test/blocks.ts rows 1` with
 *   NODE_V8_COVERAGE set to a scratch folder, eight times, from packages/pantry
 * @observed 2026-11-29 04:29 to 04:45 UTC
 * @environment cassowary (AWS arm64, 64 CPUs, 247 GiB, shared by many agents), Node 26.13.1, effect
 *   4.1.4, qti-pie lane LEDGER-VALUECELL on main 5ed49803 with its read car
 * @workload the planning budget's package's 30,317 rows over 102 relations, built once to warm and
 *   once counted
 * @result 9,357,785 blocks on six of eight runs and 9,357,781 on two, four blocks apart; 12,645,312
 *   before the overlays' union read each part once
 * @decision the most observed, so the build may do no more work than it does now; whoever lowers
 *   the count lowers the record
 * @revalidate an upgrade of Node or effect, a change to the package's content, or a count past the
 *   record from no change of pantry's
 */
const rowsBlocks = 9_357_785;

/**
 * Pantry's counting process, `#pantry/test/blocks.ts`.
 */
const blocksScript = fileURLToPath(new URL("../test/blocks.ts", import.meta.url));

/**
 * The calls a read made of the file system, by operation.
 */
interface Calls {
  readonly listings: string[];
  readonly reads: string[];
}

/**
 * A file system that lists a directory and reads a file, synchronously, and records each call; any
 * other operation fails, as `FileSystem.layerNoop` leaves it, so a read that takes a `stat`, an
 * `lstat` or a `realpath` fails.
 *
 * @param calls - Where the calls are recorded.
 * @returns The file system's layer.
 */
const countedFiles = (calls: Calls) =>
  FileSystem.layerNoop({
    readDirectoryEntries: (at) =>
      Effect.try({
        catch: (cause) =>
          PlatformError.systemError({
            _tag: "Unknown",
            cause,
            method: "readDirectoryEntries",
            module: "FileSystem",
            pathOrDescriptor: at,
          }),
        try: () => {
          calls.listings.push(at);

          return readdirSync(at, { withFileTypes: true }).map((entry) => ({
            name: entry.name,
            type: entry.isDirectory() ? ("Directory" as const) : ("File" as const),
          }));
        },
      }),
    readFile: (at) =>
      Effect.try({
        catch: (cause) =>
          PlatformError.systemError({
            _tag: "Unknown",
            cause,
            method: "readFile",
            module: "FileSystem",
            pathOrDescriptor: at,
          }),
        try: () => {
          calls.reads.push(at);

          return readFileSync(at);
        },
      }),
  });

describe("the import's read and rows, by their work", () => {
  it.effect(
    "reads the planning budget's package with one listing of each directory and one read of each entry, and no stat",
    () =>
      Effect.gen(function* listing() {
        const dir = yield* scratchDirectory("work-budget-");
        writeChoicePackage(dir);

        const calls: Calls = { listings: [], reads: [] };
        const read = yield* readPackage(dir, choicePackage).pipe(
          Effect.provide(countedFiles(calls)),
        );
        const { entries } = budgetEntries();

        assert.deepStrictEqual(
          calls.listings.map((at) => path.relative(dir, at)).toSorted(),
          ["", "items"],
          "one listing of the root and of its one directory",
        );
        assert.deepStrictEqual(
          calls.reads.map((at) => path.relative(dir, at)).toSorted(),
          entries.map((entry) => entry.path),
          "one read of each entry",
        );
        assert.strictEqual(read.files.size, entries.length);
      }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)),
  );

  it.effect("reads the planning budget's package from its entries within its recorded blocks", () =>
    Effect.gen(function* readWork() {
      const bytes = budgetEntries().entries.reduce((sum, { bytes: read }) => sum + read.length, 0);
      const [blocks = Number.NaN] = yield* blocksOf(blocksScript, "read", [1]);

      assert.isAtMost(
        blocks,
        readBlocks,
        `${String(blocks)} blocks, ${(blocks / bytes).toFixed(2)} a byte of ${String(bytes)}, past the record of ${String(readBlocks)}`,
      );
    }),
  );

  it.effect("builds the planning budget's package's rows within their recorded blocks", () =>
    Effect.gen(function* rowsWork() {
      const [blocks = Number.NaN] = yield* blocksOf(blocksScript, "rows", [1]);

      assert.isAtMost(
        blocks,
        rowsBlocks,
        `${String(blocks)} blocks, past the record of ${String(rowsBlocks)}`,
      );
    }),
  );
});
