"use client";

/**
 * A sitting's presence beacon in the page, one implementation for every host (edullm's QTI app,
 * metis): while a question of the sitting is on screen, the page in front of the child, its window
 * focused, and the child's last touch within `presenceIdleMillis`, the page posts an empty
 * beacon to the host's own route every `presenceBeaconPeriodMillis`, carrying the sitting's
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
 * Interaction's frame, whose sandboxed document the page's listeners cannot reach: the frame relays
 * it as `touched` (`#plate/ui/portable-custom/frame-boot.ts`), and the island hands it to
 * {@link usePresenceTouch}, the `touch` the host's {@link PresenceTouches} provides from
 * {@link usePresenceBeacon}. The beacon's run itself, its constants and the roster and filter of the
 * child's input it shares with the frame, are `#plate/ui/presence/run.ts`, which imports nothing.
 *
 * @module
 */
import { Effect, Fiber, Function } from "effect";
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
import { runPresenceBeacon } from "#plate/ui/presence/run.ts";
import type { RunningBeacon } from "#plate/ui/presence/run.ts";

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
 * `presenceBeaconPeriodMillis`, each tick posting only where the page is visible, its window
 * has focus, and the child's last input is within `presenceIdleMillis`, the page's showing of
 * the question counting as one. Every post is one `fetch` that outlives the page (`keepalive`),
 * never awaited by the next: no retry, no queue and no count. A post still running when the beacon
 * stops, the question gone from the screen, is interrupted and its request aborted, so no answer
 * of a stopped beacon is heard.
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
   * network's, presence not witnessed. Interrupting it aborts its request.
   *
   * @returns The running post.
   */
  const post = useEffectEvent(() =>
    Effect.tryPromise(renew).pipe(
      Effect.andThen(
        Effect.tryPromise((signal) =>
          fetch(route, { body, keepalive: true, method: "POST", signal }),
        ),
      ),
      Effect.tap((response) =>
        Effect.sync(() => {
          answered(response);
        }),
      ),
      Effect.ignore,
      Effect.runFork,
    ),
  );

  useEffect((): (() => void) | undefined => {
    if (!answering) {
      return undefined;
    }

    const posts = new Set<Fiber.Fiber<void>>();
    const beacon = runPresenceBeacon(
      () => {
        const posting = post();

        posts.add(posting);
        posting.addObserver(() => {
          posts.delete(posting);
        });
      },
      { document, now: () => performance.now(), window },
    );

    running.current = beacon;

    return () => {
      beacon.stop();
      running.current = undefined;
      Effect.runFork(Fiber.interruptAll(posts));
    };
  }, [answering]);

  return useCallback(() => {
    running.current?.touch();
  }, []);
};
