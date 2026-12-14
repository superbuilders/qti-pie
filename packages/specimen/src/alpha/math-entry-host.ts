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
import { Option } from "effect";
import { createElement, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { MathEntry } from "@qti-pie/plate/alpha/math-entry/island";
import { changed, heldOf, radixOf } from "@qti-pie/plate/ui/client";
import type { Change, Held } from "@qti-pie/plate/ui/client";
import type { MathfieldElement } from "mathlive";
import { nullOf, single, textValue } from "@qti-pie/processing/value.ts";
import { answering } from "#specimen/ui/answering.tsx";

/**
 * The base type of the response the page's field answers: a `string`, which takes any LaTeX, or an
 * `integer`, which refuses a LaTeX no integer is written as.
 */
export type MathHostBaseType = "integer" | "string";

/**
 * What the page keeps for the harness, on `window.mathHost`.
 */
interface MathHost {
  /**
   * The text of the response after each change the island wrote, in order, empty for no answer:
   * what the host would post after each.
   */
  readonly changes: string[];
  /**
   * Give the field's LaTeX, none where the page holds no field.
   */
  readonly field: () => string | undefined;
  /**
   * Resolves once the field has fired `count` `input` events since it was made.
   */
  readonly inputs: (count: number) => Promise<void>;
  /**
   * Resolves to the island's field once it stands in the page and the host has mounted, its state's
   * setter held, so a release or a restore that follows it reaches the host.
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
     * What the harness's page keeps, once {@link host} has run; absent before, which the harness
     * reads as a page that failed to load.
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
    [identifier]:
      baseType === "string"
        ? textValue(baseType, text)
        : text === ""
          ? nullOf({ base: baseType, cardinality: "single" })
          : single(baseType, BigInt(text)),
  });

/**
 * The text of the value a change wrote for the response, as the host would post it after it: a
 * string's text, an integer's decimal numeral, and empty for no value.
 *
 * @param change The change.
 * @returns The text.
 */
const postedOf = (change: Change): string => {
  const value = change.responses[identifier];

  if (value?.kind !== "single") {
    return "";
  }

  if (value.base === "string") {
    return value.value;
  }

  return value.base === "integer" ? value.value.toString() : "";
};

/**
 * The page's count of its field's `input` events, and the waits for a count not yet reached.
 */
interface Inputs {
  count: number;
  readonly waits: Map<number, () => void>;
}

/**
 * The state the host last committed, which a release or a restore is applied to.
 */
interface Latest {
  latest: Held;
}

/**
 * Render the page's host around plate's island, `MathEntry`, under its root (`#root`), keeping
 * {@link MathHost} on `window`.
 *
 * @param baseType The response's base type.
 * @throws {Error} Where the page holds no root, so the harness's page fails as it loads, and no
 *   `window.mathHost` is kept.
 */
export const host = (baseType: MathHostBaseType): void => {
  const root = document.querySelector("#root");

  if (root === null) {
    throw new Error("The math entry island's page holds no #root to render its host in.");
  }

  const held: Change[] = [];
  const changes: string[] = [];
  const commits = new Map<Held, () => void>();
  const inputs: Inputs = { count: 0, waits: new Map() };
  const appeared = Promise.withResolvers<Element>();
  const mounted = Promise.withResolvers<(next: Held) => void>();
  const setter: Latest = { latest: heldWith(baseType, "") };

  /**
   * Set the host's state to what an update gives of the state it last committed, resolving once
   * the host has committed it. The harness waits for each commit before the next, so the state
   * last committed is the host's latest.
   *
   * @param update The update.
   * @returns The commit.
   */
  const committed = async (update: (latest: Held) => Held): Promise<void> => {
    const next = update(setter.latest);
    const commit = Promise.withResolvers<null>();

    commits.set(next, () => {
      commit.resolve(null);
    });
    (await mounted.promise)(next);
    await commit.promise;
  };

  /**
   * Apply changes the host held to its state, one at a time, each once the one before is
   * committed.
   *
   * @param releases The changes, oldest first.
   * @returns The commits.
   */
  const releasing = async (releases: readonly Change[]): Promise<void> => {
    const [next, ...rest] = releases;

    if (next !== undefined) {
      await committed((latest) => changed(latest, next));
      await releasing(rest);
    }
  };

  /**
   * The host: its state, the island's changes held, and `<Responses>` around the island.
   *
   * @returns The island, held.
   */
  const Host = () => {
    const [state, setState] = useState(() => setter.latest);

    useEffect(() => {
      mounted.resolve(setState);
    }, []);

    useEffect(() => {
      setter.latest = state;
      commits.get(state)?.();
      commits.delete(state);
    }, [state]);

    return answering(
      createElement(MathEntry, {
        base: Option.getOrUndefined(radixOf(10)),
        naming: { "aria-label": "Answer" },
        response: { baseType, cardinality: "single", identifier },
        root: { className: "alpha-math-entry" },
      }),
      state,
      (change: Change) => {
        held.push(change);
        changes.push(postedOf(change));
      },
    );
  };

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
    appeared.resolve(field);
  }).observe(root, { childList: true, subtree: true });

  window.mathHost = {
    changes,
    field: () => root.querySelector<MathfieldElement>("math-field")?.value,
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
    made: Promise.all([appeared.promise, mounted.promise]).then(([field]) => field),
    release: (count) => releasing(held.splice(0, count)),
    restore: (text) => committed(() => heldWith(baseType, text)),
  };

  createRoot(root).render(createElement(Host));
};
