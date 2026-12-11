/**
 * Crust's throughput on the documents it mostly reads and writes, TimeBack's QTI items, held to
 * budgets against the floors first principles give, so a regression fails.
 *
 * The read's floor is its dependencies: a fatal `TextDecoder` and `saxes`'s tokenizing, each one
 * pass over the text, then one object a node for the tree. crust adds what it owes the
 * specifications: each name checked as a QName, each start tag resolved against the namespace
 * scope (an O(1) lookup a name), each namespace declaration checked against RFC 3986, and one
 * native scan for undeclared entity references, which keeps the order of its refusals. On
 * metis-box (Graviton, one core, Node 26.15) over 2,995 TimeBack items of 5.1 KB, `saxes` alone
 * takes 37 µs an item (about 140 MB/s), decoding, `saxes` and a tree with no checks 54 µs (about
 * 95 MB/s), and `readXml` 68 µs (about 76 MB/s, from 42 MB/s before its read was made one pass).
 *
 * The write's floor is one walk over the tree that concatenates its markup and flattens the
 * string once: 11 µs an item. `writeXmlText` adds one native search a value for the first
 * character that needs escaping, and reads the characters from there once for `Char`, so it takes
 * 23 µs an item (about 220 MB/s, from 35 MB/s when it escaped a code point at a time and checked
 * the tree in a second walk).
 *
 * Each budget is a ratio of thread CPU time measured in one thread, the floor and the work
 * alternating ({@link cpuRatio}), so a busy machine, which moved the absolute times 4 times over
 * while these were measured, moves both sides of it alike.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Result } from "effect";
import { SaxesParser } from "saxes";
import { readXml } from "#crust/read.ts";
import { cpuRatio } from "#crust/test/growth.ts";
import { timeBackItems } from "#crust/test/timeback-items.ts";
import type { Element } from "#crust/tree.ts";
import { writeXmlText } from "#crust/write.ts";

/**
 * The most thread CPU `readXml` may take on TimeBack-shaped items, as a multiple of `saxes`'s own
 * tokenizing of their text.
 *
 * @limitKind measured
 * @owner crust's reader (src/read.ts, readXml), against saxes 6.0.0's tokenizer
 * @unit multiples of saxes's thread CPU time on the same text
 * @scope one read of each of 200 TimeBack-shaped items in one thread, against one `saxes` parse
 *   of each, the cheapest of three alternating samples of each
 * @evidence work/ratios.ts in packages/crust (uncommitted run output, `node work/ratios.ts` in a
 *   one-core unit), and this test's own failure message, which prints the ratio it measured
 * @observed 2026-12-11, 08:50 to 09:25 UTC
 * @environment metis-box: AWS Graviton, 64 cores, 512 GiB, Ubuntu 26.04 arm64, load average about
 *   440 at the time, the run as the machine's priority unit at CPUQuota=100%; Node 26.15.0,
 *   effect 4.1.4, saxes 6.0.0
 * @workload 200 items of 4.9 KB drawn by timeBackItems(200, 0x5eed), read from their bytes; the
 *   floor parses their decoded text with no handler
 * @result three rounds: 2.79, 2.48, 2.47 times the floor; the reader before its read was made one
 *   pass: 4.54, 4.17, 4.49
 * @decision the worst measured ratio, 2.79, with about a quarter more for a busy test run: a
 *   reader that adds a pass over the text or a few allocations a node fails, as the earlier reader
 *   does
 * @revalidate a saxes or Node upgrade, a change to what the reader checks, or a run on another
 *   architecture
 */
const readBudget = 3.4;

/**
 * The most thread CPU `writeXmlText` may take on TimeBack-shaped trees, as a multiple of one walk
 * of each tree that concatenates its markup without escaping and flattens the string once.
 *
 * @limitKind measured
 * @owner crust's writer (src/write.ts, writeXmlText)
 * @unit multiples of the concatenating walk's thread CPU time on the same tree
 * @scope one write of each of 200 TimeBack-shaped trees in one thread, its text flattened, against
 *   one concatenating walk of each, the cheapest of three alternating samples of each
 * @evidence work/ratios.ts in packages/crust (uncommitted run output, `node work/ratios.ts` in a
 *   one-core unit), and this test's own failure message, which prints the ratio it measured
 * @observed 2026-12-11, 08:50 to 09:25 UTC
 * @environment metis-box: AWS Graviton, 64 cores, 512 GiB, Ubuntu 26.04 arm64, load average about
 *   440 at the time, the run as the machine's priority unit at CPUQuota=100%; Node 26.15.0,
 *   effect 4.1.4
 * @workload the trees readXml reads from timeBackItems(200, 0x5eed)
 * @result three rounds: 2.57, 2.70, 2.43 times the floor; the writer before it was made one pass:
 *   14.69, 14.56, 14.57
 * @decision the worst measured ratio, 2.70, with about a quarter more for a busy test run: a
 *   writer that escapes a character at a time or walks the tree twice fails
 * @revalidate a Node upgrade, a change to what the writer checks or escapes, or a run on another
 *   architecture
 */
const writeBudget = 3.5;

/**
 * The items both budgets are measured on.
 */
const items = timeBackItems(200, 0x5e_ed);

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
  it.effect(`reads TimeBack-shaped items within ${readBudget} times saxes's tokenizing`, () =>
    Effect.gen(function* readThroughput() {
      const texts = items.map((bytes) => new TextDecoder().decode(bytes));
      const ratio = yield* cpuRatio(
        () => {
          for (const text of texts) {
            new SaxesParser({ position: true, xmlns: false }).write(text).close();
          }
        },
        () => {
          for (const bytes of items) {
            Effect.runSync(readXml(bytes));
          }
        },
      );

      assert.isBelow(
        ratio,
        readBudget,
        `readXml took ${ratio.toFixed(2)} times saxes's thread CPU on the same items`,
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
