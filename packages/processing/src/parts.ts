/**
 * Each response's part of a done attempt, judged right or not by the item's own response
 * processing, the one judge QTI names: a correct response is a response that would earn the maximum
 * score, one of possibly many (QTI 3.0.1, `qti-correct-response`). A part is judged by its own
 * value alone: every run that judges it holds each other response at the key in force or NULL,
 * never at its value as given, so no other part can change its verdict. No run tells a part right:
 * a run shows only that a value earns its key's credit where it was tried, never where it was not.
 * So a part is right only where its value is proved to earn what its key does in every context,
 * wrong only where a run finds a context in which it earns less, and else unjudged.
 *
 * - **The key in force** is each response's correct response in force (a template's, else its
 *   declaration's), or its mapping's best answer where it states none, and failing that the
 *   mapping's best before the correct response: the first that earns the maximum, as `earningKey`
 *   (`#processing/compile/key.ts`) proves one of them does for an item without template processing
 *   that is not adaptive.
 * - **A part's contexts** are two, whatever the rules read: every other response at the key, and
 *   every other response NULL. A part with no other response has the one context, the key.
 * - **A part matters** in a context where the key there with the part NULL earns less than with it at
 *   its key.
 * - **Right** is a part given its key's value exactly, the same to every reader (a container's
 *   members in the key's order, a float's −0 apart from its 0, a pair's identifiers in the key's
 *   order, as a custom operator may read them), or a value proved alike to it, where it matters in
 *   a context: the part's walk through the rules gives every piece that reads it, or an outcome the
 *   rules keep of it alone, and nothing a run changes, the same for both, as a tolerance, a
 *   case-insensitive match, alternates one `qti-or` accepts, a mapping's equal values or a text
 *   normalised through outcomes before it is compared do (`#processing/own-reads.ts`). Every run
 *   over such a value ends with SCORE as the key's run does, so it earns as the key does and no
 *   context, tried or not, tells it short.
 * - **Wrong** is a part given NULL where it matters in a context, or given another value that earns
 *   less as given than the key does in one: a run that shows it short, so a value the key forgives
 *   in one context (half credit under a cap the others reach) is wrong where another tells it
 *   short.
 * - **Unjudged** is every other part: one that matters in none of its contexts (a response SCORE
 *   never reads), one given a value not proved alike to its key and no context tells short (half
 *   credit a cap forgives in every context tried), or one whose runs wait on an input (a recorded
 *   operator, a handoff), fail or leave SCORE outside [0, maximum] wherever they could tell it. A
 *   run that cannot judge is passed over, never taken for a verdict.
 * - **An ordered part** is judged place by place too, at each place of its key, in the part's
 *   contexts with its other places at the key's: a place matters where the key without it earns
 *   less; it is right where it matters, the part right or given the key's member there exactly or
 *   one proved alike to it (the key with that place as given); wrong given none where it matters,
 *   or given one that earns less in a context; else unjudged.
 * - **The parts never contradict the credit**: at full credit with a part wrong, whole or at a place
 *   (a value some context forgives, the answer credited in full), or short of it with no part wrong
 *   (each part right or unjudged on its own, the answer short together, as where the rules credit
 *   the best of several parts), they are unjudged whole. They are unjudged whole too where no key
 *   earns the maximum in the attempt (an item with template processing or an adaptive one whose key
 *   falls short), where the key's run cannot judge, or where the item gives no credit.
 *
 * Left for follow-ups, each held by a test:
 *
 * - **Others NULL in part.** A value that earns less than its key only where some others, not all,
 *   are NULL (half credit beside five responses each a point off where wrong, SCORE clamped to [0,
 *   3.5]; any two of three earning the point, with one other NULL) is unjudged, not wrong: every
 *   such set would be a context, 2^(k - 1) a part. No verdict's soundness rests on which contexts
 *   are tried: right is proved by the value alone, and a context only shows a part short or that it
 *   matters, so a context left out only leaves unjudged a part it would have told.
 * - **A gated part.** A part the rules credit only beside another part at its key (R2's point only
 *   where R1 is right too) is judged with that part at its key or NULL, so right at its key even
 *   where the attempt's other part shuts the gate and it earns nothing.
 * - **An error carried forward.** A part the rules credit for agreeing with another part as given is
 *   judged against the key, so wrong where it falls short beside it, even where the attempt is
 *   credited for it.
 *
 * It costs one run of the key for each key reading tried (one, where the first earns); then, for
 * each part, its contexts in turn until one tells it: in each, the key there (run once however many
 * parts ask: the key itself is known to earn), and the key with the part NULL where it is given its
 * key's value, one alike or NULL, else the key with it as given; a place likewise, the key without
 * it or with it as given. So k + 1 runs for k parts each told with every other response at the
 * key: at full credit where each matters there, or each given a value that earns less there. A
 * part no context tells costs both: the key with every other NULL, and the part's run in each, so
 * never more than 3k + 2p + 2 runs for k parts and ordered keys of p places, whatever the rules
 * read together: two key readings; for each part the key with every other NULL and one run of the
 * part in each context (the key with it NULL alone, or with every response NULL, run once however
 * many parts ask); and one run of a place in each context. Each run is one pass over the rules. A
 * value not its key's exactly is proved alike or not by its response's walk through the rules
 * (`#processing/own-reads.ts`): the key's walk once for each part, and one walk for each value
 * asked, the part as given or the key with a place as given, so never more than 2k + p walks, each
 * one pass over the rules over one copy of the variables. What the rules read of each response is
 * found once for an item's rules however many attempts are graded, in O(k·n) for rules of n nodes.
 * So a grade is O((k + p)·n): O(k^2) where the rules read each response a bounded number of times.
 * No run changes the attempt's grade: its credit and outcomes are its own run's.
 *
 * @module
 */
