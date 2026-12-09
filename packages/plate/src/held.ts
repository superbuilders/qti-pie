/**
 * What a host holds of an item's responses while the child answers it, and the contract every host
 * keeps with it, `@qti-pie/plate/ui/props` (and `@qti-pie/plate/ui/client`): the {@link Held} state
 * plate's `<Responses>` reads and writes, and the functions that decide what a host posts from it,
 * so edullm's QTI app and metis cannot diverge. A host posts what they give encoded by plate's one
 * codec, `PostedResponses` (`@qti-pie/plate/codec`), and its server decodes it once with the same
 * Schema.
 *
 * - **A save never refuses.** Every save, and the submit a timed deadline forces, posts
 *   {@link savedOf}: every response as its island holds it, and each {@link Unread} response as
 *   NULL, since the screen holds no value of its type.
 * - **An answer is gated.** An answer, a submit or a skip the child triggers posts only what
 *   {@link answerOf} succeeds with. While a box holds text that is no value of its base type, it
 *   fails with {@link Unread}, and the host posts nothing and tells the child their answer could
 *   not be read, so they can change it.
 * - **An End Attempt ends the attempt.** Its button submits the host's form and posts which End
 *   Attempt it is (HTML's submitter), which {@link endedOf} reads from the form's entries; the
 *   answer {@link answerOf} gives for it holds that response `true`, every other End Attempt
 *   `false`.
 * - **The start is the server's.** A host starts each item from {@link heldOf} of the responses the
 *   server gives the attempt (`startingOf` in `@qti-pie/ledger/served-item.ts`): every response the
 *   page shows, and every End Attempt response at `false`. An island whose response the state does
 *   not hold is a defect.
 * - **A change is applied to the latest state.** `<Responses>` hands the host each change an island
 *   writes as a {@link Change}, only what it wrote, and the host applies it with {@link changed} to
 *   the state it holds by then (React's updater form), so two islands writing before the host
 *   renders again keep both writes.
 * - **A restore is a fresh start.** A host replaces what the islands show, restoring a save or
 *   starting afresh, only by a state {@link heldOf} makes; a state {@link changed} gives keeps the
 *   restore it descends from, so `<Responses>` tells the islands' own writes from a restore by that
 *   alone, and a host whose state lags the islands' never writes older text over newer.
 *
 * Nothing here renders, and nothing here loads more of `effect` than a page may, so a host's client
 * and its server read it alike.
 *
 * @module
 */
import { Data, Option, Result } from "effect";
import { endedName } from "#plate/instance.ts";
import type { Instance } from "#plate/instance.ts";
import { sameSingle, single, singlesOf } from "@qti-pie/processing/value.ts";
import type { Container, RecordValue, Single, Value } from "@qti-pie/processing/value.ts";
import type { Responses } from "#plate/model/values.ts";

/**
 * The boxes of one typed response, a Text Entry's `input` or an Extended Text's `textarea`s: each
 * box's text, exactly as the child typed it, in the boxes' order, empty boxes included, and whether
 * a box holds text that is no value of the response's base type, `unread`
 * (`#plate/model/typed-text.ts`). The response's value is read from the texts, so the state holds
 * both, and a box shows the child's own text, `05` or `1.50` or a half-typed `1e`, across every
 * render, a remount among them.
 */
export interface Typed {
  readonly texts: readonly string[];
  readonly unread: boolean;
}

/**
 * An item's responses as the host holds them while the child answers: `responses`, each response
 * the page shows by identifier, its value as its island holds it, an unread one NULL; `typed`, the
 * boxes of each typed response the child has typed into ({@link Typed}); and `from`, the restore
 * it descends from: a symbol {@link heldOf} alone mints, one per call, and every {@link changed}
 * keeps, so another one is exactly a state the host restored. A typed response with no `typed`
 * entry shows its value written back into its boxes.
 */
export interface Held {
  readonly from: symbol;
  readonly responses: Responses;
  readonly typed: Readonly<Record<string, Typed>>;
}

/**
 * Give the state an item starts from, or a host restores: the responses the server gives the
 * attempt, or a save's, and no box typed into yet, under a restore of its own, so every island
 * shows it in place of what it showed.
 *
 * @param responses The responses the attempt starts from, the server's `startingOf`, or a save's
 *   responses laid over it.
 * @returns The state.
 */
export const heldOf = (responses: Responses): Held => ({
  from: Symbol("restore"),
  responses,
  typed: {},
});

/**
 * What one island's change wrote: the responses it wrote, by identifier, and the boxes it wrote of
 * a typed response, `{}` for none. A write names its response even when it leaves the response's
 * value as it was, so a host tells a response the child has changed from one still at the value
 * it started at, as a default the child never touched (QTI 3.0 information model 2.2.2.2; spec
 * reading `response-default`): the responses a change wrote are its `responses`' keys.
 */
