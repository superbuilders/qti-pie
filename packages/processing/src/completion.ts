/**
 * Completion: how far a candidate has answered an item, before it is graded. A response is
 * `unanswered` (it holds no value: QTI's NULL), `answered` (it holds what its interaction asks of a
 * whole answer) or `partly` answered (it holds values, short of that). An item is as its responses
 * are: unanswered when every one is, answered when every one is, else partly answered.
 *
 * What an interaction asks of a whole answer is its `Requirement`, plain data a page carries: the
 * server that compiled the item derives it (`#processing/requirements.ts` `requirementsOf`), so the
 * page that counts a question unanswered reads the item's own rule, never its own guess.
 *
 * Grading never reads it: completion is what a review screen and its warning count, never a score.
 *
 * It imports nothing, so a page loads it alone (`@qti-pie/processing/completion.ts`).
 *
 * @module
 */
/**
 * The completions, in the order a candidate passes through them: the closed roster.
 */
export const completions = ["unanswered", "partly", "answered"] as const;

/**
 * How far a response, or an item, is answered.
 */
export type Completion = (typeof completions)[number];

/**
 * A pair's member a need reads: the first (a Match's source, a Gap Match's choice), the second (a
 * Match's target, a Gap Match's gap, a Graphic Gap Match's area), or either (an Associate's pairs,
 * which are unordered).
 */
export type Member = "first" | "second" | "either";

/**
 * One thing a whole answer needs of a response's values, each value in its lexical form (a pair is
 * its two identifiers apart by XML white space):
 *
 * - `values`: at least `atLeast` values;
 * - `cover`: at least `atLeast` of `among` named as `member` of some pair;
 * - `uses`: at least `atLeast` pairs naming `choice` as `member`.
 */
export type Need =
  | { readonly kind: "values"; readonly atLeast: number }
  | {
      readonly kind: "cover";
      readonly member: Member;
      readonly among: readonly string[];
      readonly atLeast: number;
    }
  | {
      readonly kind: "uses";
      readonly member: Member;
      readonly choice: string;
      readonly atLeast: number;
    };

/**
 * What a whole answer of one response needs: every need holds. The first need is always `values`,
 * at least one.
 */
export interface Requirement {
  readonly response: string;
  readonly needs: readonly [Need & { readonly kind: "values" }, ...Need[]];
}

/**
 * A pair's identifiers named as a member.
 *
 * @param value - The pair's lexical form: its two identifiers apart by XML white space.
 * @param member - The member.
 * @returns The identifiers it names there.
 */
const namedAs = (value: string, member: Member): readonly string[] => {
  const [first = "", second = ""] = value
    .replaceAll("\t", " ")
    .replaceAll("\n", " ")
    .replaceAll("\r", " ")
    .split(" ")
    .filter((token) => token !== "");
  switch (member) {
    case "first":
      return [first];
    case "second":
      return [second];
    case "either":
      return [first, second];
  }
};

/**
 * Whether a response's values meet one need.
 *
 * @param need - The need.
 * @param values - The values, each in its lexical form.
 * @returns Whether it holds.
 */
const meets = (need: Need, values: readonly string[]): boolean => {
  switch (need.kind) {
    case "values":
      return values.length >= need.atLeast;
    case "cover": {
      const named = new Set(values.flatMap((value) => namedAs(value, need.member)));
      return need.among.filter((part) => named.has(part)).length >= need.atLeast;
    }
    case "uses":
      return (
        values.filter((value) => namedAs(value, need.member).includes(need.choice)).length >=
        need.atLeast
      );
  }
};

/**
 * How far one response is answered.
 *
 * @param requirement - What its whole answer needs.
 * @param values - Its values, each in its lexical form; none where it is NULL.
 * @returns Its completion.
 */
export const responseCompletion = (
  requirement: Requirement,
  values: readonly string[],
): Completion => {
  if (values.length === 0) {
    return "unanswered";
  }
  return requirement.needs.every((need) => meets(need, values)) ? "answered" : "partly";
};

/**
 * How far an item is answered, from its responses' completions: unanswered when every one is,
 * answered when every one is, else partly answered.
 *
 * @param each - Each response's completion; an item has at least one.
 * @returns The item's completion.
 */
export const itemCompletion = (each: readonly [Completion, ...Completion[]]): Completion =>
  each.every((one) => one === "unanswered")
    ? "unanswered"
    : each.every((one) => one === "answered")
      ? "answered"
      : "partly";
