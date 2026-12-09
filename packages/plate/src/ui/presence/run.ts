/**
 * The presence beacon's run, apart from React (`usePresenceBeacon` in
 * `#plate/ui/presence/beacon.ts` runs it in a page): its period and idle limit, and the child's
 * input as presence hears it, the one roster of window events that are the child's own action and
 * the one filter of an event that is the child's, which the page's beacon ({@link
 * runPresenceBeacon}) and a Portable Custom Interaction's frame (`bootFrame` in
 * `#plate/ui/portable-custom/frame-boot.ts`, handed both as the frame page writes its boot) both
 * hear by, so the page and the frame never count different input as the child's.
 *
 * Nothing here imports anything, and each function reads nothing but its arguments and this
 * module's own constants: the frame page writes {@link isChildInput}'s source text into the frame's
 * boot, which runs alone in the frame, and a page may write {@link runPresenceBeacon}'s beside
 * the constants.
 *
 * @module
 */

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
 * The window events that are the child's input, each one the browser fires, trusted, only for the
 * child's own action: a pointer's, a key's, a touch's and a wheel's; `click`, which a screen
 * reader's double tap and switch access send with no pointer event; and `beforeinput`, which
 * dictation, voice control, an IME's committed text and autofill send with no key event, and which
 * a script's `execCommand` never fires. Nothing a document fires of itself is on it: no `scroll` or
 * `resize`, which layout fires as trusted whatever moved it, a frame settling its own height among
 * them (FN-RUN, 2026-11-30: an idle child was marked present so), and no `input`, which
 * `execCommand` fires trusted with no `beforeinput` (RED, 2026-11-30).
 *
 * @see https://www.w3.org/TR/pointerevents3/#pointer-event-types
 * @see https://www.w3.org/TR/uievents/#events-keyboard-types
 * @see https://www.w3.org/TR/touch-events/#list-of-touchevent-types
 * @see https://www.w3.org/TR/uievents/#events-wheelevents
 * @see https://w3c.github.io/input-events/#event-type-beforeinput
 */
export const presenceInputEvents = [
  "pointerdown",
  "pointerup",
  "pointermove",
  "keydown",
  "keyup",
  "touchstart",
  "touchend",
  "wheel",
  "click",
  "beforeinput",
] as const;

/**
 * One of the window events that are the child's input ({@link presenceInputEvents}).
 */
export type PresenceInputEvent = (typeof presenceInputEvents)[number];

/**
 * Report whether an input event is the child's own action: one the browser fired for the user
 * (`isTrusted`), so no script's `click()` or dispatched event, and not a held key's repeat
 * (`repeat`), which a book left on the keyboard sends as well as a finger, and which is no new
 * action.
 *
 * @param event One of {@link presenceInputEvents}, at a window.
 * @returns Whether it counts as the child's input.
 * @see https://dom.spec.whatwg.org/#dom-event-istrusted
 * @see https://www.w3.org/TR/uievents/#dom-keyboardevent-repeat
 */
export const isChildInput = (event: Event): boolean =>
  event.isTrusted && !("repeat" in event && event.repeat === true);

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
 * {@link presenceInputEvents} at the window, in the capture phase, that {@link isChildInput} holds
 * the child's own action, the roster and the filter a Portable Custom Interaction's frame relays
 * by (`#plate/ui/presence/input.ts`), and each call of `touch`.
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
  const heard = (event: Event): void => {
    if (isChildInput(event)) {
      touch();
    }
  };

  for (const input of presenceInputEvents) {
    page.window.addEventListener(input, heard, {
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