import { containerOfSingles } from "#processing/compile/declarations.ts";
import type { Credit } from "#processing/credit.ts";
import type { ResponseDeclaration } from "#processing/program.ts";
import { sameToEveryReader } from "#processing/own-reads.ts";
import { nullOf, singlesOf } from "#processing/value.ts";
import type { Single, Value } from "#processing/value.ts";

/**
 * A part's verdict: right where proved, wrong where a run shows it short, else unjudged.
 */
export type Verdict = "right" | "unjudged" | "wrong";

/**
 * One response's part: its verdict whole, and for an ordered response each place of its key's.
 */
export type Part =
  | {
      readonly kind: "places";
      /**
       * Each place of the key's, in order: as many as the key holds.
       */
      readonly places: readonly Verdict[];
      readonly verdict: Verdict;
    }
  | { readonly kind: "whole"; readonly verdict: Verdict };

/**
 * A done attempt's parts: each response's, by identifier, or unjudged where no key in force earns
 * the maximum, its run cannot judge, the item gives no credit, or the parts contradict the credit
 * (a part wrong at full credit, or none short of it).
 */
export type Parts =
  | { readonly kind: "judged"; readonly responses: ReadonlyMap<string, Part> }
  | { readonly kind: "unjudged" };

/**
 * What one run of the item's processing over a set of responses gives: SCORE at the maximum, short
 * of it by what it earns, or no judgement (the run waits on an input, fails, or credits nothing).
 */
export type Earning =
  | { readonly earned: number; readonly kind: "short" }
  | { readonly kind: "maximum" }
  | { readonly kind: "unjudged" };

/**
 * How a response's key is read from its declaration: its correct response first, its mapping's
 * best answer where it states none; or its mapping's best answer first.
 */
export const keyReadings = ["correct", "mapped"] as const;

/**
 * A way of reading a response's key.
 */
export type KeyReading = (typeof keyReadings)[number];

/**
 * A response at the key its declaration states: its correct response in force, or, from its
 * mapping, its best answer (a single response's best-mapped key; a container's every key mapped
 * above 0); NULL where it states neither.
 *
 * @param declaration - The response's declaration.
 * @param correct - Its correct response in force: template processing's, else its declaration's.
 * @param reading - Which the key takes first.
 * @returns The value.
 */
export const keyOf = (
  declaration: ResponseDeclaration,
  correct: Value,
  reading: KeyReading,
): Value => {
  const positive = (declaration.mapping?.entries ?? []).filter((entry) => entry.value > 0);
  const { type } = declaration;
  let byMapping: Value = correct;
  if (type.cardinality === "single") {
    let [best] = positive;
    for (const entry of positive) {
      if (best === undefined || entry.value > best.value) {
        best = entry;
      }
    }

    byMapping = best?.key ?? correct;
  } else if (type.cardinality !== "record" && positive.length > 0) {
    byMapping = containerOfSingles(
      type.cardinality,
      type.base,
      positive.map((entry) => entry.key),
    );
  }

  return reading === "mapped" || correct.kind === "null" ? byMapping : correct;
};

/**
 * One response as its part is judged: its declaration, its correct response in force (template
 * processing's, else its declaration's) and the value given.
 */
export interface JudgedResponse {
  readonly correct: Value;
  readonly declaration: ResponseDeclaration;
  readonly given: Value;
}

/**
 * What an attempt's parts are judged over.
 */
