"use client";

/**
 * The math entry's client island, Alpha's: a Text Entry whose author marked it with Alpha's
 * presentation class `alpha-math-entry` (`mathEntryClass` in `#plate/alpha/math-entry/field.ts`),
 * answered in a MathLive math field under AlphaTest's virtual keyboard, the field's LaTeX its
 * response. Alpha's Text Entry renderer renders it (`#plate/alpha/text-entry/text-entry.tsx`).
 *
 * The field is MathLive's custom element, made once the island mounts, from MathLive's module
 * loaded then as Alpha loads it, once a page (`#plate/alpha/math-entry/mathlive.ts`): a page with
 * no math entry loads none of it, and the server's markup holds the field's place, an empty span.
 * Plate's imports map gives that module to a page alone, under `browser`; a server's build, under
 * `react-server`, `edge-light`, `workerd` or `worker` ahead of `browser`, or under `node` without
 * `browser`, gets one that loads nothing of
 * MathLive's (`#plate/alpha/math-entry/no-mathlive.ts`), so the island renders on a server whose
 * module graph never reaches MathLive's browser build. It is set up by `setUpField` with plate's
 * settings and keyboard, the settings and keys the field's suite holds plate to
 * (`#specimen/alpha/math-entry.test.ts` in qti-pie's specimen). Nothing loads from another host.
 *
 * @module
 */
import { Option } from "effect";
import type { MathfieldElement } from "mathlive";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { fieldSettings, keyboardLayout, setUpField } from "#plate/alpha/math-entry/field.ts";
import type { Authored, Named } from "#plate/ui/attributes.ts";
import { asTyped } from "#plate/model/typed-text.ts";
import type { Radix } from "#plate/model/typed-text.ts";
import { useBoxes } from "#plate/ui/typed.ts";
import type { BoxCounts, TypedDeclared } from "#plate/ui/typed.ts";

/**
 * What the server gives a math entry's island: the Text Entry's binding and names. It takes no
 * `pattern-mask`, placeholder or expected length: a LaTeX value is no text an author's regular
 * expression describes, MathLive's own placeholder is LaTeX, not a text, and the field grows with
 * what it holds; AlphaTest's field read none of them either.
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/info/index.html#Data_TextEntryInteraction
 */
export interface MathEntryProps extends Authored<Named> {
  /**
   * `base`, the number base an `integer` answer is typed in (5.162.2); undefined for a base outside
   * 2 to 36, in which no text is an integer.
   */
  readonly base: Radix | undefined;
  /**
   * The response the field writes, as its declaration types it.
   */
  readonly response: TypedDeclared;
}

/**
 * How many boxes a math entry shows: its one field, whatever its response holds.
 */
const oneBox: BoxCounts = { most: 1, shown: 1 };

/**
 * What the island hands the field it makes: what the field opens holding, its names, and where its
 * LaTeX goes.
 */
interface FieldHooks {
  readonly naming: Named;
  readonly opened: string;
  readonly typed: (latex: string) => void;
}

/**
 * Make the field in its place once MathLive's module has loaded, unless the island has gone by
 * then: set it up as plate's field, holding the response's text, named as a Text Entry's input
 * is, and writing its LaTeX on every change. The field goes with the island. What it opens holding
 * and its names are read once the module has loaded, not before, so a restore while it loads is
 * the text it opens with.
 *
 * @param place The span the field stands in.
 * @param gone Aborted when the island unmounts.
 * @param hooksNow Give what the field opens holding, its names, and where its LaTeX goes, as they
 *   are now.
 * @param made Told the field and the text it opened with once it stands in the page, so the island
 *   keeps it in step.
 */
const makeField = async (
  place: HTMLElement,
  gone: AbortSignal,
  hooksNow: () => FieldHooks,
  made: (field: MathfieldElement, opened: string) => void,
): Promise<void> => {
  const { madeField } = await import("#plate/alpha/math-entry/mathlive.ts");

  if (gone.aborted) {
    return;
  }

  const hooks = hooksNow();
  const field = madeField();

  field.value = hooks.opened;
  field.dataset["slot"] = "alpha-math-entry-field";

  const { "aria-label": label, "aria-labelledby": labelledBy } = hooks.naming;

  if (label !== undefined) {
    field.setAttribute("aria-label", label);
  }

  if (labelledBy !== undefined) {
    field.setAttribute("aria-labelledby", labelledBy);
  }

  place.append(field);
  setUpField(field, window.mathVirtualKeyboard, fieldSettings, keyboardLayout);
  field.addEventListener(
    "input",
    () => {
      hooks.typed(field.value);
    },
    { signal: gone },
  );
  gone.addEventListener("abort", () => {
    field.remove();
  });
  made(field, hooks.opened);
};