export interface Change {
  readonly responses: Responses;
  readonly typed: Readonly<Record<string, Typed>>;
}

/**
 * Apply a change to a state: the responses and boxes it wrote replace the state's, every other
 * kept as it was, under the same restore.
 *
 * @param held The state, the latest the host holds.
 * @param change What an island wrote.
 * @returns The next state.
 */
export const changed = (held: Held, change: Change): Held => ({
  from: held.from,
  responses: { ...held.responses, ...change.responses },
  typed: { ...held.typed, ...change.typed },
});

/**
 * Give the responses a save posts, and the submit a timed deadline forces: every response as its
 * island holds it, each unread one NULL. A save never refuses.
 *
 * @param held The state.
 * @returns The responses.
 */
export const savedOf = (held: Held): Responses => held.responses;

/**
 * An answer the child triggered while some box holds text that is no value of its response's base
 * type, such as `abc` in a box that asks for a whole number: nothing is posted, and the host tells
 * the child their answer could not be read, so they can change it.
 */
export class Unread extends Data.TaggedError("Unread")<{
  /**
   * The responses whose boxes hold such text, at least one.
   */
  readonly responses: readonly [string, ...string[]];
}> {
  /**
   * The responses and what to change, in one line.
   */
  override get message(): string {
    return `The text typed for ${this.responses.map((response) => JSON.stringify(response)).join(", ")} is no value of its response's type; change it before answering.`;
  }
}

/**
 * An End Attempt's press named a response the state holds no End Attempt response of, a single
 * boolean: a form entry under the End Attempt's name that no button of the page posted, or a page
 * whose End Attempt and `<Responses>` disagree, which plate's start rules out. The host refuses the
 * answer; nothing is posted.
 */
export class EndedUnheld extends Data.TaggedError("EndedUnheld")<{
  /**
   * The response the press named.
   */
  readonly response: string;
}> {
  /**
   * Which response, and what to start from.
   */
  override get message(): string {
    return `The End Attempt pressed names ${JSON.stringify(this.response)}, which <Responses>' state holds no End Attempt response of; start the item from heldOf of the server's startingOf, which holds every End Attempt at false.`;
  }
}

/**
 * Read which End Attempt's press submitted a host's form, from the form's entries: the identifier
 * its button posts under the item instance's `endedName`, none for a submit by any other control.
 * Only plate's button posts under that name, and only text, so a file there names no End Attempt.
 * A name that is no End Attempt's response {@link answerOf} refuses.
 *
 * @param form The form's entries, as the host's form action receives them.
 * @param instance The item instance the page renders the item under, as `parseInstance` read it.
 * @returns The End Attempt's response, or none.
 */
export const endedOf = (form: FormData, instance: Instance): Option.Option<string> =>
  Option.filter(
    Option.fromNullishOr(form.get(endedName(instance))),
    (entry): entry is string => typeof entry === "string",
  );

/**
 * The value of the End Attempt whose press ended the attempt: a single boolean `true`.
 */
const pressed: Value = single("boolean", true);

/**
 * Tell whether a value is a single boolean, or the NULL of one, as an End Attempt response is.
 *
 * @param value The value.
 * @returns Whether its type is a single boolean.
 */
const isBoolean = (value: Value): boolean =>
  value.kind === "null"
    ? value.type.cardinality === "single" && value.type.base === "boolean"
    : value.kind === "single" && value.base === "boolean";

/**
 * Give the responses an answer, a submit or a skip the child triggers posts, or refuse it while a
 * box holds text that is no value of its base type. The End Attempt whose press ended the attempt,
 * where one did, holds `true` (QTI 3.0.1 information model §5.45: "If the candidate invokes
 * response processing using an endAttemptInteraction then the associated response variable is set
 * to 'true'"), and every other End Attempt the `false` the state holds it at ("If response
 * processing is invoked in any other way ... then the associated response variable is set to
 * 'false'").
 *
 * @param held The state.
 * @param ended The End Attempt whose press ended the attempt ({@link endedOf}), none for another
 *   way of ending it.
 * @returns The responses; {@link Unread} naming each unread response; or {@link EndedUnheld} where
 *   the End Attempt names a response the state holds no single boolean of, which the form's own
 *   entry can.
 */
export const answerOf = (
  held: Held,
  ended: Option.Option<string>,
): Result.Result<Responses, EndedUnheld | Unread> => {
  const unread = Object.entries(held.typed).flatMap(([response, typed]) =>
    typed.unread ? [response] : [],
  );
  const [first, ...rest] = unread;

  if (first !== undefined) {
    return Result.fail(new Unread({ responses: [first, ...rest] }));
  }

  return Option.match(ended, {
    onNone: () => Result.succeed(held.responses),
    onSome: (response) => {
      const value = Object.hasOwn(held.responses, response) ? held.responses[response] : undefined;

      return value === undefined || !isBoolean(value)
        ? Result.fail(new EndedUnheld({ response }))
        : Result.succeed({ ...held.responses, [response]: pressed });
    },
  });
};

