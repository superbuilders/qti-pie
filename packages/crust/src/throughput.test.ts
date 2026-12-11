/**
 * Crust's throughput on the documents it mostly reads and writes, TimeBack's QTI items, held to
 * budgets against the floors first principles give, so a regression fails.
 *
 * The read's floor is the passes no reader of the text can skip: decoding its bytes, one native
 * search for a character outside `Char`, and one native search for every `<`; then one object a
 * node for the tree, and what crust owes the specifications: each name checked as a QName, each
 * start tag resolved against the namespace scope, each namespace declaration checked against RFC
 * 3986, and one native search for undeclared entity references, which keeps the order of its
 * refusals. On metis-box (Graviton, one core, Node 26.15) over 24,000 DEC31 TimeBack items of
 * 5.84 KB, those passes and allocations come to about 20 µs an item; Bun's native `Bun.XML.parse`
 * takes 24 µs. `readXml` on crust's own tokenizer (`#crust/scan.ts`) takes about 43 µs (about
 * 136 MB/s); a reader on `saxes` takes 68 µs at best, `saxes`'s tokenizing alone 37.
 *
 * The write's floor is one walk over the tree that concatenates its markup and flattens the
 * string once: 11 µs an item. `writeXmlText` adds one native search a value for the first
 * character that needs escaping, and reads the characters from there once for `Char`, so it takes
 * 23 µs an item (about 220 MB/s); one that escapes a code point at a time and checks the tree in
 * a second walk takes 146 µs.
 *
 * Each budget is a ratio of thread CPU time measured in one thread, eight samples of the floor and
 * of the work alternating and summed ({@link cpuRatio}), so a busy machine, which moved the
 * absolute times 4 times over while these were measured, moves the ratio by a tenth at most.
 *
 * @module
 */
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Result } from "effect";
import { readXml } from "#crust/read.ts";
import { cpuRatio } from "#crust/test/growth.ts";
import { timeBackItems } from "#crust/test/timeback-items.ts";
import type { Element } from "#crust/tree.ts";
import { writeXmlText } from "#crust/write.ts";

/**
 * The most thread CPU `readXml` may take on TimeBack-shaped items, as a multiple of the read's
 * floor: decoding each item's bytes, one native search of its text for a character outside
 * `Char`, and a native search for each `<`.
 *
 * @limitKind measured
 * @owner crust's reader (src/read.ts, readXml, on src/scan.ts)
 * @unit multiples of the floor's thread CPU time on the same items
 * @scope one read of each of 200 TimeBack-shaped items in one thread, against the floor's passes
 *   over each, summed over eight alternating samples of each ({@link cpuRatio})
 * @evidence this test with its budgets set to 0, so its failure message prints each ratio, run by
 *   `vitest run` alone three times in a one-core unit and as eight runs at once; and
 *   work/ratios3.ts in packages/crust (uncommitted run output) for the readers on saxes
 * @observed 2026-12-11, about 21:00 UTC
 * @environment metis-box: AWS Graviton, 64 cores, 512 GiB, Ubuntu 26.04 arm64, under heavy load
 *   from other jobs; Node 26.15.0, vitest under this package's test script, effect 4.1.4
 * @workload 200 items of 4.9 KB drawn by timeBackItems(200, 0x5eed), read from their bytes
 * @result in vitest, alone 5.13 to 5.25 times the floor, as one of eight runs at once 5.10 to 5.76;
 *   outside vitest 4.51 to 5.56; the reader on saxes with per-name allocations 13.4 to 15.7
 * @decision the highest ratio measured, 5.76, with about a fifth more: a reader that adds a pass
 *   over the text or an allocation a node fails, as the reader on saxes does
 * @revalidate a Node upgrade, a change to what the reader checks, or a run on another
 *   architecture
 */
const readBudget = 7;

