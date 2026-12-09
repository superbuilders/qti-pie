/**
 * The suites' one wait on a page's frames (`#specimen/ui/frame-messages.ts`) in the suites' Chrome:
 *
 * - FM1, a step's own errors: an error a step planted, which it let pass, fails no later step that
 *   plants none.
 *
 * @module
 */
import { describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { chromeFor } from "#specimen/ui/chrome.ts";
import { beforeError, watched } from "#specimen/ui/frame-messages.ts";

/**
 * Chrome, its failures defects of the suite.
 */
const chrome = chromeFor((_step, cause) => cause);

/**
 * A watched page in a context of its own, closed with the scope.
 */
const page = Effect.gen(function* opened() {
  const browser = yield* Effect.orDie(chrome.browser);

  const tab = watched(yield* Effect.orDie(chrome.pageOf(browser, {})));

  yield* Effect.promise(() => tab.goto("data:text/html,<p>page</p>"));

  return tab;
});

describe("a wait on a page's frames", () => {
  it.effect("FM1: an error a step planted fails no later step", () =>
    Effect.scoped(
      Effect.gen(function* planted() {
        const tab = yield* page;

        yield* Effect.promise(() =>
          beforeError(
            tab,
            "the planted error",
            async () => {
              await Promise.all([
                tab.waitForEvent("pageerror"),
                tab.addScriptTag({ content: 'throw new Error("planted");' }),
              ]);
            },
            ["planted"],
          ),
        );
        yield* Effect.promise(() =>
          beforeError(
            tab,
            "a later step",
            async () => {
              await tab.evaluate(() => document.title);
            },
            [],
          ),
        );
      }),
    ),
  );
});
