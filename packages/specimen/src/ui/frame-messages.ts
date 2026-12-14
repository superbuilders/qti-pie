/**
 * The one way a suite waits in Chrome on a PCI's frame, for what it posts (a `registered`, a
 * `failed`, a height, a change the island keeps: {@link awaited}) or on what it draws (a press on
 * its button: {@link beforeError}): the wait ends when the page holds it, or fails, naming the wait
 * and the page, once a document of the page throws an error the suite did not plant. A frame
 * silenced by an error, a member the floor lacks reached in its boot or a load, posts nothing ever
 * after, so a wait for its message alone hangs where a failure belongs (CLEAN's `Promise.try` kill
 * on frame-parent, stopped at 31 minutes, 2026-11-28). The error is the event that bounds the wait,
 * never a clock. The lint holds frame-parent's and the hydrated PCI's suites to this module
 * (oxlint.config.ts, `no-restricted-properties` on `waitForFunction` and `waitForEvent`).
 *
 * @module
 */
import type { Page } from "playwright-core";

/**
 * What a watched page's documents threw, its frames' among them: each error's message, and how many
 * of them a step that ended already judged, each planted for it, so no later step judges them
 * again.
 */
interface Thrown {
  judged: number;
  readonly messages: string[];
}

/**
 * What each watched page's documents threw.
 */
const thrownIn = new WeakMap<Page, Thrown>();

/**
 * Record each error a page's documents throw from now, its frames' among them, for {@link
 * awaited}: a suite watches a page as it opens it, before it loads anything.
 *
 * @param page The page, new.
 * @returns The page.
 */
export const watched = (page: Page): Page => {
  const thrown: Thrown = { judged: 0, messages: [] };

  thrownIn.set(page, thrown);
  page.on("pageerror", (error) => {
    thrown.messages.push(error.message);
  });

  return page;
};

/**
 * Run a step of a suite's on a page that waits on the page's frame, a wait for what it posts or an
 * action on what it draws, or fail, naming the step and the page, once a document of the page has
 * thrown an error that is none of `planted`, a suite's own errors that a life throws on purpose,
 * each matched by its message. A step judges each error no step before it ended with, so an error
 * planted for an earlier step, which that step let pass, fails no later one; once it ends, every
 * error thrown so far is judged. The step a suite runs is awaited whatever wins: where the page's
 * error ends the wait first, the step's own failure, as the page closes, is absorbed, never left
 * a rejection nothing handles.
 *
 * @param page The page, {@link watched}.
 * @param step What the step waits for, as the failure names it (`the frame's registered`).
 * @param run The step.
 * @param planted The messages of the errors the suite throws on purpose.
 * @returns Once the step is done.
 */
export const beforeError = async (
  page: Page,
  step: string,
  run: () => Promise<void>,
  planted: readonly string[],
): Promise<void> => {
  const thrown = thrownIn.get(page);
  const silenced = Promise.withResolvers<never>();
  const heard = (): void => {
    const unplanted = (thrown?.messages.slice(thrown.judged) ?? []).filter(
      (message) => !planted.some((each) => message.includes(each)),
    );

    if (thrown === undefined || unplanted.length > 0) {
      silenced.reject(
        new Error(
          thrown === undefined
            ? `The suite waited for ${step} on ${page.url()}, a page it did not watch, so no error of the page could end the wait.`
            : `The page at ${page.url()} threw before ${step} came, so it may never come: ${unplanted.join("; ")}`,
        ),
      );
    }
  };

  page.on("pageerror", heard);
  heard();

  const running = run();

  running.catch((): null => null);
  await Promise.race([running, silenced.promise]).finally(() => {
    page.off("pageerror", heard);
  });

  if (thrown !== undefined) {
    thrown.judged = thrown.messages.length;
  }
};

/**
 * Wait until the page holds what a wait names, or fail, naming it and the page, once a document of
 * the page has thrown an error that is none of `planted` ({@link beforeError}).
 *
 * @param page The page, {@link watched}.
 * @param wait What is awaited, as the failure names it (`the frame's registered`).
 * @param held A function the page runs on `given`, true once it holds what is awaited.
 * @param given The words `held` is given (the kinds of message awaited, say).
 * @param planted The messages of the errors the suite throws on purpose.
 * @returns Once the page holds it.
 */
export const awaited = (
  page: Page,
  wait: string,
  held: (given: readonly string[]) => boolean,
  given: readonly string[],
  planted: readonly string[],
): Promise<void> =>
  beforeError(
    page,
    wait,
    async () => {
      await page.waitForFunction(held, given, { timeout: 0 });
    },
    planted,
  );