/**
 * Tell whether two singles are the same entry as the host holds it: a float or a duration by
 * `Object.is`, so a NaN is the same as itself, as an identity test must be, and −0 is told from 0,
 * which an operator can tell apart; every other base type by processing's `sameSingle`.
 *
 * @param left One single.
 * @param right The other.
 * @returns Whether they are the same entry.
 */
const sameHeld = (left: Single, right: Single): boolean =>
  (left.base === "float" && right.base === "float") ||
  (left.base === "duration" && right.base === "duration")
    ? Object.is(left.value, right.value)
    : sameSingle(left, right);

/**
 * Tell whether two equally long lists hold the same entries as multisets, as a `multiple` answer
 * reads: each entry of one pairs with its own entry of the other, repeats counted, each pairing
 * by {@link sameHeld} (a `pair` in either order, a float or a duration by `Object.is`).
 *
 * @param left One list.
 * @param right The other, of the same length.
 * @returns Whether they hold the same entries.
 */
const sameBag = (left: readonly Single[], right: readonly Single[]): boolean => {
  const unpaired = [...right];

  return left.every((member) => {
    const index = unpaired.findIndex((other) => sameHeld(member, other));
    if (index === -1) {
      return false;
    }

    unpaired.splice(index, 1);

    return true;
  });
};

/**
 * Tell whether two lists hold the same entries in order, each by {@link sameHeld}.
 *
 * @param left One list.
 * @param right The other.
 * @returns Whether they hold the same entries.
 */
const sameInOrder = (left: readonly Single[], right: readonly Single[]): boolean =>
  left.length === right.length &&
  left.every((member, index) => {
    const other = right[index];

    return other !== undefined && sameHeld(member, other);
  });

/**
 * Tell whether two records hold the same fields: a record holds its fields sorted by name, each
 * name once (processing's `recordOf`), so the two are the same when their fields agree in order,
 * name and value.
 *
 * @param left One record.
 * @param right The other.
 * @returns Whether they hold the same fields.
 */
const sameFields = (left: RecordValue, right: RecordValue): boolean =>
  left.fields.length === right.fields.length &&
  left.fields.every((field, index) => {
    const other = right.fields[index];

    return other !== undefined && other.name === field.name && sameHeld(field.value, other.value);
  });

/**
 * Tell whether two containers hold the same entries: of one base type and cardinality, a
 * `multiple` as a multiset ({@link sameBag}) and an `ordered` in order.
 *
 * @param left One container.
 * @param right The other.
 * @returns Whether they hold the same entries.
 */
const sameMembers = (left: Container, right: Container): boolean => {
  const members = singlesOf(left);
  const others = singlesOf(right);

  return (
    left.kind === right.kind &&
    left.base === right.base &&
    members.length === others.length &&
    (left.kind === "multiple" ? sameBag(members, others) : sameInOrder(members, others))
  );
};

/**
 * Report whether two values of a response are the same answer as the host holds it: both NULL, or
 * neither and holding the same entries, a single's ({@link sameHeld}), a container's
 * ({@link sameMembers}) or a record's fields ({@link sameFields}). It is the host's test of whether
 * the child changed a response from its start, never a grade: whether an answer matches a correct
 * response is processing's.
 *
 * @param left One value.
 * @param right The other.
 * @returns Whether they are the same.
 */
export const sameResponse = (left: Value, right: Value): boolean => {
  switch (left.kind) {
    case "null": {
      return right.kind === "null";
    }
    case "single": {
      return right.kind === "single" && sameHeld(left, right);
    }
    case "record": {
      return right.kind === "record" && sameFields(left, right);
    }
    case "multiple":
    case "ordered": {
      return (right.kind === "multiple" || right.kind === "ordered") && sameMembers(left, right);
    }
  }
};

/**
 * Report whether two sets of responses are the same answers: the same identifiers, each the same
 * value ({@link sameResponse}), as a host tells a response the child changed from one at its start.
 *
 * @param left One set.
 * @param right The other.
 * @returns Whether they are the same.
 */
export const sameResponses = (left: Responses, right: Responses): boolean => {
  const keys = Object.keys(left);

  return (
    keys.length === Object.keys(right).length &&
    keys.every((identifier) => {
      const value = left[identifier];
      const other = Object.hasOwn(right, identifier) ? right[identifier] : undefined;

      return value !== undefined && other !== undefined && sameResponse(value, other);
    })
  );
};
