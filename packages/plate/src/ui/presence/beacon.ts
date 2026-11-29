"use client";

/**
 * A sitting's presence beacon in the page, one implementation for every host (edullm's QTI app,
 * metis): while a question of the sitting is on screen, the page in front of the child, its window
 * focused, and the child's last touch within {@link presenceIdleMillis}, the page posts an empty
 * beacon to the host's own route every {@link presenceBeaconPeriodMillis}, carrying the sitting's
 * key alone. Each condition is read at the tick, never tracked from blur and focus events, so focus
 * inside a calculator or a Portable Custom Interaction's frame still counts. The ledger keeps what
 * the beacons witness, one window from a stretch's first beacon to its last (`@qti-pie/ledger`'s
 * `beaconTest`), and derives time from it when read, so a beacon that gets no answer is presence
 * not witnessed: nothing sends it again, and the next tick's beacon is the next witness.
 *
 * Its route is the host's own, never a server action: Next runs a page's server actions one at a
 * time, so a beacon would wait behind a save and a save behind a beacon.
 *
 * The child's input is heard on the page's window, and from inside each Portable Custom
 * Interaction's frame, whose sandboxed document the page's listeners cannot reach: the frame
 * relays it as `touched` (`#plate/ui/portable-custom/frame-boot.ts`), and the island hands it to
 * {@link usePresenceTouch}, the `touch` the host's {@link PresenceTouches} provides from
 * {@link usePresenceBeacon}.
 *
 * @module
 */
import { Effect, Function } from "effect";
import {
  createContext,
  createElement,
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
} from "react";
import type { ReactNode } from "react";

/**
 * How often the page posts the beacon while its conditions hold: the owner's period, with the
 * ledger's grace of three periods (`@qti-pie/ledger`'s `presenceGraceMicros`).
 *
 * @limitKind published
 * @owner Bjorn, the owner, in the presence design he approved on 2026-11-23
 * @unit milliseconds
 * @scope the interval between two presence beacons one page posts for its sitting while a question
 *   is on screen
 * @constraint protocol constant
 * @source edullm's out/rc-cutover/decisions-for-bjorn.html, item 2a, approved "2 a yes"; the
 *   design is out/rc-cutover/PRESENCE.md, "The browser: one shared hook"
 * @quote Then it posts an empty beacon every **1 s**, carrying only the sitting's key.
 * @verified 2026-11-23
 */
export const presenceBeaconPeriodMillis = 1000;

/**
 * How long the page goes without the child's input before its beacon stops: AlphaTest's idle
 * limit, after which its player closed the question's clock as idle. Input starts it again.
 *
 * @limitKind published
 * @owner AlphaTest's player (mastery-track-player 941a86a, hooks/test/questionTimePolicy.ts)
 * @unit milliseconds
 * @scope the time since the child's last input on one sitting's page
 * @constraint configurable default
 * @source https://github.com/trilogy-group/mastery-track-player/blob/941a86a/src/hooks/test/questionTimePolicy.ts#L2
 * @quote export const QUESTION_IDLE_MS = 5 * 60_000;
 * @verified 2026-11-23
 */
export const presenceIdleMillis = 5 * 60_000;

/**
 * The window events that are the child's input, as AlphaTest's player listens for them: the one
 * roster {@link usePresenceBeacon} listens for, in the capture phase, and any host part that tells
 * the child's input apart reads.
 */
export const presenceInputEvents = [
  "pointermove",
  "pointerdown",
  "click",
  "keydown",
  "beforeinput",
  "input",
  "scroll",
  "touchstart",
] as const;

/**
 * One of the window events that are the child's input ({@link presenceInputEvents}).
 */
export type PresenceInputEvent = (typeof presenceInputEvents)[number];

/**
 * What a host hands the beacon.
 */
export interface PresenceBeacon {
  /**
   * Whether a question of the sitting is on screen: the beacon posts nothing otherwise.
   */
  readonly answering: boolean;
  /**
   * Hear the route's answer to a post that got one: a host that reads its refusals (a superseded
   * session, a closed sitting) learns of them within a period. A post that got none is not heard.
   *
   * @param response The route's answer.
   */
  readonly answered: (response: Response) => void;
  /**
   * The beacon's whole body: the sitting's key, encoded by the host as its route decodes it.
   */
  readonly body: string;
  /**
   * Renew the host's session credential before each post, as each of its writes renews it
   * (Clerk's `getToken`). A renewal that rejects, a session lapsed or signed out among them,
   * sends nothing.
   *
   * @returns The renewal.
   */
  readonly renew: () => Promise<void>;
  /**
   * The host's beacon route, on the page's origin.
   */
  readonly route: string;
}

