/**
 * One of Alpha's PCI modules (`@qti-pie/plate/alpha/pci-modules`) hosted as a host hosts it and
 * driven as a child drives it, for the suites of `enter-numbers` and `tap-point`: one of a suite's
 * synthetic items (`fixtures/alpha/<module>/<name>.xml`, made-up items with the module attribute
 * and `qti-interaction-modules` QTI's module resolution needs), run in plate's own PCI frame page
 * (`@qti-pie/plate/ui/pci-frame`), its boot and its AMD loader, in headless Google Chrome, under
 * the Alpha suites' one host (`#specimen/alpha/pci-host.ts`): opened through plate's `admitted`,
 * rendered by plate's `<Item>` in answering, and framed by the one host page.
 *
 * What the frame shows is read by the suite's own functions in the frame's document
 * ({@link HostedRunning.read}), so each suite states its rules in its own specification's terms.
 * The pointer is Chrome's mouse and the keyboard Chrome's. Every input is delivered as every alpha
 * harness delivers it (`#specimen/alpha/delivered.ts`): a tap is a press and a release, each heard
 * by the frame's document on what it was meant for; a Tab is pressed until the document reports the
 * focus it took; any other key until it reports the key; each on an event of the page's or the
 * frame's own, never a delay or a poll. The frame is 791 px wide, the width AlphaTest's player
 * gives a PCI's frame in its question column at 1366 by 768 (measured on player main), and at least
 * 1200 px tall, so a figure wider than a child's screen gives it fails here.
 *
 * The page, the frame page and the module are served from this machine, so nothing loads from
 * another host. Chrome is the machine's, through Playwright's `chrome` channel, headless.
 *
 * Test support for `#specimen/alpha/enter-numbers.test.ts` and `#specimen/alpha/tap-point.test.ts`.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import { readFile } from "node:fs/promises";
import { Effect } from "effect";
import type { Scope } from "effect";
import type { Frame } from "playwright-core";
import { writtenCorrectOf } from "@qti-pie/plate";
import type { AlphaPciModule } from "@qti-pie/plate/alpha/pci-modules";
import type { Value } from "@qti-pie/processing/value.ts";
import {
  focusInto,
  keyInto,
  liftInto,
  nameOf,
  pressInto,
  probedAt,
  settledForPress,
  settledRead,
} from "#specimen/alpha/delivered.ts";
import type {
  DropNotDelivered,
  KeyNotDelivered,
  TapNotDelivered,
  Target,
} from "#specimen/alpha/delivered.ts";
import { fixtureFiles, hostedOf, pciItem, pciPage, pciServer } from "#specimen/alpha/pci-host.ts";
import type { FrameMessage, Hosted, PciPage, Start } from "#specimen/alpha/pci-host.ts";
import { attemptFor, failureFor } from "#specimen/alpha/served.ts";
import type { HarnessFailure } from "#specimen/alpha/served.ts";
import { watchedChromeFor } from "#specimen/ui/chrome.ts";
import type { FrameWatch } from "#specimen/ui/frame-watch.ts";

export type { FrameMessage, Start } from "#specimen/alpha/pci-host.ts";

/**
 * The harness's name, as its failures say it.
 */
const harness = "hosted PCI";

/**
 * Run a promise as a step of the harness.
 */
const attempt = attemptFor(harness);

/**
 * The harness's failure of a step that found something wrong.
 */
const failed = failureFor(harness);

/**
 * One item as plate's island hands its frame ({@link Hosted}), and its key as the accepted item
 * declares it: its response's cardinality and its correct values, in order, as integers.
 */
export interface HostedItem extends Hosted {
  readonly cardinality: string;
  readonly correct: readonly number[];
}

/**
 * How the harness's frame stands: 791 px wide, AlphaTest's question column's, and 1200 px tall at
 * least.
 */
export const hostedLayout = { leastHeight: 1200, width: 791 } as const;

/**
 * A frame of the harness that came up ready, as a suite drives it.
 */
