/**
 * What `enterableKeys` makes of the keys QTI-service listed for LOAD (2026-12-11), held against
 * upstream's own compile and its reply to each item's posted key (beyond-qti-2 9d08345 over qti-pie
 * 9b4f7067, QTI-service's compile census over DEC31), the oracle: real store items with known
 * answers (`alpha/fixtures/key-fates/upstream.tsv`).
 *
 * - A2: a key the converter's choice and gap repairs made unenterable (two choices written apart,
 *   stray hottexts unwrapped) is left as written, and the core refuses the item at compile, as
 *   upstream refused it (its code `duplicate-identifier`, the core's `unenterable-key`).
 * - B1: a mapping whose every entry dropping would remove is never left empty: one no processing
 *   reads is dropped whole, and the item grades its correct response as upstream did; one the
 *   processing reads maps each entry to its default, and every posting maps as upstream mapped it.
 *
 * Over QTI-service's lists: all 30 A2 items refuse so, and all 71 B1 items grade their posted key
 * as upstream (54 of them past a pattern-mask, reading `pattern-mask-key`, held by the key gate's
 * own suite, and these 17).
 */
import { readFileSync } from "node:fs";
import { assert, describe, it } from "@effect/vitest";
import { timeBackResponses } from "#processing/alpha/service.ts";
import { repairedItem } from "#processing/alpha/test/timeback.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { postedOnce } from "#processing/test/xml.ts";

/**
 * No outside grader's feedback: these items call none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * One fixture: the item, its list, upstream's verdict (`200 <score>` for its reply to the posted
 * key, else its compile's status and refusal), and the posted key.
 */
interface Fixture {
  readonly item: string;
  readonly list: string;
  readonly posted: Readonly<Record<string, string | readonly string[]>>;
  readonly upstream: string;
}

/**
 * A fixture file's text.
 *
 * @param name - The file, in `alpha/fixtures/key-fates/`.
 * @returns Its text.
 */
const fixture = (name: string): string =>
  readFileSync(new URL(`fixtures/key-fates/${name}`, import.meta.url), "utf8");

/**
 * A posting as the manifest writes it, JSON: each response's text or texts.
 *
 * @param text - The JSON.
 * @returns The posting.
 */
const postingOf = (text: string): Fixture["posted"] => {
  const read: unknown = JSON.parse(text);
  if (typeof read !== "object" || read === null) {
    return assert.fail("a posting is an object");
  }

  return Object.fromEntries(
    Object.entries(read).map(([response, given]: [string, unknown]) => [
      response,
      typeof given === "string"
        ? given
        : Array.isArray(given)
          ? given.map(String)
          : assert.fail("a posting holds texts"),
    ]),
  );
};

/**
 * The manifest's fixtures, at least one.
 *
 * @returns Them.
 */
const fixtures = (): readonly [Fixture, ...Fixture[]] => {
  const [first, ...rest] = fixture("upstream.tsv")
    .split("\n")
    .slice(1)
    .filter((line) => line !== "")
    .map((line): Fixture => {
      const [item = "", list = "", upstream = "", posted = "{}"] = line.split("\t");

      return { item, list, posted: postingOf(posted), upstream };
    });

  return first === undefined ? assert.fail("no fixtures") : [first, ...rest];
};

/**
 * An item's verdict as upstream's census writes it: `200 <score>` for the posted key graded as
 * posted, else `422 <refusal>`.
 *
 * @param each - The fixture.
 * @returns The verdict.
 */
const verdictOf = (each: Fixture): string => {
  const compiled = repairedItem(
    fixture(`${each.item}.xml`),
    { sha256: "0".repeat(64) },
    () => true,
  );
  if (!compiled.ok) {
    return `422 ${compiled.refusal.code}`;
  }

  const bound = timeBackResponses(compiled.value, each.posted);
  const values = bound.kind === "responses" ? bound.values : assert.fail("the key binds");
  const grade = postedOnce(compiled.value, values, new Map());
  if ("failure" in grade) {
    return assert.fail("the key is graded");
  }

  const summary = summaryOf(compiled.value, grade.result, noGraderFeedback);

  return summary.kind === "graded" ? `200 ${String(summary.score)}` : summary.kind;
};

describe("QTI-service's A2 and B1 keys", () => {
  it.effect("compile and grade as upstream did, a refused item refusing at its key", (ctx) =>
    everyMember(
      ctx,
      {
        box: "TimeBack store items of QTI-service's A2 list (a key a repair made unenterable) and B1 list (a mapping dropping would empty)",
        members: fixtures(),
        oracle:
          "upstream's compile of each item and its reply to the posted key (beyond-qti-2 9d08345 over qti-pie 9b4f7067), QTI-service's compile census over DEC31",
        suite: "processing/alpha/key-fates-a2-b1",
      },
      (each) => {
        const want = each.upstream.startsWith("200 ") ? each.upstream : "422 unenterable-key";
        assert.strictEqual(verdictOf(each), want, `${each.list} ${each.item}`);
      },
    ),
  );
});