/**
 * What a running beacon reads of its page: the window it listens on and times its ticks with, the
 * document whose visibility and focus it reads at each tick, and the clock it reads the child's
 * last input by.
 */
export interface PresencePage {
  readonly document: Pick<Document, "hasFocus" | "visibilityState">;
  readonly now: () => number;
  readonly window: Pick<Window, "addEventListener" | "clearInterval" | "setInterval">;
}

/**
 * A running beacon: `touch`, which counts as the child's input now, and `stop`.
 */
export interface RunningBeacon {
  readonly stop: () => void;
  readonly touch: () => void;
}

/**
 * Run the beacon on a page: once at once, then every {@link presenceBeaconPeriodMillis}, post where
 * the page is visible, its window has focus, and the child's last input is within
 * {@link presenceIdleMillis}, the start counting as one. The child's input is each of
 * {@link presenceInputEvents} at the window, in the capture phase, and each call of `touch`.
 *
 * @param post One post of the beacon.
 * @param page What the beacon reads of its page ({@link PresencePage}).
 * @returns The running beacon.
 */
export const runPresenceBeacon = (post: () => void, page: PresencePage): RunningBeacon => {
  let touched = page.now();
  const touch = (): void => {
    touched = page.now();
  };
  const listeners = new AbortController();

  for (const input of presenceInputEvents) {
    page.window.addEventListener(input, touch, {
      capture: true,
      passive: true,
      signal: listeners.signal,
    });
  }

  const tick = (): void => {
    if (
      page.document.visibilityState === "visible" &&
      page.document.hasFocus() &&
      page.now() - touched < presenceIdleMillis
    ) {
      post();
    }
  };

  tick();

  const ticks = page.window.setInterval(tick, presenceBeaconPeriodMillis);

  return {
    stop: () => {
      listeners.abort();
      page.window.clearInterval(ticks);
    },
    touch,
  };
};

/**
 * The `touch` of the beacon the host runs, which an island whose child's input the page's window
 * cannot hear calls; outside a {@link PresenceTouches}, one that does nothing.
 */
const PresenceTouchContext = createContext<() => void>(Function.constVoid);

/**
 * Provide the beacon's `touch` to every island inside, as {@link usePresenceBeacon} returns it.
 *
 * @param props.touch The beacon's `touch`.
 * @param props.children The sitting's page, with its islands.
 * @returns The children, under the `touch`.
 */
export const PresenceTouches = ({
  touch,
  children,
}: Readonly<{ touch: () => void; children: ReactNode }>) =>
  createElement(PresenceTouchContext, { value: touch }, children);

/**
 * Read the beacon's `touch`, for an island whose child's input the page's window cannot hear: a
 * Portable Custom Interaction's frame.
 *
 * @returns The nearest {@link PresenceTouches}' `touch`, or one that does nothing.
 */
export const usePresenceTouch = (): (() => void) => use(PresenceTouchContext);

/**
 * Post the sitting's presence beacon while a question of it is on screen and the child is at it,
 * as {@link runPresenceBeacon} runs it on the page's window and document: once at once, then every
 * {@link presenceBeaconPeriodMillis}, each tick posting only where the page is visible, its window
 * has focus, and the child's last input is within {@link presenceIdleMillis}, the page's showing of
 * the question counting as one. Every post is one `fetch` that outlives the page (`keepalive`),
 * never awaited by the next: no retry, no queue and no count.
 *
 * @param beacon What the host hands the beacon ({@link PresenceBeacon}).
 * @returns The beacon's `touch`, stable across renders, for the host to provide to its islands
 *   through {@link PresenceTouches}: input a Portable Custom Interaction's frame relays counts as
 *   the child's. It does nothing while no question is on screen.
 */
export const usePresenceBeacon = ({
  answering,
  answered,
  body,
  renew,
  route,
}: PresenceBeacon): (() => void) => {
  const running = useRef<RunningBeacon | undefined>(undefined);
  /**
   * One post of the beacon, renewed first, its answer heard, and its failure, the renewal's or the
   * network's, presence not witnessed.
   */
  const post = useEffectEvent(() => {
    Effect.tryPromise(renew).pipe(
      Effect.andThen(
        Effect.tryPromise(() => fetch(route, { body, keepalive: true, method: "POST" })),
      ),
      Effect.tap((response) =>
        Effect.sync(() => {
          answered(response);
        }),
      ),
      Effect.ignore,
      Effect.runFork,
    );
  });

  useEffect((): (() => void) | undefined => {
    if (!answering) {
      return undefined;
    }

    const beacon = runPresenceBeacon(
      () => {
        post();
      },
      { document, now: () => performance.now(), window },
    );

    running.current = beacon;

    return () => {
      beacon.stop();
      running.current = undefined;
    };
  }, [answering]);

  return useCallback(() => {
    running.current?.touch();
  }, []);
};