export interface HostedRunning {
  /**
   * Ask the frame to complete, and give the response and state it gave.
   */
  readonly complete: Effect.Effect<
    Extract<FrameMessage, { readonly kind: "completed" }>,
    HarnessFailure
  >;
  /**
   * Every message the frame posted, in order.
   */
  readonly messages: Effect.Effect<readonly FrameMessage[], HarnessFailure>;
  /**
   * Press keys in order on the keyboard, each named as Playwright names it, wherever the frame's
   * focus is: a Tab or Shift+Tab once the frame's document reports exactly one `focusin`, any other
   * key once it reports its `keydown`s (`#specimen/alpha/delivered.ts`).
   */
  readonly press: (
    keys: readonly string[],
  ) => Effect.Effect<void, HarnessFailure | KeyNotDelivered>;
  /**
   * Run a reader in the frame's document, once the frame's layout has settled, and give what it
   * returns. A reader is a function of no arguments that Playwright serializes, so it reaches
   * nothing of the suite's scope.
   */
  readonly read: <A>(reader: () => A) => Effect.Effect<A, HarnessFailure>;
  /**
   * Press Tab, and settle once the frame's document reports the focus it took, as exactly one
   * trusted `focusin`: a key pressed before the browser has moved the keyboard's focus from the
   * page into the frame goes to the page.
   */
  readonly tabIn: Effect.Effect<void, HarnessFailure | KeyNotDelivered>;
  /**
   * Tap elements of the frame's document in order with the pointer, each at a point inside its
   * box: pressed, heard as exactly one trusted `pointerdown` on the element meant, then let go,
   * heard as one `pointerup` there (`#specimen/alpha/delivered.ts`).
   */
  readonly tap: (
    targets: readonly Target[],
  ) => Effect.Effect<void, HarnessFailure | TapNotDelivered | DropNotDelivered>;
  /**
   * Every uncaught error the page and its frame threw since the frame was started.
   */
  readonly thrown: Effect.Effect<readonly string[], HarnessFailure>;
}

/**
 * How a frame came up: ready and running, or failed with the frame's cause and what the page threw.
 */
export type HostedStarted =
  | { readonly failure: unknown; readonly kind: "failed"; readonly thrown: readonly string[] }
  | { readonly kind: "ready"; readonly running: HostedRunning };

/**
 * A page of the harness, holding one item's frame at a time.
 */
export interface HostedPage {
  /**
   * Open and host one item of the module's fixture, `fixtures/alpha/<module>/<name>.xml`.
   */
  readonly item: (name: string) => Effect.Effect<HostedItem, HarnessFailure>;
  /**
   * Make a fresh frame for the item and settle on its `ready` or `failed`.
   */
  readonly start: (
    item: HostedItem,
    start: Omit<Start, "layout">,
  ) => Effect.Effect<HostedStarted, HarnessFailure>;
}

/**
 * The failure of a step that could not wait for the frame's layout to settle.
 *
 * @param why Why.
 * @returns The failure.
 */
const unsettled = (why: string): HarnessFailure => failed("settle the PCI's frame", why);

/**
 * Chrome for the harness, through specimen's one launcher, its failures the harness's own.
 */
const chrome = watchedChromeFor(failed);

/**
 * The watch on every frame this harness's Chrome opens, which its suite reads: the blocks of the
 * module no frame ran and the CSS past the floor a frame applied.
 */
export const chromeFrames: FrameWatch = chrome.frames;

/**
 * Read a module's file, as the harness serves it.
 *
 * @param module The module.
 * @returns Its text.
 */
export const moduleScript = (
  module: AlphaPciModule<string>,
): Effect.Effect<string, HarnessFailure> =>
  attempt(`read plate's ${module.id} module file`, () => readFile(module.script, "utf8"));

/**
 * Drive a ready frame.
 *
 * @param host The page.
 * @param frame The frame.
 * @returns The running frame.
 */
