/**
 * The page of the math entry island's harness (`#specimen/alpha/math-entry-island.ts`), as headless
 * Chrome runs it: Alpha's math entry island (`MathEntry`, plate's
 * `alpha/math-entry/math-entry.tsx`), the very module plate's server shell loads, rendered under
 * plate's `<Responses>` by a host that holds every change the island writes until the harness
 * releases it, oldest first, so the host's state lags the field by as many keystrokes as the
 * harness lets it, and that restores a text of the harness's, replacing its state as a host
 * restores a save. What the page does is kept on `window.mathHost` ({@link MathHost}), whose every
 * wait ends on the page's own event: the field's appearance, its `input` events counted, and the
 * host's commit of a state.
 *
 * Test support for the math entry's suite, `#specimen/alpha/math-entry.test.ts`; it runs in the
 * browser alone, served by the harness's Vite server.
 *
 * @module
 */
import { createElement, useEffect, useState } from "react";
import type { ElementType } from "react";
import { createRoot } from "react-dom/client";
import { heldOf } from "@qti-pie/plate/ui/client";
import type { Held } from "@qti-pie/plate/ui/client";
import type { MathfieldElement } from "mathlive";
import { answering } from "#specimen/ui/answering.tsx";

/**
 * The base type of the response the page's field answers: a `string`, which takes any LaTeX, or an
 * `integer`, which refuses a LaTeX no integer is written as.
 */
export type MathHostBaseType = "integer" | "string";

/**
 * What the page keeps for the harness, on `window.mathHost`.
 */
export interface MathHost {
  /**
   * The text of the response after each change the island wrote, in order, empty for no answer:
   * what the host would post after each.
   */
  readonly changes: string[];
  /**
   * Give the field's LaTeX.
   */
  readonly field: () => string;
  /**
   * Resolves once the field has fired `count` `input` events since it was made.
   */
  readonly inputs: (count: number) => Promise<void>;
  /**
   * Resolves to the island's field once it stands in the page.
   */
  readonly made: Promise<Element>;
  /**
   * Apply the `count` oldest changes the host holds, or every one where it holds fewer, one at a
   * time in the order the island wrote them, each once the host has committed the one before;
   * resolves once it has committed the last.
   */
  readonly release: (count: number) => Promise<void>;
  /**
   * Replace the host's state with one holding `text` as the response's value, as a host restores a
   * save; resolves once the host has committed it.
   */
  readonly restore: (text: string) => Promise<void>;
}

declare global {
  interface Window {
    /**
     * What the harness's page keeps, once {@link host} has run.
     */
    mathHost?: MathHost;
  }
}

/**
 * The response's identifier.
 */
const identifier = "RESPONSE";

/**
 * The state holding `text` as the response's value, as the server starts an attempt or a host
 * restores a save: no box typed into, the text the value itself.
 *
 * @param baseType The response's base type.
 * @param text The text, empty for no value.
 * @returns The state.
 */
const heldWith = (baseType: MathHostBaseType, text: string): Held =>
  heldOf({
    [identifier]: {
      baseType,
      cardinality: "single",
      values:
        text === ""
          ? []
          : [
              baseType === "integer"
                ? { baseType, value: BigInt(text) }
                : { baseType, value: text },
            ],
    },
  });

/**
 * The text of the value a state holds for the response, as the host would post it: a string's
 * text, an integer's decimal numeral, and empty for no value.
 *
 * @param held The state.
 * @returns The text.
 */
const postedOf = (held: Held): string => {
  const value = held.responses[identifier];
  const [single] = value === undefined || !("values" in value) ? [] : value.values;

  if (single?.baseType === "string") {
    return single.value;
  }

  return single?.baseType === "integer" ? single.value.toString() : "";
};

/**
 * The page's count of its field's `input` events, and the waits for a count not yet reached.
 */
interface Inputs {
  count: number;
  readonly waits: Map<number, () => void>;
}

/**
 * The host's setter of its state, once the host has mounted.
 */
interface Setter {
  set: (next: Held) => void;
}

/**
 * Render the page's host around the island, keeping {@link MathHost} on `window`.
 *
 * @param island The island, `MathEntry`, from the module the page's document loaded.
 * @param baseType The response's base type.
 */
export const host = (island: ElementType, baseType: MathHostBaseType): void => {
  const held: Held[] = [];
  const changes: string[] = [];
  const commits = new Map<Held, () => void>();
  const inputs: Inputs = { count: 0, waits: new Map() };
  const made = Promise.withResolvers<Element>();
  const setter: Setter = { set: () => {} };

  /**
   * Set the host's state, resolving once the host has committed it.
   *
   * @param next The state.
   * @returns The commit.
   */
  const committed = async (next: Held): Promise<void> => {
    const commit = Promise.withResolvers<Held>();

    commits.set(next, () => {
      commit.resolve(next);
    });
    setter.set(next);
    await commit.promise;
  };

  /**
   * Commit changes the host held, one at a time, each once the one before is committed.
   *
   * @param releases The changes, oldest first.
   * @returns The commits.
   */
  const releasing = async (releases: readonly Held[]): Promise<void> => {
    const [next, ...rest] = releases;

    if (next !== undefined) {
      await committed(next);
      await releasing(rest);
    }
  };

  /**
   * The host: its state, the island's changes held, and `<Responses>` around the island.
   *
   * @returns The island, held.
   */
  const Host = () => {
    const [state, setState] = useState(() => heldWith(baseType, ""));

    useEffect(() => {
      setter.set = setState;
    }, []);

    useEffect(() => {
      commits.get(state)?.();
      commits.delete(state);
    }, [state]);

    return answering(
      createElement(island, {
        base: 10,
        baseType,
        naming: { "aria-label": "Answer" },
        response: { baseType, cardinality: "single", identifier },
        root: { className: "alpha-math-entry" },
      }),
      state,
      (next: Held) => {
        held.push(next);
        changes.push(postedOf(next));
      },
    );
  };

  const root = document.querySelector("#root");

  if (root === null) {
    return;
  }

  new MutationObserver((_, observer) => {
    const field = root.querySelector("math-field");

    if (field === null) {
      return;
    }

    observer.disconnect();
    field.addEventListener("input", () => {
      inputs.count += 1;
      inputs.waits.get(inputs.count)?.();
    });
    made.resolve(field);
  }).observe(root, { childList: true, subtree: true });

  window.mathHost = {
    changes,
    field: () => root.querySelector<MathfieldElement>("math-field")?.value ?? "",
    inputs: async (count) => {
      if (inputs.count >= count) {
        return;
      }

      const reached = Promise.withResolvers<number>();

      inputs.waits.set(count, () => {
        reached.resolve(count);
      });
      await reached.promise;
    },
    made: made.promise,
    release: (count) => releasing(held.splice(0, count)),
    restore: (text) => committed(heldWith(baseType, text)),
  };

  createRoot(root).render(createElement(Host));
};