/**
 * The most thread CPU `writeXmlText` may take on TimeBack-shaped trees, as a multiple of one walk
 * of each tree that concatenates its markup without escaping and flattens the string once.
 *
 * @limitKind measured
 * @owner crust's writer (src/write.ts, writeXmlText)
 * @unit multiples of the concatenating walk's thread CPU time on the same tree
 * @scope one write of each of 200 TimeBack-shaped trees in one thread, its text flattened, against
 *   one concatenating walk of each, summed over eight alternating samples of each
 *   ({@link cpuRatio})
 * @evidence this test with its budgets set to 0, so its failure message prints each ratio, run by
 *   `vitest run` alone three times in a one-core unit and as eight runs at once; and
 *   work/ratios3.ts in packages/crust (uncommitted run output) for the earlier writer
 * @observed 2026-12-11, about 21:00 UTC
 * @environment metis-box: AWS Graviton, 64 cores, 512 GiB, Ubuntu 26.04 arm64, under heavy load
 *   from other jobs; Node 26.15.0, vitest under this package's test script, effect 4.1.4
 * @workload the trees readXml reads from timeBackItems(200, 0x5eed)
 * @result in vitest, alone 3.19 to 3.48 times the floor, as one of eight runs at once 3.19 to 3.49;
 *   outside vitest 2.08 to 2.47; a writer that escapes a code point at a time and checks the tree
 *   in a second walk 11.7 to 14.3
 * @decision the highest ratio measured, 3.49, with about a fifth more: a writer that escapes a
 *   character at a time or walks the tree twice fails
 * @revalidate a Node upgrade, a change to what the writer checks or escapes, or a run on another
 *   architecture
 */
const writeBudget = 4.25;

/**
 * The items both budgets are measured on.
 */
const items = timeBackItems(200, 0x5e_ed);

/**
 * A code unit that may be a character XML 1.0 allows nowhere, as the read's floor searches for it.
 */
const NOT_CHAR = regex(
  "[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\uD800-\\uDFFF\\uFFFE\\uFFFF]",
  "",
);

/**
 * Concatenate an element's markup with nothing escaped or checked: the write's floor.
 *
 * @param element - The element.
 * @returns Its markup.
 */
const concatenated = (element: Element): string => {
  let text = `<${element.qname}`;
  for (const attribute of element.attributes) {
    text += ` ${attribute.qname}="${attribute.value}"`;
  }

  text += ">";
  for (const child of element.children) {
    if (child.kind === "element") {
      text += concatenated(child);
    } else if (child.kind === "text") {
      text += child.value;
    }
  }

  return `${text}</${element.qname}>`;
};

describe("crust's throughput", () => {
  it.effect(`reads TimeBack-shaped items within ${readBudget} times the read's floor`, () =>
    Effect.gen(function* readThroughput() {
      const decoder = new TextDecoder("utf-8", { fatal: true });
      let found = 0;
      const ratio = yield* cpuRatio(
        () => {
          for (const bytes of items) {
            const text = decoder.decode(bytes);
            found += NOT_CHAR.test(text) ? 1 : 0;
            for (let at = text.indexOf("<"); at !== -1; at = text.indexOf("<", at + 1)) {
              found += 1;
            }
          }
        },
        () => {
          for (const bytes of items) {
            Effect.runSync(readXml(bytes));
          }
        },
      );

      assert.isAbove(found, 0);
      assert.isBelow(
        ratio,
        readBudget,
        `readXml took ${ratio.toFixed(2)} times the floor's thread CPU on the same items`,
      );
    }),
  );

  it.effect(`writes their trees within ${writeBudget} times one concatenating walk`, () =>
    Effect.gen(function* writeThroughput() {
      const docs = yield* Effect.forEach(items, readXml);
      let flattened = 0;
      const ratio = yield* cpuRatio(
        () => {
          for (const doc of docs) {
            flattened += concatenated(doc.root).charCodeAt(1);
          }
        },
        () => {
          for (const doc of docs) {
            flattened += Result.getOrThrow(writeXmlText(doc)).charCodeAt(1);
          }
        },
      );

      assert.isAbove(flattened, 0);
      assert.isBelow(
        ratio,
        writeBudget,
        `writeXmlText took ${ratio.toFixed(2)} times the concatenating walk's thread CPU on the same trees`,
      );
    }),
  );
});