const runningIn = (host: PciPage, frame: Frame): HostedRunning => ({
  complete: host.complete,
  messages: host.messages,
  press: (keys) =>
    Effect.forEach(
      keys,
      (key) => {
        const sent = attempt(`press ${key}`, () => host.page.keyboard.press(key));

        return key === "Tab" || key === "Shift+Tab"
          ? focusInto(frame, attempt, `press ${key}`, sent)
          : keyInto(frame, attempt, key, sent);
      },
      { discard: true },
    ),
  read: (reader) => settledRead(frame, attempt, "read the frame", unsettled, reader),
  tabIn: focusInto(
    frame,
    attempt,
    "press Tab",
    attempt("press Tab", () => host.page.keyboard.press("Tab")),
  ),
  tap: (targets) =>
    Effect.forEach(
      targets,
      (target) =>
        Effect.gen(function* tapped() {
          const step = `tap ${nameOf(target.meant)}`;
          const pressed = yield* pressInto(
            frame,
            attempt,
            step,
            yield* settledForPress(frame, attempt, step),
            target,
            (aim) =>
              attempt(step, async () => {
                await host.page.mouse.move(aim.x, aim.y);
                await host.page.mouse.down();
              }),
            (aim) =>
              attempt(`probe after ${step}`, () => host.page.mouse.move(probedAt(aim).x, aim.y)),
          );

          yield* liftInto(
            frame,
            attempt,
            `let go after ${step}`,
            pressed,
            attempt(`let go after ${step}`, async () => {
              await host.page.mouse.move(pressed.aim.x, pressed.aim.y);
              await host.page.mouse.up();
            }),
          );
        }),
      { discard: true },
    ),
  thrown: host.thrown,
});

/**
 * The integers a correct response holds, in order: its one integer, or a container's, none for any
 * other value or NULL.
 *
 * @param correct The correct response, as processing's reader types it.
 * @returns Its integers.
 */
const integersOf = (correct: Value): readonly number[] => {
  if (correct.kind === "single") {
    return correct.base === "integer" ? [Number(correct.value)] : [];
  }

  return correct.kind === "multiple" || correct.kind === "ordered"
    ? correct.values.flatMap((value) => (correct.base === "integer" ? [Number(value)] : []))
    : [];
};

/**
 * Open a page of the harness in Chrome, serving a module's file with the text given: its own
 * file's, or that text with a slip planted in it, as a suite's kill runs it.
 *
 * @param module The module.
 * @param script The text served as its file.
 * @returns The page, closed with its scope.
 */
export const hostedPageServing = (
  module: AlphaPciModule<string>,
  script: string,
): Effect.Effect<HostedPage, HarnessFailure, Scope.Scope> =>
  Effect.gen(function* openHostedPage() {
    const server = yield* pciServer(harness);
    const browser = yield* chrome.browser;
    const host = yield* pciPage(
      harness,
      server,
      chrome.pageOf(browser, { viewport: { height: 1300, width: 1300 } }),
    );
    const files = yield* fixtureFiles(harness, module.id);

    return {
      item: (name) =>
        Effect.gen(function* hostedItem() {
          const item = yield* pciItem(harness, files, `${name}.xml`);
          const hosted = yield* hostedOf(harness, server, item, module, script);
          const declared = item.accepted.item.responses.get(item.pci.response);

          if (declared === undefined) {
            return yield* Effect.fail(failed(`find ${name}'s response`, item.pci.response));
          }

          return {
            ...hosted,
            cardinality: declared.cardinality,
            correct: integersOf(writtenCorrectOf(item.accepted.item.identifier, declared)),
          } satisfies HostedItem;
        }),
      start: (item, start) =>
        Effect.map(host.start(item, { ...start, layout: hostedLayout }), (started) =>
          started.kind === "ready"
            ? { kind: "ready", running: runningIn(host, started.frame) }
            : started,
        ),
    } satisfies HostedPage;
  });

/**
 * Open a page of the harness in Chrome, serving one module's file.
 *
 * @param module The module.
 * @returns The page, closed with its scope.
 */
export const hostedPage = (
  module: AlphaPciModule<string>,
): Effect.Effect<HostedPage, HarnessFailure, Scope.Scope> =>
  Effect.flatMap(moduleScript(module), (script) => hostedPageServing(module, script));
