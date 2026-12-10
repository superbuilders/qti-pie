"use client";

/**
 * A picks group's client island parts: the UI SDK radio group or checkbox group in which a child
 * picks a Choice's choices, a Hot Text's hottexts or a Hotspot's areas, the response it writes, and
 * the refusal of a pick past `max-choices`, written once for the three kinds.
 *
 * A kind's island renders its root's attributes, what stands before the group (its prompt; a
 * Hotspot's stage) and its options, each a {@link PickOption}, through one {@link PicksGroup}. An
 * option stands anywhere inside the group, as a Hot Text's hottexts stand deep in the author's
 * passage, and reads the group through its context; so does any other part that picks, such as a
 * Hotspot's stage, through {@link usePicks}.
 *
 * @module
 */
import { announce, prepareAnnouncements } from "@ui-sdk/core";
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio";
import { createContext, use, useEffect, useState } from "react";
import type { FocusEventHandler, ReactNode } from "react";
import { flag } from "#plate/ui/attributes.ts";
import type { DataRoot, Named } from "#plate/ui/attributes.ts";
import type { Declared } from "#plate/model/values.ts";
import { PickOutsidePicksGroup } from "#plate/ui/defects.ts";
import { fillLabel } from "#plate/ui/labels.ts";
import { useEliminated } from "#plate/ui/picks/eliminated.tsx";
import { pressedOf } from "#plate/interactions/picks.ts";
import type { Picks } from "#plate/interactions/picks.ts";
import { identifierSingles, useResponse } from "#plate/ui/responses.tsx";

/**
 * The root slot of each kind that picks through a {@link PicksGroup}; its refusal's part is the
 * slot followed by `-limit`.
 */
type PicksSlot = "plate-choice" | "plate-hotspot" | "plate-hottext";

/**
 * A picks group's root attributes, in the order the root writes them: the author's `data-*` and
 * `class`, then the kind's own, its slot and any state attribute of its own, such as a Choice's
 * `data-orientation`, in key order. The group adds `data-full` last.
 */
export type PicksRoot = DataRoot & { readonly "data-slot": PicksSlot };

/**
 * What a press on an option already picked does, a fact of each kind that picks: `takes back`
 * unpicks it, so one pick's response is NULL again and several lose that one; `keeps` leaves it
 * picked. Checkboxes take a pick back on their own, so the two differ only for one pick, a radio
 * group: a Hot Text's hottexts, runs of the author's text pressed in place as a Hotspot's areas are
 * pressed on its image, take back, as QTI's candidate may leave a hottext unselected (QTI 3.0
 * information model 5.66) and AlphaTest's player does at a second press; a Choice's list and a
 * Hotspot's list of areas keep, as ARIA's radio group pattern governs a list, where the Hotspot's
 * image is the way back to no answer.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/radio/
 */
export type PressAgain = "keeps" | "takes back";

/**
 * What a {@link PicksGroup} gives the parts inside it.
 */
interface PicksValue {
  /**
   * The options the host has eliminated (`#plate/ui/picks/eliminated.tsx`), and what each of
   * their controls is described by.
   */
  readonly eliminated: { readonly described: string; readonly identifiers: ReadonlySet<string> };
  readonly picked: ReadonlySet<string>;
  readonly picks: Picks;
  /**
   * What a press on an option already picked does ({@link PressAgain}).
   */
  readonly pressAgain: PressAgain;
  /**
   * Press an area of a Hotspot's image: pick it, or take it back where it is picked, the one pick
   * as one of several (`pressedOf` in `#plate/interactions/picks.ts`), through the same refusal as
   * a press on the option's own control; nothing for an eliminated option, whose control is
   * disabled. A read-only Hotspot's stage takes no press, so nothing presses a read-only group.
   *
   * @param identifier The option's identifier.
   */
  readonly press: (identifier: string) => void;
}

/**
 * The context a {@link PicksGroup} gives its parts; undefined outside one.
 */
const PicksContext = createContext<PicksValue | undefined>(undefined);