export interface Judging {
  /**
   * For a response and its key, whether every run of the item's processing ends with SCORE alike
   * over a value and the key, whatever the other responses hold: the response's walk through the
   * rules gives every piece the same for both (`#processing/own-reads.ts`), true where no rule
   * reads it.
   */
  readonly alike: (identifier: string, key: Value) => (value: Value) => boolean;
  /**
   * The attempt's credit, or none where the item gives none.
   */
  readonly credit: Credit | undefined;
  /**
   * One run of the item's processing, as the attempt ran (its seed, take, prior and draw stream),
   * over the responses given, each declared response named.
   */
  readonly earns: (responses: ReadonlyMap<string, Value>) => Earning;
  /**
   * The item's responses, in document order.
   */
  readonly responses: readonly JudgedResponse[];
}

/**
 * No judgement.
 */
const unjudged: Parts = { kind: "unjudged" };

/**
 * A value's members, in order: none for NULL or a record, the one single, a container's.
 *
 * @param value - The value.
 * @returns Its members.
 */
const membersOf = (value: Value): readonly Single[] => {
  switch (value.kind) {
    case "null":
    case "record": {
      return [];
    }
    case "single": {
      return [value];
    }
    case "multiple":
    case "ordered": {
      return singlesOf(value);
    }
  }
};

/**
 * Every response at its key by a reading.
 *
 * @param responses - The item's responses.
 * @param reading - The reading.
 * @returns The key, by identifier.
 */
const keyBy = (
  responses: readonly JudgedResponse[],
  reading: KeyReading,
): ReadonlyMap<string, Value> =>
  new Map(
    responses.map(
      ({ correct, declaration }) =>
        [declaration.identifier, keyOf(declaration, correct, reading)] as const,
    ),
  );

/**
 * The reading of the key in force: the first whose key earns the maximum, or `unjudged` where none
 * does or a run cannot judge.
 *
 * @param judging - What the parts are judged over.
 * @returns The reading, or `unjudged`.
 */
const readingInForce = (judging: Judging): KeyReading | "unjudged" => {
  for (const reading of keyReadings) {
    const { kind } = judging.earns(keyBy(judging.responses, reading));
    if (kind !== "short") {
      return kind === "maximum" ? reading : "unjudged";
    }
  }

  return "unjudged";
};

/**
 * A response as its part is judged over the key in force: its place in document order, its
 * declaration, its key's value and the value given.
 */
interface Slot {
  readonly declaration: ResponseDeclaration;
  readonly given: Value;
  readonly index: number;
  readonly keyed: Value;
}

/**
 * A context: the responses held NULL, in document order, every other at the key.
 */
type Held = readonly Slot[];

/**
 * The runs a part is judged by, over the key in force.
 */
interface Runs {
  /**
   * The key with some responses NULL, run once however many parts ask.
   */
  readonly atKey: (held: Held) => Earning;
  /**
   * The key with some responses NULL and a response given a value.
   */
  readonly given: (held: Held, slot: Slot, value: Value) => Earning;
}

/**
 * The runs over the key in force, the key itself known to earn the maximum.
 *
 * @param judging - What the parts are judged over.
 * @param slots - The responses, in document order.
 * @returns The runs.
 */
const runsOver = (judging: Judging, slots: readonly Slot[]): Runs => {
  const key = new Map(slots.map((slot) => [slot.declaration.identifier, slot.keyed] as const));
  const known = new Map<string, Earning>([["", { kind: "maximum" }]]);
  const over = (held: Held): Map<string, Value> =>
    new Map([
      ...key,
      ...held.map(({ declaration }) => [declaration.identifier, nullOf(declaration.type)] as const),
    ]);

  return {
    atKey: (held) => {
      const at = held.map(({ index }) => String(index)).join(" ");
      const earning = known.get(at) ?? judging.earns(over(held));
      known.set(at, earning);

      return earning;
    },
    given: (held, slot, value) => judging.earns(over(held).set(slot.declaration.identifier, value)),
  };
};

/**
 * The contexts a part is judged in: every other response at the key, and every other NULL; the key
 * alone where it has no other. Their order changes no verdict, since a verdict is told by any
 * context that tells it; the key comes first, where a part is likeliest told.
 *
 * @param slot - The part's response.
 * @param slots - The responses, in document order.
 * @returns The contexts, the key first.
 */
const contextsOf = (slot: Slot, slots: readonly Slot[]): readonly Held[] => {
  const others = slots.filter((other) => other !== slot);

  return others.length === 0 ? [[]] : [[], others];
};

/**
 * Responses held NULL with one more, in document order.
 *
 * @param held - The responses held NULL.
 * @param slot - The one more.
 * @returns Them all.
 */
const heldWith = (held: Held, slot: Slot): Held =>
  [...held, slot].toSorted((left, right) => left.index - right.index);

/**
 * Whether one run earns less than another: short of the maximum it reaches, or of what it earns.
 *
 * @param run - The one run.
 * @param than - The other.
 * @returns Whether it does.
 */
