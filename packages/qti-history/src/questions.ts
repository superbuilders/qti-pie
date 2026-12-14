/**
 * Which of `/questions`' two reads a request takes, by the columns its `?fields=` projects: the
 * whole items (`testItemsOf` of `#qti-history/reads-keys.schema.ts`) or their listings
 * (`testItemListingsOf`), one closed choice the field set alone decides (lane READ-SPLIT, Q2).
 *
 * @module
 */
import { Option } from "effect";

/**
 * The columns `?fields=` names that upstream's projected read selects, the key aside
 * (beyond-qti-2 9d08345 src/routes/assessment-tests/questions.ts, `findLiveMany`'s columns).
 */
export const questionsColumns = ["title", "type", "rawXml", "content", "metadata"] as const;

/**
 * A projected column.
 */
export type QuestionsColumn = (typeof questionsColumns)[number];

/**
 * The columns a listing serves: an item's `title` and `type`, both its body's, and its metadata.
 * An item's `rawXml` and `content` are its source and content JSON, which only the whole read
 * holds.
 */
const listedColumns: ReadonlySet<QuestionsColumn> = new Set(["metadata", "title", "type"]);

/**
 * The read a `/questions` request takes.
 */
export type QuestionsRead = "testItemListingsOf" | "testItemsOf";

/**
 * The read that serves a `/questions` request's projection: none (the whole item) is
 * `testItemsOf`; a projection whose every column a listing serves (`title`, `type`, `metadata`, or
 * none of the columns at all) is `testItemListingsOf`; one naming `rawXml` or `content` is
 * `testItemsOf`.
 *
 * @param projection - The columns `?fields=` projects, none where it asks the whole item.
 * @returns The read.
 */
export const questionsReadOf = (
  projection: Option.Option<ReadonlySet<QuestionsColumn>>,
): QuestionsRead =>
  Option.match(projection, {
    onNone: () => "testItemsOf",
    onSome: (columns) =>
      [...columns].every((column) => listedColumns.has(column))
        ? "testItemListingsOf"
        : "testItemsOf",
  });