/**
 * Render a math entry for the child to answer, holding its response in the item's `<Responses>`.
 *
 * The parts:
 *
 * - `plate-text-entry`, the root, a `span` with the author's `class` (`alpha-math-entry` among it)
 *   and `data-*`, so the Text Entry's look and the shared vocabulary's widths reach it;
 * - `alpha-math-entry`, a `span` the field stands in;
 * - `alpha-math-entry-field`, MathLive's `math-field`, named as the Text Entry's input is (its
 *   `aria-label` or `aria-labelledby`), keyboard-operable, its live region MathLive's own, with the
 *   toggle that shows its virtual keyboard. The field has no speech of its own: MathLive's speak
 *   commands and read-aloud say nothing (`setUpElement` in `#plate/alpha/math-entry/field.ts`).
 *
 * The field owns its text once it stands in the page. Every change writes the field's LaTeX,
 * `field.value`, as typed, and the response read from it: an empty field is no answer. A change the
 * box does not take, a LaTeX no integer is written as in an `integer` field (`typedEntry` in
 * `#plate/model/typed-text.ts`), puts the field back at once, in the same change, to the last text
 * it took, so the field always shows what it posts. Nothing else from outside writes into it but a
 * restore: the host replacing the item's state (`<Responses>` in `#plate/ui/responses.tsx`), whose
 * text the field then shows. A host's state that lags the field, giving back a change after the
 * child has typed past it, is the field's own and never written over a newer keystroke.
 *
 * The island makes its field once, and the field goes with it. A field it cannot make (MathLive's
 * module failing to load, or a page built under a server's conditions, `MathFieldOffPage` in
 * `#plate/alpha/math-entry/no-mathlive.ts`) is a defect thrown while the island renders next, so
 * React's nearest error boundary shows it rather than an empty field.
 *
 * @param props The interaction, its response and its names ({@link MathEntryProps}).
 * @returns The math entry, its field bound to the response.
 */
export const MathEntry = (props: MathEntryProps) => {
  const { base, naming, response, root } = props;
  const [[box], write, , [restored]] = useBoxes({
    box: { base: Option.fromUndefinedOr(base), blankIsEmpty: true },
    counts: oneBox,
    declared: response,
    patternMask: undefined,
    typedNumber: undefined,
    typer: undefined,
    written: asTyped,
  });
  const place = useRef<HTMLSpanElement>(null);
  const field = useRef<MathfieldElement | null>(null);
  const taken = useRef("");
  const [unmade, setUnmade] = useState<{ readonly cause: unknown }>();

  if (unmade !== undefined) {
    throw unmade.cause;
  }

  /**
   * Write the field's LaTeX to the response, through the boxes as they are when it changes, or put
   * the field back to the last text it took where the box does not take it.
   *
   * @param latex The field's value.
   */
  const typed = useEffectEvent((latex: string) => {
    const made = field.current;

    if (write(0, latex)) {
      taken.current = latex;
    } else if (made !== null) {
      made.value = taken.current;
    }
  });

  /**
   * Show a restore's text in the field, once it stands in the page.
   *
   * @param text The text the host restored.
   */
  const restore = useEffectEvent((text: string) => {
    const made = field.current;

    if (made !== null) {
      made.value = text;
      taken.current = text;
    }
  });

  /**
   * What the field it makes is handed: the response's text and the names as they are now, and
   * {@link typed}.
   *
   * @returns The hooks.
   */
  const hooks = useEffectEvent((): FieldHooks => ({
    naming,
    opened: box.text,
    typed: (latex) => {
      typed(latex);
    },
  }));

  useEffect((): (() => void) | undefined => {
    const at = place.current;

    if (at === null) {
      return undefined;
    }

    const gone = new AbortController();

    makeField(at, gone.signal, hooks, (made, opened) => {
      field.current = made;
      taken.current = opened;
    }).catch((cause: unknown) => {
      if (!gone.signal.aborted) {
        setUnmade({ cause });
      }
    });

    return () => {
      gone.abort();
      field.current = null;
    };
  }, []);

  useEffect(() => {
    restore(restored.text);
  }, [restored]);

  return (
    <span {...root} data-slot="plate-text-entry">
      <span data-slot="alpha-math-entry" ref={place} />
    </span>
  );
};