/**
 * Read the picks group a part stands in: how the child picks, what is picked, and a press that
 * picks.
 *
 * @returns The group's picks, picked identifiers and press.
 * @throws {PickOutsidePicksGroup} When it is called outside a {@link PicksGroup}.
 */
export const usePicks = (): PicksValue => {
  const value = use(PicksContext);

  if (value === undefined) {
    throw new PickOutsidePicksGroup();
  }

  return value;
};

/**
 * Render a picks group for the child to answer, holding its response in the item's `<Responses>`.
 *
 * The parts:
 *
 * - The root, a `div` with `root`'s attributes and `data-full` while checkboxes limited to `n` hold
 *   `n` identifiers;
 * - `before`, as given;
 * - UI SDK's `radio-group` for one pick or `checkbox-group` for several, named by `naming`, holding
 *   the options;
 * - `<slot>-limit`, the limit's text, shown from a refused pick until the next accepted one.
 *
 * A pick past the limit is cancelled through UI SDK's change details, before the group or the
 * response changes, then announced assertively and shown; every option stays enabled, so the child
 * can always take one back. An option the host has eliminated (`Eliminated`) is disabled instead,
 * and described by `eliminated`: neither a press nor the arrow keys pick it. The live regions are
 * prepared on mount when the group has a limit, since some screen readers read only a region that
 * was there before its text changed. A response of several holds each picked identifier once, in
 * the order the group gives them, which a bag does not read.
 *
 * A read-only group shows the response and changes nothing: UI SDK's read-only radio or checkbox
 * group, whose options stay focusable and read as they stand while no press or key changes one;
 * the part that presses, a Hotspot's stage, takes no press while read-only.
 *
 * @param props The group.
 * @param props.before What stands in the root before the group: the prompt, and a Hotspot's stage.
 * @param props.children The options, each a {@link PickOption}, wherever they stand inside.
 * @param props.eliminated What an eliminated option's control is described by.
 * @param props.limit The text shown and said when a pick past the limit is refused, `{n}` the
 *   limit: plate's catalog's, or the author's `data-max-selections-message`.
 * @param props.naming The attributes that name the group.
 * @param props.picks How many options the child picks.
 * @param props.pressAgain What a press on an option already picked does ({@link PressAgain}).
 * @param props.readOnly Whether the group only shows the response, as a host's review or a
 *   completed attempt does, and takes no change.
 * @param props.response The response, as its declaration types it: an identifier response.
 * @param props.root The root's attributes ({@link PicksRoot}).
 * @returns The group, bound to the response.
 * @see https://ui-sdk.dev/docs/react/components/radio
 * @see https://ui-sdk.dev/docs/react/components/checkbox
 */