const earnsLess = (run: Earning, than: Earning): boolean =>
  run.kind === "short" &&
  (than.kind === "maximum" || (than.kind === "short" && run.earned < than.earned));

/**
 * A part's verdict, or a place's, told by the first context in which a run earns less than the
 * key: right, for a run of the key with it left out, where its value is proved alike to its key's
 * (it matters there); wrong, for a run of it as given or left out, where it is not (it earns less
 * there). Unjudged where no context tells, a context whose key cannot judge passed over.
 *
 * @param contexts - The contexts, in order.
 * @param atKey - The key in a context.
 * @param run - The run that tells: the key in a context with the part, or the place, left out or
 *   as given.
 * @param told - What it tells.
 * @returns The verdict.
 */
const verdictOver = (
  contexts: readonly Held[],
  atKey: (held: Held) => Earning,
  run: (held: Held) => Earning,
  told: "right" | "wrong",
): Verdict => {
  for (const held of contexts) {
    const keyed = atKey(held);
    if (keyed.kind !== "unjudged" && earnsLess(run(held), keyed)) {
      return told;
    }
  }

  return "unjudged";
};

/**
 * One response's part, judged in its contexts: whole by its value as given, and for an ordered
 * response at each place of its key, with its other places at the key's.
 *
 * @param runs - The runs over the key in force.
 * @param alike - Whether a value of the response is proved alike to its key.
 * @param slot - The response.
 * @param contexts - Its contexts.
 * @returns Its part.
 */
const partOf = (
  runs: Runs,
  alike: (value: Value) => boolean,
  slot: Slot,
  contexts: readonly Held[],
): Part => {
  const { declaration, given, keyed } = slot;
  const { type } = declaration;
  const left = (held: Held): Earning => runs.atKey(heldWith(held, slot));
  const asGiven =
    (value: Value) =>
    (held: Held): Earning =>
      runs.given(held, slot, value);
  const proved = sameToEveryReader(given, keyed) || alike(given);
  const verdict = proved
    ? verdictOver(contexts, runs.atKey, left, "right")
    : verdictOver(contexts, runs.atKey, given.kind === "null" ? left : asGiven(given), "wrong");
  if (type.cardinality !== "ordered") {
    return { kind: "whole", verdict };
  }

  const keyMembers = membersOf(keyed);
  const givenMembers = membersOf(given);
  const ordered = (members: readonly Single[]): Value =>
    containerOfSingles("ordered", type.base, members);
  const places = keyMembers.map((member, place) => {
    const own = givenMembers[place];
    const without = asGiven(ordered(keyMembers.filter((_member, index) => index !== place)));
    if (own === undefined) {
      return verdictOver(contexts, runs.atKey, without, "wrong");
    }

    const withOwn = ordered(keyMembers.map((other, index) => (index === place ? own : other)));

    return proved || sameToEveryReader(own, member) || alike(withOwn)
      ? verdictOver(contexts, runs.atKey, without, "right")
      : verdictOver(contexts, runs.atKey, asGiven(withOwn), "wrong");
  });

  return { kind: "places", places, verdict };
};

/**
 * Whether a part is wrong, whole or at a place.
 *
 * @param part - The part.
 * @returns Whether it is.
 */
const holdsWrong = (part: Part): boolean =>
  part.verdict === "wrong" || (part.kind === "places" && part.places.includes("wrong"));

/**
 * Each response's part of a done attempt, by the item's own processing, over the key in force:
 * each part judged by its own value in its contexts, the other responses at the key or NULL, right
 * only where proved and wrong only where a run shows it short; unjudged whole where no key earns
 * the maximum, the key's run cannot judge, the item gives no credit, or the parts contradict the
 * credit (a part wrong at full credit, or none short of it).
 *
 * @param judging - What the parts are judged over.
 * @returns The parts.
 */
export const partsOf = (judging: Judging): Parts => {
  const { credit, responses } = judging;
  if (credit === undefined) {
    return unjudged;
  }

  const reading = readingInForce(judging);
  if (reading === "unjudged") {
    return unjudged;
  }

  const slots = responses.map(({ correct, declaration, given }, index): Slot => ({
    declaration,
    given,
    index,
    keyed: keyOf(declaration, correct, reading),
  }));
  const runs = runsOver(judging, slots);
  const judged = new Map(
    slots.map((slot): readonly [string, Part] => {
      const { identifier } = slot.declaration;

      return [
        identifier,
        partOf(runs, judging.alike(identifier, slot.keyed), slot, contextsOf(slot, slots)),
      ];
    }),
  );
  const wrong = [...judged.values()].some(holdsWrong);

  return (credit.kind === "full" ? wrong : !wrong)
    ? unjudged
    : { kind: "judged", responses: judged };
};
