/**
 * The child's response a case draws, and what a kind answers it with.
 *
 * @module
 */
import type { Responses } from "@qti-pie/plate";
import type { Array as Arr } from "effect";
import { dimension } from "#specimen/dimension.ts";

/**
 * The child's response, as a case names it: every part right, some, every part wrong, or none
 * given. A kind admits the ones its settings can give: a single pick has no `partial`, an End
 * Attempt no `wrong`; and every kind admits none given.
 */
export const answer = dimension("The child's response", [
  ["right", "Right", "right"],
  ["partial", "Partly right", "partial"],
  ["wrong", "Wrong", "wrong"],
  ["empty", "Empty", "empty"],
]);

/**
 * One of the child's responses.
 */
export type Answer = (typeof answer.values)[number]["value"];

/**
 * A response the child gave, as a kind's settings admit it: which it is, what the child gave, and
 * the `SCORE` the item's processing gives it.
 */
export interface Given {
  readonly answer: Exclude<Answer, "empty">;
  /**
   * What the child gave the item, typed as plate holds it: each response the child gave a value, by
   * its identifier, the value in the cardinality and base type the kind's item declares. A response
   * the child left untouched is absent: a host lays these over the attempt's start (plate's
   * `startingResponses`), where it holds NULL, its declared default, or its interaction's own
   * start, End Attempt's `false`.
   */
  readonly posted: Responses;
  readonly score: number;
}

/**
 * The response the child left, every kind's: nothing posted, so every response stays at the
 * attempt's start, which scores nothing.
 */
export interface Untouched {
  readonly answer: "empty";
  readonly posted: Readonly<Record<string, never>>;
  readonly score: 0;
}

/**
 * One response a case's interaction admits: one the child gave, or the one left untouched.
 */
export type Answered = Given | Untouched;

/**
 * The untouched response.
 */
export const untouched: Untouched = { answer: "empty", posted: {}, score: 0 };

/**
 * Every response a kind's settings admit the child giving, each once.
 */
export type Givens = Arr.NonEmptyReadonlyArray<Given>;

/**
 * Every response a case's interaction admits, each once: those the child gives, in the kind's
 * order, then the untouched one.
 */
export type Answers = Arr.NonEmptyReadonlyArray<Answered>;
