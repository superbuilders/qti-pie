/**
 * An item instance's token, which scopes every id plate writes and names the entry its End Attempts
 * post in: {@link parseInstance}, which a host reads its token through once, the requirements a
 * token meets, and {@link scopedId}, plate's own ids under it.
 *
 * @module
 */
import { regex } from "arkregex";
import { Data, Option, Result } from "effect";
import type { Brand } from "effect";

/**
 * The requirements an instance token meets, in the order {@link parseInstance} checks them.
 *
 * - `non-empty`: it holds at least one character.
 * - `characters`: every character is an ASCII letter, a digit, `_`, `.`, `:` or `-`, which an `id`,
 *   an IDREFS list and a form entry name all take, and none of which is whitespace.
 * - `id-boundary`: it does not end in `-` and holds no `--`. The renderer's ids are
 *   `<instance>-<segment>-…` (`scopedId`) and an authored id is `<instance>--<id>` (`authoredId`),
 *   so a token that broke this would let one instance's part id equal another's authored id: `ab-`
 *   with `status` and `ab` with an authored `status` both give `ab--status`.
 */
const instanceRequirements = ["non-empty", "characters", "id-boundary"] as const;

/**
 * A requirement an instance token meets: one of {@link instanceRequirements}.
 */
export type InstanceRequirement = (typeof instanceRequirements)[number];

/**
 * How a token breaks the first requirement it breaks, with what breaks it: `characters` the first
 * character outside the set, `id-boundary` where the token meets an id's boundary, `end` where it
 * ends in `-` and `double` where it holds `--`.
 */
export type InstanceBreach =
  | { readonly requirement: "non-empty" }
  | { readonly character: string; readonly requirement: "characters" }
  | { readonly at: "double" | "end"; readonly requirement: "id-boundary" };

/**
 * An instance token that meets every one of {@link instanceRequirements}, as {@link parseInstance}
 * gives it: an opaque token, unique per page among every `<Item>` and `<Rubric>` the page shows,
 * that scopes an item's or a rubric's ids and names the entry an item's End Attempts post in
 * (`endedName`). `<Item>` and `<Rubric>` take one, so no render reads a token's text again. It
 * comes from {@link isInstance} alone, which holds it to every requirement.
 */
export type Instance = Brand.Branded<string, "Instance">;

/**
 * A character an instance token is not made of: anything but an ASCII letter, a digit, `_`, `.`,
 * `:` and `-`.
 */
const outsideCharacter = regex("[^\\w.:-]", "u");

/**
 * How a token breaks each requirement, one check per requirement, none where it meets it.
 */
const breachesOf = {
  characters: (token: string) =>
    Option.map(Option.fromUndefinedOr(outsideCharacter.exec(token)?.[0]), (character) => ({
      character,
      requirement: "characters",
    })),
  "id-boundary": (token: string) => {
    if (token.endsWith("-")) {
      return Option.some({ at: "end", requirement: "id-boundary" });
    }

    return token.includes("--")
      ? Option.some({ at: "double", requirement: "id-boundary" })
      : Option.none();
  },
  "non-empty": (token: string) =>
    token === "" ? Option.some({ requirement: "non-empty" }) : Option.none(),
} as const satisfies {
  readonly [R in InstanceRequirement]: (
    token: string,
  ) => Option.Option<Extract<InstanceBreach, { readonly requirement: R }>>;
};

/**
 * Give how a token breaks each requirement it breaks, in the order of
 * {@link instanceRequirements}: none for a token that meets them all.
 *
 * @param token The token.
 * @returns Its breaches.
 */
const breachesIn = (token: string): readonly InstanceBreach[] =>
  instanceRequirements.flatMap((requirement) =>
    Option.toArray<InstanceBreach>(breachesOf[requirement](token)),
  );

/**
 * Report whether a token meets every one of {@link instanceRequirements}: the one refinement an
 * {@link Instance} comes from.
 *
 * @param token The token.
 * @returns Whether it breaks none.
 */
const isInstance = (token: string): token is Instance => breachesIn(token).length === 0;

/**
 * Say what a broken token holds, by a breach {@link parseInstance} found.
 *
 * @param breach The breach.
 * @returns The words, after the token.
 */