export const PicksGroup = ({
  before,
  children,
  eliminated,
  limit,
  naming,
  picks,
  pressAgain,
  readOnly,
  response,
  root,
}: Readonly<{
  before: ReactNode;
  children: ReactNode;
  eliminated: string;
  limit: string;
  naming: Named;
  picks: Picks;
  pressAgain: PressAgain;
  readOnly: boolean;
  response: Declared<"identifier">;
  root: PicksRoot;
}>) => {
  const [texts, set] = useResponse(response, identifierSingles);
  const struck = useEliminated(response.identifier);
  const [refusal, setRefusal] = useState<string>();
  const limited = picks.kind === "at-most";

  useEffect(() => {
    if (limited) {
      prepareAnnouncements(document);
    }
  }, [limited]);

  /**
   * Take the picks a change of the checkboxes would leave, or refuse them past the limit.
   *
   * @param next The identifiers the change leaves picked.
   * @returns Whether the change is taken.
   */
  const choose = (next: readonly string[]): boolean => {
    if (picks.kind === "at-most" && next.length > picks.n && next.length > texts.length) {
      const text = fillLabel(limit, { n: picks.n });

      setRefusal(text);
      announce(text, { priority: "assertive" });

      return false;
    }

    setRefusal(undefined);
    set(next);

    return true;
  };

  const value: PicksValue = {
    eliminated: { described: eliminated, identifiers: struck },
    picked: new Set(texts),
    picks,
    press: (identifier) => {
      if (readOnly || struck.has(identifier)) {
        return;
      }

      const next = pressedOf(picks, texts, identifier);

      if (picks.kind === "one") {
        set(next);

        return;
      }

      choose(next);
    },
    pressAgain,
  };

  return (
    <div {...root} data-full={flag(picks.kind === "at-most" && texts.length >= picks.n)}>
      <PicksContext value={value}>
        {before}
        {picks.kind === "one" ? (
          <RadioGroup
            {...naming}
            readOnly={readOnly}
            value={texts[0] ?? null}
            onValueChange={(next) => {
              set(next === null ? [] : [next]);
            }}
          >
            {children}
          </RadioGroup>
        ) : (
          <CheckboxGroup
            {...naming}
            readOnly={readOnly}
            value={[...texts]}
            onValueChange={(next, details) => {
              if (!choose(next)) {
                details.cancel();
              }
            }}
          >
            {children}
          </CheckboxGroup>
        )}
      </PicksContext>
      {refusal === undefined ? null : <p data-slot={`${root["data-slot"]}-limit`}>{refusal}</p>}
    </div>
  );
};

/**
 * Render one option of a picks group, where it stands inside the group: a `label`, with its
 * `slot`, `data-selected` while it is picked and `data-eliminated` while the host has eliminated
 * it, around UI SDK's `radio` or `checkbox` with its indicator and the option's content, so a press
 * anywhere on it presses the control and the content names it. The whole option is the hit target.
 * An eliminated option's control is disabled and described as eliminated. In a group whose press
 * on a picked option takes it back ({@link PressAgain}), a press on the checked radio, a click or
 * Space, unpicks it, which the radio group, never clearing its one checked radio itself, leaves
 * to the option.
 *
 * @param props The option.
 * @param props.children The option's content, inside the `label`, so it holds no `label` of its
 *   own and no interactive element.
 * @param props.identifier The value its pick posts.
 * @param props.label The control's name where its content names nothing, an image with no
 *   alternative text alone; none where the content names it.
 * @param props.onBlur Called when the option's control loses focus.
 * @param props.onFocus Called when the option's control takes focus.
 * @param props.slot The option's `data-slot`.
 * @returns The option, picked or not.
 * @throws {PickOutsidePicksGroup} When it is rendered outside a {@link PicksGroup}.
 */
export const PickOption = ({
  children,
  identifier,
  label,
  onBlur,
  onFocus,
  slot,
}: Readonly<{
  children: ReactNode;
  identifier: string;
  label: string | undefined;
  onBlur?: FocusEventHandler<HTMLButtonElement>;
  onFocus?: FocusEventHandler<HTMLButtonElement>;
  slot: "plate-choice-option" | "plate-hotspot-option" | "plate-hottext-choice";
}>) => {
  const { eliminated, picked, picks, press, pressAgain } = usePicks();
  const struck = eliminated.identifiers.has(identifier);
  const described = struck ? eliminated.described : undefined;

  return (
    <label
      data-slot={slot}
      data-eliminated={flag(struck)}
      data-selected={flag(picked.has(identifier))}
    >
      {picks.kind === "one" ? (
        <Radio
          aria-description={described}
          aria-label={label}
          disabled={struck}
          value={identifier}
          onBlur={onBlur}
          onClick={
            pressAgain === "takes back" && picked.has(identifier)
              ? () => {
                  press(identifier);
                }
              : undefined
          }
          onFocus={onFocus}
        >
          <RadioIndicator />
        </Radio>
      ) : (
        <Checkbox
          aria-description={described}
          aria-label={label}
          disabled={struck}
          value={identifier}
          onBlur={onBlur}
          onFocus={onFocus}
        >
          <CheckboxIndicator />
        </Checkbox>
      )}
      {children}
    </label>
  );
};