const breachText = (breach: InstanceBreach): string => {
  switch (breach.requirement) {
    case "characters": {
      return `holds ${JSON.stringify(breach.character)}, which is not an ASCII letter, a digit, "_", ".", ":" or "-"`;
    }
    case "id-boundary": {
      return breach.at === "end"
        ? `ends in "-", so its ids can equal another instance's`
        : `holds "--", so its ids can equal another instance's`;
    }
    case "non-empty": {
      return "is empty";
    }
  }
};

/**
 * A token that breaks a requirement {@link parseInstance} checks: a developer error. Every id an
 * item or a rubric writes, and the entry an item's End Attempts post in, is scoped by the instance,
 * so a token that breaks one could collide with another instance's.
 */
export class InvalidInstance extends Data.TaggedError("InvalidInstance")<{
  readonly token: string;
}> {
  /**
   * How the token breaks each requirement it breaks, in the order of
   * {@link instanceRequirements}.
   */
  get breaches(): readonly InstanceBreach[] {
    return breachesIn(this.token);
  }

  /**
   * The token, what it breaks, and what to pass instead.
   */
  override get message(): string {
    return `The instance token ${JSON.stringify(this.token)} ${this.breaches.map(breachText).join(", and ")}. Pass a token of ASCII letters, digits, "_", ".", ":" and "-" that does not end in "-" and holds no "--", such as "sitting-42.1".`;
  }
}

/**
 * Read an instance token, once, where the host names it: the {@link Instance} `<Item>` and
 * `<Rubric>` take, or {@link InvalidInstance}, which says how it breaks each of
 * {@link instanceRequirements} it breaks.
 *
 * A host's own key for the item's use passes, such as `sitting-42.1`, as do React's `useId()`
 * forms `_r_1_` (React 19.2 and later) and `:r1:` (React 18 and 19.0); React 19.1's `«r1»` does
 * not, so its caller passes a token of their own.
 *
 * Two tokens that each pass can still collide when one extends the other after a `-`, such as `a`
 * and `a-b`: an id joins the token to its segments with `-`, and a segment, a response identifier
 * among them, may itself hold one, so instance `a` with response `b-X` writes the ids instance
 * `a-b` with response `X` does. Unique tokens of one length never do.
 *
 * @example
 *   parseInstance("_r_1_"); // Result.succeed("_r_1_")
 *   parseInstance("ab-"); // Result.fail(InvalidInstance), breaches [{ at: "end", requirement: "id-boundary" }]
 *
 * @param token The token a host names the item's or the rubric's use by.
 * @returns The instance, or the token's {@link InvalidInstance}.
 */
export const parseInstance = (token: string): Result.Result<Instance, InvalidInstance> =>
  Result.liftPredicate(token, isInstance, (broken) => new InvalidInstance({ token: broken }));

/**
 * Construct one of plate's own ids, scoped by the item's instance, so two instances on one page
 * never share an id: an id joins the instance to its segments with `-`.
 *
 * @example
 *   scopedId(sitting, "item"); // "sitting-42.1-item", for the instance `sitting-42.1`
 *
 * @param instance The item instance.
 * @param segments The id's further parts, such as a response identifier and a part's name.
 * @returns The instance and the segments joined by `-`.
 */
export const scopedId = (instance: Instance, ...segments: readonly (number | string)[]): string =>
  [instance, ...segments].join("-");

/**
 * The instance a stimulus an item shows writes its ids under: `<instance>-stimulus-<n>` by its
 * ref's place among the item's refs, a segment no other id of plate's starts with, so an author's
 * `id` in it never meets the item's own `<instance>--<id>` or another stimulus's.
 *
 * For a place from 0 it meets every requirement: the item's instance does, `stimulus` and a
 * place's digits are of the token's characters, and it ends in a digit and holds no `--`, since
 * the instance ends in no `-` and neither segment starts with one. A negative place would write
 * `--`, a developer error, which throws its {@link InvalidInstance}.
 *
 * @param item The item's instance.
 * @param place The ref's place among the item's refs, from 0.
 * @returns The stimulus's instance.
 */
export const stimulusInstance = (item: Instance, place: number): Instance =>
  Result.getOrThrow(parseInstance(scopedId(item, "stimulus", place)));

/**
 * Name the entry an End Attempt's button posts its response's identifier under when its press
 * submits the host's form, HTML's submitter, so only the button that ended the attempt posts it:
 * the instance's token and `#ended`. No instance token holds `#`, so the name is no other
 * instance's.
 *
 * @param instance The item instance.
 * @returns The entry's name.
 */
export const endedName = (instance: Instance): string => `${instance}#ended`;
