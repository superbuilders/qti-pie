/**
 * The frame's wait for a module script (`bootFrame`, `#plate/ui/portable-custom/frame-boot.ts`): a
 * timeout means only "load the fallback", so a primary with a fallback after it is waited for as
 * long as its fallback says and then the fallback loads, while a location with nothing after it, a
 * primary with no fallback or the fallback itself, waits for its script's load or error however
 * long it takes; a wait of 0, or one longer than a browser's timer holds, is no limit.
 *
 * The oracle is reading `pci-wait-before-fallback` (docs/spec-readings.md), the information model's
 * `fallback-path` ("the location from which to load the Javascript module if the module can't be
 * loaded from the primary location", section 7.17.3) and the implementation guide's `waitSeconds`
 * (§3.7.12.2: "how long the delivery engine should wait for each Javascript file to load before
 * timing out. A setting of 0 indicates that no timeout should be used (however this may prevent a
 * fallback configuration from being used)"), with reading `pci-configuration-waits`'s bound,
 * written by hand: HTML's `setTimeout` takes its delay as a WebIDL `long`, milliseconds in a 32-bit
 * signed integer, so a wait past 2,147,483.647 seconds is longer than any session and no timer can
 * hold it. The frame runs against a document of the test's own, a `setTimeout` of the test's own
 * that notes each timer the frame arms, which only the test runs out, and scripts that load, fail
 * or run only when a case says so, each the document's `currentScript` while it runs, as HTML has
 * it.
 *
 * Which route an anonymous `define` belongs to is AMD's: the module of the script that runs it
 * (RequireJS 2.3.7's `define`, which names one by the script running it where a script's `load`
 * does not follow its run at once, and refuses one it cannot tie to a script it loads, "Mismatched
 * anonymous define() module"); written by hand, RED i4's late primary, which answers after its
 * wait ran out, while the next route loads.
 *
 * @module
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { createHash } from "node:crypto";
import { Session } from "node:inspector/promises";
import { setImmediate } from "node:timers/promises";
import { createContext, runInContext } from "node:vm";
import { regex } from "arkregex";
import { Brand, Duration, Effect, Predicate, Result } from "effect";
import { Digest } from "effect/crypto";
import { parseSync, Visitor } from "oxc-parser/src-js";
import type {
  ArrowFunctionExpression,
  BindingPattern,
  BindingRestElement,
  Function as ParsedFunction,
  MemberExpression,
  Node,
  ParamPattern,
} from "oxc-parser/src-js";
import { afterEach, assert, describe, it, vi } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { int, map, oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import type { FrameFailure, FrameToPage, PciFrameRoute } from "#plate/pci/frame-protocol.ts";
import { boxHolds } from "#plate/test/box.ts";
import { unrunBlocks } from "#plate/test/coverage.ts";
import { stubPromise } from "#plate/test/stub-promise.ts";
import { bootFrame } from "#plate/ui/portable-custom/frame-boot.ts";
import { framePage } from "#plate/ui/portable-custom/frame-page.ts";
import {
  lackedIn,
  laterMembers,
  reachedMembers,
  removeLaterMembers,
} from "#plate/test/browser-floor.ts";
import { presenceBeaconPeriodMillis } from "#plate/ui/presence/beacon.ts";
import type {
  FrameDigest,
  FrameNonce,
  PageLanded,
  PageLoad,
  PageMessage,
} from "#plate/ui/portable-custom/protocol.ts";

/**
 * The digest of the frame page this build writes, as `framePage` computes it, which every load the
 * test sends carries.
 */
const { digest: frameDigest } = await Effect.runPromise(
  framePage.pipe(Effect.provide(Digest.layerWebCrypto)),
);

/**
 * The frame's nonce, its URL's fragment.
 */
const nonce = Brand.nominal<FrameNonce>()("n1");

/**
 * The longest delay a browser's timer holds, in milliseconds.
 */
const longestTimerMs = 2_147_483_647;

/**
 * A message posted to the frame, as the frame's listener reads it: the island's, or one another
 * window posts as the island would.
 */
interface IslandMessage {
  readonly data: PageMessage;
  readonly source: Elsewhere | Island;
}

/**
 * A message as the frame's `message` listener is handed it, of any shape: the island's, another
 * window's, or one the protocol refuses.
 */
interface HeardMessage {
  readonly data?: unknown;
  readonly source?: Elsewhere | Island;
}

/**
 * The island, the frame's parent: what the frame posts to it, in order.
 */
interface Island {
  readonly posted: FrameToPage[];
  readonly postMessage: (message: FrameToPage) => void;
}

/**
 * An uncaught error as the frame's window's `error` listener is handed it: its message, and the
 * file, line and column it was thrown at, unmasked.
 */
interface ThrownEvent {
  readonly colno: number;
  readonly filename: string;
  readonly lineno: number;
  readonly currentTarget: object;
  readonly message: string;
  readonly target: object;
}

/**
 * The file every uncaught error a case throws is thrown in.
 */
const thrower = "https://frame.example/modules/thrower.js";

/**
 * An element's own style as the frame writes it, each declaration it sets on the element, which
 * the test's document takes and lays out nothing by.
 */
interface OwnStyle {
  readonly setProperty: (property: string, value: string, priority: string) => void;
}

/**
 * Give an element's own style, which takes every declaration and lays out nothing by it.
 *
 * @returns The style.
 */
const ownStyle = (): OwnStyle => ({ setProperty: () => {} });

/**
 * Give an element's own style that notes each declaration set on it, as `<element> <property>:
 * <value> !<priority>`, in the order set.
 *
 * @param element The element's name in the notes.
 * @param declared Where the notes go.
 * @returns The style.
 */
const notedStyle = (element: string, declared: string[]): OwnStyle => ({
  setProperty: (property, value, priority) => {
    declared.push(`${element} ${property}: ${value} !${priority}`);
  },
});

/**
 * An element of the test's document: the listeners the frame adds to it, by type, and the
 * elements appended to it; its box's bottom, at the document's top, and its scroll offset, none;
 * every other member the frame writes or calls does nothing.
 */
interface LoaderElement {
  readonly addEventListener: (type: string, listener: () => void) => void;
  readonly append: (child: LoaderElement) => void;
  readonly appended: LoaderElement[];
  readonly dataset: Record<string, string>;
  readonly getBoundingClientRect: () => { readonly bottom: number };
  readonly innerHTML: string;
  readonly listeners: Map<string, () => void>;
  readonly scrollTop: number;
  readonly src: string;
  readonly style: OwnStyle;
}

/**
 * The frame's window as the test holds it: where the frame writes its loader's `define`.
 */
interface LoaderWindow {
  readonly define?: (...given: readonly unknown[]) => void;
}

/**
 * A test's document as a script's run sets it: the script element running, none between runs.
 */
interface ScriptedDocument<Script> {
  currentScript: Script | null;
}

/**
 * A timer the frame armed through the test's own `setTimeout`: the delay it was handed, and what it
 * runs once that delay has passed.
 */
interface Armed {
  readonly delay: number;
  readonly later: () => void;
}

/**
 * A booted frame: the timers it armed, in order, and the ids of those it cleared, each timer's id
 * its place among them from 1; the island it posts to; its document; its document's head, whose
 * children are the scripts it appends in order; its window; and a way to report an uncaught error
 * to the window's `error` listener.
 */
interface LoaderFrame {
  readonly armed: readonly Armed[];
  readonly cleared: ReadonlySet<number>;
  readonly document: ScriptedDocument<LoaderElement>;
  readonly head: LoaderElement;
  readonly island: Island;
  readonly thrown: (message: string, file: string) => void;
  readonly window: LoaderWindow;
}

/**
 * A `ResizeObserver` the frame constructs, which only notes what it is asked to observe.
 */
class NotedObserver {
  readonly observed: Element[] = [];

  observe(target: Element): void {
    this.observed.push(target);
  }
}

/**
 * A pointer event the boot makes in a run, as the DOM's `PointerEvent` makes one: its type and the
 * fields of its init the boot gives.
 */
class RunPointerEvent {
  readonly button: number;
  readonly clientX: number;
  readonly clientY: number;
  readonly pointerId: number;
  readonly type: string;

  constructor(
    type: string,
    init: {
      readonly button: number;
      readonly clientX: number;
      readonly clientY: number;
      readonly pointerId: number;
    },
  ) {
    this.type = type;
    this.button = init.button;
    this.clientX = init.clientX;
    this.clientY = init.clientY;
    this.pointerId = init.pointerId;
  }
}

/**
 * An element of a run that can hold a pointer's capture, as the DOM's `Element` holds one: the
 * pointers it holds, the events dispatched at it, and what dispatching one does to its capture.
 */
class RunCapturing {
  readonly captured = new Set<number>();
  readonly heard: RunPointerEvent[] = [];
  readonly releaseOnHeard: boolean;

  constructor(releaseOnHeard: boolean) {
    this.releaseOnHeard = releaseOnHeard;
  }

  dispatchEvent(event: RunPointerEvent): boolean {
    this.heard.push(event);

    if (this.releaseOnHeard) {
      this.captured.delete(event.pointerId);
    }

    return true;
  }

  hasPointerCapture(pointerId: number): boolean {
    return this.captured.has(pointerId);
  }

  releasePointerCapture(pointerId: number): void {
    this.captured.delete(pointerId);
  }
}

/**
 * An element of the test's document.
 *
 * @returns The element.
 */
const elementOf = (): LoaderElement => {
  const listeners = new Map<string, () => void>();
  const appended: LoaderElement[] = [];

  return {
    addEventListener: (type, listener) => {
      listeners.set(type, listener);
    },
    append: (child) => {
      appended.push(child);
    },
    appended,
    dataset: {},
    getBoundingClientRect: () => ({ bottom: 0 }),
    innerHTML: "",
    listeners,
    scrollTop: 0,
    src: "",
    style: ownStyle(),
  };
};

/**
 * Boot a frame in the test's document and hand it the island's `load` with routes and an entry.
 *
 * @param routes The routes, their locations and their fallbacks' waits.
 * @param entry The entry module's id, none where the PCI names none.
 * @returns The frame.
 */
const routedFrame = (routes: readonly PciFrameRoute[], entry: string | null): LoaderFrame => {
  const posted: FrameToPage[] = [];
  const island: Island = {
    postMessage: (message) => {
      posted.push(message);
    },
    posted,
  };
  const listeners = new Map<string, (event: IslandMessage | ThrownEvent) => void>();
  const head = elementOf();
  const frameWindow: LoaderWindow = {};
  const frameDocument: ScriptedDocument<LoaderElement> = { currentScript: null };
  const armed: Armed[] = [];
  const cleared = new Set<number>();

  vi.stubGlobal("setTimeout", (later: () => void, delay: number) => armed.push({ delay, later }));
  vi.stubGlobal("clearTimeout", (id: number | undefined) => {
    if (id !== undefined) {
      cleared.add(id);
    }
  });
  vi.stubGlobal("location", { hash: `#${nonce}` });
  vi.stubGlobal(
    "window",
    Object.assign(frameWindow, {
      addEventListener: (type: string, listener: (event: IslandMessage | ThrownEvent) => void) => {
        listeners.set(type, listener);
      },
      parent: island,
    }),
  );
  vi.stubGlobal(
    "document",
    Object.assign(frameDocument, {
      addEventListener: () => {},
      body: elementOf(),
      createElement: elementOf,
      documentElement: { dir: "", lang: "", scrollTop: 0, style: ownStyle() },
      fonts: [],
      getAnimations: () => [],
      head,
      title: "",
    }),
  );
  vi.stubGlobal("ResizeObserver", NotedObserver);
  vi.stubGlobal("MutationObserver", NotedObserver);
  vi.stubGlobal("Element", RunCapturing);
  vi.stubGlobal("PointerEvent", RunPointerEvent);
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: () => "" }));
  bootFrame(frameDigest);

  const loaded: PageLoad = {
    digest: frameDigest,
    dir: "ltr",
    kind: "load",
    lang: "en",
    markup: "",
    nonce,
    ratio: 1,
    routes,
    templates: [],
    title: "PCI",
  };

  listeners.get("message")?.({
    data: entry === null ? loaded : { ...loaded, entry },
    source: island,
  });

  return {
    armed,
    cleared,
    document: frameDocument,
    head,
    island,
    thrown: (message, file) => {
      listeners.get("error")?.({
        colno: 7,
        currentTarget: frameWindow,
        filename: file,
        lineno: 3,
        message,
        target: frameWindow,
      });
    },
    window: frameWindow,
  };
};

/**
 * Boot a frame in the test's document and hand it the island's `load` with one route, module
 * `a`, its entry.
 *
 * @param route The route, its locations and its fallback's wait.
 * @returns The frame.
 */
const loadingFrame = (route: Omit<PciFrameRoute, "id">): LoaderFrame =>
  routedFrame([{ id: "a", ...route }], "a");

/**
 * The scripts a frame has appended, by their URLs, in order.
 *
 * @param frame The frame.
 * @returns Their URLs.
 */
const scriptsOf = (frame: LoaderFrame): readonly string[] =>
  frame.head.appended.map(({ src }) => src);

/**
 * Fire an event the frame listens for on the script it appended at a place.
 *
 * @param frame The frame.
 * @param at The script's place among those appended.
 * @param type `load` or `error`.
 */
const fire = (frame: LoaderFrame, at: number, type: "error" | "load"): void => {
  frame.head.appended[at]?.listeners.get(type)?.();
};

/**
 * Run a script's text as the script the frame appended at a place runs it: the document's
 * `currentScript` is that script while it runs, and none after, as HTML has it.
 *
 * @param frame The frame.
 * @param at The script's place among those appended.
 * @param text What the script does as it runs.
 */
const runAs = (frame: LoaderFrame, at: number, text: () => void): void => {
  frame.document.currentScript = frame.head.appended[at] ?? null;
  text();
  frame.document.currentScript = null;
};

/**
 * Let the script at a place arrive: it runs, defining its module anonymously, then loads.
 *
 * @param frame The frame.
 * @param at The script's place among those appended.
 */
const arrive = (frame: LoaderFrame, at: number): void => {
  runAs(frame, at, () => {
    frame.window.define?.(() => ({}));
  });
  fire(frame, at, "load");
};

/**
 * A module's factory that registers with the bridge a PCI factory of a type, whose instances
 * answer an empty state and a response of 0.
 *
 * @param typeIdentifier The type.
 * @returns The module's factory.
 */
const registering =
  (typeIdentifier: string) =>
  (context: FixtureContext): void => {
    context.register({
      getInstance: () => ({ getResponse: () => ({ base: { integer: 0 } }), getState: () => "" }),
      typeIdentifier,
    });
  };

/**
 * Let the script at a place arrive: it runs, defining anonymously a module that registers a PCI
 * factory of a type, then loads.
 *
 * @param frame The frame.
 * @param at The script's place among those appended.
 * @param typeIdentifier The type its factory serves.
 */
const arriveRegistering = (frame: LoaderFrame, at: number, typeIdentifier: string): void => {
  runAs(frame, at, () => {
    frame.window.define?.(["qtiCustomInteractionContext"], registering(typeIdentifier));
  });
  fire(frame, at, "load");
};

/**
 * The type identifiers the frame told the island its modules registered, none where it told none.
 *
 * @param frame The frame.
 * @returns The identifiers, in the order registered.
 */
const typesIn = (frame: LoaderFrame): readonly string[] =>
  frame.island.posted.flatMap((message) =>
    message.kind === "registered" ? message.typeIdentifiers : [],
  );

/**
 * Whether the frame has told the island the load failed.
 *
 * @param frame The frame.
 * @returns Whether a `failed` is among what it posted.
 */
const failedIn = (frame: LoaderFrame): boolean =>
  frame.island.posted.some(({ kind }) => kind === "failed");

/**
 * The closed cause of each failure the frame has told the island, in order.
 *
 * @param frame The frame.
 * @returns The causes.
 */
const failuresIn = (frame: LoaderFrame): readonly FrameFailure[] =>
  frame.island.posted.flatMap((message) => (message.kind === "failed" ? [message.failure] : []));

/**
 * Whether the frame has told the island its modules registered, so the route loaded.
 *
 * @param frame The frame.
 * @returns Whether a `registered` is among what it posted.
 */
const registeredIn = (frame: LoaderFrame): boolean =>
  frame.island.posted.some(({ kind }) => kind === "registered");

/**
 * The primary location every case's route has.
 */
const primary = "https://frame.example/modules/a.js";

/**
 * The fallback location of every case's route that has one.
 */
const fallbackAt = "https://frame.example/modules/fallback/a.js";

/**
 * The one location of a second route, `b`, where a case loads two.
 */
const secondAt = "https://frame.example/modules/b.js";

/**
 * The two routes of RED i4's late primary: `a`, whose primary waits a second before its fallback,
 * and `b`, which loads after it.
 */
const twoRoutes: readonly PciFrameRoute[] = [
  { fallback: { location: fallbackAt, primaryWaitSeconds: 1 }, id: "a", primary },
  { id: "b", primary: secondAt },
];

/**
 * What the frame tells the island of an anonymous `define` that no module script of the frame's
 * runs.
 */
const unnamedDefine: FrameFailure = { cause: "anonymous-define" };

/**
 * Run out every timer the frame armed and has not cleared, in the order it armed them, as a clock
 * past all their delays would.
 *
 * @param frame The frame.
 */
const runOut = (frame: LoaderFrame): void => {
  for (const [at, { later }] of frame.armed.entries()) {
    if (!frame.cleared.has(at + 1)) {
      later();
    }
  }
};

/**
 * Boot a frame with RED i4's two routes and let route `a`'s primary run out its wait of a second,
 * the one timer it armed, its fallback arrive with `a`'s module, and route `b` start loading.
 *
 * @returns The frame, `b`'s script appended and not yet run.
 */
const lateAfterFallback = async (): Promise<LoaderFrame> => {
  const frame = routedFrame(twoRoutes, null);

  assert.deepStrictEqual(
    frame.armed.map(({ delay }) => delay),
    [1000],
    "one timer, of `a`'s primary's wait",
  );
  runOut(frame);
  await setImmediate();
  arriveRegistering(frame, 1, "urn:qti-pie:test:a");
  await setImmediate();

  return frame;
};

/**
 * Milliseconds in an eighth of a second: a wait of whole eighths is a double, and so are its
 * seconds, so the wait the frame is handed and the time it runs out are exact.
 */
const eighthMs = 125;

/**
 * The longest timer's delay in whole eighths of a second, rounded down.
 */
const longestEighths = Math.floor(longestTimerMs / eighthMs);

/**
 * Draw a wait of the wait box, in milliseconds: every wait of whole eighths of a second from 0 to
 * 2 seconds, within a second of the longest a timer holds on either side and within a quarter
 * second of 10^9 seconds; and every whole millisecond from the one below the longest to the one
 * above it, the bound itself.
 */
const waitMs: Gen<number> = oneOf([
  map(int(0, 16), (count) => count * eighthMs),
  map(int(longestEighths - 7, longestEighths + 8), (count) => count * eighthMs),
  int(longestTimerMs - 1, longestTimerMs + 1),
  map(int(8e9 - 2, 8e9 + 2), (count) => count * eighthMs),
]);

/**
 * How many waits {@link waitMs} draws.
 */
const WAITS = 17 + 16 + 3 + 5;

/**
 * A delay as HTML's `setTimeout` reads it, a WebIDL `long` (WebIDL section 3.2.4.7,
 * ConvertToInt): truncated toward zero, then taken modulo 2^32 into a 32-bit signed integer.
 *
 * @param delay The delay the frame handed the timer.
 * @returns The milliseconds a browser's timer waits.
 */
const asLong = (delay: number): number => {
  const truncated = BigInt(Math.trunc(delay));
  const wrapped = ((truncated % 2n ** 32n) + 2n ** 32n) % 2n ** 32n;

  return Number(wrapped >= 2n ** 31n ? wrapped - 2n ** 32n : wrapped);
};

/**
 * Whether a primary's wait limits it, as the sources say and never from the frame's code: the
 * implementation guide's `waitSeconds` of 0 is no timeout (section 3.7.12.2), and a wait past the
 * longest delay HTML's `setTimeout` holds, 2^31 - 1 ms as a WebIDL `long`, is longer than any
 * session, a stated wait never dropped (reading `pci-configuration-waits`), so neither is a limit.
 *
 * @param wait The wait, in milliseconds.
 * @returns Whether it is a limit.
 */
const limits = (wait: number): boolean => wait > 0 && wait <= longestTimerMs;

/**
 * Hold one wait of a primary with a fallback after it to {@link limits}. The frame boots under the
 * test's own `setTimeout`, so the case runs as a promise of its own, outside Effect's scheduler,
 * whose timers would join the frame's: it first waits a turn of the event loop, so the hang guard
 * the search arms as the case's promise starts to wait stands on the runtime's timer before the
 * frame boots, and the test's timer then sees the frame's alone; the case's caller restores the
 * globals once it settles. A wait that limits arms one timer whose delay, read as HTML reads it, is
 * the wait, the primary alone until it runs out and the fallback once it has, waited for on no
 * clock; a wait that does not arms none, the primary waited for however long it takes. Either way
 * the load is never failed, and the script waited for registers its module once it arrives.
 *
 * @param wait The wait, in milliseconds.
 * @returns Whether the wait is a limit, which the case notes.
 */
const fallsBackAtItsWait = async (wait: number): Promise<"a limit" | "no limit"> => {
  await setImmediate();

  const limit = limits(wait);
  const frame = loadingFrame({
    fallback: { location: fallbackAt, primaryWaitSeconds: wait / 1000 },
    primary,
  });

  assert.deepStrictEqual(
    scriptsOf(frame),
    [primary],
    `the primary alone, until its wait of ${String(wait)} ms runs out`,
  );
  assert.deepStrictEqual(
    frame.armed.map(({ delay }) => asLong(delay)),
    limit ? [wait] : [],
    `the timers a browser would wait out, for ${String(wait)} ms`,
  );
  runOut(frame);
  await setImmediate();
  assert.deepStrictEqual(
    scriptsOf(frame),
    limit ? [primary, fallbackAt] : [primary],
    `the fallback once a wait of ${String(wait)} ms that limits runs out, else the primary alone`,
  );
  assert.strictEqual(
    frame.armed.length,
    limit ? 1 : 0,
    "no timer was armed beside the primary's, so nothing cuts the fallback's wait short",
  );
  assert.isFalse(failedIn(frame), "no clock failed the load");
  arrive(frame, limit ? 1 : 0);
  await setImmediate();
  assert.isTrue(registeredIn(frame), "it loaded when the script it waited for arrived");
  assert.isFalse(failedIn(frame), "and never failed");

  return limit ? "a limit" : "no limit";
};

/**
 * The events the browser fires, trusted, only for the child's own action: a pointer's, a key's, a
 * touch's and a wheel's; `click`, which a screen reader's double tap and switch access send with no
 * pointer event; and `beforeinput`, which dictation, voice control, an IME's committed text and
 * autofill send with no key event. The frame's whole roster of what counts as the child's presence.
 *
 * @see https://www.w3.org/TR/pointerevents3/#pointer-event-types
 * @see https://www.w3.org/TR/uievents/#events-keyboard-types
 * @see https://www.w3.org/TR/touch-events/#list-of-touchevent-types
 * @see https://www.w3.org/TR/uievents/#events-wheelevents
 * @see https://w3c.github.io/input-events/#event-type-beforeinput
 */
const deviceInput = [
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
 * The events a document's own layout fires as trusted, whatever moved it: a scroll and a resize,
 * as a frame settling its height fires them.
 *
 * @see https://drafts.csswg.org/cssom-view/#scrolling-events
 * @see https://drafts.csswg.org/cssom-view/#resizing-viewports
 */
const layoutEvents = ["scroll", "resize"] as const;

/**
 * The events a script may make the browser fire as trusted: `input`, which `execCommand` fires with
 * no `beforeinput` before it.
 */
const scriptableInput = ["input"] as const;

describe("a PCI frame's wait for a module script", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads a primary with no fallback whenever its script arrives: no timer is armed to cut its wait short", async () => {
    const frame = loadingFrame({ primary });

    assert.deepStrictEqual(frame.armed, [], "no timer was armed");
    assert.deepStrictEqual(scriptsOf(frame), [primary], "nothing else was tried");
    arrive(frame, 0);
    await setImmediate();
    assert.isTrue(registeredIn(frame), "it loaded when its script arrived");
    assert.isFalse(failedIn(frame), "and never failed");
  });

  it.effect(
    `falls back once a primary's wait a timer holds runs out, and waits on no clock for 0, a longer wait or the fallback, over every wait of whole eighths of a second near 0, the longest timer and 10^9 seconds, and every millisecond at the longest timer's: ${String(WAITS)} waits`,
    (ctx) =>
      Effect.andThen(
        boxHolds(waitMs, WAITS),
        searched(
          ctx,
          exhaust(
            {
              box: "a primary with a fallback after it, its wait every wait of whole eighths of a second from 0 to 2 seconds, within a second of 2^31 - 1 ms on either side and within a quarter second of 10^9 seconds, and 2^31 - 1 ms and the milliseconds beside it",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<"a limit" | "no limit">(["a limit", "no limit"]),
              generator: waitMs,
              literal: (wait) => `${String(wait)} ms`,
              oracle: {
                kind: "specification",
                name: "reading `pci-wait-before-fallback`, a timeout meaning only that the fallback loads, the fallback waited for however long it takes; the implementation guide's waitSeconds (section 3.7.12.2: 0 is no timeout); and HTML's setTimeout, whose delay is a WebIDL long of milliseconds, so a wait past 2^31 - 1 ms no timer holds and is no limit (reading `pci-configuration-waits`), as limits transcribes them",
              },
              suite: "plate/pci-frame/wait",
            },
            (wait, c) =>
              Effect.map(
                Effect.promise(() =>
                  fallsBackAtItsWait(wait).finally(() => {
                    vi.unstubAllGlobals();
                  }),
                ),
                (reached) => {
                  c.note(reached);
                },
              ),
          ),
        ),
      ),
  );

  it("fails a primary with no fallback as soon as its script loads defining no module", async () => {
    const frame = loadingFrame({ primary });

    fire(frame, 0, "load");
    await setImmediate();
    assert.isTrue(failedIn(frame), "failed once its script had run");
  });

  it("refuses a module its script defines only in a task after its load, and answers the load once, the define after it answering nothing", async () => {
    const frame = loadingFrame({ primary });

    fire(frame, 0, "load");
    await setImmediate();
    frame.window.define?.(() => ({}));
    runOut(frame);
    await setImmediate();
    assert.deepStrictEqual(
      failuresIn(frame),
      [{ cause: "undefined-module", module: "a", url: primary }],
      "refused at its script's load; the define that came after, which no script runs, answers nothing again",
    );
    assert.isFalse(registeredIn(frame), "the define that came after registers nothing");
  });

  it("falls back as soon as a primary's script loads defining no module, and fails when the fallback's does too", async () => {
    const frame = loadingFrame({
      fallback: { location: fallbackAt, primaryWaitSeconds: 30 },
      primary,
    });

    fire(frame, 0, "load");
    await setImmediate();
    assert.deepStrictEqual(
      scriptsOf(frame),
      [primary, fallbackAt],
      "the fallback, before the wait ran out",
    );
    assert.isTrue(frame.cleared.has(1), "the primary's wait cleared once its script had run");
    assert.isFalse(failedIn(frame), "not yet failed");
    fire(frame, 1, "load");
    await setImmediate();
    assert.isTrue(failedIn(frame), "failed once the fallback's script had run");
  });

  it("falls back at once when a primary's script does not load, and fails when the fallback's does not", async () => {
    const frame = loadingFrame({
      fallback: { location: fallbackAt, primaryWaitSeconds: 30 },
      primary,
    });

    fire(frame, 0, "error");
    await setImmediate();
    assert.deepStrictEqual(
      scriptsOf(frame),
      [primary, fallbackAt],
      "the fallback, before the wait ran out",
    );
    assert.isTrue(frame.cleared.has(1), "the primary's wait cleared once its script failed");
    assert.isFalse(failedIn(frame), "not yet failed");
    fire(frame, 1, "error");
    await setImmediate();
    assert.isTrue(failedIn(frame), "failed once the fallback did not load");
  });

  it("names the primary's run-out wait beside the fallback's failure when both fail", async () => {
    const frame = loadingFrame({
      fallback: { location: fallbackAt, primaryWaitSeconds: 1 },
      primary,
    });

    assert.deepStrictEqual(
      frame.armed.map(({ delay }) => delay),
      [1000],
      "one timer, of the primary's wait",
    );
    runOut(frame);
    await setImmediate();
    assert.deepStrictEqual(
      scriptsOf(frame),
      [primary, fallbackAt],
      "the fallback, once the wait ran out",
    );
    fire(frame, 1, "error");
    await setImmediate();
    assert.deepStrictEqual(
      failuresIn(frame),
      [
        {
          cause: "load",
          module: "a",
          primary: { cause: "timeout", module: "a", url: primary, waitSeconds: 1 },
          url: fallbackAt,
        },
      ],
      "one failure, the fallback's cause with the primary's beside it",
    );
  });

  it("loads a fallback alone at once, with no clock", async () => {
    const frame = loadingFrame({ fallback: { location: fallbackAt, primaryWaitSeconds: 1 } });

    assert.deepStrictEqual(scriptsOf(frame), [fallbackAt], "the fallback at once");
    assert.deepStrictEqual(frame.armed, [], "no timer was armed");
    arrive(frame, 0);
    await setImmediate();
    assert.isTrue(registeredIn(frame), "it loaded when its script arrived");
  });

  it("gives the route loading after a late primary none of that primary's module: RED i4's late primary, which defines while the next route loads", async () => {
    const frame = await lateAfterFallback();

    assert.deepStrictEqual(
      scriptsOf(frame),
      [primary, fallbackAt, secondAt],
      "`a`'s fallback, once its primary's wait ran out, then `b`",
    );
    runAs(frame, 0, () => {
      frame.window.define?.(() => ({}));
    });
    fire(frame, 0, "load");
    fire(frame, 2, "load");
    await setImmediate();
    assert.deepStrictEqual(
      failuresIn(frame),
      [{ cause: "undefined-module", module: "b", url: secondAt }],
      "`b`'s own script defined nothing, so `b` fails by name: the late primary's module is `a`'s, set aside as its wait ran out, and never stands under `b`",
    );
    assert.isFalse(registeredIn(frame), "nothing registered");
  });

  it("keeps each route's module its own where a late primary defines before the next route's script runs", async () => {
    const frame = await lateAfterFallback();

    runAs(frame, 0, () => {
      frame.window.define?.(["qtiCustomInteractionContext"], registering("urn:qti-pie:test:late"));
    });
    arriveRegistering(frame, 2, "urn:qti-pie:test:b");
    await setImmediate();
    assert.deepStrictEqual(
      typesIn(frame),
      ["urn:qti-pie:test:a", "urn:qti-pie:test:b"],
      "`a` is its fallback's module and `b` its own: the late primary's, which ran out its wait, replaces neither",
    );
    assert.isFalse(failedIn(frame), "and nothing failed");
  });

  it("sets aside a late primary's uncaught error while the next route loads", async () => {
    const frame = await lateAfterFallback();

    runAs(frame, 0, () => {
      frame.thrown("thrown by the late primary", thrower);
    });
    arriveRegistering(frame, 2, "urn:qti-pie:test:b");
    await setImmediate();
    assert.isFalse(failedIn(frame), "`b` is not failed by an error of `a`'s primary's script");
    assert.deepStrictEqual(typesIn(frame), ["urn:qti-pie:test:a", "urn:qti-pie:test:b"]);
  });

  it("fails a location whose script throws as it runs, so its fallback loads at once", async () => {
    const frame = loadingFrame({
      fallback: { location: fallbackAt, primaryWaitSeconds: 30 },
      primary,
    });

    runAs(frame, 0, () => {
      frame.thrown("thrown as it ran", thrower);
    });
    await setImmediate();
    assert.deepStrictEqual(
      scriptsOf(frame),
      [primary, fallbackAt],
      "the fallback, before the wait ran out",
    );
    assert.isTrue(frame.cleared.has(1), "the primary's wait cleared once its script threw");
    arrive(frame, 1);
    await setImmediate();
    assert.isTrue(registeredIn(frame), "it loaded from the fallback");
    assert.isFalse(failedIn(frame), "and never failed");
  });

  it("names a location's throw by its message, file and line, and one the browser masked, with no file, as masked, never as a throw", async () => {
    const frame = loadingFrame({
      fallback: { location: fallbackAt, primaryWaitSeconds: 30 },
      primary,
    });

    runAs(frame, 0, () => {
      frame.thrown("thrown as it ran", thrower);
    });
    await setImmediate();
    runAs(frame, 1, () => {
      frame.thrown("Script error.", "");
    });
    await setImmediate();
    frame.thrown("Script error.", "");
    assert.deepStrictEqual(
      failuresIn(frame),
      [
        {
          cause: "masked",
          module: "a",
          primary: {
            cause: "threw",
            column: 7,
            line: 3,
            message: "thrown as it ran",
            module: "a",
            url: thrower,
          },
          url: fallbackAt,
        },
      ],
      "the route fails as its fallback's masked error, the primary's throw beside it with its file, line and column; a masked error no script of the frame's runs after the load is answered answers nothing again",
    );
  });

  it("fails the load, by the first one's name, for an anonymous define or an uncaught error that no script of the frame's runs before it answers, and leaves the route loading its own", async () => {
    const frame = loadingFrame({
      fallback: { location: fallbackAt, primaryWaitSeconds: 30 },
      primary,
    });

    frame.window.define?.(() => ({}));
    frame.thrown("thrown in a timer", thrower);
    await setImmediate();
    assert.deepStrictEqual(failuresIn(frame), [], "no answer before the route has loaded");
    assert.deepStrictEqual(
      scriptsOf(frame),
      [primary],
      "and neither is the primary's: no fallback",
    );
    arriveRegistering(frame, 0, "urn:qti-pie:test:a");
    await setImmediate();
    assert.deepStrictEqual(
      { failures: failuresIn(frame), types: typesIn(frame) },
      { failures: [unnamedDefine], types: [] },
      "the answer is the failure the first of them names, once, and no registration after it",
    );
  });
});

/**
 * A window other than the island: what is posted to it, in order.
 */
interface Elsewhere {
  readonly posted: FrameToPage[];
  readonly postMessage: (message: FrameToPage) => void;
}

/**
 * The response the fixture PCI gives, in the Appendix C JSON binding.
 */
interface FixtureResponse {
  readonly base: { readonly integer: number };
}

/**
 * The fixture PCI's object: the two readers the frame calls.
 */
interface FixtureInstance {
  readonly getResponse: () => FixtureResponse;
  readonly getState: () => string;
}

/**
 * What of the configuration the frame hands it the fixture PCI reads: the bridge's `onready`.
 */
interface FixtureConfiguration {
  readonly onready: (instance: FixtureInstance, state: string) => void;
}

/**
 * The fixture PCI's factory, as it registers it with the bridge.
 */
interface FixtureFactory {
  readonly getInstance: (dom: HTMLElement, configuration: FixtureConfiguration) => FixtureInstance;
  readonly typeIdentifier: string;
}

/**
 * The bridge, as the fixture PCI's module reads it: `register`.
 */
interface FixtureContext {
  readonly register: (factory: FixtureFactory) => void;
}

/**
 * The frame's AMD `define`, as the fixture PCI's module calls it: its dependencies, and a factory
 * that takes the bridge.
 */
type FixtureDefine = (
  dependencies: readonly string[],
  factory: (context: FixtureContext) => void,
) => void;

/**
 * The frame's window in the test's document: the listeners the frame adds, `define` once the frame
 * installs it, and `parent`, which a PCI can put its own window in place of.
 */
interface FrameWindow {
  readonly addEventListener: (type: string, listener: (message: HeardMessage) => void) => void;
  define?: FixtureDefine;
  parent: Elsewhere | Island;
}

/**
 * A running animation of the test's document, as `getAnimations` answers it: a CSS transition,
 * which has a property it transitions, or a CSS animation, which has a name; its play state; and
 * its `finished`, which settles when the test ends it.
 */
interface RunAnimation {
  readonly animationName?: string;
  readonly end: () => void;
  readonly finished: Promise<unknown>;
  readonly playState: string;
  readonly transitionProperty?: string;
}

/**
 * A CSS transition of a property, running: its `finished` settles at its `end`.
 *
 * @param transitionProperty The property it transitions.
 * @returns The transition.
 */
const runningOn = (transitionProperty: string): RunAnimation => {
  const { settle, settled } = stubPromise();

  return {
    end: settle,
    finished: settled,
    playState: "running",
    transitionProperty,
  };
};

/**
 * A CSS animation of a name, running, as an infinite one runs: its `finished` settles only at its
 * `end`.
 *
 * @param animationName Its name.
 * @returns The animation.
 */
const spinningOn = (animationName: string): RunAnimation => {
  const { settle, settled } = stubPromise();

  return {
    animationName,
    end: settle,
    finished: settled,
    playState: "running",
  };
};

/**
 * End every transition that runs: each finishes, and runs no more.
 *
 * @param animations The document's running animations.
 */
const endAll = (animations: RunAnimation[]): void => {
  for (const each of animations.splice(0)) {
    each.end();
  }
};

/**
 * An element the frame makes, with the listeners it adds to it by event type.
 */
interface Made {
  readonly listeners: Map<string, (event: Event) => void>;
}

/**
 * Wait until the frame has posted a message of a kind, a turn of the event loop at a time, each
 * turn running whatever work of the frame's is due: its promises' reactions and every task queued.
 * The frame's timers, its loads and the island's messages come only as the test gives them, so a
 * turn that posts nothing leaves the frame quiet, with nothing of its own left to do, and the
 * message unposted then never comes: the wait fails, naming it and what the frame did post, where
 * an unbounded wait would hang (a member the floor lacks reached in a load, 2026-11-28).
 *
 * @param island The island the frame posts to.
 * @param kind The message's kind.
 * @returns Once it is posted.
 */
const postedBy = async (island: Island, kind: FrameToPage["kind"]): Promise<void> => {
  const before = island.posted.length;

  if (island.posted.some((message) => message.kind === kind)) {
    return;
  }

  await setImmediate();

  if (island.posted.length === before) {
    assert.fail(
      `The frame went quiet without posting \`${kind}\`; it posted ${island.posted.map((message) => message.kind).join(", ") || "nothing"}.`,
    );
  }

  await postedBy(island, kind);
};

/**
 * A frame booted in the test's document under an island: the island and what it was posted (a test
 * waits for a message only through {@link postedBy}), the frame's window, the elements the frame
 * made in order, and a way to post the frame a message from a window, the island or another,
 * through the frame's own `message` listener, and one from the island of a shape the protocol
 * refuses; and the frame's other inputs: its `resize`, its timers run, three rounds of them or one,
 * a mutation of its document, a content event at its document, the document's running animations,
 * the island's acknowledgment of a height the frame posted, with the frame element's height the
 * island measured and its device pixel ratio, and its word that the post settled there, a script's
 * run as an element the frame made, and a script's `document.open()`, which erases every listener
 * of the window's and the document's and puts a root of its own in the old one's place, whose
 * declarations are noted as the `opened root`'s. And what the frame declared, in order: each
 * declaration it set on the wrapper, the body or the root (`notedStyle`), and each time it took
 * back its mutation observer's records, as `mutations taken`; and the listeners the window and the
 * document have, by type, the document's with how many of each.
 */
interface Booted {
  readonly animations: RunAnimation[];
  readonly declared: readonly string[];
  readonly fontJoined: () => void;
  readonly fontLoaded: () => Promise<void>;
  readonly island: Island;
  readonly landed: (pixels: number, from: number, rect: number, ratio: number) => void;
  readonly later: () => void;
  readonly listening: () => readonly string[];
  readonly made: readonly Made[];
  readonly mutated: () => void;
  readonly opened: () => void;
  readonly ran: (at: number, text: () => void) => void;
  readonly receive: (message: PageMessage, source: Elsewhere | Island) => void;
  readonly refused: (data: Omit<PageLanded, "from"> | Omit<PageLoad, "ratio">) => void;
  readonly resized: () => void;
  readonly signalled: (type: string) => void;
  readonly step: () => void;
  readonly window: FrameWindow;
}

/**
 * A web font face of the test's document, served late, as Safari 18 has it: the document's font
 * set fires no event (WebKit bug 304091), so the face's own `loaded` is all that says it loaded.
 * It joins the set when the test says, as a PCI's `@font-face` does with the sheet that holds it.
 */
interface LateFace {
  readonly loaded: Promise<null>;
  status: string;
}

/**
 * Make an element of the test's document that keeps the listeners the frame adds to it.
 *
 * @param made The elements made so far, which it joins.
 * @returns The element.
 */
const keptElement = (made: Made[]) => {
  const listeners = new Map<string, (event: Event) => void>();
  const element = {
    addEventListener: (type: string, listener: (event: Event) => void) => {
      listeners.set(type, listener);
    },
    append: () => {},
    dataset: {},
    innerHTML: "",
    listeners,
    style: ownStyle(),
  };

  made.push(element);

  return element;
};

/**
 * The test document's element, as the frame reads and sets it: its direction and language; its
 * data states, none of which the tests' pages set, though a PCI's may; and its scroll offset, none.
 */
interface Root {
  readonly dataset: { grown?: string; lowered?: string };
  dir: string;
  lang: string;
  readonly scrollTop: number;
  readonly style: OwnStyle;
}

/**
 * A `ResizeObserver` the frame constructs, given the frame's callback.
 */
type ObserverClass = new (callback: (entries: readonly ResizeObserverEntry[]) => void) => {
  readonly observe: (target: Element, ...options: readonly ResizeObserverOptions[]) => void;
};

/**
 * Give the test document's element when no layout matters.
 *
 * @returns The element.
 */
const plainRoot = (): Root => ({ dataset: {}, dir: "", lang: "", scrollTop: 0, style: ownStyle() });

/**
 * What `getComputedStyle` answers for the root or the body of the test's document: any property's
 * value by name, empty for one the test lays out none of, as an engine answers for a property it
 * does not compute.
 */
type ComputedOf = (element: object) => {
  readonly getPropertyValue: (property: string) => string;
};

/**
 * What `getComputedStyle` answers where no case lays out a property: nothing, for every element,
 * so the frame reads no margin below the body.
 *
 * @returns The answer.
 */
const unstyled: ComputedOf = () => ({ getPropertyValue: () => "" });

/**
 * The test's document as the frame measures it: its element; the bottom of the body's box, in CSS
 * pixels from the document's top; and what `getComputedStyle` answers for the element and the
 * body.
 */
interface Page {
  readonly bottom: () => number;
  readonly computed: ComputedOf;
  readonly root: Root;
}

/**
 * Give the test's document when no layout matters: a plain element, a body of no height at its
 * top, and nothing laid out.
 *
 * @returns The document.
 */
const plainPage = (): Page => ({ bottom: () => 0, computed: unstyled, root: plainRoot() });

/**
 * A media query of the kinds the boot asks: a range of `height` in pixels or of `resolution` in
 * dots per pixel.
 */
const mediaQuery = regex(
  "^\\((?<range>min-|max-)?(?<feature>height|resolution): (?<value>[\\d.e+-]+)(?:px|dppx)\\)$",
  "u",
);

/**
 * How far past its value a media query of a length matches, 1/64 px, Chrome's layout unit
 * (`car-i7/probe/mq-epsilon.log` in the lane's directory: a viewport of 300 px matches
 * `(min-height: 300.015625px)` and `(max-height: 299.984375px)`); one of a resolution has none.
 */
const mediaSlack = { height: 1 / 64, resolution: 0 } as const;

/**
 * How each range of a media feature compares the value a viewport has with the one a query names,
 * within a slack (`mediaSlack`).
 */
const mediaRanges: ReadonlyMap<string, (actual: number, named: number, slack: number) => boolean> =
  new Map([
    ["", (actual: number, named: number, slack: number) => Math.abs(actual - named) <= slack],
    ["max-", (actual: number, named: number, slack: number) => actual <= named + slack],
    ["min-", (actual: number, named: number, slack: number) => actual >= named - slack],
  ]);

/**
 * Answer a media query of the kinds the boot asks, as a browser answers it: `height`,
 * `min-height` and `max-height` in pixels against the viewport's height, and `resolution` and its
 * ranges in dots per pixel against the viewport's resolution, each feature of a query joined by
 * `and`; any other query matches nothing.
 *
 * @param query The query.
 * @param viewport The viewport's height, in CSS pixels.
 * @param resolution The viewport's resolution, its zoom times its device's pixel ratio.
 * @returns Whether it matches.
 */
const mediaMatches = (query: string, viewport: number, resolution: number): boolean =>
  query.split(" and ").every((feature) => {
    const asked = mediaQuery.exec(feature)?.groups;
    const compare = mediaRanges.get(asked?.range ?? "");

    return (
      asked !== undefined &&
      compare !== undefined &&
      (asked.feature === "height"
        ? compare(viewport, Number(asked.value), mediaSlack.height)
        : compare(resolution, Number(asked.value), mediaSlack.resolution))
    );
  });

/**
 * Boot a frame in the test's document under an island. The body's box's bottom is the page's.
 *
 * @param page The document, as the frame measures it.
 * @param observer The `ResizeObserver` the frame constructs.
 * @param viewportHeight The frame's viewport's height now, which `matchMedia` answers by.
 * @param resolution The frame's resolution now, its zoom times its device's pixel ratio, which
 *   `matchMedia` answers by.
 * @returns The frame, booted.
 */
const booted = (
  page: Page,
  observer: ObserverClass,
  viewportHeight: () => number,
  resolution: () => number,
): Booted => {
  const posted: FrameToPage[] = [];
  const island: Island = {
    postMessage: (message) => {
      posted.push(message);
    },
    posted,
  };
  const made: Made[] = [];
  const listeners = new Map<string, (message: HeardMessage) => void>();
  const onDocument = new Map<string, (() => void)[]>();
  const mutations: (() => void)[] = [];
  const timers: (() => void)[] = [];
  const animations: RunAnimation[] = [];
  const font = stubPromise();
  const lateFace: LateFace = { loaded: font.settled, status: "loading" };
  const faces: LateFace[] = [];
  const frameWindow: FrameWindow = {
    addEventListener: (type, listener) => {
      listeners.set(type, listener);
    },
    parent: island,
  };

  const frameDocument: ScriptedDocument<Made> = { currentScript: null };
  const declared: string[] = [];
  const wrapper = {
    append: () => {},
    dataset: {},
    getBoundingClientRect: () => ({ bottom: 0 }),
    style: notedStyle("wrapper", declared),
  };
  let wrapperMade = false;

  vi.stubGlobal("location", { hash: `#${nonce}` });
  vi.stubGlobal("window", frameWindow);
  vi.stubGlobal(
    "document",
    Object.assign(frameDocument, {
      addEventListener: (type: string, listener: () => void) => {
        onDocument.set(type, [...(onDocument.get(type) ?? []), listener]);
      },
      body: {
        ...elementOf(),
        getBoundingClientRect: () => ({ bottom: page.bottom() }),
        scrollTop: 0,
        style: notedStyle("body", declared),
      },
      createElement: (tag: string) => {
        if (tag === "div" && !wrapperMade) {
          wrapperMade = true;

          return wrapper;
        }

        return keptElement(made);
      },
      documentElement: Object.assign(page.root, { style: notedStyle("root", declared) }),
      fonts: faces,
      getAnimations: () => animations,
      head: elementOf(),
      title: "",
    }),
  );
  vi.stubGlobal("ResizeObserver", observer);
  vi.stubGlobal("Element", RunCapturing);
  vi.stubGlobal("PointerEvent", RunPointerEvent);
  vi.stubGlobal("getComputedStyle", page.computed);
  vi.stubGlobal(
    "MutationObserver",
    class {
      readonly observed: Document[] = [];

      constructor(report: (records: readonly MutationRecord[]) => void) {
        mutations.push(() => {
          report([]);
        });
      }

      observe(target: Document): void {
        this.observed.push(target);
      }

      takeRecords(): readonly MutationRecord[] {
        declared.push("mutations taken");

        return [];
      }
    },
  );
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: mediaMatches(query, viewportHeight(), resolution()),
  }));
  vi.stubGlobal("setTimeout", (later: () => void) => timers.push(later));
  vi.stubGlobal("requestAnimationFrame", (rendered: () => void) => {
    rendered();
  });
  bootFrame(frameDigest);

  return {
    animations,
    declared,
    fontJoined: () => {
      faces.push(lateFace);
    },
    fontLoaded: async () => {
      lateFace.status = "loaded";
      font.settle();
      await font.settled;
    },
    island,
    landed: (pixels, from, rect, ratio) => {
      listeners.get("message")?.({
        data: { from, height: rect, kind: "landed", nonce, pixels, ratio },
        source: island,
      });
      listeners.get("message")?.({
        data: { height: rect, kind: "settled", nonce, pixels },
        source: island,
      });
    },
    later: () => {
      for (const _ of [0, 1, 2]) {
        for (const timer of timers.splice(0)) {
          timer();
        }
      }
    },
    listening: () => [
      ...[...listeners.keys()].map((type) => `window ${type}`),
      ...[...onDocument].map(([type, added]) => `document ${type} ${added.length}`),
    ],
    made,
    mutated: () => {
      for (const report of mutations) {
        report();
      }
    },
    opened: () => {
      listeners.clear();
      onDocument.clear();
      Object.assign(frameDocument, {
        documentElement: Object.assign(plainRoot(), { style: notedStyle("opened root", declared) }),
      });

      for (const report of mutations) {
        report();
      }
    },
    ran: (at, text) => {
      frameDocument.currentScript = made[at] ?? null;
      text();
      frameDocument.currentScript = null;
    },
    receive: (message, source) => {
      listeners.get("message")?.({ data: message, source });
    },
    refused: (data) => {
      listeners.get("message")?.({ data, source: island });
    },
    resized: () => {
      listeners.get("resize")?.({});
    },
    signalled: (type) => {
      for (const listener of onDocument.get(type) ?? []) {
        listener();
      }
    },
    step: () => {
      for (const timer of timers.splice(0)) {
        timer();
      }
    },
    window: frameWindow,
  };
};

/**
 * The fixture PCI's module, as its script runs it: a PCI whose `getInstance` puts a window of its
 * own in place of `parent`, as a classic script's top-level `var parent = …` would, then tells the
 * bridge it is ready.
 *
 * @param fixture The PCI's frame, the window it puts in place of `parent`, its response and its
 *   type identifier.
 * @param fixture.elsewhere The window it puts in place of `parent`.
 * @param fixture.frame The frame it runs in.
 * @param fixture.response Its response.
 * @param fixture.typeIdentifier Its type identifier.
 * @returns The module's factory, which registers the PCI with the bridge.
 */
const parentTaking =
  (fixture: {
    readonly elsewhere: Elsewhere;
    readonly frame: Booted;
    readonly response: FixtureResponse;
    readonly typeIdentifier: string;
  }) =>
  (context: FixtureContext): void => {
    context.register({
      getInstance: (_dom, configuration) => {
        fixture.frame.window.parent = fixture.elsewhere;

        const instance: FixtureInstance = {
          getResponse: () => fixture.response,
          getState: () => "",
        };

        configuration.onready(instance, "");

        return instance;
      },
      typeIdentifier: fixture.typeIdentifier,
    });
  };

/**
 * The island's `load` for one route, `a`, a primary with no fallback, so waited for with no clock,
 * and no markup.
 */
const loadOfA: PageLoad = {
  digest: frameDigest,
  dir: "ltr",
  entry: "a",
  kind: "load",
  lang: "en",
  markup: "",
  nonce,
  ratio: 1,
  routes: [{ id: "a", primary: "modules/a.js" }],
  templates: [],
  title: "PCI",
};

/**
 * Give the island's choice of a factory, its configuration the plainest one.
 *
 * @param typeIdentifier The factory's type identifier.
 * @returns The island's `instantiate`.
 */
const instantiateOf = (typeIdentifier: string): PageMessage => ({
  configuration: {
    boundTo: {},
    contextVariables: {},
    properties: {},
    responseIdentifier: "RESPONSE",
    status: "interacting",
    templateVariables: {},
  },
  kind: "instantiate",
  nonce,
  state: undefined,
  typeIdentifier,
});

describe("a PCI that puts its own window in place of the frame's `parent`", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("still has every response relayed to the island, and the island's messages taken", async () => {
    const frame = booted(
      plainPage(),
      NotedObserver,
      () => 0,
      () => 1,
    );
    const elsewherePosted: FrameToPage[] = [];
    const elsewhere: Elsewhere = {
      postMessage: (message) => {
        elsewherePosted.push(message);
      },
      posted: elsewherePosted,
    };
    const response: FixtureResponse = { base: { integer: 1 } };
    const typeIdentifier = "urn:qti-pie:test:parent";

    frame.receive(loadOfA, frame.island);
    frame.ran(1, () => {
      frame.window.define?.(
        ["qtiCustomInteractionContext"],
        parentTaking({ elsewhere, frame, response, typeIdentifier }),
      );
    });
    frame.made[1]?.listeners.get("load")?.(new Event("load"));
    await postedBy(frame.island, "registered");
    frame.receive(instantiateOf(typeIdentifier), frame.island);
    frame.made[0]?.listeners.get("qti-interaction-changed")?.(
      new CustomEvent("qti-interaction-changed", { detail: { value: response } }),
    );
    frame.receive({ kind: "complete", nonce }, elsewhere);
    assert.deepStrictEqual(
      frame.island.posted.map(({ kind }) => kind),
      ["booted", "registered", "ready", "changed"],
      "a `complete` from the PCI's own window, the frame's `parent` now, is not the island's, and the frame does nothing for it",
    );
    frame.receive({ kind: "complete", nonce }, frame.island);

    assert.deepStrictEqual(
      frame.island.posted.map(({ kind }) => kind),
      ["booted", "registered", "ready", "changed", "completed"],
      "the island hears the PCI ready, its response, and its completion, which it asked for after the PCI took `parent`",
    );
    assert.deepStrictEqual(
      elsewhere.posted,
      [],
      "the PCI's own window hears nothing of the frame's",
    );
  });
});

describe("a PCI's script that opens the frame's document anew", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("finds every listener of the boot's added again, once, the new root holding the boot's declarations, and the island heard", () => {
    const frame = booted(
      plainPage(),
      NotedObserver,
      () => 0,
      () => 1,
    );
    const listening = frame.listening();
    const rootDeclared = frame.declared.filter((declared) => declared.startsWith("root "));

    frame.opened();
    assert.deepStrictEqual(
      frame.listening(),
      listening,
      "`document.open()` erased every listener of the window's and the document's, and the boot adds each again, once, as the root it put in place shows",
    );
    assert.deepStrictEqual(
      frame.declared.filter((declared) => declared.startsWith("opened root ")),
      rootDeclared.map((declared) => `opened ${declared}`),
      "the root `document.open()` put in the old one's place takes each declaration the old one took",
    );
    frame.receive({ kind: "complete", nonce }, frame.island);
    assert.deepStrictEqual(
      frame.island.posted.map(({ kind }) => kind),
      ["booted", "completed"],
      "the island's `complete`, sent after the document was opened anew, is heard, and completes the PCI",
    );
  });
});

/**
 * The attributes of the frame's window a script of the frame can put its own value in place of, so
 * that a read after the PCI's scripts have run gives the PCI's value, or that name another window:
 *
 * - HTML's `[Replaceable]` ones: `self`, `navigation`, the six bars (`locationbar`, `menubar`,
 *   `personalbar`, `scrollbars`, `statusbar`, `toolbar`), `frames`, `length`, `parent`,
 *   `clientInformation`, the obsolete `external`, and `WindowOrWorkerGlobalScope`'s `origin`;
 * - HTML's settable `name`, `status` and `opener`, and its unforgeable `top`, another window;
 * - The DOM Standard's `[Replaceable]` `event`;
 * - CSSOM View's fifteen `[Replaceable]` sizes and places.
 *
 * @source HTML's `Window` interface, its obsolete features' `partial interface Window` and the
 *   `WindowOrWorkerGlobalScope` mixin; the DOM Standard's `partial interface Window`; CSSOM View's
 *   `partial interface Window`.
 * @see https://html.spec.whatwg.org/multipage/nav-history-apis.html#the-window-object
 * @see https://html.spec.whatwg.org/multipage/obsolete.html#Window-partial
 * @see https://dom.spec.whatwg.org/#interface-window-extensions
 * @see https://drafts.csswg.org/cssom-view/#extensions-to-the-window-interface
 */
const replaceable: ReadonlySet<string> = new Set([
  "clientInformation",
  "devicePixelRatio",
  "event",
  "external",
  "frames",
  "innerHeight",
  "innerWidth",
  "length",
  "locationbar",
  "menubar",
  "name",
  "navigation",
  "opener",
  "origin",
  "outerHeight",
  "outerWidth",
  "pageXOffset",
  "pageYOffset",
  "parent",
  "personalbar",
  "screen",
  "screenLeft",
  "screenTop",
  "screenX",
  "screenY",
  "scrollbars",
  "scrollX",
  "scrollY",
  "self",
  "status",
  "statusbar",
  "toolbar",
  "top",
  "visualViewport",
]);

/**
 * The members that reach a window from something else: a window's own `window` and `globalThis`,
 * and a document's `defaultView`.
 */
const windowMembers: ReadonlySet<string> = new Set(["defaultView", "globalThis", "window"]);

/**
 * The names a script reaches its own window by.
 */
const windowNames: ReadonlySet<string> = new Set(["globalThis", "window"]);

/**
 * A scope of a parsed script: the names declared in it, the scope it stands in, and whether it is
 * a function's, which `var` declares into.
 */
interface Scope {
  readonly function: boolean;
  readonly names: Set<string>;
  readonly outer: Scope | null;
}

/**
 * A read the scan found, judged once every scope holds all its declarations: a bare name, or an
 * attribute of the window by one of its names, and whether it is `host`'s own declaration.
 */
interface Read {
  readonly attribute: string;
  readonly host: boolean;
  readonly object: string | null;
  readonly scope: Scope;
}

/**
 * Tell whether a name is declared in a scope or one it stands in.
 *
 * @param scope The scope.
 * @param name The name.
 * @returns Whether it is.
 */
const declaredIn = (scope: Scope | null, name: string): boolean =>
  scope !== null && (scope.names.has(name) || declaredIn(scope.outer, name));

/**
 * Give the scope a `var` declares into: the nearest function's.
 *
 * @param scope The scope it is written in.
 * @returns The function's scope.
 */
const functionOf = (scope: Scope): Scope =>
  scope.function || scope.outer === null ? scope : functionOf(scope.outer);

/**
 * Declare the names a binding pattern binds in a scope, and mark its own names, the bindings and
 * an object pattern's keys, as reading nothing.
 *
 * @param pattern The pattern: a name, an object or array pattern, a rest or a default.
 * @param scope The scope.
 * @param unread The names that read nothing, which it adds to.
 */
const declare = (
  pattern: BindingPattern | BindingRestElement | ParamPattern | null,
  scope: Scope,
  unread: WeakSet<Node>,
): void => {
  if (pattern === null) {
    return;
  }

  if (pattern.type === "Identifier") {
    scope.names.add(pattern.name);
    unread.add(pattern);

    return;
  }

  if (pattern.type === "AssignmentPattern") {
    declare(pattern.left, scope, unread);

    return;
  }

  if (pattern.type === "RestElement") {
    declare(pattern.argument, scope, unread);

    return;
  }

  if (pattern.type === "TSParameterProperty") {
    declare(pattern.parameter, scope, unread);

    return;
  }

  if (pattern.type === "ArrayPattern") {
    for (const element of pattern.elements) {
      declare(element, scope, unread);
    }

    return;
  }

  for (const property of pattern.properties) {
    if (property.type === "RestElement") {
      declare(property.argument, scope, unread);
    } else {
      unread.add(property.key);
      declare(property.value, scope, unread);
    }
  }
};

/**
 * Give the name a member's key writes: an identifier's, a string's, or a template's with no
 * substitution; `null` for any other computed key.
 *
 * @param member The member expression.
 * @returns The name.
 */
const memberNameOf = (member: MemberExpression): string | null => {
  const key = member.property;

  if (!member.computed) {
    return key.type === "Identifier" ? key.name : null;
  }

  if (key.type === "Literal") {
    return Predicate.isString(key.value) ? key.value : null;
  }

  return key.type === "TemplateLiteral" && key.expressions.length === 0
    ? (key.quasis[0]?.value.cooked ?? null)
    : null;
};

/**
 * Give the names an assignment's target assigns: a name, or each name of an array or object
 * pattern, with its defaults and rests.
 *
 * @param target The target.
 * @returns The names.
 */
const assignedNames = (target: Node | null): readonly string[] => {
  if (target?.type === "Identifier") {
    return [target.name];
  }

  if (target?.type === "ArrayPattern") {
    return target.elements.flatMap((element) => assignedNames(element));
  }

  if (target?.type === "ObjectPattern") {
    return target.properties.flatMap((property) =>
      assignedNames(property.type === "RestElement" ? property.argument : property.value),
    );
  }

  if (target?.type === "AssignmentPattern") {
    return assignedNames(target.left);
  }

  return target?.type === "RestElement" ? assignedNames(target.argument) : [];
};

/**
 * Find, in a script's source, every way it could read a replaceable attribute of its window but
 * `parent`, once, as `const host = window.parent` in the script's own top-level body:
 *
 * - A bare name no scope of the script declares, scopes resolved as JavaScript's: a block's, a
 *   `switch`'s, a `for` head's, a `catch`'s, a function's parameters', and its body's own `var`s
 *   apart from them;
 * - An attribute of `window` or `globalThis`, where neither is declared either;
 * - Any other use of `window` or `globalThis` than a member access by a name or a string, which could
 *   reach any attribute: an index, a destructuring, an alias, a sequence. `Object.assign(window,
 *   …)` alone is allowed, as a statement, the boot's way to install its `define`, so that the
 *   window it gives is never used;
 * - Any `.window`, `.globalThis` or `.defaultView` member, another way to the window, written as a
 *   name or as a string;
 * - Any `this` that no function, class field or static block of the script's own binds: the boot's
 *   arrows take theirs from the script's top, the window;
 * - Any assignment to `host`, and a `host` declared other than as a `const`.
 *
 * A computed member whose key is a string, or a template with no substitution, is read as the
 * member it names. A class's static block is a function's scope, as its `var`s are its own.
 *
 * @param source The script's source: a function's, as `String(bootFrame)` gives it.
 * @returns Each read found, as the script writes it, a window member as its member's name, a
 *   `this` as `this`, an assignment to `host` as `host =`; and, where `host`'s `const` is not
 *   there exactly once, a note of how many there are.
 * @constraint A syntactic scan cannot follow a value: an event's `view`, `source`,
 *   `currentTarget` or `target` is the window too, as is anything a function returns. The run in
 *   a `node:vm` context (`ran`) records those, on every way it enters the boot; the scan holds
 *   every path by name, the paths the run does not take among them.
 * @constraint The parser and its `Visitor` come from `oxc-parser/src-js`, the package's entry for
 *   Node, where the suite runs. Its bare `oxc-parser` resolves, under the `browser` condition
 *   plate's `src/` is typed by, to its WebAssembly entry, which exports `Visitor` as a type alone.
 * @source `oxc-parser` 0.159.0: `package.json`'s `exports` (`"./src-js"`, and `"."`'s `browser`),
 *   `src-js/index.d.ts` and `src-js/wasm.d.ts`.
 */
const replaceableReads = (source: string): readonly string[] => {
  const { errors, program } = parseSync("boot.js", `(${source});`, { lang: "js" });
  const unread = new WeakSet<Node>();
  const allowed = new WeakSet<Node>();
  const bodies = new WeakSet<Node>();
  const hostInits = new WeakSet<Node>();
  const kinds: string[] = [];
  const reads: Read[] = [];
  let scope: Scope = { function: true, names: new Set(), outer: null };
  let bootBody: Scope | null = null;
  let binders = 0;
  const enter = (isFunction: boolean): void => {
    scope = { function: isFunction, names: new Set(), outer: scope };
  };
  const leave = (): void => {
    scope = scope.outer ?? scope;
  };
  const block = (): void => {
    enter(false);
  };
  const blockOrBody = (node: Node): void => {
    enter(bodies.has(node));

    if (bodies.has(node) && bootBody === null) {
      bootBody = scope;
    }
  };
  const started = (node: ArrowFunctionExpression | ParsedFunction): void => {
    if (node.type === "FunctionDeclaration") {
      declare(node.id, scope, unread);
    }

    enter(false);

    if (node.type === "FunctionExpression") {
      declare(node.id, scope, unread);
    }

    for (const param of node.params) {
      declare(param, scope, unread);
    }

    if (node.body?.type === "BlockStatement") {
      bodies.add(node.body);
    }
  };
  const keyOnly = (node: { readonly computed: boolean; readonly key: Node }): void => {
    if (!node.computed) {
      unread.add(node.key);
    }
  };
  const binding = (): void => {
    binders += 1;
  };
  const unbinding = (): void => {
    binders -= 1;
  };
  const fault = (attribute: string): void => {
    reads.push({ attribute, host: false, object: null, scope });
  };

  new Visitor({
    ArrowFunctionExpression: started,
    "ArrowFunctionExpression:exit": leave,
    AssignmentExpression: (node) => {
      if (assignedNames(node.left).includes("host")) {
        fault("host =");
      }
    },
    BlockStatement: blockOrBody,
    "BlockStatement:exit": leave,
    BreakStatement: (node) => {
      if (node.label !== null) {
        unread.add(node.label);
      }
    },
    CatchClause: (node) => {
      enter(false);
      declare(node.param, scope, unread);
    },
    "CatchClause:exit": leave,
    ContinueStatement: (node) => {
      if (node.label !== null) {
        unread.add(node.label);
      }
    },
    ExpressionStatement: (node) => {
      const call = node.expression;

      if (call.type !== "CallExpression" || call.callee.type !== "MemberExpression") {
        return;
      }

      const [first] = call.arguments;

      if (
        call.callee.object.type === "Identifier" &&
        call.callee.object.name === "Object" &&
        memberNameOf(call.callee) === "assign" &&
        first?.type === "Identifier" &&
        first.name === "window"
      ) {
        allowed.add(first);
      }
    },
    ForInStatement: block,
    "ForInStatement:exit": leave,
    ForOfStatement: block,
    "ForOfStatement:exit": leave,
    ForStatement: block,
    "ForStatement:exit": leave,
    FunctionDeclaration: (node) => {
      started(node);
      binding();
    },
    "FunctionDeclaration:exit": () => {
      leave();
      unbinding();
    },
    FunctionExpression: (node) => {
      started(node);
      binding();
    },
    "FunctionExpression:exit": () => {
      leave();
      unbinding();
    },
    Identifier: (node) => {
      const read =
        !unread.has(node) &&
        (replaceable.has(node.name) || (windowNames.has(node.name) && !allowed.has(node)));

      if (read) {
        reads.push({ attribute: node.name, host: false, object: null, scope });
      }
    },
    LabeledStatement: (node) => {
      unread.add(node.label);
    },
    MemberExpression: (node) => {
      const named = memberNameOf(node);

      if (!node.computed) {
        unread.add(node.property);
      }

      if (
        named !== null &&
        node.object.type === "Identifier" &&
        windowNames.has(node.object.name)
      ) {
        allowed.add(node.object);
      }

      if (named !== null && windowMembers.has(named)) {
        reads.push({ attribute: `.${named}`, host: false, object: null, scope });
      }

      if (
        node.object.type === "Identifier" &&
        windowNames.has(node.object.name) &&
        named !== null &&
        replaceable.has(named)
      ) {
        reads.push({
          attribute: named,
          host: hostInits.has(node),
          object: node.object.name,
          scope,
        });
      }
    },
    MethodDefinition: keyOnly,
    Property: keyOnly,
    PropertyDefinition: (node) => {
      keyOnly(node);
      binding();
    },
    "PropertyDefinition:exit": unbinding,
    StaticBlock: () => {
      enter(true);
      binding();
    },
    "StaticBlock:exit": () => {
      leave();
      unbinding();
    },
    SwitchStatement: block,
    "SwitchStatement:exit": leave,
    ThisExpression: () => {
      if (binders === 0) {
        fault("this");
      }
    },
    UpdateExpression: (node) => {
      if (assignedNames(node.argument).includes("host")) {
        fault("host =");
      }
    },
    VariableDeclaration: (node) => {
      kinds.push(node.kind);
    },
    "VariableDeclaration:exit": () => {
      kinds.pop();
    },
    VariableDeclarator: (node) => {
      declare(node.id, kinds.at(-1) === "var" ? functionOf(scope) : scope, unread);

      if (
        node.id.type === "Identifier" &&
        node.id.name === "host" &&
        node.init !== null &&
        kinds.at(-1) === "const" &&
        scope === bootBody
      ) {
        hostInits.add(node.init);
      }
    },
  }).visit(program);

  const global = reads.filter(
    (read) =>
      read.attribute === "this" ||
      read.attribute === "host =" ||
      !declaredIn(read.scope, read.object ?? read.attribute),
  );
  const hosts = global.filter((read) => read.host && read.object === "window");
  const found = global
    .filter((read) => !(read.host && read.object === "window"))
    .map((read) => (read.object === null ? read.attribute : `${read.object}.${read.attribute}`));

  return [
    ...errors.map((error) => `a parse error: ${error.message}`),
    ...found,
    ...(hosts.length === 1 ? [] : [`${String(hosts.length)} declarations of host`]),
  ];
};

describe("the frame's boot", () => {
  it("sets on its own elements exactly the declarations its doc lists, each the element's own and important, before any PCI code", () => {
    const frame = booted(
      plainPage(),
      NotedObserver,
      () => 0,
      () => 1,
    );

    assert.deepStrictEqual(
      frame.declared,
      [
        "wrapper transition-property: none !important",
        "wrapper display: flow-root !important",
        "wrapper position: static !important",
        "wrapper height: auto !important",
        "wrapper min-height: auto !important",
        "wrapper max-height: none !important",
        "wrapper aspect-ratio: auto !important",
        "wrapper contain: none !important",
        "wrapper content-visibility: visible !important",
        "wrapper container-type: normal !important",
        "wrapper writing-mode: horizontal-tb !important",
        "wrapper columns: auto !important",
        "wrapper transform: none !important",
        "wrapper translate: none !important",
        "wrapper rotate: none !important",
        "wrapper scale: none !important",
        "wrapper offset-path: none !important",
        "wrapper clip-path: none !important",
        "wrapper opacity: 1 !important",
        "wrapper visibility: visible !important",
        "wrapper content: normal !important",
        "wrapper interactivity: auto !important",
        "body transition-property: none !important",
        "body display: block !important",
        "body position: absolute !important",
        "body inset: 0 0 auto !important",
        "body height: auto !important",
        "body min-height: auto !important",
        "body max-height: none !important",
        "body aspect-ratio: auto !important",
        "body contain: none !important",
        "body container-type: normal !important",
        "body content-visibility: visible !important",
        "body clip: auto !important",
        "body position-visibility: always !important",
        "body position-area: none !important",
        "body writing-mode: horizontal-tb !important",
        "body columns: auto !important",
        "root transition-property: none !important",
        "root display: block !important",
        "root position: static !important",
        "root box-sizing: border-box !important",
        "root height: auto !important",
        "root aspect-ratio: auto !important",
        "root transform: none !important",
        "root translate: none !important",
        "root rotate: none !important",
        "root scale: none !important",
        "root offset-path: none !important",
        "root offset-position: normal !important",
        "root perspective: none !important",
        "root transform-style: flat !important",
        "root will-change: auto !important",
        "root contain: none !important",
        "root content-visibility: visible !important",
        "root overscroll-behavior-x: none !important",
        "root anchor-name: none !important",
      ],
      "the boot sets on each of its elements, first, no transition, then what of the wrapper lays out, places, sizes, contains, skips, orients, sets in columns, transforms, moves along a path, clips, hides or replaces, or makes inert, what of the body places, sizes, contains, skips, clips or orients it or sets it in columns, what of the root lays out, places, sizes, transforms, makes the body's containing block, contains or skips the body, the root's sideways overscroll, and the root's anchor name, and nothing else: `wrapper` in frame-boot.ts lists each with the page that needs it",
    );
  });

  it("holds the root's box at the content's at the animation frame after each observation, never in it: the extent over the root's zoom, less its top margin and its bottom margin, a negative one as none, and takes back the mutation its write made", () => {
    const root = plainRoot();
    const laid = { rootBottomMargin: "-40px" };
    const reports: ((entries: readonly ResizeObserverEntry[]) => void)[] = [];
    const frame = booted(
      {
        bottom: () => 492,
        computed: (element) => ({
          getPropertyValue: (property) =>
            element === root
              ? (new Map([
                  ["margin-bottom", laid.rootBottomMargin],
                  ["margin-top", "16px"],
                  ["zoom", "2"],
                ]).get(property) ?? "")
              : property === "margin-bottom"
                ? "8px"
                : "",
        }),
        root,
      },
      class {
        constructor(report: (entries: readonly ResizeObserverEntry[]) => void) {
          reports.push(report);
        }

        observe(): void {}
      },
      () => 0,
      () => 1,
    );
    const frames: (() => void)[] = [];

    vi.stubGlobal("requestAnimationFrame", (rendered: () => void) => {
      frames.push(rendered);
    });

    const held = (): readonly string[] =>
      frame.declared.filter(
        (declaration) =>
          declaration.startsWith("root min-height") || declaration === "mutations taken",
      );
    const observed = (): readonly string[] => {
      for (const report of reports) {
        report([entryOf(document.body, 984, 492)]);
      }

      return held();
    };
    const rendered = (): readonly string[] => {
      for (const later of frames.splice(0)) {
        later();
      }

      return held();
    };

    assert.deepStrictEqual(
      observed(),
      [],
      "nothing is written in the observation itself, where the root's growth past the viewport would bring a scroll bar into that rendering",
    );
    assert.deepStrictEqual(
      rendered(),
      ["root min-height: 234px !important", "mutations taken"],
      "500 px of content, the body's bottom 492 and its bottom margin 8, over a zoom of 2 is 250 of the root's pixels; less its top margin, 16, and its bottom margin, -40, read as none, 234, written at the animation frame after; and the write is taken back from the mutation observer, no change of the content's",
    );

    laid.rootBottomMargin = "10px";

    assert.deepStrictEqual(
      observed(),
      ["root min-height: 234px !important", "mutations taken"],
      "nor in the next observation",
    );
    assert.deepStrictEqual(
      rendered(),
      [
        "root min-height: 234px !important",
        "mutations taken",
        "root min-height: 224px !important",
        "mutations taken",
      ],
      "a bottom margin of 10 takes 10 off it, 224, at the animation frame after, taken back as well",
    );
  });

  it("reads no attribute of its window a script can replace, but `parent`, once, as `host`", () => {
    assert.deepStrictEqual(
      replaceableReads(
        "function () { const host = window.parent; const name = 1; for (const event of []) { use(event); } return [name, self, window.top, globalThis.origin, length, event]; }",
      ),
      ["self", "window.top", "globalThis.origin", "length", "event"],
      "the scan finds a planted read of each kind, and none of a name the script declares",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "function () { const host = window.parent; return [toolbar, clientInformation, navigation]; }",
      ),
      ["toolbar", "clientInformation", "navigation"],
      "the scan knows HTML's bars, `clientInformation` and `navigation`",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "function () { const host = window.parent; switch (1) { case 1: const length = 2; } return length; }",
      ),
      ["length"],
      "a `const` of a `switch` case is the switch's, not the read's after it (COLD's P6)",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "function () { const host = window.parent; function f(x = self) { var self; return x; } return f; }",
      ),
      ["self"],
      "a parameter's default reads past the body's own `var` of the same name (COLD's P7)",
    );
    assert.deepStrictEqual(
      replaceableReads(
        'function () { const host = window.parent; const key = "parent"; return window[key]; }',
      ),
      ["window"],
      "an index of the window is a fault",
    );
    assert.deepStrictEqual(
      replaceableReads(
        'function () { const host = window.parent; return [window["parent"], window[`top`]]; }',
      ),
      ["window.parent", "window.top"],
      "a member by a string or a plain template is the member it names",
    );
    assert.deepStrictEqual(
      replaceableReads(
        'function () { const host = window.parent; return [document["defaultView"].parent, document.body.ownerDocument[`defaultView`]]; }',
      ),
      [".defaultView", ".defaultView"],
      "a document's `defaultView` by a string is a fault (COLD's Q3 and Q11)",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "() => { const host = window.parent; const f = function () { return this; }; class C { x = this; static { this.y = 1; } } return [() => this.parent, f, C]; }",
      ),
      ["this"],
      "a `this` the script's top gives, the window, is a fault, and one a function, a field or a static block binds is not (COLD's Q1)",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "function () { const host = window.parent; Object.assign(window, {}); return Object.assign(window, {}).parent; }",
      ),
      ["window"],
      "`Object.assign(window, …)` is allowed only as a statement, whose window goes unused (COLD's Q2)",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "function () { const host = window.parent; class C { static { const name = 1; } } return [C, name]; }",
      ),
      ["name"],
      "a static block's declarations are its own, not the read's after it (COLD's Q6)",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "function () { let host = window.parent; const later = () => { host = window.parent; }; return later; }",
      ),
      ["window.parent", "host =", "window.parent", "0 declarations of host"],
      "`host` counts only as a `const`, and an assignment to it is a fault (COLD's Q8)",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "function () { const host = window.parent; const { parent: p } = window; return p; }",
      ),
      ["window"],
      "a destructuring of the window is a fault",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "function () { const host = window.parent; const w = window; return w.parent; }",
      ),
      ["window"],
      "an alias of the window is a fault",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "function () { const host = window.parent; return document.defaultView.parent; }",
      ),
      [".defaultView"],
      "a document's `defaultView` is a fault",
    );
    assert.deepStrictEqual(
      replaceableReads("function () { const host = window.parent; return window.window.parent; }"),
      [".window"],
      "a window's own `window` is a fault",
    );
    assert.deepStrictEqual(
      replaceableReads("function () { const host = window.parent; return (0, window).parent; }"),
      ["window"],
      "the window in a sequence is a fault",
    );
    assert.deepStrictEqual(
      replaceableReads(
        "function () { const post = () => { const host = window.parent; return host; }; return post; }",
      ),
      ["window.parent", "0 declarations of host"],
      "`host` counts only in the script's own top-level body, not in a function it runs later (COLD's P8)",
    );
    assert.deepStrictEqual(
      replaceableReads(String(bootFrame)),
      [],
      "the boot reads its parent once, as `host`, and no other attribute a PCI's script could put its own value in place of",
    );
  });
});

/**
 * The frame's document laid out at one height of the frame: the extent the PCI's content takes in
 * it, from the document's top to the body's bottom with its bottom margin below, the height the
 * frame fits its content at; and the body's inline and block sizes, as a `ResizeObserver` reports
 * its border box; each in the frame's pixels.
 */
interface Laid {
  readonly extent: number;
  readonly inline: number;
  readonly wrapped: number;
}

/**
 * A box a `ResizeObserver` of the test's layout watches: the frame's callback, that box's sizes
 * when it last reported them, and the element.
 */
interface Watched {
  last: string;
  readonly report: (entries: readonly ResizeObserverEntry[]) => void;
  readonly target: Element;
}

/**
 * A layout for the test's document, as the frame measures it (`Page`): a `ResizeObserver` that, as
 * a browser's, reports a change of the boxes it observes, the body's and the wrapper's, both at the
 * body's sizes, in one callback, and of no other box; the layout's step, which lays
 * the document out at the frame's height and delivers each observation due; the viewport's move to
 * a height alone, before the rendering that lays the document out there; how the frame is shown,
 * the host's zoom of it and the device's pixel ratio; and the viewport's height it was last laid
 * out at.
 */
interface Layout extends Page {
  readonly layOut: (height: number) => Laid;
  readonly moveTo: (height: number) => void;
  readonly observer: ObserverClass;
  readonly shown: { readonly ratio: number; readonly zoom: number };
  readonly viewport: () => number;
}

/**
 * Give the observation of the body's border box, its content box the same.
 *
 * @param target The body.
 * @param inline Its inline size.
 * @param block Its block size.
 * @returns The observation's entry.
 */
const entryOf = (target: Element, inline: number, block: number): ResizeObserverEntry => ({
  borderBoxSize: [{ blockSize: block, inlineSize: inline }],
  contentBoxSize: [{ blockSize: block, inlineSize: inline }],
  contentRect: {
    bottom: block,
    height: block,
    left: 0,
    right: inline,
    toJSON: () => ({ height: block, width: inline }),
    top: 0,
    width: inline,
    x: 0,
    y: 0,
  },
  devicePixelContentBoxSize: [{ blockSize: block, inlineSize: inline }],
  target,
});

/**
 * The frame's width, and its height before it has posted one, in CSS pixels: an iframe 600 px
 * wide and 300 px tall, as COLD's probe had it.
 */
const iframe = { firstHeight: 300, width: 600 } as const;

/**
 * The frame's viewport at a height its host sets, as Chrome 158 lays out a frame whose element a
 * host zooms on a device of a pixel ratio (`car-i7/probe/zoom-measure2.log` in the lane's
 * directory): on a ratio of 1, whole host pixels, the nearest; above 1, whole device pixels of the
 * whole host pixels above the height, each the next up.
 *
 * @param height The height the host sets.
 * @param shown How the frame is shown.
 * @param shown.ratio The device's pixel ratio.
 * @param shown.zoom The host's zoom of the frame.
 * @returns The viewport's height, in the frame's CSS pixels.
 */
const snappedAt = (
  height: number,
  shown: { readonly ratio: number; readonly zoom: number },
): number =>
  shown.ratio === 1
    ? Math.round(height * shown.zoom) / shown.zoom
    : Math.ceil(Math.ceil(height * shown.zoom) * shown.ratio) / (shown.zoom * shown.ratio);

/**
 * A frame shown at its host's own pixels, unzoomed, on a device ratio of 1.
 */
const unzoomed = { ratio: 1, zoom: 1 } as const;

/**
 * The body's margin, on each side, as a browser's own stylesheet gives it.
 */
const bodyMargin = 8;

/**
 * Lay the test's document out as a browser would, observed by the frame's `ResizeObserver`, the
 * frame's viewport snapped as Chrome snaps it (`snappedAt`): the body's box observed, its bottom
 * the extent less its bottom margin, and `getComputedStyle` answering that margin, which the frame
 * adds.
 *
 * @param laidAt The document's layout at a height of the frame.
 * @param dataset The document element's data states, which the layout may read.
 * @param shown How the frame is shown: its host's zoom and the device's pixel ratio.
 * @returns The layout.
 */
const observedLayout = (
  laidAt: (height: number) => Laid,
  dataset: Root["dataset"],
  shown: { readonly ratio: number; readonly zoom: number },
): Layout => {
  const watched: Watched[] = [];
  let laid = laidAt(iframe.firstHeight);
  let viewport: number = iframe.firstHeight;
  const root: Root = { ...plainRoot(), dataset };

  return {
    bottom: () => laid.extent - bodyMargin,
    computed: () => ({
      getPropertyValue: (property) =>
        property === "margin-bottom" ? `${String(bodyMargin)}px` : "",
    }),
    layOut: (height) => {
      viewport = snappedAt(height, shown);
      laid = laidAt(viewport);

      const due = new Map<Watched["report"], ResizeObserverEntry[]>();

      for (const each of watched) {
        const size = `${String(laid.inline)} ${String(laid.wrapped)}`;

        if (size !== each.last) {
          each.last = size;
          due.set(each.report, [
            ...(due.get(each.report) ?? []),
            entryOf(each.target, laid.inline, laid.wrapped),
          ]);
        }
      }

      for (const [report, entries] of due) {
        report(entries);
      }

      return laid;
    },
    moveTo: (height) => {
      viewport = snappedAt(height, shown);
    },
    observer: class {
      readonly #report: (entries: readonly ResizeObserverEntry[]) => void;

      constructor(report: (entries: readonly ResizeObserverEntry[]) => void) {
        this.#report = report;
      }

      observe(target: Element): void {
        watched.push({ last: "", report: this.#report, target });
      }
    },
    root,
    shown,
    viewport: () => viewport,
  };
};

/**
 * Lay the test's document out: 394 px of content in the body, 20 more where the root's
 * `data-grown` state is on, and the body's top margin 40 px more where its `data-lowered` state is
 * on, as stylesheet rules keyed on those states would lay it out.
 *
 * @returns The layout.
 */
const loweredLayout = (): Layout => {
  const dataset: Root["dataset"] = {};

  return observedLayout(
    () => {
      const wrapped = 394 + (dataset.grown === undefined ? 0 : 20);
      const lowered = dataset.lowered === undefined ? 0 : 40;

      return { extent: 2 * bodyMargin + wrapped + lowered, inline: 984, wrapped };
    },
    dataset,
    unzoomed,
  );
};

/**
 * The fixture PCI's module, as its script runs it: a PCI whose `getInstance` turns on its
 * document's element's `data-lowered` state, which grows the body's top margin by 40 px, a move of
 * the box the frame observes and no change of its size, then tells the bridge it is ready.
 *
 * @param typeIdentifier Its type identifier.
 * @returns The module's factory, which registers the PCI with the bridge.
 */
const marginGrowing =
  (typeIdentifier: string) =>
  (context: FixtureContext): void => {
    context.register({
      getInstance: (_dom, configuration) => {
        document.documentElement.dataset["lowered"] = "";

        const instance: FixtureInstance = {
          getResponse: () => ({ base: { integer: 0 } }),
          getState: () => "",
        };

        configuration.onready(instance, "");

        return instance;
      },
      typeIdentifier,
    });
  };

/**
 * The heights a frame posted the island, in order.
 *
 * @param island The island.
 * @returns The heights, in pixels.
 */
const heightsOf = (island: Island): readonly number[] =>
  island.posted.flatMap((message) => (message.kind === "height" ? [message.pixels] : []));

describe("a PCI that grows its frame's body's top margin", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("has the frame post the margin in the task after the rendering it lands in, though the margin alone resizes no box the frame observes, and the content's next change after that post's echo", async () => {
    const layout = loweredLayout();
    const booting = booted(layout, layout.observer, layout.viewport, () => 1);
    const typeIdentifier = "urn:qti-pie:test:margin";

    booting.receive(loadOfA, booting.island);
    layout.layOut(iframe.firstHeight);
    layout.layOut(410);
    booting.landed(410, iframe.firstHeight, 410, 1);
    booting.resized();
    booting.later();
    booting.ran(1, () => {
      booting.window.define?.(["qtiCustomInteractionContext"], marginGrowing(typeIdentifier));
    });
    booting.made[1]?.listeners.get("load")?.(new Event("load"));
    await postedBy(booting.island, "registered");
    booting.receive(instantiateOf(typeIdentifier), booting.island);
    layout.layOut(410);
    booting.mutated();
    booting.later();

    const lowered = heightsOf(booting.island);

    layout.layOut(450);
    booting.landed(450, 410, 450, 1);
    booting.resized();
    booting.later();
    layout.root.dataset.grown = "";
    booting.mutated();
    layout.layOut(450);

    assert.deepStrictEqual(
      { grown: heightsOf(booting.island), lowered },
      { grown: [410, 450, 470], lowered: [410, 450] },
      "the frame posts its content's extent once laid out with its markup; the PCI's 40 px more of the body's top margin move the box the frame observes and resize it not, so no observation comes, and the frame, checking in a task after the rendering the mutation lands in, takes the content's extent there, 450, as one and posts it; the content's next change, 20 px, posts the extent with the margin above it, 470",
    );
  });

  it("has the frame post the margin an animation's end leaves, in the task after the rendering it lands in, though no mutation comes and no box resizes", () => {
    const layout = loweredLayout();
    const booting = booted(layout, layout.observer, layout.viewport, () => 1);

    booting.receive(loadOfA, booting.island);
    layout.layOut(iframe.firstHeight);
    layout.layOut(410);
    booting.landed(410, iframe.firstHeight, 410, 1);
    booting.resized();
    booting.later();

    const rested = heightsOf(booting.island);

    layout.root.dataset.lowered = "";
    layout.layOut(410);
    booting.signalled("animationend");
    booting.later();

    assert.deepStrictEqual(
      { ended: heightsOf(booting.island), rested },
      { ended: [410, 450], rested: [410] },
      "the frame posts its content's extent, 410; an animation that ends with the body's top margin 40 px more, where it ran to, moves the box the frame observes and resizes it not, and no mutation of the document comes, so no observation comes either, and the frame, checking in a task after the rendering the animation's end lands in, takes the content's extent there, 450, as one and posts it",
    );
  });
});

/**
 * A height media query of a case's content: the height its block takes once the viewport is at
 * least as tall as the query's `min-height`.
 */
interface HeightQuery {
  readonly height: number;
  readonly minHeight: number;
}

/**
 * What the frame's document holds: a block of a given height; a run of text of a given advance,
 * which breaks into lines 20 px apart; a block of a given height above blocks each a given part of
 * the viewport's height, as `vh` sizes them (`100vh` one, `50vh` a half); a block of a given
 * height that height media queries lay out at another, the last query that matches the viewport's;
 * such a block above blocks a given part of the viewport's height; or a block above such blocks
 * and a run of text of a number of glyphs whose font size is a part of the viewport's height, in
 * `vh`, each glyph half the font size wide and each line 1.25 times it tall, so the text breaks
 * into more lines, and taller ones, as the viewport grows: step-shaped content.
 */
type Content =
  | { readonly block: number }
  | { readonly block: number; readonly queries: readonly HeightQuery[] }
  | { readonly block: number; readonly queries: readonly HeightQuery[]; readonly screens: number }
  | { readonly block: number; readonly screens: number }
  | { readonly block: number; readonly screens: number; readonly text: number; readonly vh: number }
  | { readonly text: number };

/**
 * Give the height the content takes: a block's own, or the height its last matching query gives
 * it, with each screen the viewport's height; or the text's lines at the body's inline size, each
 * 20 px, or, set in `vh`, each 1.25 times its font size, the text's height to the layout unit.
 *
 * @param content The content.
 * @param inline The root's inline size.
 * @param viewport The viewport's height.
 * @returns The height.
 */
const contentHeightOf = (content: Content, inline: number, viewport: number): number => {
  if ("vh" in content) {
    const font = (content.vh / 100) * viewport;
    const lines = Math.ceil((content.text * font) / 2 / (inline - 2 * bodyMargin));

    return content.block + content.screens * viewport + Math.ceil(lines * 1.25 * font * 64) / 64;
  }

  if ("queries" in content) {
    const block =
      content.queries.findLast(({ minHeight }) => viewport >= minHeight)?.height ?? content.block;

    return "screens" in content ? block + content.screens * viewport : block;
  }

  if ("screens" in content) {
    return content.block + content.screens * viewport;
  }

  return "block" in content
    ? content.block
    : Math.ceil(content.text / (inline - 2 * bodyMargin)) * 20;
};

/**
 * Lay the frame's document out at a height of the frame: its content in the boot's wrapper, the
 * body's bottom padding below it, and the body's margins around them.
 *
 * @param content What the document holds.
 * @param height The frame's height.
 * @param padding The body's bottom padding.
 * @returns The layout.
 */
const laidOut = (content: Content, height: number, padding: number): Laid => {
  const wrapped = contentHeightOf(content, iframe.width, height) + padding;

  return { extent: 2 * bodyMargin + wrapped, inline: iframe.width - 2 * bodyMargin, wrapped };
};

/**
 * Follow the frame's posts as `followed` does, for at most a number of posts.
 *
 * @param booting The frame.
 * @param layout The document's layout.
 * @param at Where the frame is.
 * @param at.before The frame's height before.
 * @param at.height The frame's height now.
 * @param at.rounds How many posts more to follow.
 * @returns The layout at the frame's last height.
 */
const followedFor = (
  booting: Booted,
  layout: Layout,
  at: { readonly before: number; readonly height: number; readonly rounds: number },
): Laid => {
  const applied = heightsOf(booting.island).at(-1);
  const laid = layout.layOut(at.height);

  if (applied === at.height) {
    booting.landed(
      applied,
      at.before * layout.shown.zoom,
      applied * layout.shown.zoom,
      layout.shown.ratio,
    );
  }

  if (at.height !== at.before) {
    booting.resized();
  }

  booting.later();

  const last = heightsOf(booting.island).at(-1);

  return last === undefined || last === at.height || at.rounds === 0
    ? laid
    : followedFor(booting, layout, { before: at.height, height: last, rounds: at.rounds - 1 });
};

/**
 * Follow the frame's posts as the island does, each written as the frame's height: the document
 * laid out again at it and its observations delivered, the island's acknowledgment of the post,
 * then, where the height changed, the frame's `resize`, which in Chrome comes after the
 * observations of the same rendering, then its timers;
 * until a post leaves the frame's height as it was, or twenty posts have been followed.
 *
 * @param booting The frame.
 * @param layout The document's layout.
 * @param height The frame's height now.
 * @param before The frame's height before.
 * @returns The layout at the frame's last height.
 */
const followed = (booting: Booted, layout: Layout, height: number, before: number): Laid =>
  followedFor(booting, layout, { before, height, rounds: 20 });

/**
 * A host page's own rules for the frame element: the height the element takes once the island
 * applies a post, a host's `min-height` or a fixed height of its own among them; and, for a host
 * that resizes the frame on its own after each post, the height it then sets.
 */
interface Host {
  readonly applied: (posted: number) => number;
  readonly later?: (posted: number) => number;
}

/**
 * Follow the frame's posts as plate's island does under a host's own rules (`Host`): each post
 * applied, the element at the height the host's rules give it, the document laid out there, the
 * island's acknowledgment with the element's height before and after, the frame's `resize` and
 * timers; then the host's own resize, where it makes one, laid out with its `resize` and timers
 * and no acknowledgment; until no post comes, or twenty posts have been followed.
 *
 * @param booting The frame.
 * @param layout The document's layout.
 * @param host The host's rules.
 * @param frame The frame element's height, which the following moves.
 * @param frame.height The height.
 */
const hostFollowed = (
  booting: Booted,
  layout: Layout,
  host: Host,
  frame: { height: number },
): void => {
  const rounds = Array.from({ length: 20 }, (_, round) => round);
  let seen = 0;

  for (const round of rounds) {
    const heights = heightsOf(booting.island);
    const posted = heights.at(-1);

    if (posted === undefined || heights.length === seen) {
      return;
    }

    seen = heights.length;

    const from = frame.height;
    const applied = host.applied(posted);

    frame.height = applied;
    layout.layOut(applied);
    booting.landed(
      posted,
      from * layout.shown.zoom,
      applied * layout.shown.zoom,
      layout.shown.ratio,
    );
    booting.resized();
    booting.later();

    const later = host.later?.(posted);

    if (later !== undefined && round >= 0) {
      frame.height = later;
      layout.layOut(later);
      booting.resized();
      booting.later();
    }
  }
};

/**
 * A frame booted on the test's layout of a content: the frame, and the layout.
 */
interface BootedOn {
  readonly booting: Booted;
  readonly layout: Layout;
}

/**
 * A frame booted on the test's layout of a content, as `bootedOn` boots it, in a frame a host zooms
 * on a device of a pixel ratio: its viewport whole host pixels, its resolution the two's product,
 * as Chrome gives a zoomed frame (`car-i7/probe/zoom-measure.log` in the lane's directory).
 *
 * @param content What the document holds, by the frame's height.
 * @param shown How the frame is shown.
 * @param shown.ratio The device's pixel ratio.
 * @param shown.zoom The host's zoom of the frame.
 * @param padding The body's bottom padding.
 * @returns The frame, and its layout, which the island acknowledges each post at, the first time it
 *   lays the document out at it.
 */
const zoomedOn = (
  content: () => Content,
  shown: { readonly ratio: number; readonly zoom: number },
  padding: number,
): BootedOn => {
  const layout = observedLayout((height) => laidOut(content(), height, padding), {}, shown);
  const booting = booted(layout, layout.observer, layout.viewport, () => shown.zoom * shown.ratio);

  booting.receive({ ...loadOfA, ratio: shown.ratio }, booting.island);

  let applied: number = iframe.firstHeight;
  let acked = 0;

  return {
    booting,
    layout: {
      ...layout,
      layOut: (height) => {
        const from = applied;
        const laid = layout.layOut(height);
        const heights = heightsOf(booting.island);

        applied = height;

        if (heights.length > acked && heights.at(-1) === height) {
          acked = heights.length;
          booting.landed(height, from * shown.zoom, height * shown.zoom, shown.ratio);
        }

        return laid;
      },
    },
  };
};

/**
 * A frame booted on the test's layout of a content, unzoomed, the island's `load` given it.
 *
 * @param content What the document holds, by the frame's height.
 * @param padding The body's bottom padding.
 * @returns The frame, and its layout, which the island acknowledges each post at, the first time it
 *   lays the document out at it.
 */
const bootedOn = (content: () => Content, padding: number): BootedOn =>
  zoomedOn(content, unzoomed, padding);

/**
 * The cases with no height to post: content sized from the viewport's own height, `V + c` at a
 * viewport of `V`, with `c` above zero, each with the body's bottom padding. RED i2's loop, RED's
 * two stacked panels, a heading over a full-height block, and COLD i2's C17, an orthogonal flow,
 * whose available inline size is the viewport's height, laid out as tall as the viewport plus the
 * body's margins.
 */
const unfittedCases: readonly {
  readonly content: Content;
  readonly name: string;
  readonly padding: number;
}[] = [
  {
    content: { block: 0, screens: 1 },
    name: "a block as tall as the viewport, with the body's bottom padding",
    padding: 10,
  },
  {
    content: { block: 72, screens: 1 },
    name: "a heading over a block as tall as the viewport",
    padding: 0,
  },
  { content: { block: 0, screens: 2 }, name: "RED's two stacked full-height panels", padding: 0 },
  {
    content: { block: 0, screens: 1 },
    name: "C17, an orthogonal flow as tall as the viewport",
    padding: 0,
  },
];

/**
 * COLD i5's two-step query: 600 px once the viewport is 400 tall, 800 once it is 600, over 400.
 */
const twoSteps: readonly HeightQuery[] = [
  { height: 600, minHeight: 400 },
  { height: 800, minHeight: 600 },
];

/**
 * The cases whose height a height media query, or the viewport's own height, sets, each with what
 * the frame posts once it stops, then after each of three content signals that change nothing:
 * COLD i3's 400 px that `@media (min-height: 400px)` grows by 200, whose fixed point is one post
 * away; COLD i5's two steps, 600 at a `min-height` of 400 and 800 at 600, each landing in an echo,
 * which stop one post short, the two echoes' growth as even as `V + c`'s; RED i3's
 * `.x { height: 400px }` that `@media (min-height: 600px)` hides, which flips at each post; COLD
 * i5's contraction, `50vh` over 300 px, whose fixed point, 632, the line through two echoes gives;
 * a heading over a full-height block, `V + c`; and RED's two stacked full-height panels, `2V + c`,
 * neither of which has a fixed point.
 */
const queryCases: readonly {
  readonly content: Content;
  readonly name: string;
  readonly posts: readonly string[];
}[] = [
  {
    content: { block: 400, queries: [{ height: 600, minHeight: 400 }] },
    name: "COLD's 400 px grown by 200 at a min-height of 400",
    posts: ["416, 616", "416, 616", "416, 616", "416, 616"],
  },
  {
    content: { block: 400, queries: twoSteps },
    name: "COLD's two steps, each landing in an echo",
    posts: ["416, 616, 615, 816", "416, 616, 615, 816", "416, 616, 615, 816", "416, 616, 615, 816"],
  },
  {
    content: { block: 861, queries: [{ height: 461, minHeight: 600 }] },
    name: "RED's 400 px hidden at a min-height of 600",
    posts: ["877, 477", "877, 477, 877", "877, 477, 877", "877, 477, 877"],
  },
  {
    content: { block: 300, screens: 0.5 },
    name: "COLD's contraction, 50vh over 300 px",
    posts: ["466, 549, 632", "466, 549, 632", "466, 549, 632", "466, 549, 632"],
  },
  {
    content: { block: 72, screens: 1 },
    name: "a heading over a block as tall as the viewport",
    posts: ["388, 476, 475, 476", "388, 476, 475, 476", "388, 476, 475, 476", "388, 476, 475, 476"],
  },
  {
    content: { block: 0, screens: 2 },
    name: "RED's two stacked full-height panels",
    posts: [
      "616, 1248, 1247, 1248",
      "616, 1248, 1247, 1248",
      "616, 1248, 1247, 1248",
      "616, 1248, 1247, 1248",
    ],
  },
];

/**
 * Toggle a frame's content a number of times, each at the frame's fixed viewport: the toggle, its
 * mutation, the document laid out again at the frame's height and its observations delivered,
 * then the frame's posts followed as the island follows them.
 *
 * @param booting The frame.
 * @param layout The document's layout.
 * @param toggle The toggle of the content.
 * @param toggles How many times to toggle it.
 * @returns The posts of each toggle.
 */
const toggled = (
  booting: Booted,
  layout: Layout,
  toggle: () => void,
  toggles: number,
): readonly (readonly number[])[] => {
  if (toggles === 0) {
    return [];
  }

  const before = heightsOf(booting.island).length;
  const shown = heightsOf(booting.island).at(-1) ?? iframe.firstHeight;

  toggle();
  booting.mutated();
  followed(booting, layout, shown, shown);

  return [
    heightsOf(booting.island).slice(before),
    ...toggled(booting, layout, toggle, toggles - 1),
  ];
};

/**
 * Boot a frame on a content, follow its posts to its stop, then change the content once at the
 * frame's fixed viewport, by a script's mutation, or by a picture's layout, observed before its
 * `load`, and follow the frame's posts again.
 *
 * @param content The content, before the change and after it.
 * @param by How the change comes: a mutation, or a picture's `load`.
 * @returns The posts, and the frame's height and the content's at the end.
 */
const changedOnce = (content: (changed: boolean) => Content, by: "load" | "mutation"): string => {
  let changed = false;
  const { booting, layout } = bootedOn(() => content(changed), 0);

  followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

  const stop = heightsOf(booting.island).at(-1) ?? iframe.firstHeight;

  changed = true;

  if (by === "mutation") {
    booting.mutated();
  } else {
    layout.layOut(stop);
    booting.signalled("load");
  }

  const laid = followed(booting, layout, heightsOf(booting.island).at(-1) ?? stop, stop);
  const frame = heightsOf(booting.island).at(-1) ?? stop;

  return `${heightsOf(booting.island).join(", ")}; frame ${String(frame)} for ${String(Math.ceil(laid.extent))}`;
};

/**
 * COLD i6's runaways, each content beside a change made ten times at the frame's fixed viewport:
 * two full-height panels beside 20 px shown and hidden (P5) and beside a `50vh` block (P6); a
 * heading over a full-height block beside a `50vh` block (P2, P15) and beside a block swapped
 * between `20vh` and `60vh` (P11).
 */
const runawayCases: readonly {
  readonly content: (shown: number) => Content;
  readonly name: string;
  readonly stop: number;
  readonly twice: boolean;
}[] = [
  { content: (shown) => ({ block: shown, screens: 2 }), name: "P5", stop: 1248, twice: false },
  {
    content: (shown) => ({ block: 0, screens: 2 + shown / 40 }),
    name: "P6",
    stop: 1248,
    twice: false,
  },
  {
    content: (shown) => ({ block: 72, screens: 1 + shown / 40 }),
    name: "P2",
    stop: 476,
    twice: false,
  },
  {
    content: (shown) => ({ block: 72, screens: 1.2 + shown / 50 }),
    name: "P11",
    stop: 626,
    twice: false,
  },
];

/**
 * Change a frame's content a number of times, each at the frame's fixed viewport, its mutation
 * and its observation, then the frame's posts followed; or, twice, the second change's
 * observation made while the first's post is on its way, before the island has written it.
 *
 * @param booting The frame.
 * @param layout The document's layout.
 * @param toggle The change.
 * @param twice Whether each change is made twice, the second in flight.
 * @param changes How many changes to make.
 * @returns For each change, how many posts it made and the frame's height after it.
 */
const budgeted = (
  booting: Booted,
  layout: Layout,
  toggle: () => void,
  twice: boolean,
  changes: number,
): readonly string[] => {
  if (changes === 0) {
    return [];
  }

  const before = heightsOf(booting.island).length;
  const shown = heightsOf(booting.island).at(-1) ?? iframe.firstHeight;

  toggle();
  booting.mutated();
  layout.layOut(shown);

  if (twice) {
    toggle();
    booting.mutated();
    layout.layOut(shown);
    toggle();
  }

  followed(booting, layout, heightsOf(booting.island).at(-1) ?? shown, shown);

  const after = heightsOf(booting.island);

  return [
    `${String(after.length - before)} to ${String(after.at(-1) ?? shown)}`,
    ...budgeted(booting, layout, toggle, twice, changes - 1),
  ];
};

/**
 * COLD i6's transitions, each content with the height that transitions in it, and that height at
 * a viewport: a heading over a full-height block (TR2) and two full-height panels (TR4), whose
 * transitions restart at each post; and `50vh` over 300 px with 200 px a `min-height` of 500
 * brings in (TR3).
 */
const transitionCases: readonly {
  readonly content: (moved: number) => Content;
  readonly name: string;
  readonly target: (viewport: number) => number;
}[] = [
  { content: (moved) => ({ block: 72 + moved }), name: "TR2", target: (viewport) => viewport },
  { content: (moved) => ({ block: 2 * moved }), name: "TR4", target: (viewport) => viewport },
  {
    content: (moved) => ({ block: 300 + moved, screens: 0.5 }),
    name: "TR3",
    target: (viewport) => (viewport >= 500 ? 200 : 0),
  },
];

/**
 * Follow a frame whose full-height blocks transition to each new viewport: the island writes the
 * last post as the frame's height, the transition runs from the blocks' height to the new one,
 * its frames each laid out and observed, the `resize` and the timers between, then it ends, its
 * `finished` settled and its `transitionend` fired, its last frame laid out, and, once the tasks
 * queued so far have run, the timers run; until a post leaves the frame's height as it was.
 *
 * @param booting The frame.
 * @param layout The document's layout.
 * @param motion The blocks' transition: from a height to a height, and how far it has come.
 * @param shown The frame's height before.
 * @param rounds The most posts to follow.
 * @returns Once the posts are followed.
 */
const transitioned = async (
  booting: Booted,
  layout: Layout,
  motion: { at: number; from: number; readonly target: (viewport: number) => number; to: number },
  shown: number,
  rounds: number,
): Promise<void> => {
  const next = heightsOf(booting.island).at(-1) ?? shown;

  if (next === shown || rounds === 0) {
    return;
  }

  motion.from += (motion.to - motion.from) * motion.at;
  motion.to = motion.target(next);
  motion.at = 0;
  booting.animations.push(runningOn("height"));
  layout.layOut(next);
  booting.resized();
  booting.later();
  motion.at = 0.5;
  layout.layOut(next);
  booting.later();
  endAll(booting.animations);
  motion.at = 1;
  booting.signalled("transitionend");
  layout.layOut(next);
  await setImmediate();
  booting.later();
  await transitioned(booting, layout, motion, next, rounds - 1);
};

/**
 * A part of the content that a CSS transition moves toward a height set by the viewport's, its
 * start, its end and how far it has come, and whether a transition runs at all, none for content
 * that changes at once.
 */
interface Moving {
  at: number;
  from: number;
  readonly runs: boolean;
  target: (viewport: number) => number;
  to: number;
}

/**
 * A host's own rules for the frame element after the island applies a post: whether it holds the
 * element where it was until its tween's first step, and the heights it moves the element to
 * after, in turn, each a rendering of its own after the island's settle.
 */
interface Mover {
  readonly held: boolean;
  readonly moves: (posted: number, from: number) => readonly number[];
}

/**
 * Show or hide 20 px: the height a change gives a toggled block.
 *
 * @param shown The block's height now.
 * @returns Its height after the change.
 */
const shownOrHidden = (shown: number): number => 20 - shown;

/**
 * The highest of a frame's posts, 0 before any.
 *
 * @param heights The posts.
 * @returns The highest.
 */
const highestOf = (heights: readonly number[]): number => {
  let highest = 0;

  for (const each of heights) {
    highest = Math.max(highest, each);
  }

  return highest;
};

/**
 * Restart a transition toward the height its target gives at a viewport, from where it stands, as
 * a transition on a viewport length restarts at each move of the viewport: the transitions running
 * end, cancelled, and one new runs.
 *
 * @param booting The frame.
 * @param motion The part the transition moves.
 * @param viewport The viewport's height now.
 */
const restarted = (booting: Booted, motion: Moving, viewport: number): void => {
  motion.from += (motion.to - motion.from) * motion.at;
  motion.to = motion.target(viewport);
  motion.at = motion.runs ? 0 : 1;
  endAll(booting.animations);

  if (motion.runs) {
    booting.animations.push(runningOn("height"));
  }
};

/**
 * Make a host's own moves of the frame element, in turn: each restarts the transition and is laid
 * out, its `resize` dispatched and its timers run once the cancelled transitions have settled;
 * after the first, in the tween's pause, a content change at that viewport where the test asks for
 * one.
 *
 * @param booting The frame.
 * @param layout The document's layout.
 * @param motion The part a transition moves.
 * @param run The frame element's height, the changes still to make, and the change itself.
 * @param run.changes The changes still to make.
 * @param run.change The change.
 * @param run.height The frame element's height, which the moves set.
 * @param moves The heights the host moves the element to, in turn, and whether the first of them
 *   is the host's first move after the post.
 * @param moves.first Whether it is.
 * @param moves.heights The heights.
 * @returns Once the moves are made.
 */
const hostMoves = async (
  booting: Booted,
  layout: Layout,
  motion: Moving,
  run: { changes: number; readonly change: () => void; height: number },
  moves: { readonly first: boolean; readonly heights: readonly number[] },
): Promise<void> => {
  const [moved, ...after] = moves.heights;

  if (moved === undefined) {
    return;
  }

  run.height = moved;
  restarted(booting, motion, moved);
  layout.layOut(moved);
  booting.resized();
  await setImmediate();
  booting.later();

  if (moves.first && run.changes > 0) {
    run.changes -= 1;
    run.change();
    booting.mutated();
    layout.layOut(moved);
    await setImmediate();
    booting.later();
  }

  await hostMoves(booting, layout, motion, run, { first: false, heights: after });
};

/**
 * Follow the frame's posts under a host that moves the frame element on its own after each post,
 * beside content a transition on a viewport length moves: the island writes each post, the
 * element where the host's rule leaves it and the transition restarted there, then acknowledges
 * it, both words, and the frame looks; then each of the host's own moves, the transition restarted
 * at each and a content change made at the first where the test asks, each laid out and its timers
 * run once the cancelled transitions have settled; then the transition runs to its end at the
 * element's last height, its `transitionend` fired; until no post comes, or a number of posts have
 * been followed.
 *
 * @param booting The frame.
 * @param layout The document's layout.
 * @param host The host's rules.
 * @param motion The part a transition moves.
 * @param run The frame element's height, the changes still to make at a host's first move, and
 *   the change itself.
 * @param run.changes The changes still to make.
 * @param run.change The change.
 * @param run.height The frame element's height, which the following moves.
 * @param rounds The most posts to follow.
 * @returns Once the posts are followed.
 */
const movedBy = async (
  booting: Booted,
  layout: Layout,
  host: Mover,
  motion: Moving,
  run: { changes: number; readonly change: () => void; height: number },
  rounds: number,
): Promise<void> => {
  const posted = heightsOf(booting.island);
  const last = posted.at(-1);

  if (last === undefined || rounds === 0) {
    return;
  }

  const from = run.height;
  const settles = host.held ? from : last;

  run.height = settles;

  if (settles !== from) {
    restarted(booting, motion, settles);
  }

  layout.layOut(settles);
  booting.landed(last, from, settles, 1);
  booting.resized();
  booting.later();
  await setImmediate();

  await hostMoves(booting, layout, motion, run, { first: true, heights: host.moves(last, from) });

  motion.at = 1;
  endAll(booting.animations);
  booting.signalled("transitionend");
  layout.layOut(run.height);
  await setImmediate();
  booting.later();

  if (heightsOf(booting.island).length > posted.length) {
    await movedBy(booting, layout, host, motion, run, rounds - 1);
  }
};

/**
 * The height Chrome gives an iframe that sets none, 150 px, at which COLD i6's probe frame starts:
 * from there `50vh` over 300 px samples its echoes at 391 and 512, and a step at a `min-height` of
 * 500 lands between them.
 */
const unsizedFrameHeight = 150;

/**
 * The cases whose two echoes a step lies between, so the line through them is no description of
 * the content, each with what the frame posts: COLD i6's `50vh` over 300 px with 60 px more at a
 * `min-height` of 500, and with 30 px more; COLD's F18, 60 px at 500 and 100 px more at 900, a
 * step in each pair of samples; and RED i6's uneven staircase, 400 px grown to 600 at a
 * `min-height` of 400 and to 798 at 600, which reads a slope of 0.99.
 */
const misfitCases: readonly {
  readonly content: Content;
  readonly name: string;
  readonly posts: readonly number[];
}[] = [
  {
    content: { block: 300, queries: [{ height: 360, minHeight: 500 }], screens: 0.5 },
    name: "COLD's 60 px step at a min-height of 500 on 50vh over 300 px",
    posts: [391, 512, 1144, 752],
  },
  {
    content: { block: 300, queries: [{ height: 330, minHeight: 500 }], screens: 0.5 },
    name: "COLD's 30 px step",
    posts: [391, 512, 870, 692],
  },
  {
    content: {
      block: 300,
      queries: [
        { height: 360, minHeight: 500 },
        { height: 460, minHeight: 900 },
      ],
      screens: 0.5,
    },
    name: "COLD's F18: 60 px at a min-height of 500 and 100 px more at 900",
    posts: [391, 512, 1144, 864, 808, 752],
  },
  {
    content: {
      block: 400,
      queries: [
        { height: 600, minHeight: 400 },
        { height: 798, minHeight: 600 },
      ],
    },
    name: "RED's uneven staircase",
    posts: [416, 616, 1430, 814],
  },
];

/**
 * When a case's script writes the document: before each frame's layout, as an animation by script
 * does (`requestAnimationFrame` writing a style, a spinner); after the frame's `resize`, in its
 * listener, as a script sizing content from `innerHeight` does; or at the `resize` that comes in
 * the very rendering it lays out, as the mobile `--vh` fix's custom property is set.
 */
type Writes = "each frame" | "after each resize" | "with each resize";

/**
 * Follow a frame frame by frame, as Chrome renders it: each frame the island has written the last
 * height posted as the frame's, the case's script writes where its {@link Writes} say, the
 * document is laid out at that height and its observations delivered, the frame's `resize` fires
 * where its height changed, and its timers run.
 *
 * @param booting The frame.
 * @param layout The document's layout.
 * @param writes When the case's script writes the document.
 * @param frames How many frames to follow.
 * @param shown The frame's height before this frame.
 */
const framed = (
  booting: Booted,
  layout: Layout,
  writes: Writes,
  frames: number,
  shown: number,
): void => {
  if (frames === 0) {
    return;
  }

  const next = heightsOf(booting.island).at(-1) ?? shown;
  const resized = next !== shown;

  if (writes === "each frame" || (writes === "with each resize" && resized)) {
    booting.mutated();
  }

  if (resized && writes === "with each resize") {
    layout.moveTo(next);
    booting.resized();
  }

  layout.layOut(next);

  if (resized && writes !== "with each resize") {
    booting.resized();
  }

  if (resized && writes === "after each resize") {
    booting.mutated();
  }

  booting.later();
  framed(booting, layout, writes, frames - 1, next);
};

/**
 * RED i5's four loops, each a script that writes the document beside content the echo rule stops:
 * a heading over a full-height block under an animation by script; the flip, `.x` 400 px hidden at
 * a `min-height` of 600, under the same animation; a block a resize listener sizes to the
 * viewport, `innerHeight`, under a heading; and the same by the `--vh` fix, its property set as
 * the frame's resize comes. Each with what the frame posts through forty frames.
 */
const scriptedCases: readonly {
  readonly content: Content;
  readonly name: string;
  readonly posts: readonly number[];
  readonly writes: Writes;
}[] = [
  {
    content: { block: 72, screens: 1 },
    name: "a heading over a full-height block, animated by script",
    posts: [388, 476, 475, 476],
    writes: "each frame",
  },
  {
    content: { block: 861, queries: [{ height: 461, minHeight: 600 }] },
    name: "RED's flip, animated by script",
    posts: [877, 477, 877],
    writes: "each frame",
  },
  {
    content: { block: 72, screens: 1 },
    name: "a heading over a block a resize listener sizes to innerHeight",
    posts: [388, 476, 475, 476],
    writes: "after each resize",
  },
  {
    content: { block: 72, screens: 1 },
    name: "a heading over a block sized by the --vh fix",
    posts: [388, 476, 475, 476],
    writes: "with each resize",
  },
];

/**
 * A frame booted under an island whose body the test reports by hand: the frame, and a way to
 * report the body at an inline and a block size through each `ResizeObserver` the frame
 * constructs, in one callback with an entry for each box it observes, the wrapper's at the body's
 * sizes too; and one to report the wrapper alone at an inline size, the body's box as it was.
 */
interface Reported {
  readonly booting: Booted;
  readonly observed: (inline: number, block: number) => void;
  readonly wrapped: (inline: number) => void;
}

/**
 * Boot a frame under an island whose body's box the test reports by hand, its bottom the block
 * size reported, so the extent the frame measures is that size.
 *
 * @param viewport The frame's viewport's height now.
 * @param resolution The frame's resolution, its zoom times its device's pixel ratio.
 * @returns The frame and its report.
 */
const reportedFrame = (viewport: () => number, resolution: () => number): Reported => {
  const watched: Omit<Watched, "last">[] = [];
  const laid = { block: 0 };
  const booting = booted(
    { ...plainPage(), bottom: () => laid.block },
    class {
      readonly #report: (entries: readonly ResizeObserverEntry[]) => void;

      constructor(report: (entries: readonly ResizeObserverEntry[]) => void) {
        this.#report = report;
      }

      observe(target: Element): void {
        watched.push({ report: this.#report, target });
      }
    },
    viewport,
    resolution,
  );

  return {
    booting,
    observed: (inline, block) => {
      const due = new Map<Watched["report"], ResizeObserverEntry[]>();

      laid.block = block;

      for (const { report, target } of watched) {
        due.set(report, [...(due.get(report) ?? []), entryOf(target, inline, block)]);
      }

      for (const [report, entries] of due) {
        report(entries);
      }
    },
    wrapped: (inline) => {
      for (const { report, target } of watched) {
        if (target !== document.body) {
          report([entryOf(target, inline, laid.block)]);
        }
      }
    },
  };
};

/**
 * The heights a frame at a resolution of 1.25 posts for a root of 216 px at a width of 600, then of
 * 217 px at a width of 500, the island's ratio given by its load and, where it gives one, by an
 * acknowledgment of the first post.
 *
 * @param load The ratio the island's load gives.
 * @param acknowledged The ratio its acknowledgment of the first post gives, none for no
 *   acknowledgment.
 * @returns The heights posted.
 */
const ratioed = (load: number, acknowledged: number | null): readonly number[] => {
  const seen = reportedFrame(
    () => iframe.firstHeight,
    () => 1.25,
  );

  seen.booting.receive({ ...loadOfA, ratio: load }, seen.booting.island);
  seen.observed(600, 216);

  if (acknowledged !== null) {
    seen.booting.landed(216, iframe.firstHeight, 216, acknowledged);
  }

  seen.observed(500, 217);

  return heightsOf(seen.booting.island);
};

/**
 * Two full-height panels and 20 px: RED's RT0p, at a viewport.
 *
 * @param viewport The viewport's height.
 * @returns The content's height.
 */
const twoPanels = (viewport: number): number => 2 * viewport + 20;

/**
 * The heights a frame posts for a content, each post followed to its echo, as the island writes it
 * and the frame's element shows it under a host's zoom, until the frame posts no more; then, at
 * each zoom of a list in turn, its element zoomed to it at the height last posted, its viewport and
 * resolution moved, and its posts followed again.
 *
 * @param content The content's height at a viewport and a zoom, in the frame's CSS pixels.
 * @param zooms The host's zooms of the frame's element, in turn.
 * @param transient Whether each zoom's layout is observed first at another width, as Chrome's
 *   first layout after a zoom of the frame's element was (RED i7‴'s repeated zoom shift).
 * @returns The heights posted, those before the first zoom and those after each, in turn.
 */
const zoomedThrough = (
  content: (viewport: number, zoom: number) => number,
  zooms: readonly number[],
  transient: boolean,
): readonly (readonly number[])[] => {
  let viewport: number = iframe.firstHeight;
  let zoom = 1;
  const seen = reportedFrame(
    () => viewport,
    () => zoom,
  );
  const follow = (rounds: number): void => {
    const posted = heightsOf(seen.booting.island);
    const last = posted.at(-1) ?? viewport;

    seen.booting.landed(last, viewport * zoom, last, 1);
    viewport = last / zoom;
    seen.observed(600, content(viewport, zoom));
    seen.booting.later();

    if (heightsOf(seen.booting.island).length > posted.length && rounds > 0) {
      follow(rounds - 1);
    }
  };
  const shifted = (from: number): readonly number[] => {
    follow(20);

    return heightsOf(seen.booting.island).slice(from);
  };

  seen.booting.receive(loadOfA, seen.booting.island);
  seen.observed(600, content(viewport, zoom));

  const first = shifted(0);

  return [
    first,
    ...zooms.map((each) => {
      const before = heightsOf(seen.booting.island);

      zoom = each;
      viewport = (before.at(-1) ?? viewport) / each;

      if (transient) {
        seen.observed(320, content(viewport, zoom));
      }

      seen.observed(600, content(viewport, zoom));
      seen.booting.later();

      return shifted(before.length);
    }),
  ];
};

describe("content sized from its own viewport, which no height fits", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stops at the second post, its first echo's, and scrolls the rest", () => {
    const posted = unfittedCases.map(({ content, name, padding }) => {
      const { booting, layout } = bootedOn(() => content, padding);
      const laid = followed(booting, layout, iframe.firstHeight, iframe.firstHeight);
      const heights = heightsOf(booting.island);
      const shown = heights.at(-1) ?? iframe.firstHeight;
      const first = Math.ceil(laidOut(content, iframe.firstHeight, padding).extent);
      const second = Math.ceil(laidOut(content, first, padding).extent);
      const over = Math.ceil(laidOut(content, second, padding).extent) - second;

      return {
        actual: `${name}: posts ${heights.join(", ")}; then scrolls ${String(Math.ceil(laid.extent) - shown)} px`,
        expected: `${name}: posts ${String(first)}, ${String(second)}, ${String(second - 1)}, ${String(second)}; then scrolls ${String(over)} px`,
      };
    });

    assert.deepStrictEqual(
      posted.map(({ actual }) => actual),
      posted.map(({ expected }) => expected),
      "each posts the extent its content takes at the frame's first height, then, for the first echo of the frame's own resize, once more; the echo of that post is dropped; and the viewport scrolls the overflow, so nothing is lost",
    );
  });

  it("ends at its first post below content that any lower post would bring down with it: a block of `calc(100vh - 50px)`", () => {
    const { booting, layout } = bootedOn(() => ({ block: -50, screens: 1 }), 0);
    const laid = followed(booting, layout, iframe.firstHeight, iframe.firstHeight);
    const posts = heightsOf(booting.island);

    assert.deepStrictEqual(
      { content: Math.ceil(laid.extent), posts },
      { content: 198, posts: [266, 232] },
      "the first post is the content's own height, 266; its echo, posted once more as a chain's first echo is, 232, reads the content 34 px below the post again, a slope of 1, so any lower post brings the content down as far and no height fits it better: the post, off the content, is not followed (`pursued`). Followed as a change at a fixed viewport, each post started a chain that left the content 34 px below it again, down to a frame 0 px tall",
    );
  });

  it("posts no height before the island's load has written the PCI's markup", () => {
    let written = 0;
    const layout = observedLayout((height) => laidOut({ block: written }, height, 0), {}, unzoomed);
    const booting = booted(layout, layout.observer, layout.viewport, () => 1);

    layout.layOut(iframe.firstHeight);

    const before = heightsOf(booting.island);

    booting.receive(loadOfA, booting.island);
    written = 200;
    layout.layOut(iframe.firstHeight);

    assert.deepStrictEqual(
      { after: heightsOf(booting.island), before },
      { after: [216], before: [] },
      "the empty document's height, its body's margins, is never posted: it would shrink the frame for nothing, and a frame sized from its viewport would then stop far below its default height",
    );
  });

  it("posts a change of the frame's width that comes with its own resize, which is no echo", () => {
    let viewport: number = iframe.firstHeight;
    const { booting, observed } = reportedFrame(
      () => viewport,
      () => 1,
    );

    booting.receive(loadOfA, booting.island);
    observed(600, 216);
    booting.landed(216, iframe.firstHeight, 216, 1);
    viewport = 216;
    observed(500, 248);
    booting.landed(248, 216, 248, 1);
    viewport = 248;
    observed(500, 264);
    booting.later();
    booting.landed(264, 248, 264, 1);
    viewport = 264;
    observed(500, 280);
    booting.later();

    assert.deepStrictEqual(
      heightsOf(booting.island),
      [216, 248, 264, 263],
      "the observation that follows the frame's own resize, its width changed too, is the content reflowing, and is posted; the next, its width as it was, is a first echo, posted once more; and the echo of that post is dropped",
    );
  });

  it("takes the island's device pixel ratio from its load for its first posts, and from each acknowledgment after: a width change before the first acknowledgment and one after it", () => {
    assert.deepStrictEqual(
      {
        acknowledged: ratioed(1.25, 2.5),
        loaded: ratioed(2.5, null),
        unchanged: ratioed(1.25, null),
      },
      { acknowledged: [216, 218], loaded: [216, 218], unchanged: [216, 217] },
      "at a resolution of 1.25, a ratio of 2.5 is a zoom of 0.5, whose least sure move is 2 px, so a rise of a pixel after a width change posts 2; the load's ratio gives it before any acknowledgment, and an acknowledgment's from then on. At a ratio of 1.25, no zoom, a pixel is sure",
    );
  });

  it("refuses a load with no device pixel ratio and an acknowledgment with no height before it, so no island that leaves either out is taken", () => {
    const { ratio: _ratio, ...unratioed } = loadOfA;
    const loading = reportedFrame(
      () => iframe.firstHeight,
      () => 1,
    );

    loading.booting.refused(unratioed);

    const unloaded = loading.booting.made.length;

    loading.booting.receive(loadOfA, loading.booting.island);

    const landing = reportedFrame(
      () => iframe.firstHeight,
      () => 1.25,
    );

    landing.booting.receive({ ...loadOfA, ratio: 1.25 }, landing.booting.island);
    landing.observed(600, 216);
    landing.booting.refused({ height: 216, kind: "landed", nonce, pixels: 216, ratio: 2.5 });
    landing.observed(500, 217);

    assert.deepStrictEqual(
      {
        landed: heightsOf(landing.booting.island),
        loaded: loading.booting.made.length,
        unloaded,
      },
      { landed: [216, 217], loaded: 2, unloaded: 0 },
      "a load with no ratio builds nothing, and the load with its ratio builds the PCI's element and its script; an acknowledgment with no `from` is taken for nothing, its ratio of 2.5 among it, so a rise of a pixel after a width change at a resolution of 1.25 is posted as a pixel, the load's ratio's step",
    );
  });

  it("judges a settled post's echo only once two looks find the frame at rest, so an observation between them, its layout still catching up, holds it a rendering more", () => {
    let viewport: number = iframe.firstHeight;
    const seen = reportedFrame(
      () => viewport,
      () => 1,
    );

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(600, 372);
    seen.booting.landed(372, iframe.firstHeight, 372, 1);
    viewport = 372;
    seen.booting.step();
    seen.observed(600, 430);
    seen.booting.step();
    seen.observed(600, 444);
    seen.booting.later();

    assert.deepStrictEqual(
      heightsOf(seen.booting.island),
      [372, 444],
      "a heading over a 100vh block: the chain's first post, 372, settles; the first look finds the viewport at 372, and a box laid out at a viewport still on its way, 430, is observed before the second, which looks again; the box at 372, 444, is the echo, posted once more. Judged at the second look, the box mid-way read the chain's line through the wrong viewport (RED i7″'s script-animated host, P1)",
    );
  });

  it("judges a settled post's echo once the transitions running at its look have ended, whatever runs then, so a stream of them holds no echo back: RED's TS1", async () => {
    let viewport: number = iframe.firstHeight;
    const seen = reportedFrame(
      () => viewport,
      () => 1,
    );
    const first = runningOn("height");
    const second = runningOn("height");

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(600, 372);
    viewport = 372;
    seen.observed(600, 444);
    seen.booting.animations.push(first);
    seen.booting.landed(372, iframe.firstHeight, 372, 1);
    seen.booting.later();
    seen.booting.animations.splice(0, 1, second);
    first.end();
    await setImmediate();
    seen.booting.later();

    assert.deepStrictEqual(
      heightsOf(seen.booting.island),
      [372, 444],
      "the box at the post's viewport is observed while the post is on its way; the look after it settled waits for the transition running then; once it ends, another runs, and the echo is judged at that box, posted once more, the chain's first echo. A look that waited for every transition stood at the first post while a stream ran (RED i7″'s TS1 under the frame's settled word)",
    );
  });

  it("stops a chain whose second echo stands at its first's viewport, a host holding the frame, and keeps no slope from it", () => {
    const seen = reportedFrame(
      () => 400,
      () => 1,
    );

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(600, 500);
    seen.booting.landed(500, 400, 400, 1);
    seen.observed(600, 500);
    seen.booting.later();
    seen.booting.landed(500, 400, 400, 1);
    seen.observed(600, 500);
    seen.booting.later();
    seen.observed(600, 520);
    seen.booting.later();

    assert.deepStrictEqual(
      heightsOf(seen.booting.island),
      [500, 500, 520],
      "500 px of fixed content in a frame a host holds at 400: the chain's two echoes stand at one viewport, no line, so it stops with no slope, and 20 px added start a chain from the content, 520; a slope read from no run, 1, took the content for one growing with the viewport, and probed",
    );
  });

  it("takes an observation of the wrapper alone that leaves the extent as it was for none, so the PCI's drawing after the first post's echo is a change at a fixed viewport, posted", () => {
    let viewport: number = iframe.firstHeight;
    const seen = reportedFrame(
      () => viewport,
      () => 1,
    );

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(584, 650);
    viewport = 650;
    seen.wrapped(584);
    seen.booting.landed(650, iframe.firstHeight, 650, 1);
    seen.booting.later();
    seen.observed(584, 1140);
    seen.booting.landed(650, 650, 650, 1);
    seen.booting.later();
    viewport = 1140;
    seen.booting.landed(1140, 650, 1140, 1);
    seen.booting.later();

    assert.deepStrictEqual(
      heightsOf(seen.booting.island),
      [650, 1140],
      "a page whose body's `div` is `max-width: 100vh`, the boot's wrapper, resizes the wrapper alone at the first post's viewport, its width following the viewport's height, the extent as it was, 650: no change, so that post's echo stands at it, and the PCI's drawing after it, 1140, is a change at a fixed viewport, posted. Taken for a change while the post was on its way, the wrapper's resize had the echo posted once more, 650, and the drawing that came while that post was on its way was judged its echo at the same viewport, a stop at 650 for 1140 (a page drawn from the catalogue, `frame-catalogue-shard.ts`)",
    );
  });

  it("takes a fresh line where a zoom on the frame's element changes its resolution, probing below its stop where the content still overflows, so repeated zooms re-add no overflow: RED i7″'s zoom shift and RED i7‴'s repeated one, RT0p", () => {
    assert.deepStrictEqual(
      {
        changed: [0.8, 1.25, 1.5].map((zoom) =>
          zoomedThrough((viewport, shown) => (shown === 1 ? viewport + 72 : 600), [zoom], false),
        ),
        repeated: zoomedThrough(twoPanels, [1.25, 0.8, 1.5], true),
      },
      {
        changed: [
          [
            [372, 444, 443, 444],
            [442, 600, 600],
          ],
          [
            [372, 444, 443, 444],
            [443, 600, 600],
          ],
          [
            [372, 444, 443, 444],
            [443, 600, 600],
          ],
        ],
        repeated: [
          [620, 1260, 1259, 1260],
          [1259, 1260],
          [1258, 1260],
          [1259, 1260],
        ],
      },
      "a heading over a 100vh block keeps a slope of 1, and a zoom of its element leaves 600 px of content that no longer grows with the viewport: the frame probes a step below its stop (a step of 2 px at 0.8), finds the content no longer growing there, and starts a chain from it, 600, which fits. Two full-height panels and 20 px, unchanged, under the zoom shifted from 1 to 1.25, 0.8 and 1.5: each shift, its layout observed first at another width, probes a step below the stop (2 px at 0.8) once, its second observation finding that probe on its way, and goes back to it, 1260, as the old line is never followed; a chain at each shift posted the panels' own height and its echo's, doubling the frame twice a shift, to 50,892 px in Chrome (RED i7‴); kept across the zoom, `99vh` over 300 px climbed to 20,244 px where it stopped at 4300 (RED i7″)",
    );
  });

  it("takes a host's move that raised no observation, beside content that does not depend on the viewport, at its `resize`, so the content's next change is one at a fixed viewport and posted: RED i7‴'s SH10 under a host adding 13 px", () => {
    let viewport: number = iframe.firstHeight;
    const seen = reportedFrame(
      () => viewport,
      () => 1,
    );

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(600, 877);
    seen.booting.landed(877, iframe.firstHeight, 877, 1);
    viewport = 877;
    seen.observed(600, 877);
    seen.booting.later();
    seen.booting.landed(877, 877, 877, 1);
    seen.booting.later();
    viewport = 890;
    seen.booting.resized();
    seen.booting.later();
    seen.observed(600, 1177);
    seen.booting.later();

    assert.deepStrictEqual(
      heightsOf(seen.booting.island),
      [877, 877, 1177],
      "877 px that does not depend on the viewport, posted and once more at its echo; a host adds 13 px, which moves no box the frame observes, only its viewport, which the frame takes at the `resize`; 300 px added at 2 s is then a change at that fixed viewport, posted. Taken only at the next observation, the host's move came with that change, which read as the host's move: posted nothing, the frame at 490 for 1177 for good in Chrome",
    );
  });

  it("judges a change made in a host's tween's pause, beside content that contracts, at the tween's rest at the post, never by the kept slope through the pause: RED i7‴'s P4 under a step tween", () => {
    let viewport: number = iframe.firstHeight;
    let quarter = true;
    const seen = reportedFrame(
      () => viewport,
      () => 1,
    );
    const content = (): number => (quarter ? 0.75 : 0.5) * viewport + 316;
    const echoed = (pixels: number, from: number, rect: number): void => {
      seen.booting.landed(pixels, from, rect, 1);
      viewport = rect;
      seen.observed(600, content());
      seen.booting.later();
    };

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(600, content());
    echoed(541, iframe.firstHeight, 541);
    echoed(722, 541, 722);
    seen.booting.landed(1264, 722, 722, 1);
    seen.booting.later();
    viewport = 1214;
    seen.observed(600, content());
    seen.booting.resized();
    seen.booting.later();
    quarter = false;
    seen.observed(600, content());
    seen.booting.later();

    const paused = heightsOf(seen.booting.island).length;

    viewport = 1264;
    seen.observed(600, content());
    seen.booting.resized();
    seen.booting.later();

    assert.deepStrictEqual(
      { inPause: paused, posts: heightsOf(seen.booting.island) },
      { inPause: 3, posts: [541, 722, 1264, 885] },
      "50vh over 300 px with a 25vh block, its slope 0.75 kept and its fixed point estimated, 1264; a host tweens that post in steps, the island settles it where the element had not moved, and the tween's first step leaves the viewport at 1214; there the 25vh block goes, and the content's slope is now 0.5, which no sample has shown; the kept slope through the content at that pause put the fixed point at 50, and the frame collapsed to it (Chrome 158: 37 for 335 at the end of RED's P4 under the step tween); the change is judged instead at the tween's rest at the post, where the estimate's check refits the line from its own echo, 885, toward 632",
    );
  });

  it("holds one change for each post in a host's tween's pause, and follows the next at once, so a tween that never reaches its post holds no more", () => {
    let viewport: number = iframe.firstHeight;
    let quarter = true;
    const seen = reportedFrame(
      () => viewport,
      () => 1,
    );
    const content = (): number => (quarter ? 0.75 : 0.5) * viewport + 316;
    const echoed = (pixels: number, from: number, rect: number): void => {
      seen.booting.landed(pixels, from, rect, 1);
      viewport = rect;
      seen.observed(600, content());
      seen.booting.later();
    };

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(600, content());
    echoed(541, iframe.firstHeight, 541);
    echoed(722, 541, 722);
    seen.booting.landed(1264, 722, 722, 1);
    seen.booting.later();
    viewport = 1214;
    seen.observed(600, content());
    seen.booting.resized();
    seen.booting.later();
    quarter = false;
    seen.observed(600, content());
    seen.booting.later();
    quarter = true;
    seen.observed(600, content());
    seen.booting.later();

    assert.deepStrictEqual(
      heightsOf(seen.booting.island),
      [541, 722, 1264, 1264],
      "the tween rests at 1214 on its way to 1264; the 25vh block's removal there is held for the tween's rest, and its return in the same pause is followed by the kept slope, back on the line through 1264, which is posted again; held too, a tween that ended off its post would hold every change for good",
    );
  });

  it("posts the kept slope's fixed point through the content a zoom leaves, where the frame fit its content before it, so a zoom costs a contracting content one post: RED i7‴'s repeated zoom shift, P4 and TC1", () => {
    let viewport: number = iframe.firstHeight;
    let resolution = 1;
    const seen = reportedFrame(
      () => viewport,
      () => resolution,
    );
    const content = (): number => 0.5 * viewport + 316;
    const echoed = (pixels: number, from: number, inline: number): void => {
      seen.booting.landed(pixels, from, pixels, 1);
      viewport = pixels;
      seen.observed(inline, content());
      seen.booting.later();
    };

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(600, content());
    echoed(466, iframe.firstHeight, 600);
    echoed(549, 466, 600);
    echoed(632, 549, 600);

    const before = heightsOf(seen.booting.island).length;

    resolution = 1.25;
    viewport = 632 / 1.25;
    seen.observed(480, content());
    seen.booting.later();
    echoed(heightsOf(seen.booting.island).at(-1) ?? 0, 632, 480);

    assert.deepStrictEqual(
      { content: content(), posts: heightsOf(seen.booting.island).slice(before), viewport },
      { content: 632.5, posts: [633], viewport: 633 },
      "50vh over 300 px stands at its fixed point, 632, its slope of 0.5 kept; a zoom of 1.25 leaves it 505.6 px of viewport and 568.8 of content at a width of 480; a viewport length's slope is the frame's own, which the zoom leaves as it was, so the line of that slope through the content there gives the fixed point, 633 as the viewport measured rounds it up, one post, which fits; a chain from the content there posted 569, its echo once more, and an estimate, four or five posts for each zoom of RED's shift (P4, P12, TC1)",
    );
  });

  it("waits for a probe's rest where the island settles it with the element not yet moved, a host's tween still to take it there, and probes deeper only where the element moved and the viewport did not", () => {
    let viewport: number = iframe.firstHeight;
    const seen = reportedFrame(
      () => viewport,
      () => 1,
    );
    const at = (pixels: number, from: number, block: number): void => {
      seen.booting.landed(pixels, from, pixels, 1);
      viewport = pixels;
      seen.observed(600, block);
      seen.booting.later();
    };

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(600, 372);
    at(372, iframe.firstHeight, 444);
    at(444, 372, 516);
    seen.observed(600, 536);
    seen.booting.later();
    seen.booting.landed(443, 444, 444, 1);
    seen.booting.later();

    const settled = heightsOf(seen.booting.island).length;

    viewport = 443;
    seen.observed(600, 535);
    seen.booting.resized();
    seen.booting.later();

    assert.deepStrictEqual(
      { atSettle: settled, posts: heightsOf(seen.booting.island) },
      { atSettle: 4, posts: [372, 444, 443, 444] },
      "a heading over a 100vh block stops at 444; 20 px more is probed at 443, and a host's tween leaves the element where it was when the island settles the probe: no post is made then, and at the tween's rest at 443 the probe's line holds, so the frame goes back to its stop, two posts for the change; read as a probe Chrome swallowed, it probed deeper, a post each time the island settled before the tween moved, five or six posts a change under RED i7‴'s step tween",
    );
  });

  it("goes back to its stop where a probe's echo finds the viewport moved up, a host's tween still climbing, and judges a post's echo once where the viewport stood at the post, so a host's move within a step after it posts nothing", () => {
    let viewport: number = iframe.firstHeight;
    const seen = reportedFrame(
      () => viewport,
      () => 1,
    );
    const at = (pixels: number, from: number, block: number): void => {
      seen.booting.landed(pixels, from, pixels, 1);
      viewport = pixels;
      seen.observed(600, block);
      seen.booting.later();
    };

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(600, 372);
    at(372, iframe.firstHeight, 444);
    at(444, 372, 516);
    seen.observed(600, 536);
    seen.booting.later();
    seen.booting.landed(443, 444, 443, 1);
    viewport = 450;
    seen.observed(600, 542);
    seen.booting.later();
    at(444, 450, 536);

    const settled = heightsOf(seen.booting.island).length;

    viewport = 444.5;
    seen.observed(600, 556.5);
    seen.booting.later();

    const moved = heightsOf(seen.booting.island).length;

    seen.observed(600, 576.5);
    seen.booting.later();

    assert.deepStrictEqual(
      {
        moved: moved - settled,
        posts: heightsOf(seen.booting.island),
      },
      { moved: 0, posts: [372, 444, 443, 444, 443] },
      "a heading over a 100vh block stops at 444 with a slope of 1; 20 px more at that viewport is probed at 443, but the host's tween of an earlier post carries the viewport up to 450 before the probe's echo: no line comes of a probe the viewport moved against, so the frame goes back to its stop, where a line read through 444 and 450 had started a chain from 542. The stop's echo is judged there, the viewport at the post; a host's move half a pixel on, with 20 px more landing in it, is no echo to judge again and posts nothing; the next change, at that viewport, is probed",
    );
  });

  it("takes a fresh line where the frame's width changes, so the content at the new width, no longer growing with the viewport, starts a chain of its own after one probe", () => {
    let viewport: number = iframe.firstHeight;
    let width = 600;
    let grown = 0;
    const seen = reportedFrame(
      () => viewport,
      () => 1,
    );
    const content = (): number => (width === 600 ? viewport + 72 : 600 + grown);
    const follow = (rounds: number): void => {
      const posted = heightsOf(seen.booting.island);
      const last = posted.at(-1) ?? viewport;

      seen.booting.landed(last, viewport, last, 1);
      viewport = last;
      seen.observed(width, content());
      seen.booting.later();

      if (heightsOf(seen.booting.island).length > posted.length && rounds > 0) {
        follow(rounds - 1);
      }
    };

    seen.booting.receive(loadOfA, seen.booting.island);
    seen.observed(width, content());
    follow(20);
    width = 500;
    seen.observed(width, content());
    seen.booting.later();
    follow(20);
    grown = 50;
    seen.observed(width, content());
    seen.booting.later();
    follow(20);

    assert.deepStrictEqual(
      heightsOf(seen.booting.island),
      [372, 444, 443, 444, 443, 600, 600, 650, 650],
      "a heading over a 100vh block keeps a slope of 1; at a width of 500 the content is a fixed 600 px, which still overflows the frame, so the frame probes a step below its stop, finds the content no longer growing, and starts a chain from it, posted and once more at its echo; 50 px more at that fixed viewport is on no line kept, a chain of its own",
    );
  });

  it("posts a picture that loads after the echo, and one that loads in the very rendering the echo comes in", () => {
    const padding = 10;
    let after = 0;
    let within = 0;
    const later = bootedOn(() => ({ block: after, screens: 1 }), padding);
    const stopped = followed(later.booting, later.layout, iframe.firstHeight, iframe.firstHeight);
    const shown = heightsOf(later.booting.island).at(-1) ?? iframe.firstHeight;

    after = 100;
    later.booting.signalled("load");
    followed(later.booting, later.layout, shown, shown);

    const same = bootedOn(() => ({ block: within, screens: 1 }), padding);

    same.layout.layOut(iframe.firstHeight);
    same.booting.later();

    const first = heightsOf(same.booting.island).at(-1) ?? iframe.firstHeight;

    within = 100;
    same.booting.signalled("load");
    followed(same.booting, same.layout, first, iframe.firstHeight);

    assert.deepStrictEqual(
      {
        after: heightsOf(later.booting.island),
        stopped: Math.ceil(stopped.extent),
        within: heightsOf(same.booting.island),
      },
      { after: [326, 352, 351, 352, 351, 352], stopped: 378, within: [326, 452, 451, 452] },
      "the frame stops at 352 with 378 to show; a picture 100 px tall that loads once it has stopped is a change at a fixed viewport beside content that grows as fast as the viewport, slope 1, which still overflows the frame: the frame probes one pixel below its stop, whose echo shows the slope still 1, so no height fits it and the frame goes back to 352; one whose load, a content signal, lands just before the observation that echoes the frame's resize to 326 is posted as that echo, 452, and the echo of that post is dropped",
    );
  });

  it("posts a web font served late under Safari, whose font set fires no event, whose swap lands in the echo it drops, its face loaded after that observation or before it", async () => {
    const padding = 10;
    let afterSwap = 0;
    let beforeSwap = 0;
    const after = bootedOn(() => ({ block: afterSwap, screens: 1 }), padding);

    after.booting.fontJoined();
    after.booting.mutated();
    after.layout.layOut(iframe.firstHeight);
    after.booting.later();
    after.layout.layOut(326);
    after.booting.resized();
    after.booting.later();
    afterSwap = 100;
    after.layout.layOut(352);
    after.booting.resized();
    after.booting.later();

    const dropped = heightsOf(after.booting.island);

    await after.booting.fontLoaded();
    followed(after.booting, after.layout, 478, 352);

    const before = bootedOn(() => ({ block: beforeSwap, screens: 1 }), padding);

    before.booting.fontJoined();
    before.layout.layOut(iframe.firstHeight);
    before.booting.later();
    before.layout.layOut(326);
    before.booting.resized();
    before.booting.later();
    beforeSwap = 100;
    await before.booting.fontLoaded();
    followed(before.booting, before.layout, 352, 326);

    assert.deepStrictEqual(
      { after: heightsOf(after.booting.island), before: heightsOf(before.booting.island), dropped },
      {
        after: [326, 352, 351, 352, 351, 352],
        before: [326, 352, 351, 352],
        dropped: [326, 352, 351],
      },
      "the document's font set fires no `loadingdone`, as Safari's fires none (WebKit bug 304091), so the face's own `loaded` is the content signal, the face found at the mutation that adds it or at the observation after it joined: a swap of 100 px that lands in the echo of the frame's second post, which grows as no `V + c` echo does, is dropped, and the face's load after it posts the height that echo held, 478; a load before that observation marks the drop it makes as held, posted at once, 478. A frame that waited for `loadingdone` kept 352",
    );
  });

  it("stops RED's loops, a script that writes the document every frame or at each resize beside content sized from the viewport or a flipping query, as it stops the same content alone", () => {
    const runs = scriptedCases.map(({ content, name, posts, writes }) => {
      const { booting, layout } = bootedOn(() => content, 0);

      framed(booting, layout, writes, 40, iframe.firstHeight);

      return {
        actual: `${name}: ${heightsOf(booting.island).join(", ")}`,
        expected: `${name}: ${posts.join(", ")}`,
      };
    });

    assert.deepStrictEqual(
      runs.map(({ actual }) => actual),
      runs.map(({ expected }) => expected),
      "a signal before every observation leaves each echo an echo, so each case posts what it posts with no script, and nothing more through forty frames: a heading over a full-height block 388 and 476, the flip 877, 477 and then, at the signal after its dropped echo, 877",
    );
  });

  it("reaches a two-step query's fixed point where each step lands after the frame has looked at its viewport", () => {
    const queried: Content = { block: 400, queries: twoSteps };
    let seen: number = iframe.firstHeight;
    const { booting, layout } = bootedOn(
      () => ({
        block: contentHeightOf(queried, iframe.width, seen),
      }),
      0,
    );
    const lookedAt = (frameHeight: number): void => {
      layout.layOut(frameHeight);
      booting.resized();
      booting.later();
      booting.later();
      seen = frameHeight;
      layout.layOut(frameHeight);
      booting.later();
    };

    layout.layOut(iframe.firstHeight);
    booting.later();
    lookedAt(416);
    lookedAt(616);
    lookedAt(816);

    assert.deepStrictEqual(
      heightsOf(booting.island),
      [416, 616, 816],
      "each step of the query lands in a rendering after the one the frame's resize brought, once the frame has looked at its viewport, so it is no echo, and is posted; at 816 the query matches as it did, and nothing more is posted",
    );
  });

  it("posts a picture whose layout lands in the echo it drops once the picture's load comes after it", () => {
    let picture = 0;
    const late = bootedOn(
      () => ({
        block: picture,
        screens: 1,
      }),
      10,
    );

    late.layout.layOut(iframe.firstHeight);
    late.booting.later();
    late.layout.layOut(326);
    late.booting.resized();
    late.booting.later();
    picture = 100;
    late.layout.layOut(352);
    late.booting.resized();
    late.booting.later();

    const dropped = heightsOf(late.booting.island);

    late.booting.signalled("load");
    followed(late.booting, late.layout, 478, 352);

    assert.deepStrictEqual(
      { dropped, posted: heightsOf(late.booting.island) },
      { dropped: [326, 352, 351], posted: [326, 352, 351, 352, 351, 352] },
      "the picture's 100 px land in the echo of the frame's second post, which grows as no `V + c` echo does, so its `load`, which Chrome fires after that observation, posts the height the echo held, 478; the echo of that post is dropped",
    );
  });

  it("posts what a mutation draws in the echo it drops, whose signal comes before that observation and no later one", () => {
    let drawn = 0;
    const late = bootedOn(
      () => ({
        block: drawn,
        screens: 1,
      }),
      10,
    );

    late.layout.layOut(iframe.firstHeight);
    late.booting.later();
    late.layout.layOut(326);
    late.booting.resized();
    late.booting.later();
    drawn = 100;
    late.booting.mutated();
    followed(late.booting, late.layout, 352, 326);

    assert.deepStrictEqual(
      heightsOf(late.booting.island),
      [326, 352, 351, 352],
      "a PCI that draws its figure in the echo of the frame's second post signals by its mutation before that observation, as a MutationObserver's callback runs before the rendering, and raises none after; the echo, which grows as no `V + c` echo does, is posted at once, 478, and the echo of that post is dropped",
    );
  });

  it("checks an estimate at its own echo and refits once, so a step between the two echoes ends where the content fits, never at the estimate, and no post is above the content plus its viewport", () => {
    const runs = misfitCases.map(({ content, name, posts }) => {
      const { booting, layout } = bootedOn(() => content, 0);

      followed(booting, layout, unsizedFrameHeight, unsizedFrameHeight);

      const heights = heightsOf(booting.island);
      const above = heights.filter((height, at) => {
        const viewport = heights[at - 1] ?? unsizedFrameHeight;
        const observed = contentHeightOf(content, iframe.width, viewport) + 2 * bodyMargin;

        return height > Math.ceil(observed) + viewport;
      });

      return {
        actual: `${name}: ${heights.join(", ")}; above the content plus its viewport: ${above.join(", ")}`,
        expected: `${name}: ${posts.join(", ")}; above the content plus its viewport: `,
      };
    });

    assert.deepStrictEqual(
      runs.map(({ actual }) => actual),
      runs.map(({ expected }) => expected),
      "COLD i6's 60 px step skews the line through the two echoes to a slope of 0.996, whose estimate, 29,553 px, the bound holds at 1144, the content plus its viewport; its echo does not fit, and the line through the second echo and that one, both past the step, gives 752, which fits, the fourth post; the 30 px step's estimate, 870, is within the bound, and its refit gives 692. F18's second step, between the estimate and its check, leaves the refit, 864, off by that step; its own height, 808, is checked against the kept slope and fitted from its own two samples, 752, which fits. RED's uneven staircase reads a slope of 0.99, an estimate of 20,416, held at 1430; the refit is flat, so the content's own height, 814, is posted, and fits",
    );
  });

  it("posts a picture laid out between the two echoes of content that contracts, its load a signal, at the fixed point its drop and that post's echo give", () => {
    let picture = 0;
    const { booting, layout } = bootedOn(
      () => ({
        block: 20 + picture,
        screens: 0.5,
      }),
      0,
    );

    layout.layOut(iframe.firstHeight);
    booting.later();
    layout.layOut(186);
    booting.resized();
    booting.later();
    picture = 60;
    layout.layOut(129);
    booting.resized();
    booting.later();

    const dropped = heightsOf(booting.island);

    booting.signalled("load");
    followed(booting, layout, heightsOf(booting.island).at(-1) ?? iframe.firstHeight, 129);

    assert.deepStrictEqual(
      { dropped, posted: heightsOf(booting.island) },
      { dropped: [186, 129, 150], posted: [186, 129, 150, 192] },
      "RED i6's picture between the echoes: 50vh over 20 px posts 186 and 129; a 60 px picture laid out in the echo of 129 reads a slope of -0.55, between -1 and 0, whose line has a fixed point, and the content stands above the viewport there, so that fixed point is posted, 150, an estimate; its echo is off that line, and the refit through it reaches 192, which fits, in four posts as before",
    );
  });

  it("follows a change at a fixed viewport by the slope its content measured: COLD's T1 toggle beside V + c stays within 20 px of its first stop, and a contraction's toggle moves to its new fixed point", () => {
    const toggling = (content: (shown: number) => Content) => {
      let shown = 0;
      const { booting, layout } = bootedOn(() => content(shown), 0);

      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const stop = heightsOf(booting.island).at(-1);
      const each = toggled(
        booting,
        layout,
        () => {
          shown = 20 - shown;
        },
        50,
      ).map((posts) => posts.join(" "));

      return {
        distinct: [...new Set(each.flatMap((posts) => posts.split(" ")))].join(" "),
        posts: each.slice(0, 2).join(" | "),
        same: each.every((posts, toggle) => toggle < 2 || posts === each[toggle - 2]),
        stop,
      };
    };

    assert.deepStrictEqual(
      {
        half: toggling((shown) => ({ block: 300 + shown, screens: 0.5 })),
        lines: toggling((shown) => ({ block: shown, screens: 0, text: 600, vh: 4 })),
        linesBeside: toggling((shown) => ({ block: 72 + shown, screens: 1, text: 600, vh: 4 })),
        t1: toggling((shown) => ({ block: 72 + shown, screens: 1 })),
      },
      {
        half: { distinct: "672 632", posts: "672 | 632", same: true, stop: 632 },
        lines: { distinct: "38 17", posts: "38 | 17", same: true, stop: 17 },
        linesBeside: { distinct: "852 853", posts: "852 853 | 852 853", same: true, stop: 853 },
        t1: { distinct: "475 476", posts: "475 476 | 475 476", same: true, stop: 476 },
      },
      "the same content at the same viewport posts the same heights, each toggle's posts those of the toggle two before, through fifty toggles. COLD's T1, a heading over a 100vh block beside 20 px shown and hidden, each a change at the frame's fixed viewport: the slope its chain measured, 1, is kept, and the content still overflows the frame, so the frame probes one pixel below its stop, finds the slope there, and goes back, 475 and 476, where each change had started a chain that added the overflow again, 88 px a toggle. 50vh over 300 px, its slope 0.5 kept, moves between its two fixed points, 632 and 672, one post each. Text set in 4vh, whose lines break anew as the viewport grows, COLD i7's step-shaped content: alone, it stops at 17, its fixed point, each toggle one post, 38 and 17; beside a 100vh block, at 853, each toggle the probe and the stop, 852 and 853",
    );
  });

  it("probes one quantum below its stop after a change beside content that grows as fast as the viewport and overflows, and ends where the content fits, or, where no height does, at its stop: COLD i7's SC1 to SC5 and PIC1 to PIC3, and P10", () => {
    const runs = {
      pic1: changedOnce((changed) => ({ block: changed ? 500 : 300, screens: 0.5 }), "load"),
      pic2: changedOnce((changed) => ({ block: changed ? 272 : 72, screens: 1 }), "load"),
      pic3: changedOnce((changed) => ({ block: changed ? 500 : 300 }), "load"),
      sc1: changedOnce(
        (changed) => (changed ? { block: 2072 } : { block: 72, screens: 1 }),
        "mutation",
      ),
      sc2: changedOnce(
        (changed) => (changed ? { block: 1500 } : { block: 0, screens: 1 }),
        "mutation",
      ),
      sc3: changedOnce(
        (changed) => (changed ? { block: 72 } : { block: 72, screens: 1 }),
        "mutation",
      ),
      sc4: changedOnce(
        (changed) => (changed ? { block: 2000, screens: 1 } : { block: 0, screens: 2 }),
        "mutation",
      ),
      sc5: changedOnce(
        (changed) => (changed ? { block: 672, screens: 0.5 } : { block: 72, screens: 1 }),
        "mutation",
      ),
    };
    let shown = 0;
    const stepped = bootedOn(
      () => ({
        block: 400 + shown,
        queries: twoSteps.map(({ height, minHeight }) => ({ height: height + shown, minHeight })),
      }),
      0,
    );

    followed(stepped.booting, stepped.layout, iframe.firstHeight, iframe.firstHeight);

    const first = heightsOf(stepped.booting.island).join(", ");
    const toggles = toggled(
      stepped.booting,
      stepped.layout,
      () => {
        shown = 20 - shown;
      },
      6,
    ).map((posts) => posts.join(" "));

    assert.deepStrictEqual(
      { ...runs, p10: { first, toggles: toggles.join(" | ") } },
      {
        p10: { first: "416, 616, 615, 816", toggles: "836 | 816 | 836 | 816 | 836 | 816" },
        pic1: "466, 549, 632, 1032; frame 1032 for 1032",
        pic2: "388, 476, 475, 476, 475, 476; frame 476 for 764",
        pic3: "316, 516; frame 516 for 516",
        sc1: "388, 476, 475, 476, 475, 2088; frame 2088 for 2088",
        sc2: "316, 332, 331, 332, 331, 1516; frame 1516 for 1516",
        sc3: "388, 476, 475, 476, 88; frame 88 for 88",
        sc4: "616, 1248, 1247, 1248, 1247, 1248; frame 1248 for 3264",
        sc5: "388, 476, 475, 476, 475, 926, 1151, 1376; frame 1376 for 1376",
      },
      "a change at the frame's fixed viewport beside content whose kept slope is 1 or more and which overflows posts one pixel below the stop, whose echo, with the stop, gives the content's line past the change. SC1, a heading over a 100vh block set to 2000 px, and SC2, a 100vh splash replaced by 1500 px, no longer grow with the viewport, so a chain starts there and ends where they fit, 2088 and 1516, where the frame had stayed at 476 and 332 for good; SC5, the block set to 50vh with 600 px more, contracts, and its chain reaches its fixed point, 1376; SC4, one of two full-height panels set to 2000 px, and PIC2, a picture beside a heading over a 100vh block, still grow as fast as the viewport and overflow, so no height fits and the frame goes back to its stop, 1248 and 476, scrolling. SC3, the block removed, now fits, a chain, 88. PIC1, a picture below 50vh over 300 px, is posted at the kept slope's fixed point, 1032; PIC3, below 300 px, as a chain, 516. P10, COLD i6's two steps beside 20 px shown and hidden, stops one post short, 616 for 816, a step query whose growth reads as slope 1; at its first toggle the probe finds content that no longer grows there, and the chain fits it, 836, and each toggle after fits in one post, where I7 stayed short, 636 for 816",
    );
  });

  it("follows a change after a flip only from a frame that fit its content, so RED i7's SH7, SH8 and SH11 end where their fixed content fits", () => {
    const flipped = (after: Content) =>
      changedOnce(
        (changed) => (changed ? after : { block: 861, queries: [{ height: 461, minHeight: 600 }] }),
        "mutation",
      );

    assert.deepStrictEqual(
      {
        sh11: flipped({ block: 500, queries: [{ height: 100, minHeight: 600 }] }),
        sh7: flipped({ block: 461 }),
        sh8: flipped({ block: 385 }),
      },
      {
        sh11: "877, 477, 516; frame 516 for 516",
        sh7: "877, 477, 477; frame 477 for 477",
        sh8: "877, 477, 401; frame 401 for 401",
      },
      "RED i7's flip stops short, 477 for 877, its kept slope -1; a change of its fixed content then comes at a frame that did not fit its content, so it starts a chain, which ends where the content fits: SH7, the flip's block removed, 477; SH8, removed and the 461 px block set to 385 px, 401; SH11, the 461 px block set to 100 px, 516. Followed from the short frame by the slope, SH8 posted 477 + 401 - 877, a 1 px frame for 401 px of content, and SH7 77 and SH11 116",
    );
  });

  it("follows a change only from a post that was its content's own height: not from a viewport a host holds above it, nor from a post above content that shrinks as the frame grows", () => {
    const changedUnder = (host: Host, content: (shown: number) => Content) => {
      let shown = 0;
      const { booting, layout } = bootedOn(() => content(shown), 0);
      const frame = { height: iframe.firstHeight };

      layout.layOut(iframe.firstHeight);
      booting.later();
      hostFollowed(booting, layout, host, frame);

      const ends = Array.from({ length: 4 }, () => {
        shown = 20 - shown;
        booting.mutated();
        layout.layOut(frame.height);
        booting.later();
        hostFollowed(booting, layout, host, frame);

        return `${String(heightsOf(booting.island).at(-1))} for ${String(Math.ceil(layout.layOut(frame.height).extent))}`;
      });

      return { ends, posts: heightsOf(booting.island) };
    };

    assert.deepStrictEqual(
      {
        held: changedUnder({ applied: (posted) => Math.max(posted, 700) }, (shown) => ({
          block: 900 + shown,
          screens: -0.5,
        })),
        shrinking: changedUnder({ applied: (posted) => posted }, (shown) => ({
          block: 400 + shown,
          screens: -0.7,
        })),
      },
      {
        held: {
          ends: ["586 for 586", "566 for 566", "586 for 586", "566 for 566"],
          posts: [766, 533, 611, 586, 566, 586, 566],
        },
        shrinking: {
          ends: ["257 for 257", "245 for 245", "257 for 257", "245 for 245"],
          posts: [206, 272, 245, 257, 245, 257, 245],
        },
      },
      "a following step adds the change to the last post, so it starts only where that post was the content's own height. A host's `min-height: 700px` beside `calc(900px - 50vh)` holds the frame above its post, 533, its content 566 there, the chain's two echoes reading a slope of -0.5, whose fixed point, 611, is posted, the host holding the frame at 700 still; each 20 px toggled starts a chain, which posts the content's own height, 586, then 566; judged to fit by the 700 px the host holds, the frame had followed from its post, 553 for 586 and 533 for 566, below its content at every change. `calc(400px - 70vh)` stops at 272 for 226, the post above its content: the chain's two echoes read a slope of -0.7, and that line's fixed point is posted, 245, which fits; each 20 px toggled then moves the fixed point along that slope, posted once, 257 and 245 in turn, which fit, one post a change; followed from that post, it posted 292 for 232 and 272 for 226, 46 to 60 px of blank space for good",
    );
  });

  it("is echoed at the island's acknowledgment where a host holds the frame, and meets a host's own resize with no post: COLD i7′'s strand (b), a fixed height, and RED i7′'s hosts adding 13 px or a tenth after each post", () => {
    const hosted = (host: Host, content: (shown: number) => Content, toggles: number) => {
      let shown = 0;
      const { booting, layout } = bootedOn(() => content(shown), 0);
      const frame = { height: iframe.firstHeight };

      layout.layOut(iframe.firstHeight);
      booting.later();
      hostFollowed(booting, layout, host, frame);

      const first = heightsOf(booting.island).length;
      const each = Array.from({ length: toggles }, () => {
        const before = heightsOf(booting.island).length;

        shown = 20 - shown;
        booting.mutated();
        layout.layOut(frame.height);
        booting.later();
        hostFollowed(booting, layout, host, frame);

        return heightsOf(booting.island).length - before;
      });
      const laid = layout.layOut(frame.height);

      return {
        end: `frame ${String(frame.height)} for ${String(Math.ceil(laid.extent))}`,
        posts: `${heightsOf(booting.island).slice(0, first).join(", ")}; then ${[...new Set(each)].join("/")} a change`,
      };
    };
    const minHeight: Host = { applied: (posted) => Math.max(posted, 400) };
    const fixed: Host = { applied: () => 400 };
    const plus13: Host = { applied: (posted) => posted, later: (posted) => posted + 13 };
    const tenth: Host = {
      applied: (posted) => posted,
      later: (posted) => Math.round(posted * 1.1),
    };

    assert.deepStrictEqual(
      {
        fixed: hosted(fixed, (shown) => ({ block: 72 + shown, screens: 1 }), 6),
        minHeight: hosted(minHeight, (shown) => ({ block: 300 + 25 * shown }), 1),
        plus13: [
          hosted(plus13, (shown) => ({ block: 72 + shown, screens: 1 }), 6),
          hosted(plus13, (shown) => ({ block: shown, screens: 2 }), 6),
          hosted(plus13, (shown) => ({ block: 300 + shown, screens: 0.5 }), 6),
          hosted(plus13, (shown) => ({ block: 300 + shown, screens: 0.99 }), 6),
        ],
        tenth: [
          hosted(tenth, (shown) => ({ block: 72 + shown, screens: 1 }), 6),
          hosted(tenth, (shown) => ({ block: shown, screens: 2 }), 6),
          hosted(tenth, (shown) => ({ block: 300 + shown, screens: 0.5 }), 6),
          hosted(tenth, (shown) => ({ block: 300 + shown, screens: 0.99 }), 6),
        ],
      },
      {
        fixed: { end: "frame 400 for 488", posts: "388, 488; then 1 a change" },
        minHeight: { end: "frame 816 for 816", posts: "316; then 1 a change" },
        plus13: [
          { end: "frame 489 for 577", posts: "388, 476, 475, 476; then 2 a change" },
          { end: "frame 1261 for 2538", posts: "616, 1248, 1247, 1248; then 2 a change" },
          { end: "frame 645 for 639", posts: "466, 549, 632; then 1 a change" },
          {
            end: "frame 31613 for 31613",
            posts: "613, 923, 2153, 4601, 4871, 10010, 20236, 20350, 31600; then 1 a change",
          },
        ],
        tenth: [
          { end: "frame 524 for 612", posts: "388, 476, 475, 476; then 2 a change" },
          { end: "frame 1373 for 2762", posts: "616, 1248, 1247, 1248; then 2 a change" },
          { end: "frame 695 for 664", posts: "466, 549, 632; then 1 a change" },
          {
            end: "frame 34760 for 34729",
            posts: "613, 923, 2153, 4601, 4871, 10010, 20236, 20350, 31600; then 1 a change",
          },
        ],
      },
      "plate's island acknowledges each post with the frame element's height it measured, before and after. A host's `min-height: 400px` holds the first post, 316, at 400, which the acknowledgment shows, so its echo is taken there, and 500 px added later is posted, 816, which fits (COLD i7′'s strand (b): 400 for 816 before). A host that holds the frame at 400 px echoes each post at its acknowledgment, the element unmoved, so the frame posts once a change and never waits. A host that sets the frame to each post plus 13 px, or a tenth more, once it has applied it, moves the frame on its own: that move is no echo, and where the content moved along its kept line it is met with no post, so a heading over 100vh, two full-height panels and 50vh over 300 px take at most two posts a change, a probe and the stop, and end where the host holds them, with no post back and forth; 99vh over 300 px reaches its own fixed point, 31,600, in the same nine posts under either host, before either host's move: the judgment of the echo at 4871 posts nothing with the content at 5138, past the post, so the post is followed along the kept slope (`pursued`), and then one post a change, the host's move past the fixed point leaving the frame at 31,613 for 31,613 under +13 px and at 34,760 for 34,729 under a tenth. Before, the chain stood at 4871 for 5138 until the host's move, which it answered from the viewport the host set: 10,036 and 10,979. Before, the host's +13 px drew a post at each resize: an @property transition beside a heading over 100vh reached 333,033 px in 9 s, and a script's animation posted 180 times in 9 s (RED i7′)",
    );
  });

  it("takes each post's echo once the island says it settled, whichever way that word and the frame's viewport come: before the viewport moves, between its move and the rendering, after the rendering, and after the frame has looked", () => {
    const orders = [
      "before the move",
      "between the move and the rendering",
      "after the rendering",
      "after the frame looked",
    ] as const;
    const ordered = (
      order: (typeof orders)[number],
      content: (shown: number) => Content,
    ): string => {
      let shown = 0;
      const layout = observedLayout((height) => laidOut(content(shown), height, 0), {}, unzoomed);
      const booting = booted(layout, layout.observer, layout.viewport, () => 1);
      const follow = (from: number, rounds: number): void => {
        const posted = heightsOf(booting.island).at(-1);

        if (posted === undefined || rounds === 0 || posted === from) {
          return;
        }

        const ack = (when: (typeof orders)[number]): void => {
          if (order === when) {
            booting.landed(posted, from, posted, 1);
          }
        };

        ack("before the move");
        ack("after the frame looked");

        if (order === "after the frame looked") {
          booting.later();
        }

        layout.moveTo(posted);
        ack("between the move and the rendering");
        layout.layOut(posted);
        ack("after the rendering");
        booting.later();
        follow(posted, rounds - 1);
      };

      booting.receive(loadOfA, booting.island);
      layout.layOut(iframe.firstHeight);
      follow(iframe.firstHeight, 20);

      const stop = heightsOf(booting.island).at(-1) ?? iframe.firstHeight;
      const first = heightsOf(booting.island).length;

      shown = 20;
      booting.mutated();
      layout.layOut(stop);
      follow(stop, 20);

      return `${heightsOf(booting.island).slice(0, first).join(", ")} | ${heightsOf(booting.island).slice(first).join(", ")}`;
    };

    assert.deepStrictEqual(
      orders.map(
        (order) =>
          `${order}: ${ordered(order, (shown) => ({ block: 72 + shown, screens: 1 }))}; ${ordered(order, (shown) => ({ block: 300 + shown, screens: 0.5 }))}`,
      ),
      [
        "before the move: 388, 476, 475, 476 | 475, 476; 466, 549, 632 | 672",
        "between the move and the rendering: 388, 476, 475, 476 | 475, 476; 466, 549, 632 | 672",
        "after the rendering: 388, 476, 475, 476 | 475, 476; 466, 549, 632 | 672",
        "after the frame looked: 388, 476, 475, 474, 476 | 475, 474, 476; 466, 549, 632 | 672",
      ],
      "the island says a post settled once its element is at rest, so the frame's viewport has had a frame of the island's to follow; wherever that word comes before the frame's rendering at the new viewport, the observation there is the echo, and a heading over a 100vh block stops at 476 and probes and goes back at a change, and 50vh over 300 px reaches 632 and then 672. Where the viewport comes only after the frame has looked, the echo is judged at the first observation with the viewport moved, and the probe, judged at once, reads as swallowed and goes twice as far, one post more: judged where the viewport had not yet moved, each echo of the heading started a chain at the move, 88 px more each time, to 2148 in twenty posts",
    );
  });

  it("takes each post's echo under a host that moves the frame to the post and 1 px more in alternate frames for ever, once a look finds the viewport moved and no nearer the post: RED i10's rafjitter", () => {
    const jittered = (content: Content, moved: (look: number) => number): string => {
      const layout = observedLayout((height) => laidOut(content, height, 0), {}, unzoomed);
      const booting = booted(layout, layout.observer, layout.viewport, () => 1);
      let from: number = iframe.firstHeight;

      booting.receive(loadOfA, booting.island);
      layout.layOut(iframe.firstHeight);

      for (const _ of Array.from({ length: 8 })) {
        const posted = heightsOf(booting.island).at(-1) ?? from;

        if (posted === from) {
          break;
        }

        booting.landed(posted, from, posted, 1);

        for (const look of Array.from({ length: 12 }, (_each, at) => at)) {
          layout.layOut(posted + moved(look));
          booting.resized();
          booting.step();
        }

        from = posted;
      }

      return `${heightsOf(booting.island).join(", ")}; frame ${String(layout.viewport())} for ${String(Math.ceil(layout.layOut(layout.viewport()).extent))}`;
    };

    assert.deepStrictEqual(
      [
        jittered({ block: 300, screens: 0.5 }, (look) => look % 2),
        jittered({ block: 72, screens: 1 }, (look) => look % 2),
        jittered({ block: 300, screens: 0.5 }, (look) => look),
        jittered({ block: 300, screens: 0.5 }, (look) => (look % 2) * 2 - 1),
        jittered({ block: 300, screens: 0.5 }, (look) => Math.min(0, 10 * look - 40)),
        jittered({ block: 300, screens: 0.5 }, (look) => [-30, -10, 10, 20, 10, 0][look] ?? 0),
        jittered({ block: 300, screens: 0.5 }, (look) => look - 3),
        jittered({ block: 300, screens: 0.5 }, (look) => (look === 0 ? -5 : (look % 2) * look)),
        jittered({ block: 300, screens: 0.5 }, (look) => (look === 0 ? -5 : 1 + (look % 2))),
      ],
      [
        "466, 550, 632, 632; frame 633 for 633",
        "388, 477, 476, 477; frame 478 for 566",
        "466, 550, 632, 632; frame 643 for 638",
        "466, 550, 632, 632; frame 633 for 633",
        "466, 549, 632; frame 632 for 632",
        "466, 549, 632; frame 632 for 632",
        "466, 551, 632, 632; frame 640 for 636",
        "466, 551, 632, 632; frame 643 for 638",
        "466, 550, 632, 632; frame 634 for 633",
      ],
      "the host sets the frame to the post, then 1 px more, in each of its frames, and the frame looks once each of them: no two looks in a row find the viewport the same, and an echo taken only then never came, the frame standing at its first post while the host moved it (RED i10's rafjitter: 391 for 512 px, 416 for 616); a look that finds the viewport moved and no nearer the post takes the echo there, the box observed with it, so 50vh over 300 px reaches its fixed point, 632, by an echo at the post and 1 px more, and a heading over 100vh its stop, 477; a host that drifts the frame 1 px further from the post at each look, whose viewport no look finds again, has the echo taken at the second look the same, and 50vh over 300 px reaches 632 (RED i10l's drift and growjitter), as does a host that moves it 1 px either side of the post in turn, its viewport no nearer the post at the second look, and past it no farther than it started; a host that tweens the frame to the post in 10 px steps, a step a look, has the echo taken at its rest at the post, each look nearer the post than the one before; and a host whose tween overshoots the post by 20 px and comes back has the echo taken at its return, the overshoot's far side waited through (RED i10l's backtween: taken there, the staircase stood at 616 for 814); and a host that drifts the frame up through the post 1 px a look for ever has the echo taken once the viewport is as far past the post as it started below it, and 50vh over 300 px reaches 632 (COLD i10l's drift through the post, which a wait on every look past the post never ended); one that rocks it back to the post and past it wider each time has it taken at the second passage, which may not rise (RED i10l's pastgrow), and one that swings it 1 and 2 px past the post for ever has it taken at the first look that goes no farther past than a look before",
    );
  });

  it("starts each post's looks afresh, so a box the last post's echo was taken at is no echo of the next before two looks find it: a post the host holds, its content changed back and on again between the looks", () => {
    let grown = 0;
    const { booting, layout } = bootedOn(
      () => ({
        block: 300 + grown,
        screens: 0.5,
      }),
      0,
    );

    followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

    const stop = heightsOf(booting.island).at(-1) ?? 0;
    const first = heightsOf(booting.island).length;

    grown = 20;
    booting.mutated();
    layout.layOut(stop);
    booting.later();

    const held = heightsOf(booting.island).at(-1) ?? 0;

    booting.landed(held, stop, stop, 1);
    grown = 0;
    booting.mutated();
    layout.layOut(stop);
    booting.step();
    grown = 20;
    booting.mutated();
    layout.layOut(stop);
    booting.later();

    assert.deepStrictEqual(
      heightsOf(booting.island).slice(first),
      [672],
      "50vh over 300 px stops at 632; 20 px more post 672, which the host holds at 632, and the content changes back to 300 px and on to 320 again between the frame's first two looks after the settle: the looks start afresh at the post, so the box the last post's echo was taken at is found once and the echo is taken at two looks of the content as it ends, 672 already standing. Compared with the last post's looks, the first look took that box as the echo at once, and the content's change after it posted 672 again",
    );
  });

  it("stands a host's move where its layout ends, read in a task after the move's resize, so a change there is one at a fixed viewport: RED i10's N21", () => {
    let grown = 0;
    const { booting, layout } = bootedOn(
      () => ({
        block: 400 + grown,
      }),
      0,
    );

    followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

    const stop = heightsOf(booting.island).at(-1) ?? 0;

    layout.moveTo(stop - 40);
    booting.resized();
    layout.layOut(stop - 116);
    booting.later();
    grown = 20;
    booting.mutated();
    layout.layOut(stop - 116);
    booting.later();

    assert.deepStrictEqual(
      { posts: heightsOf(booting.island), stop },
      { posts: [416, 436], stop: 416 },
      "400 px of content stops at 416; a host moves the frame to 300, its `resize` dispatched at 376, on the way, and its layout ending at 300 after; 20 px added then are a change at the viewport the move left, posted, 436. Read at the `resize` itself, the move stood at 376, and the change, 76 px off it, read as a host's move and posted nothing",
    );
  });

  it("takes a host's move of a tenth of a pixel, shown at ten times its size, as the host's: RED i10's N20", () => {
    const moved = (by: number): string => {
      const { booting, layout } = zoomedOn(
        () => ({ block: 300, screens: 0.5 }),
        { ratio: 1, zoom: 10 },
        0,
      );

      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const stop = heightsOf(booting.island).length;
      const at = layout.viewport();

      layout.layOut(at + by);
      booting.resized();
      booting.later();

      return `${heightsOf(booting.island).slice(0, stop).join(", ")} | ${heightsOf(booting.island).slice(stop).join(", ")}`;
    };

    assert.deepStrictEqual(
      [moved(0.1), moved(-0.1), moved(0.3)],
      ["466, 549, 632 | ", "466, 549, 632 | ", "466, 549, 632 | "],
      "50vh over 300 px, shown at ten times its size, reaches its fixed point, 632; a host's move of the frame by 0.1 px, 6.4 layout units, up or down, or by 0.3, moves the content along its line and is the host's own, which posts nothing. Taken as no move below 8 layout units, the 0.1 px moves read as a change at a fixed viewport, followed by a post, 633",
    );
  });

  it("judges a host's tween at its rest at the post, never at a pause one step short of it: RED i10's N09", async () => {
    const short: Mover = { held: true, moves: (posted) => [posted - 1, posted] };
    const tweened = async (content: Content): Promise<string> => {
      const motion: Moving = { at: 1, from: 0, runs: false, target: () => 0, to: 0 };
      const { booting, layout } = bootedOn(() => content, 0);
      const run = { change: () => {}, changes: 0, height: unsizedFrameHeight };

      layout.layOut(unsizedFrameHeight);
      booting.later();
      await movedBy(booting, layout, short, motion, run, 30);

      return `${heightsOf(booting.island).join(", ")}; frame ${String(run.height)} for ${String(Math.ceil(layout.layOut(run.height).extent))}`;
    };

    assert.deepStrictEqual(
      [
        await tweened({ block: 300, screens: 0.5 }),
        await tweened({ block: 72, screens: 1 }),
        await tweened({ block: 0, screens: 2 }),
      ],
      [
        "391, 512, 632; frame 632 for 632",
        "238, 326, 325, 326; frame 326 for 414",
        "316, 648, 647, 648; frame 648 for 1312",
      ],
      "a host holds the frame where it stood until its tween's first step, then moves it to the post less a step, 1 px, then to the post: the island settles each post where the frame stood, its echo judged short and kept, and the tween's rest at the post is judged as the echo, so 50vh over 300 px reaches 632, a heading over 100vh its stop, 326, and two full-height panels stop at their chain's second post, 1312. Judged also at the pause a step short, each echo was judged twice, once through a viewport off the post: 511 and 325 posted for 512 and 326, and the panels stood at 648 for 1312",
    );
  });

  it("leaves a host's move made while a box waits for a transition's end to that box's own judgment: RED i10's N18", async () => {
    let grown = 0;
    const { booting, layout } = bootedOn(
      () => ({
        block: 400 + grown,
      }),
      0,
    );

    followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

    const stop = heightsOf(booting.island).at(-1) ?? 0;

    booting.animations.push(runningOn("height"));
    grown = 50;
    booting.mutated();
    layout.layOut(stop);
    layout.layOut(stop - 100);
    booting.resized();
    endAll(booting.animations);
    await setImmediate();
    booting.later();

    assert.deepStrictEqual(
      heightsOf(booting.island),
      [416, 466],
      "400 px of content stops at 416; 50 px are added as a transition on the content runs, so the box waits for its end, and the host moves the frame to 316 meanwhile; the transition ended, the box is judged where the move stands, a change at a fixed viewport, and posted, 466. Left alone while the box waited, the move set the change aside as the host's, and the frame stood at 316 for 466",
    );
  });

  it("answers a host's own move that leaves content of a slope below 1 above the viewport with its fixed point, once: COLD i10's RT0n and SH9", () => {
    const moved = (shrinking: number, added: number): string => {
      let block = 0;
      const { booting, layout } = bootedOn(
        () => ({
          block: 920 + block,
          screens: -0.5,
        }),
        0,
      );

      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const stop = heightsOf(booting.island).at(-1) ?? 0;
      const first = heightsOf(booting.island).length;

      block = added;
      layout.layOut(stop - shrinking);
      booting.resized();
      booting.later();
      followed(booting, layout, heightsOf(booting.island).at(-1) ?? stop, stop - shrinking);

      const end = layout.viewport();

      return `${heightsOf(booting.island).slice(0, first).join(", ")} | ${heightsOf(booting.island).slice(first).join(", ")}; frame ${String(end)} for ${String(Math.ceil(layout.layOut(end).extent))}`;
    };

    assert.deepStrictEqual(
      [moved(118, 0), moved(24, 300)],
      ["786, 543, 624 | ; frame 624 for 624", "786, 543, 624 | 824; frame 824 for 824"],
      "`calc(900px − 50vh)` and 20 px, a slope of −0.5, chains 786 and 543, and the content above the viewport there, that line's fixed point is posted, 624, which fits (COLD i10's RT0n, 506 for 683 on main, I6 and I10 under a plain host); a host then moves the frame 118 px down, the content above the viewport, its fixed point the last post, which stands; or 24 px down as a 300 px block comes, and the move, the host's own, is answered with the content's new fixed point, 824, which fits (SH9). Answered with nothing, the frame stood at 624 for 924",
    );
  });

  it("posts the fixed point of content that shrinks as the frame grows only where the content is a step off the frame and no change came with the echo, and goes back to where the content stood shown where the echo leaves the line: CLEAN i10r's venture", () => {
    const ventured = (start: number, signalAt: number): string => {
      let block = start;
      const { booting, layout } = bootedOn(
        () => ({
          block,
          screens: -0.1,
        }),
        0,
      );

      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const stop = heightsOf(booting.island).at(-1) ?? 0;
      const first = heightsOf(booting.island).length;
      let before = stop;

      block += 200;
      booting.mutated();
      layout.layOut(stop);
      booting.later();

      for (const round of Array.from({ length: 20 }, (_, each) => each)) {
        const heights = heightsOf(booting.island);
        const height = heights.at(-1) ?? 0;

        if (heights.length - first === signalAt) {
          block += 3;
          booting.mutated();
          booting.later();
        }

        if (height !== before) {
          layout.layOut(height);
          booting.landed(height, before, height, 1);
          booting.resized();
        }

        booting.later();
        before = height;

        if (heightsOf(booting.island).length === heights.length || round === 19) {
          break;
        }
      }

      const end = layout.viewport();

      return `${heightsOf(booting.island).join(", ")}; frame ${String(end)} for ${String(Math.ceil(layout.layOut(end).extent))}`;
    };
    const flipped = (): string[] => {
      let shown = 0;
      const { booting, layout } = bootedOn(
        () => ({
          block: 323 + shown,
          queries: [{ height: 23 + shown, minHeight: 400 }],
          screens: 0.4,
        }),
        0,
      );
      const host: Host = { applied: (posted) => posted };
      const frame = { height: iframe.firstHeight };

      layout.layOut(iframe.firstHeight);
      booting.later();
      hostFollowed(booting, layout, host, frame);

      return Array.from({ length: 4 }, () => {
        shown = 40 - shown;
        booting.mutated();
        layout.layOut(frame.height);
        booting.later();
        hostFollowed(booting, layout, host, frame);

        return `${String(frame.height)} for ${String(Math.ceil(layout.layOut(frame.height).extent))}`;
      });
    };

    assert.deepStrictEqual(
      { flipped: flipped(), signalled: ventured(314, 2), within: ventured(300, -1) },
      {
        flipped: ["502 for 280", "435 for 213", "481 for 272", "432 for 212"],
        signalled: "300, 500, 480, 485; frame 485 for 485",
        within: "286, 288, 470; frame 470 for 469",
      },
      "`calc(300px − 10vh)`, a slope of −0.1, stops at 288, its content less than a step off the frame, so no fixed point is posted; 200 px more chains to 470, which fits. Posted there, the fixed point stood at 288 for good, 288 for 488. 200 px more with 3 px more in the chain's second post's flight is no line: the chain goes on, 485, which fits; taken as one, its fixed point stood at 484 for 485. A flip at 400 px beside content growing 0.4 px a pixel, toggled by 40 px, which no height fits, ends each toggle where its content stood shown, blank below: the line its echoes give has a fixed point below where the content stood shown, and refitted there, it stood at 266 for 446",
    );
  });

  it("probes below its stop where a chain's two echoes read a slope of 1 or more and the content still overflows, so a step between them is never read as content no height fits: RED i10's F19", () => {
    const stepped = (host: Host): string => {
      const { booting, layout } = bootedOn(
        () => ({
          block: 300,
          queries: [
            { height: 360, minHeight: 500 },
            { height: 460, minHeight: 900 },
            { height: 510, minHeight: 1000 },
          ],
          screens: 0.5,
        }),
        0,
      );
      const frame = { height: iframe.firstHeight };

      layout.layOut(iframe.firstHeight);
      booting.later();
      hostFollowed(booting, layout, host, frame);

      return `${heightsOf(booting.island).join(", ")}; frame ${String(frame.height)} for ${String(Math.ceil(layout.layOut(frame.height).extent))}`;
    };

    assert.deepStrictEqual(
      [stepped({ applied: (posted) => posted }), stepped({ applied: (posted) => posted + 1 })],
      [
        "466, 549, 548, 650, 701, 752; frame 752 for 752",
        "466, 550, 549, 651, 702, 752, 752; frame 753 for 753",
      ],
      "50vh over 300 px with 60 px more from a viewport of 500, 160 from 900 and 210 from 1000: the chain's first two echoes, 466 and 549, straddle the step at 500, so the line through them reads a slope of 1, as content that grows with the viewport and that no height fits does. The frame probes a pixel below its stop, 548, where the content grows half as fast, and chains on from there to its fixed point, 752, which fits, under a plain host and one that sets the frame a pixel past each post. Read as content no height fits, the frame stood at 549 for 651 here, and in Chrome under RED's rafjitter at 512 for 632 in 5 of 28 runs on I10L and 2 of 25 on I10R",
    );
  });

  it("stops waiting for the viewport's rest at a post once a host moves it farther from the post, so a change that waited for that rest is taken: I10R's SH9 under RED's drift", () => {
    const drifted = (host: Host): string => {
      let block = 0;
      const { booting, layout } = bootedOn(
        () => ({
          block: 920 + block,
          screens: -0.5,
        }),
        0,
      );
      const frame = { height: iframe.firstHeight };

      layout.layOut(iframe.firstHeight);
      booting.later();
      hostFollowed(booting, layout, host, frame);

      const first = heightsOf(booting.island).length;

      block = 300;
      booting.mutated();
      layout.layOut(frame.height);
      booting.later();
      hostFollowed(booting, layout, host, frame);

      return `${heightsOf(booting.island).slice(0, first).join(", ")} | ${heightsOf(booting.island).slice(first).join(", ")}; frame ${String(frame.height)} for ${String(Math.ceil(layout.layOut(frame.height).extent))}`;
    };

    assert.deepStrictEqual(
      [drifted({ applied: (posted) => posted + 1, later: (posted) => posted + 3 })],
      ["786, 543, 624 | 923, 774, 824; frame 827 for 823"],
      "`calc(900px − 50vh)` and 20 px reach their fixed point, 624, under a host that sets the frame a pixel past each post and then 3 px past it: the echo is judged at 625, a step off the post, so the frame waits for the viewport's rest at 624, as a host's tween brings it; the host then moves it to 627, farther from the post, so no such rest is coming, and 300 px added there is taken as a change, its chain ending at 824, which fits under the host's 3 px. Waiting on, the change waited for good, and the frame stood at 627 for 923 (Chrome: 638 for 917 under RED's drift, where I6 fits)",
    );
  });

  it("takes no change seen where the frame stood, its post acknowledged but its viewport not yet moved, as that post's echo", () => {
    let content: Content = { block: 72, screens: 1 };
    const layout = observedLayout((height) => laidOut(content, height, 0), {}, unzoomed);
    const booting = booted(layout, layout.observer, layout.viewport, () => 1);

    booting.receive(loadOfA, booting.island);
    followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

    const stop = heightsOf(booting.island).at(-1) ?? iframe.firstHeight;

    content = { block: 72, screens: 0.3 };
    booting.mutated();
    layout.layOut(stop);

    const down = heightsOf(booting.island).at(-1) ?? stop;

    booting.landed(down, stop, down, 1);
    content = { block: 92, screens: 0.3 };
    booting.mutated();
    layout.layOut(stop);
    followed(booting, layout, down, stop);

    assert.deepStrictEqual(
      heightsOf(booting.island),
      [388, 476, 475, 476, 231, 178, 155],
      "a heading over a 100vh block stops at 476; its block set to 30vh, the content fits, a chain, its first post 231, below the stop; the island acknowledges it, and before the viewport moves, 20 px more are seen where the frame stood: no echo, since a range query matches past its value by 1/64 px and the move down is cleared past it, so that observation waits; at 231 the chain samples the content, 177.3, posts 178, and reaches the fixed point, 155, which fits. Taken as the echo where the frame stood, the change posted 251, its line through the wrong viewport",
    );
  });

  it("holds a change every frame beside content that grows as fast as the viewport within a step of its stop: COLD i7′'s RT1 and RT3, through 120 frames", () => {
    const perFrame = (content: (frame: number) => Content): string => {
      let frame = 0;
      const { booting, layout } = bootedOn(() => content(frame), 0);

      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const stop = heightsOf(booting.island).at(-1) ?? iframe.firstHeight;
      const first = heightsOf(booting.island).length;

      for (const each of Array.from({ length: 120 }, (_, at) => at + 1)) {
        frame = each;
        booting.mutated();
        layout.layOut(heightsOf(booting.island).at(-1) ?? stop);
        booting.resized();
        booting.later();
      }

      followed(booting, layout, heightsOf(booting.island).at(-1) ?? stop, stop);

      const during = heightsOf(booting.island).slice(first);
      const ordered = during.toSorted((one, other) => one - other);
      const lowest = ordered[0] ?? stop;
      const highest = ordered.at(-1) ?? stop;

      return `stop ${String(stop)}; ${String(during.length)} posts within ${String(lowest - stop)}..${String(highest - stop)} of it`;
    };

    assert.deepStrictEqual(
      {
        rt1: perFrame((frame) => ({ block: 72 + frame, screens: 1 })),
        rt3: perFrame((frame) => ({ block: frame % 2 === 0 ? 0 : 20, screens: 2 })),
      },
      {
        rt1: "stop 476; 116 posts within -1..0 of it",
        rt3: "stop 1248; 80 posts within -1..0 of it",
      },
      "a change every frame, its mutation before each observation: a block growing a pixel a frame beside a heading over 100vh (RT1), and 20 px shown and hidden every frame beside two full-height panels (RT3). Each probe's echo carries the next frame's change, so its two samples are no line, and the frame goes back to its stop: every post within a pixel of the stop through 120 frames. Chained from the overflowing content's own height instead, RT3 reached 172,344 px in 2 s and RT1 7928 for 8136 (COLD i7′)",
    );
  });

  it("moves the viewport at every probe where a host zooms the frame below 1 on a device ratio above 1, so a later change is posted: COLD i7′'s strand (a)", () => {
    const stranded = (zoom: number, ratio: number): string => {
      let content: Content = { block: 72, screens: 1 };
      const { booting, layout } = zoomedOn(
        () => content,
        {
          ratio,
          zoom,
        },
        0,
      );

      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const changedTo = (next: Content): void => {
        const stop = heightsOf(booting.island).at(-1) ?? iframe.firstHeight;

        content = next;
        booting.mutated();
        followed(booting, layout, stop, stop);
      };

      changedTo({ block: 272, screens: 1 });
      changedTo({ block: 1500 });

      const laid = layout.layOut(heightsOf(booting.island).at(-1) ?? iframe.firstHeight);

      return `${String(zoom)} x ${String(ratio)}: ${heightsOf(booting.island).join(", ")}; content ${String(Math.ceil(laid.extent))}`;
    };

    assert.deepStrictEqual(
      [
        stranded(0.95, 1.25),
        stranded(0.8, 1.5),
        stranded(0.75, 2),
        stranded(0.8, 1.25),
        stranded(0.5, 2),
      ],
      [
        "0.95 x 1.25: 389, 478, 476, 478, 476, 478, 476, 1516; content 1516",
        "0.8 x 1.5: 388, 478, 476, 478, 476, 478, 476, 1516; content 1516",
        "0.75 x 2: 388, 476, 474, 476, 474, 476, 474, 1516; content 1516",
        "0.8 x 1.25: 388, 477, 475, 477, 475, 477, 475, 1516; content 1516",
        "0.5 x 2: 388, 476, 474, 476, 474, 476, 474, 1516; content 1516",
      ],
      "a heading over a 100vh block, 200 px added, then the content replaced by 1500 px, in a frame at a zoom below 1 on a device ratio above 1: the island's acknowledgment carries its ratio, from which the frame tells the zoom from its own resolution, so each probe moves the element by a host pixel or more, two frame pixels here, and its viewport moves; the probe after the replacement finds content that no longer grows with the viewport, and the frame fits it, 1516. With a step of a pixel the probe's viewport stayed where it stood at these pairs, its echo never came, and the replacement was never posted: 327 for 1516 (COLD i7′, 3(a))",
    );
  });

  it("takes a chain to its fixed point in eight posts, and its loads to none: RED's 95vh over 300 px with a late step", () => {
    const { booting, layout } = bootedOn(
      () => ({
        block: 761,
        queries: [{ height: 1261, minHeight: 2000 }],
        screens: 0.95,
      }),
      0,
    );

    followed(booting, layout, 477, 477);

    const chain = heightsOf(booting.island);

    booting.signalled("load");
    followed(booting, layout, heightsOf(booting.island).at(-1) ?? 0, chain.at(-1) ?? 0);
    booting.signalled("load");
    followed(booting, layout, heightsOf(booting.island).at(-1) ?? 0, chain.at(-1) ?? 0);

    assert.deepStrictEqual(
      { chain, signalled: heightsOf(booting.island).slice(chain.length) },
      {
        chain: [1231, 1947, 4574, 5623, 12_242, 25_149, 25_169, 25_540],
        signalled: [],
      },
      "RED i6's 95vh over 300 px with 500 px more at a min-height of 2000, from 477: the first echo posted once more, the estimate, its refit's own height, which the step puts off the kept slope, the line through that and its echo fitted once more, that refit, and its own height, seven posts; the judgment of that last echo posts nothing with the content at 25,187.55, a step past the post, so the post is followed along the kept slope (`pursued`), its fixed point, 25,540, the eighth, which fits, and the loads post nothing. Before, the chain stood at 25,169 for 25,188, and the load posted the drop that last echo held, 25,188, for 25,206",
    );
  });

  it("holds COLD's runaways to a budget: a periodic change at a fixed viewport beside content that grows with the viewport, and one whose observation lands while a post is on its way", () => {
    const runs = runawayCases.map(({ content, name, twice }) => {
      let shown = 0;
      const { booting, layout } = bootedOn(() => content(shown), 0);

      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const stop = heightsOf(booting.island).at(-1) ?? 0;
      const changes = budgeted(
        booting,
        layout,
        () => {
          shown = 20 - shown;
        },
        twice,
        10,
      );

      return `${name}: first stop ${String(stop)}; posts and height after each change ${changes.join(" | ")}`;
    });

    assert.deepStrictEqual(
      runs,
      runawayCases.map(
        ({ name, stop }) =>
          `${name}: first stop ${String(stop)}; posts and height after each change ${Array.from({ length: 10 }, () => `2 to ${String(stop)}`).join(" | ")}`,
      ),
      "each change is at the frame's fixed viewport, beside content whose kept slope is 1 or more and which still overflows the frame: the frame probes one pixel below its stop, and the probe's echo and the stop give the content's line, of slope 1 or more where the change set a new one (P6's 2V and 2.5V in turn), which still overflows, so no height fits it and the frame goes back to its first stop, two posts a change, the overflow scrolling; a chain started at each change whose probe found a new line grew P6 to 491,536,476 px in ten. Before, the changes ran it to Chrome's limit of 33,554,432 px: each change's mutation posted the panels' held drop, its observation then landed in flight and started a chain that added the overflow again. Made twice, the second while the first's post is on its way, it is the same",
    );
  });

  it("judges a change seen while a post is on its way at that post's echo, so a contraction toggled twice, the second while the first's post is on its way, moves between its fixed points", () => {
    let shown = 0;
    const { booting, layout } = bootedOn(
      () => ({
        block: 300 + shown,
        screens: 0.5,
      }),
      0,
    );

    followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

    const stop = heightsOf(booting.island).at(-1) ?? 0;
    const changes = budgeted(
      booting,
      layout,
      () => {
        shown = 20 - shown;
      },
      true,
      6,
    );

    assert.deepStrictEqual(
      { changes, stop },
      {
        changes: ["1 to 672", "1 to 632", "1 to 672", "1 to 632", "1 to 672", "1 to 632"],
        stop: 632,
      },
      "50vh over 300 px stops at 632; each change shows 20 px and hides it and shows it again, the second toggle's observation made while the first's post, its fixed point, is on its way, and waited for: that post's echo checks it and fits, one post a change, 672 and 632 in turn. Chained from nothing instead, each change took three posts",
    );
  });

  it("meets a host's own moves of the frame with no post, waits again for transitions they restart, and judges a step tween's rest at the post as its echo: RED i7‴'s TC2 and TR4 under hosts adding 13 px or a tenth, and TR4, P1 and P13 under a host tweening each post in steps", async () => {
    const plus13: Mover = { held: false, moves: (posted) => [posted + 13] };
    const tenth: Mover = { held: false, moves: (posted) => [Math.round(posted * 1.1)] };
    const steps: Mover = {
      held: true,
      moves: (posted, from) => [
        from + (posted - from) / 3,
        from + (2 * (posted - from)) / 3,
        posted,
      ],
    };
    const hostedRun = async (
      host: Mover,
      filling: {
        readonly content: (moved: number, shown: number) => Content;
        readonly next: (shown: number) => number;
        readonly runs: boolean;
      },
      target: (viewport: number, shown: number) => number,
      changes: number,
    ): Promise<string> => {
      let shown = 0;
      const motion: Moving = {
        at: 1,
        from: target(unsizedFrameHeight, 0),
        runs: filling.runs,
        target: (viewport) => target(viewport, shown),
        to: target(unsizedFrameHeight, 0),
      };
      const { booting, layout } = bootedOn(
        () => filling.content(motion.from + (motion.to - motion.from) * motion.at, shown),
        0,
      );
      const run = {
        change: () => {
          shown = filling.next(shown);
          motion.to = motion.target(run.height);
        },
        changes: host.held ? changes : 0,
        height: unsizedFrameHeight,
      };

      layout.layOut(unsizedFrameHeight);
      booting.later();
      await movedBy(booting, layout, host, motion, run, 30);

      const first = heightsOf(booting.island).length;
      const changedFrom = async (left: number): Promise<readonly number[]> => {
        if (left === 0) {
          return [];
        }

        const before = heightsOf(booting.island).length;

        run.change();
        restarted(booting, motion, run.height);
        booting.mutated();
        layout.layOut(run.height);
        booting.later();
        motion.at = 1;
        endAll(booting.animations);
        booting.signalled("transitionend");
        layout.layOut(run.height);
        await setImmediate();
        booting.later();
        await movedBy(booting, layout, host, motion, run, 30);

        const posts = heightsOf(booting.island).length - before;

        return [posts, ...(await changedFrom(left - 1))];
      };
      const each = await changedFrom(host.held ? 0 : changes);
      const laid = layout.layOut(run.height);
      const heights = heightsOf(booting.island);

      return `${heights.slice(0, Math.min(first, 6)).join(", ")}${first > 6 ? " …" : ""}; ${String(heights.length)} posts${each.length > 0 ? `, ${[...new Set(each)].join("/")} a change` : ""}; highest ${String(highestOf(heights))}; frame ${String(run.height)} for ${String(Math.ceil(laid.extent))}`;
    };
    const panels = {
      content: (moved: number) => ({ block: moved }),
      next: shownOrHidden,
      runs: true,
    };
    const property = {
      content: (moved: number) => ({ block: 72 + moved, screens: 1 }),
      next: shownOrHidden,
      runs: true,
    };
    const flipping = {
      content: (_: number, shown: number) => ({ block: 72 + shown, screens: 1 }),
      next: shownOrHidden,
      runs: false,
    };
    const growing = { ...flipping, next: (shown: number) => shown + 20 };
    const staircase = {
      content: () => ({
        block: 400,
        queries: [
          { height: 600, minHeight: 400 },
          { height: 798, minHeight: 600 },
        ],
      }),
      next: shownOrHidden,
      runs: false,
    };

    assert.deepStrictEqual(
      {
        plus13: {
          tc2: await hostedRun(
            plus13,
            property,
            (viewport, shown) => (shown === 0 ? 0.2 : 0.6) * viewport,
            6,
          ),
          tr4: await hostedRun(plus13, panels, (viewport) => 2 * viewport, 0),
        },
        steps: {
          p1: await hostedRun(steps, flipping, () => 0, 6),
          p13: await hostedRun(steps, growing, () => 0, 6),
          s1: await hostedRun(steps, staircase, () => 0, 0),
          tr4: await hostedRun(steps, panels, (viewport) => 2 * viewport, 0),
        },
        tenth: {
          tc2: await hostedRun(
            tenth,
            property,
            (viewport, shown) => (shown === 0 ? 0.2 : 0.6) * viewport,
            6,
          ),
          tr4: await hostedRun(tenth, panels, (viewport) => 2 * viewport, 0),
        },
      },
      {
        plus13: {
          tc2: "268, 426, 425, 426; 16 posts, 2 a change; highest 426; frame 439 for 615",
          tr4: "316, 674, 673, 674; 4 posts; highest 674; frame 687 for 1390",
        },
        steps: {
          p1: "238, 237, 238, 237, 238, 237 …; 9 posts; highest 238; frame 238 for 326",
          p13: "238, 237, 238, 237, 238, 237 …; 9 posts; highest 238; frame 238 for 446",
          s1: "416, 616, 1430, 814; 4 posts; highest 1430; frame 814 for 814",
          tr4: "316, 648, 647, 648; 4 posts; highest 648; frame 648 for 1312",
        },
        tenth: {
          tc2: "268, 442, 441, 442; 16 posts, 2 a change; highest 442; frame 486 for 672",
          tr4: "316, 712, 711, 712; 4 posts; highest 712; frame 783 for 1582",
        },
      },
      "A host's move after the island settled a post is no echo and no change, and posts nothing, so a post's answer is never answered: under hosts adding 13 px or a tenth 30 ms after each post, an @property length toggled between 20vh and 60vh beside a heading over 100vh (TC2) takes two posts a change, a probe and the stop, as under a plain host, and two full-height panels whose height transitions (TR4) stop after three posts. Each host's move restarts a transition on a viewport length, cancelling the one the frame's look waited for, and the frame waits again for the one now running, never judging a box mid-transition. A host that tweens each post in steps, the island settling where the element had not yet moved, has its tween's rest at the post judged as the post's echo: TR4 posts as under a plain host, and P1, a heading over 100vh with 20 px toggled in the tween's pauses, and P13, 20 px more at each change, keep the slope the host's first move showed, 1, and meet each change with a probe and the stop, 238; a chain at each change, before any slope was kept, ran P1 to 1182 and P13 to 494 here, and two full-height panels to 275,456 px in Chrome. RED's staircase, whose content stops changing once the tween passes its last step, has its rest at the post judged at that step's `resize`, and ends at 814, which fits; judged at an observation alone it stood at 1430 for 814 here and in Chrome. In Chrome 158, before: TC2 304,140 px in 9 s under the tenth and 263,623 in 30 s under 13 px; TR4 Chrome's layout limit within 30 s under the step tween, P13 29,406 px and P1 3010 (RED i7‴)",
    );
  });

  it("judges a box a transition moves at the transition's end, so a transition on a viewport length stops as the same content does without it", async () => {
    const runs = await Effect.runPromise(
      Effect.forEach(transitionCases, ({ content, name, target }) =>
        Effect.promise(async () => {
          const motion = {
            at: 1,
            from: target(unsizedFrameHeight),
            target,
            to: target(unsizedFrameHeight),
          };
          const { booting, layout } = bootedOn(
            () => content(motion.from + (motion.to - motion.from) * motion.at),
            0,
          );

          layout.layOut(unsizedFrameHeight);
          booting.later();
          await transitioned(booting, layout, motion, unsizedFrameHeight, 20);

          return `${name}: ${heightsOf(booting.island).join(", ")}`;
        }),
      ),
    );

    assert.deepStrictEqual(
      runs,
      ["TR2: 238, 326, 325, 326", "TR4: 316, 648, 647, 648", "TR3: 391, 512, 511, 512, 1032"],
      "a box a transition moves is judged at the transition's end: TR2, a heading over a full-height block whose height transitions, posts 238 and 326 and stops, as R4 does; TR4, two full-height panels, 316 and 648 as the panels do, and 1312 for the drop its transitionend posts at once, which the slope then holds; TR3, 50vh over 300 px with 200 px a min-height of 500 brings in by a transition, reaches its fixed point, 1032. Before, each frame of the transition, restarted by each post, was a change: 500 posts in 9 s, or Chrome's limit",
    );
  });

  it("defers a box only for a transition that can move one, and judges it once the transitions running at its observation have ended: COLD i7's TRX1, TRX2 and AN1, each property's, and a stream of height transitions", async () => {
    const beside = async (
      running: RunAnimation,
      content: (added: number) => Content,
    ): Promise<string> => {
      let added = 0;
      const { booting, layout } = bootedOn(() => content(added), 0);

      booting.animations.push(running);
      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const stop = heightsOf(booting.island).at(-1) ?? iframe.firstHeight;

      added = 200;
      booting.mutated();
      followed(booting, layout, stop, stop);

      const during = heightsOf(booting.island).join(", ");

      endAll(booting.animations);
      await setImmediate();
      booting.later();
      followed(
        booting,
        layout,
        heightsOf(booting.island).at(-1) ?? stop,
        heightsOf(booting.island).at(-1) ?? stop,
      );

      return `${during} | ended: ${heightsOf(booting.island).join(", ")}`;
    };
    const properties = await Effect.runPromise(
      Effect.forEach(
        [
          "opacity",
          "color",
          "box-shadow",
          "outline-width",
          "filter",
          "visibility",
          "transform",
          "translate",
          "all",
          "--shade",
          "unknown",
        ],
        (property) =>
          Effect.promise(
            async () =>
              `${property}: ${await beside(runningOn(property), (moved) => ({ block: 300 + moved }))}`,
          ),
      ),
    );
    const an1 = await beside(spinningOn("spin"), (moved) => ({ block: 300 + moved, screens: 0.5 }));
    const trx1 = await beside(runningOn("opacity"), (moved) => ({
      block: 300 + moved,
      screens: 0.5,
    }));
    const trx2 = await beside(runningOn("opacity"), (moved) => ({ block: 300 + moved }));
    let added = 0;
    const streamed = bootedOn(() => ({ block: 300 + added }), 0);
    const stream = [runningOn("height"), runningOn("height"), runningOn("height")] as const;

    followed(streamed.booting, streamed.layout, iframe.firstHeight, iframe.firstHeight);
    streamed.booting.animations.push(stream[0]);
    added = 200;
    streamed.booting.mutated();
    streamed.layout.layOut(316);
    await setImmediate();
    streamed.booting.later();

    const whileRunning = heightsOf(streamed.booting.island).join(", ");

    streamed.booting.animations.push(stream[1]);
    stream[0].end();
    streamed.booting.animations.splice(0, 1);
    await setImmediate();
    streamed.booting.later();

    const atFirstEnd = heightsOf(streamed.booting.island).join(", ");

    streamed.booting.animations.push(stream[2]);
    stream[1].end();
    streamed.booting.animations.splice(0, 1);
    await setImmediate();
    streamed.booting.later();
    endAll(streamed.booting.animations);
    await setImmediate();
    streamed.booting.later();

    assert.deepStrictEqual(
      {
        an1,
        properties,
        stream: { atFirstEnd, end: heightsOf(streamed.booting.island).join(", "), whileRunning },
        trx1,
        trx2,
      },
      {
        an1: "466, 549, 632, 1032 | ended: 466, 549, 632, 1032",
        properties: [
          "opacity: 316, 516 | ended: 316, 516",
          "color: 316, 516 | ended: 316, 516",
          "box-shadow: 316, 516 | ended: 316, 516",
          "outline-width: 316, 516 | ended: 316, 516",
          "filter:  | ended: 516",
          "visibility:  | ended: 516",
          "transform:  | ended: 516",
          "translate:  | ended: 516",
          "all:  | ended: 516",
          "--shade:  | ended: 516",
          "unknown:  | ended: 516",
        ],
        stream: { atFirstEnd: "316, 516", end: "316, 516", whileRunning: "316" },
        trx1: "466, 549, 632, 1032 | ended: 466, 549, 632, 1032",
        trx2: "316, 516 | ended: 316, 516",
      },
      "a transition of a property that only paints, opacity, a colour, a shadow, an outline, moves no box, so a box observed while it runs is judged at once: COLD i7's TRX2, 300 px with 200 more beside an opacity transition kept running, posts 316 and 516, where it stayed at 316; TRX1, 50vh over 300 px with 200 more, reaches 1032. A transition of any other property, a filter, visibility, a transform, `all`, a custom or an unknown property, may move one, so the box waits for its end, and is judged then, 516. A CSS animation is no transition, so AN1, beside an infinite spin, is never deferred. In a stream of height transitions, each begun before the last ends, the change seen while the first ran waits while it runs, its timers run and nothing posted, and is judged once that one ends, the second still running, and posted, 516",
    );
  });

  it("finds its echoes at a zoom, its viewport whole host pixels, and probes by a quantum the zoom tells apart: r4 with 200 px added at zooms 1.25, 1.1, 0.8, 1.5 on a device ratio of 1.25, and 0.5, and on device ratios of 1.25 and 1.1 alone, 2 at a zoom of 1.25, 2.75 at 1.1, and 1.25 at 0.9", () => {
    const zoomed = (zoom: number, ratio: number): string => {
      let added = 0;
      const { booting, layout } = zoomedOn(
        () => ({ block: 72 + added, screens: 1 }),
        { ratio, zoom },
        0,
      );

      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const stop = heightsOf(booting.island).at(-1) ?? iframe.firstHeight;

      added = 200;
      booting.mutated();
      followed(booting, layout, stop, stop);

      return `${heightsOf(booting.island).join(", ")}; viewport ${String(layout.viewport())}`;
    };
    let shown = 0;
    const unsized = zoomedOn(
      () => ({ block: 65 + 1 / 64 + shown, screens: 1 }),
      { ratio: 1, zoom: 1.25 },
      0,
    );

    followed(unsized.booting, unsized.layout, 120, 120);

    const stop = heightsOf(unsized.booting.island).join(", ");
    const toggles = toggled(
      unsized.booting,
      unsized.layout,
      () => {
        shown = 20 - shown;
      },
      20,
    );

    assert.deepStrictEqual(
      [
        zoomed(1.25, 1),
        zoomed(1.1, 1),
        zoomed(0.8, 1),
        zoomed(1.5, 1.25),
        zoomed(0.5, 1),
        `${stop}; toggled ${[...new Set(toggles.flat())].join(" ")}`,
        zoomed(1, 1.25),
        zoomed(1, 1.1),
        zoomed(1.25, 2),
        zoomed(1.5, 1.25),
        zoomed(1.1, 2.75),
        zoomed(0.9, 1.25),
      ],
      [
        "388, 476, 475, 476, 475, 476; viewport 476",
        "388, 477, 476, 477, 476, 477; viewport 477.27272727272725",
        "388, 476, 474, 476, 474, 476; viewport 476.25",
        "389, 478, 477, 478, 477, 478; viewport 478.4",
        "388, 476, 474, 476, 474, 476; viewport 476",
        "202, 284, 283, 284; toggled 283 284",
        "388, 476, 475, 476, 475, 476; viewport 476",
        "388, 477, 476, 477, 476, 477; viewport 477.27272727272725",
        "388, 476, 475, 476, 475, 476; viewport 476",
        "389, 478, 477, 478, 477, 478; viewport 478.4",
        "389, 478, 477, 478, 477, 478; viewport 478.34710743801645",
        "389, 479, 477, 479, 477, 479; viewport 480",
      ],
      "a frame's viewport snaps to whole host pixels, the nearest, on a device ratio of 1, and above 1 to whole device pixels of the host pixels above the post, each the next up, up to 1.33 px off its post (Chrome 158): the frame stands at a post once its viewport has moved from where it stood toward the post, which the snap never reverses. r4, a heading over a 100vh block, stops at its second post at each zoom and ratio, and the 200 px added after probes one quantum below and goes back, the content still overflowing; at 0.8 and at 0.5 the quantum is two pixels, a host pixel or more, so the probe's viewport is another. A heading over a 100vh block whose height is 1/64 px off whole, from Chrome's unsized frame at a zoom of 1.25, 120 px, stands at 202.4 for its first post and at 284 for its second, so the posts read a slope of 0.995, a contraction whose bound posts content plus viewport again and again; through the viewports measured the slope is 1 to within what they resolve, and the frame stops at 284 and moves one pixel and back at each of twenty toggles. In Chrome the posts' slope ran T1 at a zoom of 1.25 to 16,653,994 px; a window of half a pixel about each post missed a probe's viewport and its return's on a ratio of 2 at a zoom of 1.25, 0.6 px off, and the frame waited for good; and in I7, `(height: 239px)` never matched a viewport of 239.2 at a zoom of 1.25, no echo came, and r4 grew to 131,562 px in 9 s",
    );
  });

  it("reaches a height media query's fixed point, stops one that flips at the posted height, and stays stopped through later signals", () => {
    const runs = queryCases.map(({ content, name }) => {
      const { booting, layout } = bootedOn(() => content, 0);
      const shown = (): number => heightsOf(booting.island).at(-1) ?? iframe.firstHeight;
      const postsAfter = (type: string): string => {
        const before = shown();

        booting.signalled(type);
        followed(booting, layout, shown(), before);

        return heightsOf(booting.island).join(", ");
      };

      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const posts = [
        heightsOf(booting.island).join(", "),
        postsAfter("transitionend"),
        postsAfter("animationend"),
        postsAfter("load"),
      ];

      return `${name}: ${posts.join(" | ")}`;
    });

    assert.deepStrictEqual(
      runs,
      queryCases.map(({ name, posts }) => `${name}: ${posts.join(" | ")}`),
      "COLD's query reaches 616 and raises nothing more; RED's flip stops at 477, scrolling, and after one signal at 877, blank below; `V + c` posts nothing more for any signal; `2V + c` once more, at the first",
    );
  });
});

/**
 * An event the run dispatches, with the members the frame or a planted read takes: a window
 * listener's `currentTarget`, `target`, `srcElement` and `composedPath()`, a message's `data` and
 * `source`, an input event's `view`, an error's `message`, a rejection's `reason`, a `pagehide`'s
 * `persisted`.
 */
interface RunEvent {
  readonly colno?: number;
  readonly composedPath?: () => readonly object[];
  readonly pointerId?: number;
  readonly currentTarget?: object;
  readonly data?: object | number | undefined;
  readonly filename?: string;
  readonly lineno?: number;
  readonly message?: string;
  readonly persisted?: boolean;
  readonly reason?: Error | string;
  readonly source?: object;
  readonly srcElement?: object;
  readonly inputType?: string;
  readonly isTrusted?: boolean;
  readonly repeat?: boolean;
  readonly target?: object;
  readonly timeStamp?: number;
  readonly stopImmediatePropagation?: () => void;
  readonly view?: object;
}

/**
 * An element of the run's document: its tag, the listeners the frame adds to it by type, the
 * members it writes, its document, and a way for the run's own scripts to fire it an event.
 */
interface RunElement {
  crossOrigin?: string;
  readonly addEventListener: (type: string, listener: (event: RunEvent) => void) => void;
  readonly append: (...children: readonly unknown[]) => void;
  readonly dataset: { pciDom?: string };
  readonly fire: (type: string, event: RunEvent) => void;
  innerHTML: string;
  readonly listeners: Map<string, (event: RunEvent) => void>;
  readonly ownerDocument: object;
  src: string;
  readonly style: OwnStyle;
  readonly tag: string;
}

/**
 * An event the frame dispatches at a target of its own in a run, by its type.
 */
interface RunDispatched {
  readonly type: string;
}

/**
 * Listeners by event type, each type's in the order they were added, and the object they were
 * added to.
 */
interface Listeners extends Map<string, ((event: RunEvent) => void)[]> {
  readonly capturing: WeakSet<(event: RunEvent) => void>;
  owner: object;
}

/**
 * Give an object's empty listeners.
 *
 * @returns The listeners, their owner to be set once the object is made.
 */
const listenersOf = (): Listeners =>
  Object.assign(new Map(), { capturing: new WeakSet(), owner: {} });

/**
 * A run of the frame page's script in a `node:vm` context of its own, a realm with no member of the
 * roster of `#plate/test/browser-floor.ts`, as a browser of the hosts' floor has none: the names
 * read and the moment `define` was installed, in order; the context's window; the island; the
 * listeners added to the window and to the document; the elements the frame made, in order, but its
 * wrapper; the island's posts; the timers the frame set, by their ids; its `ResizeObserver` and
 * `MutationObserver` callbacks, each handed the records it is given, none where none are; the
 * elements its `ResizeObserver`s observe, and how many times it took back its `MutationObserver`'s
 * records; the declarations set on each element the frame made, its wrapper among them; the
 * document's body, its root and the wrapper, a way to put a new body in the body's place, and one
 * to open the document anew, as `document.open()` does: every listener of the window's and the
 * document's erased, and a new root and body in the old ones' place;
 * the viewport's height and resolution, which `matchMedia` answers
 * by; the body's bottom, which each observation's block size sets, the content's extent; two
 * ways to run a script of the PCI's in the same context: as code of the PCI's own outside any
 * module script, and as a module file the frame loaded runs, the document's `currentScript` that
 * script element while it runs; a way to put the island's message into the context's realm, as
 * HTML's structured clone does; and a way to read which of some members the realm has.
 */
interface Run {
  readonly clone: (data: IslandData) => object | number | undefined;
  readonly framing: { frames: (() => void)[]; held: boolean };
  readonly elements: RunElement[];
  readonly evaluate: (source: string) => void;
  readonly ranAs: (source: string, as: RunElement | undefined) => void;
  readonly global: object;
  readonly island: object;
  readonly log: string[];
  readonly declared: (element: object | undefined) => Map<string, string> | undefined;
  readonly mutations: ((records: readonly object[]) => void)[];
  readonly observers: ((entries: readonly object[]) => void)[];
  readonly on: Listeners;
  readonly onDocument: Listeners;
  readonly animations: RunAnimation[];
  readonly page: {
    readonly body: () => object;
    readonly root: object;
    readonly wrapper: () => RunElement | undefined;
  };
  readonly posted: FrameToPage[];
  readonly reached: (paths: readonly string[]) => string;
  readonly opened: () => void;
  readonly replaceBody: () => void;
  readonly timers: Map<number, () => void>;
  readonly viewport: { height: number; resolution: number };
  readonly wrapped: { bottom: number };
  readonly acked: { count: number };
  readonly sent: { readonly kind: string; readonly posts: number }[];
  readonly taken: { count: number };
  readonly watched: readonly object[];
}

/**
 * The name the boot's script runs under in a run, by which its coverage is found.
 */
const bootFile = "frame-boot.js";

/**
 * Add a listener to a list of listeners by type, noting whether it was added in capture.
 *
 * @param listeners The listeners, by type.
 * @param type The type.
 * @param listener The listener.
 */
const listen = (
  listeners: Listeners,
  type: string,
  listener: (event: RunEvent) => void,
  options: AddEventListenerOptions | boolean | undefined,
): void => {
  const capture = options === true || (options !== false && options?.capture === true);

  if (capture) {
    listeners.capturing.add(listener);
  }

  listeners.set(type, [...(listeners.get(type) ?? []), listener]);
};

/**
 * Dispatch an event to the listeners of a type at their owner, its target, each called as a browser
 * calls it, with its `this` the listeners' owner: those added in capture first, then the others,
 * each in the order added, as DOM runs a target's listeners; none after one that called
 * `stopImmediatePropagation`.
 *
 * @param listeners The listeners, by type, and their owner.
 * @param type The type.
 * @param event The event.
 */
const dispatch = (listeners: Listeners, type: string, event: RunEvent): void => {
  const added = listeners.get(type) ?? [];
  const stopped = { now: false };
  const seen: RunEvent = {
    ...event,
    stopImmediatePropagation: () => {
      stopped.now = true;
    },
  };

  for (const listener of [
    ...added.filter((each) => listeners.capturing.has(each)),
    ...added.filter((each) => !listeners.capturing.has(each)),
  ]) {
    if (!stopped.now) {
      listener.call(listeners.owner, seen);
    }
  }
};

/**
 * A script that makes each value the context's stubs give the boot a value of the context's own
 * realm, as the messages the island posts are (`Run.clone`), so the boot's calls on them meet the
 * realm's built-ins, floored, and never the test's: each observation's entries and each media
 * query's answer, copied as JSON is, but each entry's target, whose identity the boot compares;
 * and the document's font faces and animations, each list a realm's array of the stubs' own
 * objects, whose identity the boot compares too.
 */
const inRealm = `(() => {
  const Observer = ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(report) { this.observer = new Observer((entries) => report(Array.from(entries, ({ target, ...entry }) => ({ ...JSON.parse(JSON.stringify(entry)), target })))); }
    observe(target) { this.observer.observe(target); }
    unobserve(target) { this.observer.unobserve(target); }
  };
  const Mutations = MutationObserver;
  globalThis.MutationObserver = class {
    constructor(report) { this.observer = new Mutations((records) => report(Array.from(records, ({ attributeName, target }) => ({ attributeName, target })))); }
    observe(target, options) { this.observer.observe(target, options); }
    takeRecords() { return Array.from(this.observer.takeRecords()); }
  };
  const answer = matchMedia;
  globalThis.matchMedia = (query) => JSON.parse(JSON.stringify(answer(query)));
  const faces = document.fonts;
  const animations = document.getAnimations;
  Object.defineProperty(document, "fonts", { get: () => Array.from(faces) });
  Object.defineProperty(document, "getAnimations", { value: () => Array.from(animations()) });
})();`;

/**
 * Run a script in a `node:vm` context whose global records each read of every name in
 * {@link replaceable}, as the name, and the installing of `define`, as `"define"`. `parent` gives
 * the island, and every other name undefined. `window` is that global, and so are `this` at the
 * script's top, the document's `defaultView` and an element's `ownerDocument.defaultView`, so a
 * read through any of them reaches the same recording global.
 *
 * @param script The script's text.
 * @param hash The frame's URL's fragment, its nonce after the `#`.
 * @returns The run, its script evaluated.
 */
const ran = (script: string, hash: string): Run => {
  const frames: (() => void)[] = [];
  const framing = { frames, held: false };
  const wrapped = { bottom: 0, made: false };
  const log: string[] = [];
  const posted: FrameToPage[] = [];
  const on = listenersOf();
  const onDocument = listenersOf();
  const elements: RunElement[] = [];
  const timers = new Map<number, () => void>();
  const observers: ((entries: readonly object[]) => void)[] = [];
  const mutations: ((records: readonly object[]) => void)[] = [];
  const taken = { count: 0 };
  const watched: object[] = [];
  const declarations = new WeakMap<object, Map<string, string>>();
  const made: { wrapper?: RunElement } = {};
  const viewport = { height: 0, resolution: 1 };
  const acked = { count: 0 };
  const sent: { readonly kind: string; readonly posts: number }[] = [];
  const animations: RunAnimation[] = [];

  const installed = new Map<string, FixtureContext | FixtureDefine>();
  let timed = 0;
  const island = {
    postMessage: (message: FrameToPage) => {
      posted.push(message);
    },
  };
  const sandbox = {
    CustomEvent: class {
      detail: unknown = undefined;
    },
    Element: RunCapturing,
    Event: class {
      readonly type: string;

      constructor(type: string) {
        this.type = type;
      }
    },
    EventTarget: class {
      readonly listeners: ((event: RunDispatched) => void)[] = [];

      addEventListener(_type: string, listener: (event: RunDispatched) => void): void {
        this.listeners.push(listener);
      }

      dispatchEvent(event: RunDispatched): boolean {
        for (const listener of this.listeners) {
          Result.try(() => {
            listener(event);
          }).pipe(
            Result.mapError((thrown) => {
              dispatch(on, "error", {
                colno: 1,
                currentTarget: sandbox,
                filename: "https://frame.example/module.js",
                lineno: 1,
                message: `Uncaught ${String(thrown)}`,
                target: sandbox,
              });
            }),
          );
        }

        return true;
      }
    },
    MutationObserver: class {
      readonly observed: Document[] = [];

      constructor(report: (records: readonly object[]) => void) {
        mutations.push((records) => {
          report(records);
        });
      }

      observe(target: Document): void {
        this.observed.push(target);
      }

      takeRecords(): readonly MutationRecord[] {
        taken.count += 1;

        return [];
      }
    },
    PointerEvent: RunPointerEvent,
    ResizeObserver: class {
      readonly observed: Element[] = [];

      constructor(report: (entries: readonly object[]) => void) {
        observers.push((entries) => {
          const [entry] = entries;
          const sizes: unknown = Predicate.hasProperty(entry, "borderBoxSize")
            ? entry.borderBoxSize
            : undefined;
          const size: unknown = Array.isArray(sizes) ? sizes.at(0) : undefined;

          if (Predicate.hasProperty(size, "blockSize") && Predicate.isNumber(size.blockSize)) {
            wrapped.bottom = size.blockSize;
          }

          report(entries);
        });
      }

      observe(target: Element): void {
        this.observed.push(target);
        watched.push(target);
      }

      unobserve(target: Element): void {
        this.observed.splice(this.observed.indexOf(target), 1);

        if (watched.includes(target)) {
          watched.splice(watched.indexOf(target), 1);
        }
      }
    },
    addEventListener: (
      type: string,
      listener: (event: RunEvent) => void,
      options: AddEventListenerOptions | boolean | undefined,
    ) => {
      listen(on, type, listener, options);
    },
    clearTimeout: (id: number) => {
      timers.delete(id);
    },
    fire: (type: string, event: RunEvent) => {
      dispatch(on, type, event);
    },
    getComputedStyle: () => ({
      getPropertyValue: (property: string) =>
        new Map([
          ["margin-top", "0px"],
          ["zoom", "1"],
        ]).get(property) ?? "",
    }),
    location: { hash },
    matchMedia: (query: string) => ({
      matches: mediaMatches(query, viewport.height, viewport.resolution),
    }),
    requestAnimationFrame: (rendered: () => void) => {
      if (framing.held) {
        framing.frames.push(rendered);
      } else {
        rendered.call(sandbox);
      }
    },
    setTimeout: (later: () => void) => {
      timed += 1;
      timers.set(timed, later);

      return timed;
    },
  };
  /**
   * The document's font faces, as Safari 18 has them, no event from their set: a web font whose
   * `loaded` the boot takes as a signal, once however many observations find it.
   */
  const faces = [{ loaded: Promise.resolve(null), status: "loading" }];
  const scripted: ScriptedDocument<RunElement> = { currentScript: null };
  /**
   * Give an element of the run's document its own style, which records each declaration set on it,
   * by property (`Run.declared`), and lays out nothing by it.
   *
   * @param element The element.
   * @returns The element, styled.
   */
  const styled = <Styled extends object>(
    element: Styled,
  ): Styled & { readonly style: OwnStyle } => {
    const declared = new Map<string, string>();

    declarations.set(element, declared);

    return Object.assign(element, {
      style: {
        setProperty: (property: string, value: string) => {
          declared.set(property, value);
        },
      },
    });
  };
  /**
   * Make a body of the run's document, its box the content's, which takes every declaration and
   * lays out nothing by it.
   *
   * @returns The body.
   */
  const bodyOf = () =>
    styled({
      append: () => {},
      getBoundingClientRect: () => wrapped,
      ownerDocument: {},
      scrollTop: 0,
    });
  const documentOf = {
    addEventListener: (
      type: string,
      listener: (event: RunEvent) => void,
      options: AddEventListenerOptions | boolean | undefined,
    ) => {
      listen(onDocument, type, listener, options);
    },
    body: bodyOf(),
    createElement: (tag: string): RunElement => {
      const listeners = new Map<string, (event: RunEvent) => void>();
      const declared = new Map<string, string>();
      const element: RunElement = {
        addEventListener: (type, listener) => {
          listeners.set(type, listener);
        },
        append: () => {},
        dataset: {},
        fire: (type, event) => {
          const listener = listeners.get(type);

          listener?.call(element, event);
        },
        innerHTML: "",
        listeners,
        ownerDocument: documentOf,
        src: "",
        style: {
          setProperty: (property, value) => {
            declared.set(property, value);
          },
        },
        tag,
      };

      declarations.set(element, declared);

      if (tag === "div" && !wrapped.made) {
        wrapped.made = true;
        made.wrapper = element;

        return Object.assign(element, { getBoundingClientRect: () => ({ bottom: 0 }) });
      }

      elements.push(element);

      return element;
    },
    get currentScript() {
      return scripted.currentScript;
    },
    defaultView: sandbox,
    documentElement: styled({ dir: "", lang: "", scrollTop: 0 }),
    fonts: faces,
    getAnimations: () => animations,
    head: { append: () => {} },
    made: elements,
    title: "",
  };

  documentOf.body.ownerDocument = documentOf;
  on.owner = sandbox;
  onDocument.owner = documentOf;

  for (const name of replaceable) {
    Object.defineProperty(sandbox, name, {
      configurable: true,
      get: () => {
        log.push(name);

        return name === "parent" ? island : undefined;
      },
    });
  }

  Object.defineProperty(sandbox, "define", {
    configurable: true,
    get: () => installed.get("define"),
    set: (value: FixtureDefine) => {
      log.push("define");
      installed.set("define", value);
    },
  });
  Object.defineProperty(sandbox, "qtiCustomInteractionContext", {
    configurable: true,
    get: () => installed.get("qtiCustomInteractionContext"),
    set: (value: FixtureContext) => {
      installed.set("qtiCustomInteractionContext", value);
    },
  });

  Object.defineProperty(sandbox, "document", { value: documentOf });
  Object.defineProperty(sandbox, "window", { value: sandbox });

  const context = createContext(sandbox);

  runInContext(`(${String(removeLaterMembers)})(${JSON.stringify(laterMembers)});`, context, {
    filename: "floor.js",
  });
  runInContext(inRealm, context, { filename: "stubs.js" });
  runInContext(script, context, { filename: bootFile });

  return {
    acked,
    animations,
    clone: (data) => {
      const cloned: unknown = runInContext(
        `JSON.parse(${JSON.stringify(JSON.stringify(data))})`,
        context,
      );

      return Predicate.isObject(cloned) || Predicate.isNumber(cloned) ? cloned : undefined;
    },
    declared: (element) => (element === undefined ? undefined : declarations.get(element)),
    elements,
    evaluate: (source) => {
      runInContext(source, context, { filename: "module.js" });
    },
    framing,
    global: sandbox,
    island,
    log,
    mutations,
    observers,
    on,
    onDocument,
    opened: () => {
      on.clear();
      onDocument.clear();
      documentOf.documentElement = styled({ dir: "", lang: "", scrollTop: 0 });
      documentOf.body = Object.assign(bodyOf(), { ownerDocument: documentOf });
    },
    page: {
      body: () => documentOf.body,
      get root() {
        return documentOf.documentElement;
      },
      wrapper: () => made.wrapper,
    },
    posted,
    ranAs: (source, as) => {
      scripted.currentScript = as ?? null;
      runInContext(source, context, { filename: "module.js" });
      scripted.currentScript = null;
    },
    reached: (paths) => {
      const found: unknown = runInContext(
        `(${String(reachedMembers)})(${JSON.stringify(paths)});`,
        context,
      );

      return Predicate.isString(found) ? found : "";
    },
    replaceBody: () => {
      documentOf.body = Object.assign(bodyOf(), { ownerDocument: documentOf });
    },
    sent,
    taken,
    timers,
    viewport,
    watched,
    wrapped,
  };
};

/**
 * Run every timer the frame has set, in order, and those they set, which a `Map`'s iteration
 * reaches as they are added, each as HTML calls it, with its `this` the window; a frame that sets
 * a timer from each of its timers for ever, a wait that never ends, fails the run by name once it
 * has run ten thousand, so no test that drives one hangs.
 *
 * @param run The run.
 */
const ranOut = (run: Run): void => {
  let timersRun = 0;

  for (const [id, timer] of run.timers) {
    timersRun += 1;
    assert.isAtMost(
      timersRun,
      10_000,
      "the frame's timers ran on past ten thousand: a wait that never ends",
    );
    run.timers.delete(id);
    timer.call(run.global);
  }
};

/**
 * What a message to the frame carries: the island's message, or what another window, or no
 * window's protocol, sends: an object with or without a kind and a nonce, or no object at all.
 */
type IslandData = PageMessage | { readonly kind?: string; readonly nonce?: string } | number;

/**
 * The island's message as the event the frame's window listener hears, no record kept of it.
 *
 * @param run The run.
 * @param data The island's message.
 * @returns The event.
 */
const fromIslandAs = (run: Run, data: IslandData): RunEvent => ({
  composedPath: () => [run.global],
  currentTarget: run.global,
  data: run.clone(data),
  source: run.island,
  srcElement: run.global,
  target: run.global,
});

/**
 * A message from the island, as the frame's window listener hears it, its kind kept in order
 * with how many posts the frame had made when it came.
 *
 * @param run The run.
 * @param data The message.
 * @returns The event.
 */
const fromIsland = (run: Run, data: IslandData): RunEvent => {
  const kind = Predicate.isNumber(data) ? undefined : data.kind;

  if (kind !== undefined) {
    run.sent.push({ kind, posts: run.posted.length });
  }

  return fromIslandAs(run, data);
};

/**
 * Acknowledge, as plate's island does, each height the run's frame posted since the last
 * acknowledgment: the element's height before it, the viewport's height in the run, and after, the
 * post, on a host with a device pixel ratio of 1 whose rules leave the post as it is; or, for a
 * held frame, after as before.
 *
 * @param run The run.
 * @param held Whether a host holds the element where it was.
 */
const acked = (run: Run, held: boolean): void => {
  const posts = run.posted.flatMap((message) =>
    message.kind === "height" ? [message.pixels] : [],
  );

  for (const pixels of posts.slice(run.acked.count)) {
    const from = run.viewport.height;

    run.acked.count += 1;
    dispatch(
      run.on,
      "message",
      fromIsland(run, {
        from,
        height: held ? from : pixels,
        kind: "landed",
        nonce,
        pixels,
        ratio: 1,
      }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: held ? from : pixels, kind: "settled", nonce, pixels }),
    );
  }
};

/**
 * An event at the frame's window, its `currentTarget` and `target` the window.
 *
 * @param run The run.
 * @param event The event's own members.
 * @returns The event.
 */
const atWindow = (run: Run, event: RunEvent): RunEvent => ({
  ...event,
  composedPath: () => [run.global],
  currentTarget: run.global,
  srcElement: run.global,
  target: run.global,
});

/**
 * The island's `load`, for routes and an entry, with one template.
 *
 * @param routes The routes.
 * @param entry The entry module's id, none where the PCI names none.
 * @returns The message.
 */
const loadOf = (routes: readonly PciFrameRoute[], entry: string | null): PageMessage => {
  const load: PageLoad = {
    digest: frameDigest,
    dir: "ltr",
    kind: "load",
    lang: "en",
    markup: "<p>markup</p>",
    nonce,
    ratio: 1,
    routes,
    templates: ["<b>template</b>"],
    title: "PCI",
  };

  return entry === null ? load : { ...load, entry };
};

/**
 * A route of one primary location and no fallback.
 *
 * @param id The route's id.
 * @returns The route.
 */
const routeOf = (id: string): PciFrameRoute => ({ id, primary: `modules/${id}.js` });

/**
 * A route of one primary location and a fallback after it, `modules/fallback.js`, which alone
 * holds a wait for the primary (reading `pci-wait-before-fallback`).
 *
 * @param id The route's id.
 * @param primaryWaitSeconds The primary's wait before the fallback, in seconds, 0 for no limit.
 * @returns The route.
 */
const fallingBackOf = (id: string, primaryWaitSeconds: number): PciFrameRoute => ({
  ...routeOf(id),
  fallback: { location: "modules/fallback.js", primaryWaitSeconds },
});

/**
 * The script element the frame made last.
 *
 * @param run The run.
 * @returns The element, none where it made none.
 */
const lastScript = (run: Run): RunElement | undefined =>
  run.elements.findLast((element) => element.tag === "script");

/**
 * A PCI module, as its file's script runs it in the frame: named modules that resolve as AMD has
 * them (one that fills `exports`, one whose factory is a value, one wrapped as CommonJS that
 * `require`s another, two that depend on each other), and an anonymous one, the entry, that asks
 * for them all with the bridge, `require`, `exports` and `module`, calls `require` each way, and
 * registers a non-factory and then its factory, whose instance keeps `ondone` for later.
 */
const wholeModule = `
define("b", ["exports"], function (exports) { exports.value = 1; });
define("c", { constant: true });
define("d", function (require, exports, module) { module.exports = require("c"); });
define("e", ["e2"], function (x) { return x; });
define("e2", ["e"], function (x) { return x; });
define(["qtiCustomInteractionContext", "b", "d", "e", "require", "exports", "module"], function (context, b, d, e, req) {
  req(["c"], function () {});
  req("nothing");
  req(5);
  context.register({});
  context.register({
    getInstance: function (dom, configuration) {
      var instance = {
        getResponse: function () { return { base: { integer: 1 } }; },
        getState: function () { return ""; },
        oncompleted: function () {},
      };
      globalThis.finish = function () { configuration.ondone(instance, { base: { integer: 1 } }, ""); };
      configuration.onready(instance, "");
      return instance;
    },
    typeIdentifier: "urn:qti-pie:test:read",
  });
});
`;

/**
 * Fire the PCI's `qti-interaction-changed` at the frame's `dom`, from a script of the PCI's, with a
 * detail.
 *
 * @param detail The detail's source text.
 * @returns The script.
 */
const changedWith = (detail: string): string =>
  `var changed = new CustomEvent("qti-interaction-changed"); changed.detail = ${detail}; document.made.find((each) => each.tag === "div").fire("qti-interaction-changed", changed);`;

/**
 * Drive the observations of a run's root through every way the frame follows its height, each run
 * of them begun at a width of its own so its chain starts afresh, as `wholeLife` lists them.
 *
 * @param run The run.
 * @param observer The run's `ResizeObserver` callback.
 * @returns Once they have been driven.
 */
const observedLife = async (
  run: Run,
  observer: (entries: readonly object[]) => void,
): Promise<void> => {
  const observe = (entries: readonly object[]): void => {
    observer(entries);
    acked(run, false);
    ranOut(run);
  };

  observe([]);
  observe([{ borderBoxSize: [] }]);
  observe([{ borderBoxSize: [{ blockSize: 216, inlineSize: 600 }] }]);
  observer([{ borderBoxSize: [{ blockSize: 216, inlineSize: 600 }], target: run.page.wrapper() }]);
  run.viewport.height = 216;
  observe([{ borderBoxSize: [{ blockSize: 240, inlineSize: 600 }] }]);
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);
  run.viewport.height = 240;
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);
  observe([{ borderBoxSize: [{ blockSize: 250, inlineSize: 600 }] }]);

  for (const mutated of run.mutations) {
    mutated([]);
  }

  observe([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
  run.viewport.height = 250;
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);
  run.viewport.height = 300;
  observe([{ borderBoxSize: [{ blockSize: 330, inlineSize: 600 }] }]);
  run.viewport.height = 375;
  observe([{ borderBoxSize: [{ blockSize: 375, inlineSize: 600 }] }]);

  for (const mutated of run.mutations) {
    mutated([]);
  }

  observe([{ borderBoxSize: [{ blockSize: 400, inlineSize: 610 }] }]);
  run.viewport.height = 400;
  observe([{ borderBoxSize: [{ blockSize: 500, inlineSize: 610 }] }]);
  run.viewport.height = 500;
  observe([{ borderBoxSize: [{ blockSize: 500, inlineSize: 610 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 520, inlineSize: 610 }] }]);
  run.viewport.height = 520;
  observe([{ borderBoxSize: [{ blockSize: 520, inlineSize: 610 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 519.5, inlineSize: 610 }] }]);
  run.viewport.resolution = 0.8;
  observe([{ borderBoxSize: [{ blockSize: 518.5, inlineSize: 610 }] }]);
  run.viewport.resolution = 1;
  observe([{ borderBoxSize: [{ blockSize: 530, inlineSize: 610 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 600, inlineSize: 610 }] }]);
  run.viewport.height = 531;
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);
  dispatch(run.onDocument, "load", {});
  acked(run, false);
  run.viewport.height = 600;
  observe([{ borderBoxSize: [{ blockSize: 610, inlineSize: 610 }] }]);
  run.viewport.resolution = 0.8;
  observe([{ borderBoxSize: [{ blockSize: 900, inlineSize: 610 }] }]);
  run.viewport.height = 598;
  observe([{ borderBoxSize: [{ blockSize: 900 - (2 * 70) / 11, inlineSize: 610 }] }]);
  run.viewport.height = 600;
  observe([{ borderBoxSize: [{ blockSize: 5, inlineSize: 610 }] }]);
  run.viewport.height = 5;
  observe([{ borderBoxSize: [{ blockSize: 6, inlineSize: 610 }] }]);
  run.viewport.resolution = 1;

  observe([{ borderBoxSize: [{ blockSize: 1100, inlineSize: 620 }] }]);
  run.viewport.height = 1100;
  observe([{ borderBoxSize: [{ blockSize: 1300, inlineSize: 620 }] }]);
  run.viewport.height = 1300;
  observe([{ borderBoxSize: [{ blockSize: 1400, inlineSize: 620 }] }]);
  run.viewport.height = 1500;
  observe([{ borderBoxSize: [{ blockSize: 1500, inlineSize: 620 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 1520, inlineSize: 620 }] }]);
  run.viewport.height = 1540;
  observe([{ borderBoxSize: [{ blockSize: 1540, inlineSize: 620 }] }]);
  run.viewport.height = 1560;
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);
  observe([{ borderBoxSize: [{ blockSize: 1550, inlineSize: 620 }] }]);
  run.viewport.height = 1580;
  observe([{ borderBoxSize: [{ blockSize: 1600, inlineSize: 620 }] }]);
  run.viewport.height = 1600;
  observe([{ borderBoxSize: [{ blockSize: 1610, inlineSize: 620 }] }]);
  dispatch(
    run.on,
    "message",
    fromIsland(run, { from: 0, height: 0, kind: "landed", nonce, pixels: 1, ratio: 1 }),
  );

  observe([{ borderBoxSize: [{ blockSize: 2050, inlineSize: 630 }] }]);
  run.viewport.height = 2050;
  observe([{ borderBoxSize: [{ blockSize: 2125, inlineSize: 630 }] }]);
  run.viewport.height = 2125;
  observe([{ borderBoxSize: [{ blockSize: 2181.25, inlineSize: 630 }] }]);
  run.viewport.height = 2350;
  observe([{ borderBoxSize: [{ blockSize: 2293.75, inlineSize: 630 }] }]);
  run.viewport.height = 2238;
  observe([{ borderBoxSize: [{ blockSize: 2237.75, inlineSize: 630 }] }]);

  observe([{ borderBoxSize: [{ blockSize: 3000, inlineSize: 640 }] }]);
  run.viewport.height = 3000;
  observe([{ borderBoxSize: [{ blockSize: 3100, inlineSize: 640 }] }]);
  run.viewport.height = 3100;
  observe([{ borderBoxSize: [{ blockSize: 3150, inlineSize: 640 }] }]);
  run.viewport.height = 3200;
  observe([{ borderBoxSize: [{ blockSize: 3700, inlineSize: 640 }] }]);
  run.viewport.height = 3700;
  observe([{ borderBoxSize: [{ blockSize: 3950, inlineSize: 640 }] }]);
  run.viewport.height = 4200;
  observe([{ borderBoxSize: [{ blockSize: 4300, inlineSize: 640 }] }]);
  run.viewport.height = 4534;
  observe([{ borderBoxSize: [{ blockSize: 4600, inlineSize: 640 }] }]);
  run.viewport.height = 4600;
  observe([{ borderBoxSize: [{ blockSize: 4600, inlineSize: 640 }] }]);

  observe([{ borderBoxSize: [{ blockSize: 5000, inlineSize: 650 }] }]);
  run.viewport.height = 5000;
  observe([{ borderBoxSize: [{ blockSize: 5200, inlineSize: 650 }] }]);
  run.viewport.height = 5200;
  observe([{ borderBoxSize: [{ blockSize: 5398, inlineSize: 650 }] }]);
  run.viewport.height = 10_598;
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);
  run.viewport.height = 5398;
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);

  observe([{ borderBoxSize: [{ blockSize: 6000, inlineSize: 660 }] }]);
  run.viewport.height = 6000;
  observe([{ borderBoxSize: [{ blockSize: 6100, inlineSize: 660 }] }]);

  for (const mutated of run.mutations) {
    mutated([]);
  }

  run.viewport.height = 6100;
  observe([{ borderBoxSize: [{ blockSize: 6300, inlineSize: 660 }] }]);
  run.viewport.height = 6300;
  observe([{ borderBoxSize: [{ blockSize: 6700, inlineSize: 660 }] }]);
  run.animations.push(runningOn("height"));
  observe([{ borderBoxSize: [{ blockSize: 6800, inlineSize: 660 }] }]);
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);
  endAll(run.animations);
  dispatch(run.onDocument, "transitionend", {});
  acked(run, false);
  await setImmediate();
  ranOut(run);
  acked(run, false);
  run.viewport.height = 6299;
  observe([{ borderBoxSize: [{ blockSize: 6797, inlineSize: 660 }] }]);
  run.viewport.height = 6300;
  observe([{ borderBoxSize: [{ blockSize: 6800, inlineSize: 660 }] }]);
  run.animations.push(runningOn("height"));
  observe([{ borderBoxSize: [{ blockSize: 7100, inlineSize: 660 }] }]);
  dispatch(run.onDocument, "transitionend", {});
  acked(run, false);
  ranOut(run);
  acked(run, false);
  endAll(run.animations);
  observe([{ borderBoxSize: [{ blockSize: 7200, inlineSize: 660 }] }]);
  await setImmediate();
  ranOut(run);
  acked(run, false);
  run.viewport.height = 6299;
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);
  run.viewport.height = 7200;
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);

  observe([{ borderBoxSize: [{ blockSize: 8000, inlineSize: 670 }] }]);
  run.viewport.height = 8000;
  observe([{ borderBoxSize: [{ blockSize: 8100, inlineSize: 670 }] }]);
  run.viewport.height = 8100;
  observe([{ borderBoxSize: [{ blockSize: 8300, inlineSize: 670 }] }]);
  dispatch(run.onDocument, "load", {});
  acked(run, false);
  run.viewport.height = 8300;
  observe([{ borderBoxSize: [{ blockSize: 8700, inlineSize: 670 }] }]);

  observe([{ borderBoxSize: [{ blockSize: 300, inlineSize: 675 }] }]);
  run.viewport.height = 400;
  observe([{ borderBoxSize: [{ blockSize: 500, inlineSize: 680 }] }]);
  run.viewport.height = 499.5;
  observe([{ borderBoxSize: [{ blockSize: 599.5, inlineSize: 680 }] }]);
  run.viewport.height = 599.5;
  observe([{ borderBoxSize: [{ blockSize: 699.5, inlineSize: 680 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 719.5, inlineSize: 680 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 739.5, inlineSize: 680 }] }]);

  observe([{ borderBoxSize: [{ blockSize: 300, inlineSize: 682 }] }]);
  run.viewport.height = 700;
  observe([{ borderBoxSize: [{ blockSize: 800, inlineSize: 685 }] }]);
  run.viewport.height = 800;
  observer([{ borderBoxSize: [{ blockSize: 900, inlineSize: 685 }] }]);
  observer([{ borderBoxSize: [{ blockSize: 910, inlineSize: 685 }] }]);
  acked(run, true);
  observe([{ borderBoxSize: [{ blockSize: 920, inlineSize: 685 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 300, inlineSize: 687 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 3000, inlineSize: 690 }] }]);
  run.viewport.height = 3000;
  observe([{ borderBoxSize: [{ blockSize: 3100, inlineSize: 690 }] }]);
  run.viewport.height = 3100;
  observe([{ borderBoxSize: [{ blockSize: 3150, inlineSize: 690 }] }]);
  run.viewport.height = 3200;
  observe([{ borderBoxSize: [{ blockSize: 3700, inlineSize: 690 }] }]);
  run.viewport.height = 3700;
  observe([{ borderBoxSize: [{ blockSize: 3950, inlineSize: 690 }] }]);
  run.viewport.height = 4200;
  observe([{ borderBoxSize: [{ blockSize: 4300, inlineSize: 690 }] }]);
  run.viewport.height = 4534;
  observe([{ borderBoxSize: [{ blockSize: 4600, inlineSize: 690 }] }]);

  for (const mutated of run.mutations) {
    mutated([]);
  }

  run.viewport.height = 4600;
  observe([{ borderBoxSize: [{ blockSize: 4650, inlineSize: 690 }] }]);
  run.viewport.height = 4650;
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);
  observe([{ borderBoxSize: [{ blockSize: 300, inlineSize: 695 }] }]);
  run.viewport.height = 0;
  observe([{ borderBoxSize: [{ blockSize: 9000, inlineSize: 700 }] }]);
  run.viewport.height = 9000;
  observe([{ borderBoxSize: [{ blockSize: 9100, inlineSize: 700 }] }]);
  run.viewport.height = 9100;
  observe([{ borderBoxSize: [{ blockSize: 9200, inlineSize: 700 }] }]);
  observer([{ borderBoxSize: [{ blockSize: 9300, inlineSize: 702 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 9300, inlineSize: 701 }] }]);
  run.viewport.height = 9300;
  dispatch(run.on, "resize", {});
  ranOut(run);
  acked(run, false);
  observe([{ borderBoxSize: [{ blockSize: 9310, inlineSize: 701 }] }]);
  dispatch(run.on, "message", fromIsland(run, { height: 0, kind: "settled", nonce, pixels: 1 }));
  observe([{ borderBoxSize: [{ blockSize: 300, inlineSize: 705 }] }]);
  run.viewport.height = 300;
  observe([{ borderBoxSize: [{ blockSize: 372, inlineSize: 710 }] }]);
  run.viewport.height = 372;
  observe([{ borderBoxSize: [{ blockSize: 444, inlineSize: 710 }] }]);
  run.viewport.height = 444;
  observe([{ borderBoxSize: [{ blockSize: 516, inlineSize: 710 }] }]);
  ranOut(run);
  run.viewport.height = 460;
  observe([{ borderBoxSize: [{ blockSize: 532, inlineSize: 710 }] }]);
  observer([{ borderBoxSize: [{ blockSize: 572, inlineSize: 710 }] }]);

  for (const mutated of run.mutations) {
    mutated([]);
  }

  acked(run, false);
  ranOut(run);
  run.viewport.height = 444;
  observe([{ borderBoxSize: [{ blockSize: 600, inlineSize: 710 }] }]);
  ranOut(run);
  run.viewport.height = 650;
  observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 715 }] }]);
  acked(run, true);
  ranOut(run);
  run.viewport.height = 500;
  observe([{ borderBoxSize: [{ blockSize: 300, inlineSize: 715 }] }]);
  run.viewport.height = 300;
  observe([{ borderBoxSize: [{ blockSize: 300, inlineSize: 715 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 300, inlineSize: 718 }] }]);

  const cancelled = runningOn("height");

  run.animations.push(cancelled);
  observer([{ borderBoxSize: [{ blockSize: 340, inlineSize: 718 }] }]);
  run.viewport.height = 320;
  cancelled.end();
  run.animations.splice(0);

  const restarting = runningOn("height");

  run.animations.push(restarting);
  await setImmediate();
  ranOut(run);
  restarting.end();
  run.animations.splice(0);
  await setImmediate();
  ranOut(run);
  observer([{ borderBoxSize: [{ blockSize: 380, inlineSize: 718 }] }]);

  const awaited = runningOn("height");

  run.animations.push(awaited);
  acked(run, false);
  ranOut(run);
  run.viewport.height = 380;
  awaited.end();
  run.animations.splice(0);

  const rerun = runningOn("height");

  run.animations.push(rerun);
  await setImmediate();
  ranOut(run);
  rerun.end();
  run.animations.splice(0);
  await setImmediate();
  ranOut(run);
  observer([{ borderBoxSize: [{ blockSize: 700, inlineSize: 720 }] }]);

  const moving = runningOn("height");

  run.animations.push(moving);
  acked(run, false);
  dispatch(
    run.on,
    "message",
    fromIsland(run, { height: 700, kind: "settled", nonce, pixels: 700 }),
  );
  ranOut(run);
  moving.end();
  run.animations.splice(0);
  await setImmediate();
  run.viewport.height = 700;
  ranOut(run);
};

/**
 * Drive a run of the frame through its whole life, and every way it is entered on the way: messages
 * that are no island's (no object, no nonce, an unknown kind, another nonce, another window), an
 * `instantiate` before the `load`, the `load` and a second one, the PCI's module file
 * (`wholeModule`), a factory chosen that is not registered and then one that is, a second
 * `instantiate`, an input before and after, each way the PCI fires `qti-interaction-changed`,
 * `ondone`, observations of the root, each run of them begun at a width of its own so its chain
 * starts afresh (`observedLife`: an entry with no box; chains, estimates and their refits, probes
 * below a stop and the returns to it; changes at a fixed viewport, and changes seen while a post
 * is on its way; echoes taken before their move reached the frame, judged at the move by the
 * timer after the `resize`; a host's own moves of the frame and a host holding it; transitions a
 * move restarts, a host's tween resting between its steps, `load`s and mutations; resolutions of
 * 1 and 0.8; and an episode's bound reached), a `resize`, an uncaught error,
 * unhandled rejections, a message the frame posts itself, a `pagehide` the back/forward
 * cache keeps, `complete` twice, and the `pagehide` that unloads it. Each event names the frame's
 * window where a browser's would.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const wholeLife = async (run: Run): Promise<void> => {
  const typeIdentifier = "urn:qti-pie:test:read";

  for (const data of [5, {}, { kind: "unknown", nonce }, { kind: "complete", nonce: "other" }]) {
    dispatch(run.on, "message", fromIsland(run, data));
  }

  dispatch(run.on, "message", { ...fromIsland(run, { kind: "complete", nonce }), source: {} });
  dispatch(run.on, "message", fromIsland(run, instantiateOf(typeIdentifier)));
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  dispatch(run.on, "pointerdown", atWindow(run, { isTrusted: true, timeStamp: 0 }));
  dispatch(run.on, "keydown", atWindow(run, { isTrusted: true, timeStamp: 10 }));
  dispatch(run.on, "keydown", atWindow(run, { isTrusted: true, repeat: true, timeStamp: 20 }));
  run.evaluate(changedWith("{}"));
  dispatch(run.onDocument, "pointerup", { view: run.global });
  ranOut(run);
  run.ranAs(wholeModule, lastScript(run));
  lastScript(run)?.fire("load", {});
  run.ranAs("define(function () {});", lastScript(run));
  await setImmediate();
  dispatch(run.on, "message", fromIsland(run, instantiateOf("urn:qti-pie:test:unregistered")));
  dispatch(run.on, "message", fromIsland(run, instantiateOf(typeIdentifier)));
  dispatch(run.on, "message", fromIsland(run, instantiateOf(typeIdentifier)));
  dispatch(run.onDocument, "pointerup", { view: run.global });
  ranOut(run);
  dispatch(run.onDocument, "pointerup", { view: run.global });
  ranOut(run);
  run.evaluate(
    changedWith(
      `{ interaction: { getResponse: function () { return 2; }, getState: function () { return ""; } }, responseIdentifier: "R2", valid: true, value: { base: { integer: 3 } } }`,
    ),
  );
  run.evaluate(changedWith("{}"));
  run.evaluate(changedWith("{ value: undefined }"));
  run.evaluate(changedWith("5"));
  run.evaluate(
    `document.made.find((each) => each.tag === "div").fire("qti-interaction-changed", {});`,
  );
  run.evaluate("finish();");

  await Effect.runPromise(
    Effect.forEach(run.observers, (observer) => Effect.promise(() => observedLife(run, observer)), {
      discard: true,
    }),
  );

  dispatch(
    run.on,
    "error",
    atWindow(run, { colno: 1, filename: thrower, lineno: 1, message: "thrown" }),
  );
  dispatch(run.on, "unhandledrejection", atWindow(run, { reason: new Error("rejected") }));
  run.evaluate(
    'fire("unhandledrejection", { currentTarget: window, reason: new Error("rejected"), target: window });',
  );
  dispatch(run.on, "message", {
    ...fromIsland(run, { kind: "complete", nonce }),
    source: run.global,
  });
  dispatch(run.on, "pagehide", atWindow(run, { persisted: true }));
  dispatch(run.on, "message", fromIsland(run, { kind: "complete", nonce }));
  dispatch(run.on, "message", fromIsland(run, { kind: "complete", nonce }));
  dispatch(run.on, "pointerdown", atWindow(run, { isTrusted: true, timeStamp: 60_000 }));
  dispatch(run.onDocument, "pointerup", { view: run.global });
  ranOut(run);
  run.evaluate(changedWith("{}"));
  dispatch(run.on, "pagehide", atWindow(run, { persisted: false }));
  await setImmediate();
};

/**
 * Drive a run whose one route's primary does not load, but its fallback does, beside a route with
 * no location, the PCI naming no entry module, then complete it before any factory is chosen.
 *
 * @param run The run.
 * @returns Once driven.
 */
const fallenBack = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([fallingBackOf("a", 0), { id: "z" }], null)));
  lastScript(run)?.fire("error", {});
  await setImmediate();
  run.ranAs("define(function () { return 1; });", lastScript(run));
  lastScript(run)?.fire("load", {});
  await setImmediate();
  dispatch(run.on, "message", fromIsland(run, { kind: "complete", nonce }));
};

/**
 * Drive a run whose first route's only location does not load, and whose script then reports
 * loading after all, which the settled load ignores.
 *
 * @param run The run.
 * @returns Once driven.
 */
const exhausted = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a"), routeOf("b")], "a")));
  lastScript(run)?.fire("error", {});
  lastScript(run)?.fire("load", {});
  await setImmediate();
};

/**
 * Drive a run whose primary, a fallback after it, does not load within the fallback's stated
 * wait, so the fallback loads instead and its script defines nothing; the primary's module
 * defined late, and its script's `load` late, change nothing of the settled load.
 *
 * @param run The run.
 * @returns Once driven.
 */
const timedOut = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([fallingBackOf("a", 5)], "a")));

  const primaryScript = lastScript(run);

  ranOut(run);
  await setImmediate();
  lastScript(run)?.fire("load", {});
  primaryScript?.fire("load", {});
  run.ranAs('define("a", function () {});', primaryScript);
  lastScript(run)?.fire("load", {});
  await setImmediate();
};

/**
 * Drive a run whose entry module depends on a module no route defines, its primary's wait before
 * its fallback longer than any timer holds.
 *
 * @param run The run.
 * @returns Once driven.
 */
const missingDependency = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([fallingBackOf("a", 1e9)], "a")));
  run.ranAs('define(["missing"], function () {});', lastScript(run));
  lastScript(run)?.fire("load", {});
  await setImmediate();
};

/**
 * Drive a run whose entry module no route defines.
 *
 * @param run The run.
 * @returns Once driven.
 */
const missingEntry = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "x")));
  run.ranAs("define(function () {});", lastScript(run));
  lastScript(run)?.fire("load", {});
  await setImmediate();
};

/**
 * Drive a run whose loader's own code throws as it loads a route: the document's head refuses the
 * script the frame puts in it, as a member the floor lacks would, so the load ends in an error of
 * the frame's own, which it answers as it answers any other failure, by name.
 *
 * @param run The run.
 * @returns Once driven.
 */
const brokenLoad = async (run: Run): Promise<void> => {
  run.evaluate('document.head.append = () => { throw new TypeError("append refused"); };');
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  await setImmediate();
};

/**
 * The source of a module that registers a factory for a type identifier, a factory whose
 * `getInstance` gives an empty interaction.
 *
 * @param typeIdentifier The type identifier.
 * @returns The source.
 */
const registeringModule = (typeIdentifier: string): string =>
  `define(["qtiCustomInteractionContext"], function (context) { context.register({ getInstance: function () { return {}; }, typeIdentifier: ${JSON.stringify(typeIdentifier)} }); });`;

/**
 * Drive a run whose module registers, then a timer of its throws before the island instantiates
 * it: the load is answered already, so the error answers nothing again.
 *
 * @param run The run.
 * @returns Once driven.
 */
const strayAfter = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.ranAs(registeringModule("urn:qti-pie:test:late"), lastScript(run));
  lastScript(run)?.fire("load", {});
  await setImmediate();
  dispatch(
    run.on,
    "error",
    atWindow(run, {
      colno: 3,
      filename: thrower,
      lineno: 9,
      message: "thrown in a timer after it registered",
    }),
  );
  dispatch(
    run.on,
    "unhandledrejection",
    atWindow(run, { reason: new Error("a fetch the module made failed") }),
  );
  await setImmediate();
};

/**
 * Drive a run in which a timer throws while a second route still loads, and then the routes load
 * and register: the error comes before the answer, so the answer is the `failed` it names.
 *
 * @param run The run.
 * @returns Once driven.
 */
const strayBefore = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a"), routeOf("b")], "a")));
  run.ranAs(registeringModule("urn:qti-pie:test:early"), lastScript(run));
  lastScript(run)?.fire("load", {});
  await setImmediate();
  dispatch(
    run.on,
    "error",
    atWindow(run, {
      colno: 3,
      filename: thrower,
      lineno: 9,
      message: "thrown in a timer while b loads",
    }),
  );
  run.ranAs('define("b", function () {});', lastScript(run));
  lastScript(run)?.fire("load", {});
  await setImmediate();
};

/**
 * Drive a run whose factory refuses as the bridge calls its `getInstance`, its error the
 * instantiation's own: the `failed` that answers the island's `instantiate`, and no other.
 *
 * @param run The run.
 * @returns Once driven.
 */
const refusedInstance = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.ranAs(
    'define(["qtiCustomInteractionContext"], function (context) { context.register({ getInstance: function () { fire("error", { colno: 1, currentTarget: window, filename: "https://frame.example/modules/a.js", lineno: 2, message: "refused by its factory", target: window }); return 1; }, typeIdentifier: "urn:qti-pie:test:refusing" }); });',
    lastScript(run),
  );
  lastScript(run)?.fire("load", {});
  await setImmediate();
  dispatch(run.on, "message", fromIsland(run, instantiateOf("urn:qti-pie:test:refusing")));
};

/**
 * Drive a run in which a route's primary throws an error the browser masks as it runs, and its
 * fallback one unmasked; then, with no script running, one throws masked and one unmasked, a script
 * dispatches an `error` of its own that names no file, a picture fails to load, whose `error` the
 * window hears only in capture, an anonymous `define` names no module, and a
 * promise is rejected, with no error, before the PCI runs.
 *
 * @param run The run.
 * @returns Once driven.
 */
const thrownEarly = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([fallingBackOf("a", 0)], "a")));
  run.ranAs(
    'fire("error", { colno: 0, currentTarget: window, filename: "", lineno: 0, message: "Script error.", target: window });',
    lastScript(run),
  );
  await setImmediate();
  run.ranAs(
    'fire("error", { colno: 7, currentTarget: window, filename: "https://frame.example/modules/fallback.js", lineno: 3, message: "thrown while loading", target: window });',
    lastScript(run),
  );
  await setImmediate();
  dispatch(
    run.on,
    "error",
    atWindow(run, { colno: 0, filename: "", lineno: 0, message: "Script error." }),
  );
  dispatch(
    run.on,
    "error",
    atWindow(run, { colno: 5, filename: thrower, lineno: 9, message: "thrown in a timer" }),
  );
  dispatch(run.on, "error", atWindow(run, {}));
  dispatch(run.on, "error", { currentTarget: run.global, target: {} });
  run.evaluate("define(function () {});");
  dispatch(run.on, "unhandledrejection", atWindow(run, { reason: "no error" }));
};

/**
 * Drive a run whose island's `load` names another frame page by its digest, and then one that
 * names none and carries no other field the frame reads now, as an island built before the page
 * carried a digest: an older tab's.
 *
 * @param run The run.
 * @returns Once driven.
 */
const staleLoad = async (run: Run): Promise<void> => {
  dispatch(
    run.on,
    "message",
    fromIsland(run, { ...loadOfA, digest: Brand.nominal<FrameDigest>()("another") }),
  );
  dispatch(run.on, "message", fromIsland(run, { kind: "load", nonce }));
  await setImmediate();
};

/**
 * Drive a run whose entry module's factory throws as the frame runs it, after its script loaded.
 *
 * @param run The run.
 * @returns Once driven.
 */
const factoryThrew = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.ranAs(
    'define(["b"], function () {}); define("b", function () { throw new Error("thrown in its factory"); });',
    lastScript(run),
  );
  lastScript(run)?.fire("load", {});
  await setImmediate();
};

/**
 * Drive a run whose entry module's factory requires a module whose factory throws, and catches the
 * throw, as a PCI does to test for an optional feature.
 *
 * @param run The run.
 * @returns Once driven.
 */
const caughtRequire = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.ranAs(
    'define("b", function () { throw new Error("no webgl"); }); define(["require", "qtiCustomInteractionContext"], function (require, context) { var b; try { b = require("b"); } catch (e) { b = "fallback"; } context.register({ getInstance: function () { return {}; }, typeIdentifier: "urn:qti-pie:test:optional" }); });',
    lastScript(run),
  );
  lastScript(run)?.fire("load", {});
  await setImmediate();
};

/**
 * Drive a run whose factory's `getInstance` gives no interaction.
 *
 * @param run The run.
 * @returns Once driven.
 */
const noInteraction = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.ranAs(
    'define(["qtiCustomInteractionContext"], function (context) { context.register({ getInstance: function () { return 1; }, typeIdentifier: "urn:qti-pie:test:none" }); });',
    lastScript(run),
  );
  lastScript(run)?.fire("load", {});
  await setImmediate();
  dispatch(run.on, "message", fromIsland(run, instantiateOf("urn:qti-pie:test:none")));
};

/**
 * Drive a run through a host that moves the frame to its post and 1 px more in alternate frames,
 * beside content that is not sized from the viewport: the frame's first post, the island's word
 * that it settled, then three looks, the viewport at the post, 1 px more and the post again.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const jitteredLife = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;

  for (const observer of run.observers) {
    observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
  }

  dispatch(
    run.on,
    "message",
    fromIsland(run, { from: 150, height: 300, kind: "landed", nonce, pixels: 300, ratio: 1 }),
  );
  ranOut(run);
  dispatch(
    run.on,
    "message",
    fromIsland(run, { height: 300, kind: "settled", nonce, pixels: 300 }),
  );

  for (const height of [296, 301, 300, 301]) {
    const [timer] = run.timers;

    run.viewport.height = height;

    if (timer !== undefined) {
      run.timers.delete(timer[0]);
      timer[1].call(run.global);
    }
  }

  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run whose content toggles 20 px at each of the frame's looks while its viewport stands
 * still, then holds: the frame's first post, the island's word that it settled, four looks with
 * the content at 300, 320, 300 and 320 px, then the rest.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const toggledLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(300);
  dispatch(
    run.on,
    "message",
    fromIsland(run, { from: 150, height: 300, kind: "landed", nonce, pixels: 300, ratio: 1 }),
  );
  run.viewport.height = 300;
  ranOut(run);
  dispatch(
    run.on,
    "message",
    fromIsland(run, { height: 300, kind: "settled", nonce, pixels: 300 }),
  );

  for (const blockSize of [300, 320, 300, 320]) {
    const [timer] = run.timers;

    observe(blockSize);

    if (timer !== undefined) {
      run.timers.delete(timer[0]);
      timer[1].call(run.global);
    }
  }

  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run under a host that moves the frame between its stop and a pixel past it for ever:
 * 50vh over 300 px reaches its fixed point, 632; the host's move to 633 is its own, the move back
 * to 632 a viewport seen since the post with the content as it was there, nothing; then 300 px
 * more, seen at 633 again, a change at a viewport seen since the post, followed.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const jitteredBackLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 633;
  observe(632.5);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 633;
  observe(932.5);
  await setImmediate();
};

/**
 * Drive a run under a host that moves the frame between its stop and a pixel past it: 50vh over
 * 300 px reaches 632, the host moves it to 633, back to 632, and to 633 and 1/64 px, a viewport
 * seen since the post to within what a range query tells apart, where 100 px fewer stand: a change
 * at that viewport, followed.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const jitteredDropLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 633;
  observe(632.5);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 633 + 1 / 64;
  observe(532.5);
  await setImmediate();
};

/**
 * Drive a run whose host moves the frame from its stop, 632, to 640, observed on the kept line,
 * 636, where a mutation takes 300 px away, and then to 648 before the next observation, 340: a
 * mutation moved the content at the viewport last observed, which a second mutation at 648 before
 * that observation does not undo, so the move to 648 comes with a change, followed.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const mutatedMoveLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 640;
  run.wrapped.bottom = 636;
  dispatch(run.on, "resize", {});
  observe(636);
  run.wrapped.bottom = 336;

  for (const mutated of run.mutations) {
    mutated([]);
  }

  run.viewport.height = 648;
  run.wrapped.bottom = 340;
  dispatch(run.on, "resize", {});

  for (const mutated of run.mutations) {
    mutated([]);
  }

  observe(340);
  await setImmediate();
};

/**
 * Drive a run whose host moves the frame from its stop, 632, to 640, observed on the kept line,
 * 636, where a mutation leaves the root a step and a half above it, 637.5, and then to 648, where
 * the observation finds the root back on the line, 640.25: no change stands, and nothing is
 * posted.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const revertedLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 640;
  run.wrapped.bottom = 636;
  dispatch(run.on, "resize", {});
  observe(636);
  run.wrapped.bottom = 637.5;

  for (const mutated of run.mutations) {
    mutated([]);
  }

  run.viewport.height = 648;
  dispatch(run.on, "resize", {});
  observe(640.25);
  await setImmediate();
};

/**
 * Drive a run whose host moves the frame from its stop, 632, to 640, observed on the kept line,
 * 636, where a mutation leaves the root a step and a half above it, 637.5, and then to 648, where
 * the root stands as far off the line, 641.5: a change, followed.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const steppedOffLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 640;
  run.wrapped.bottom = 636;
  dispatch(run.on, "resize", {});
  observe(636);
  run.wrapped.bottom = 637.5;

  for (const mutated of run.mutations) {
    mutated([]);
  }

  run.viewport.height = 648;
  dispatch(run.on, "resize", {});
  observe(641.5);
  await setImmediate();
};

/**
 * Drive a run whose host moves the frame from its stop, 632, to 640, observed on the kept line,
 * 636, where a transition of the root's height runs as a mutation lands, the root a step and a half
 * above the line, 637.5, and ends; then the host moves the frame to 648, the root as far off the
 * line, 641.5: a mutation made while a transition moves the content marks no change, so the move
 * is the host's own, and nothing is posted (RED's TA2 under the step tween, a colour toggled
 * beside a transition of every property, stepped toward each post in halves, 8 posts for 3). The
 * run's web font loads at the first observation, as it does in a run that waits there, so no
 * content event comes in the move.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const transitionedOffLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  await setImmediate();
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 640;
  run.wrapped.bottom = 636;
  dispatch(run.on, "resize", {});
  observe(636);
  run.animations.push(runningOn("height"));
  run.wrapped.bottom = 637.5;

  for (const mutated of run.mutations) {
    mutated([]);
  }

  endAll(run.animations);
  await setImmediate();
  ranOut(run);

  run.viewport.height = 648;
  dispatch(run.on, "resize", {});
  observe(641.5);
  await setImmediate();
};

/**
 * Drive a run whose host moves the frame from its stop, 632, to 640, observed on the kept line,
 * 636, where a mutation moves the root half a step, 636.5, within the content's own rounding, and
 * then to 648, where the root stands a step and a half above the line, 641.5: no mutation moved
 * the content, so the move is the host's own, and nothing is posted.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const nudgedLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 640;
  run.wrapped.bottom = 636;
  dispatch(run.on, "resize", {});
  observe(636);
  run.wrapped.bottom = 636.5;

  for (const mutated of run.mutations) {
    mutated([]);
  }

  run.viewport.height = 648;
  dispatch(run.on, "resize", {});
  observe(641.5);
  await setImmediate();
};

/**
 * Drive a run whose host moves the frame from its stop, 632, to 640, the root on the kept line
 * there, 636, as the frame's own `resize` listener reads it, and a page's resize listener then
 * takes 300 px away in the same task: a mutation that moved the content at the viewport the frame
 * read it at, a change made with the host's move, followed (RED i10r8's X2).
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const resizeMutationLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 640;
  run.wrapped.bottom = 636;
  run.framing.held = true;
  dispatch(run.on, "resize", {});
  run.wrapped.bottom = 336;

  for (const mutated of run.mutations) {
    mutated([]);
  }

  run.framing.held = false;

  for (const rendered of run.framing.frames.splice(0)) {
    rendered();
  }

  observe(336);
  await setImmediate();
};

/**
 * Drive a run whose host moves the frame from its stop, 632, to 640, across a threshold of the
 * content's own that puts the root at 620 there, 16 px below the kept line, as the frame's `resize`
 * reads it, and a digit then ticks, moving no layout: no change the mutation made, so the move is
 * the host's own, and nothing is posted (RED i10r7's M1 under the step tween).
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const thresholdTickLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 640;
  run.wrapped.bottom = 620;
  dispatch(run.on, "resize", {});

  for (const mutated of run.mutations) {
    mutated([]);
  }

  observe(620);
  await setImmediate();
};

/**
 * Drive a run of a 100vh splash over 16 px under a host that applies each post as the island
 * acknowledges it and moves the frame between that post and a pixel past it in every rendering,
 * a `resize` and, where the root's box changes, an observation each; after twelve renderings the
 * splash is replaced by 1516 px: the frame reaches 1516. The observation of the rendering that
 * reads the change is the change's own, and the `resize` before it takes none: taken at the
 * `resize` itself, ahead of that observation, the change was judged twice, the probe it posted
 * spoiled, and the frame stood at 182 for 1516 (COLD i10's SC2 under fin8j's jitter, 7 runs of 18
 * on 800f26f0).
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const jitteredSplashLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  const laid = { root: 0 };
  const moved = (viewport: number, root: number): void => {
    run.viewport.height = viewport;
    run.wrapped.bottom = root;
    dispatch(run.on, "resize", {});

    if (root === laid.root) {
      ranOut(run);
    } else {
      laid.root = root;
      observe(root);
    }
  };

  const host = { at: 150, landed: 0 };
  const rendered = (offset: number, root: (viewport: number) => number): void => {
    const posts = run.posted.flatMap((message) =>
      message.kind === "height" ? [message.pixels] : [],
    );
    const last = posts.at(-1);

    if (last !== undefined && posts.length > host.landed) {
      host.landed = posts.length;
      land(last, host.at);
      host.at = last;
    }

    moved(host.at + offset, root(host.at + offset));
  };
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(166);
  laid.root = 166;

  for (const offset of [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]) {
    rendered(offset, (viewport) => viewport + 16);
  }

  for (const offset of [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]) {
    rendered(offset, () => 1516);
  }

  await setImmediate();
};

/**
 * Drive the recorded Chrome run of RED's M2, the F19 staircase beside a ticking digit, under a host
 * that holds the frame 5 and 9 px past each post in turn, cut to the moves, observations and
 * acknowledgments it needs: the frame stands at its fit, and the echo of its last post, 991, is
 * observed at 1000 with the staircase's third step in it, 1044, past the post and still above
 * the viewport there. That echo is a change, followed along the kept slope to its fixed point,
 * 1088; held for a signal as an echo that may still fit, it posted 1044, whose own echo past it
 * the spent signal left standing 17 to 25 px short for good (RED i10r8's M2 under `twovp`, 3 runs
 * of 29).
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const overflowedEchoLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  run.wrapped.bottom = 409;
  observe(409);
  run.viewport.height = 414;
  run.wrapped.bottom = 541;
  dispatch(run.on, "resize", {});
  observe(541);
  land(409, 150);
  run.viewport.height = 546;
  run.wrapped.bottom = 667;
  dispatch(run.on, "resize", {});
  observe(667);
  land(541, 414);
  land(1213, 546);
  run.viewport.height = 993;
  run.wrapped.bottom = 990.5;
  dispatch(run.on, "resize", {});
  observe(990.5);
  run.viewport.height = 989;
  run.wrapped.bottom = 988.5;
  dispatch(run.on, "resize", {});
  observe(988.5);
  land(984, 1218);
  run.viewport.height = 994;
  run.wrapped.bottom = 991;
  dispatch(run.on, "resize", {});
  observe(991);
  land(989, 989);
  run.viewport.height = 997;
  run.wrapped.bottom = 992.5;
  dispatch(run.on, "resize", {});
  observe(992.5);
  land(988, 994);
  run.viewport.height = 993;
  run.wrapped.bottom = 990.5;
  dispatch(run.on, "resize", {});
  observe(990.5);
  land(988, 997);
  run.viewport.height = 1000;
  run.wrapped.bottom = 1044;
  dispatch(run.on, "resize", {});
  observe(1044);
  land(991, 993);
  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run of RED's flip, 877 px below a viewport of 600 and 477 above, posted 877 and then 477,
 * whose echo the host holds a pixel or two past its post, at 478, then 479, where 300 px are added
 * before the frame has read the content there, so that observation is the host's move; then the
 * host moves the frame back to 478, which the frame read 877 at, and its `resize` finds 1177: a
 * change seen at a viewport read since the post, no reading at a pause of a tween where the frame
 * stands, so it is followed at once, 1177. Held for the host's rest at its post, which a host that
 * stands past it never gives, it stood at 479 for 1177 (RED's SH10 under `pastjitter`, 3 runs of
 * 16; this life is that run's own sequence of moves and observations, cut to the ones it needs).
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const pastJitterLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  run.wrapped.bottom = 877;
  observe(877);
  land(877, 150);
  run.viewport.height = 877;
  run.wrapped.bottom = 477;
  dispatch(run.on, "resize", {});
  observe(477);
  run.viewport.height = 625;
  dispatch(run.on, "resize", {});
  observe(477);
  land(477, 879);
  run.viewport.height = 478;
  dispatch(run.on, "resize", {});
  ranOut(run);
  run.viewport.height = 479;
  dispatch(run.on, "resize", {});
  run.wrapped.bottom = 1177;
  observe(1177);
  run.viewport.height = 478;
  dispatch(run.on, "resize", {});
  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run of 434 px of content that fits its first post, under a host that holds the frame 5
 * and 9 px past each post in turn, a `resize` each; 300 px are added at 443 before the frame has
 * read the content there, and its `resize` at 443 reads 734 where it read 434: that rendering's
 * observation is a change at a viewport read since the post, followed, 734. Taken as the host's
 * move, it gave a line through 434 at 439 and 734 at 443, a slope of 75, and the move back to 439
 * judged the change by it, probing below the stop for good (RED i10r8's X5 under `twovp`, 2 runs
 * of 9).
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const twoViewportLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  const stood = (viewport: number): void => {
    run.viewport.height = viewport;
    dispatch(run.on, "resize", {});
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  run.wrapped.bottom = 434;
  observe(434);
  run.viewport.height = 439;
  land(434, 150);
  stood(439);
  stood(443);
  stood(439);
  run.viewport.height = 443;
  run.wrapped.bottom = 734;
  dispatch(run.on, "resize", {});
  observe(734);
  stood(439);
  stood(443);
  await setImmediate();
};

/**
 * Drive a run whose 400 px fit its first post, no slope kept, and whose host moves the frame from
 * 400 to 403, which the frame reads at its `resize` and takes, and then to 404, where 300 px are
 * added in that move's rendering before the observation: a mutation that moved the content at a
 * viewport the frame read it at, so the move comes with a change, followed with no slope to
 * follow it by, 700 (RED i10r8's X1 under a drifting host, and COLD's B11 under `pastjitter`).
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const stillMoveLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(400);
  run.viewport.height = 403;
  dispatch(run.on, "resize", {});
  land(400, 150);
  ranOut(run);
  run.viewport.height = 404;
  dispatch(run.on, "resize", {});
  run.wrapped.bottom = 700;

  for (const mutated of run.mutations) {
    mutated([]);
  }

  observe(700);
  await setImmediate();
};

/**
 * Drive a run whose host moves the frame from its stop, 632, to 633, observed on the kept line,
 * 632.5, then to 634 as content goes before the frame has read it there, so the observation at 634
 * is the host's move, and then back to 633 and 1/64 px, which raises no observation in Chrome where
 * the root is as tall at both: the frame's `resize` reads the root at a viewport it read 632.5 at
 * since the post, to within what a range query tells apart, and a step or more off that is a
 * change, followed, unless a transition runs, whose end is observed itself (RED i10r8's X6 under
 * `pastjitter`, the frame standing at 834 for 1132 in 5 runs of 10 where it read a change only at
 * observations).
 *
 * @param drop The content gone at 634, in CSS pixels.
 * @param moving Whether a transition of the root's height runs at the move back.
 * @returns The life.
 */
const revisitedBy =
  (drop: number, moving: boolean) =>
  async (run: Run): Promise<void> => {
    const observe = (blockSize: number): void => {
      for (const observer of run.observers) {
        observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
      }

      ranOut(run);
    };
    const land = (pixels: number, from: number): void => {
      dispatch(
        run.on,
        "message",
        fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
      );
      dispatch(
        run.on,
        "message",
        fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
      );
      ranOut(run);
    };

    dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
    run.viewport.height = 150;
    observe(391);
    land(391, 150);
    run.viewport.height = 391;
    observe(511.5);
    land(512, 391);
    run.viewport.height = 512;
    observe(572);
    land(632, 512);
    run.viewport.height = 632;
    observe(632);
    run.viewport.height = 633;
    run.wrapped.bottom = 632.5;
    dispatch(run.on, "resize", {});
    observe(632.5);
    run.viewport.height = 634;
    run.wrapped.bottom = 633 - drop;

    for (const mutated of run.mutations) {
      mutated([]);
    }

    dispatch(run.on, "resize", {});
    observe(633 - drop);
    run.viewport.height = 633 + 1 / 64;
    run.wrapped.bottom = 632.5 - drop;

    if (moving) {
      run.animations.push(runningOn("height"));
    }

    dispatch(run.on, "resize", {});
    ranOut(run);
    await setImmediate();
  };

/**
 * Drive a run whose host moves the frame from its stop, 632, to 640, the root on the kept line
 * there, 636, as the frame's `resize` reads it, and an animation then carries the root a step and
 * a half above it, 637.5, which the observation at 640 reads, and a digit ticks there, moving no
 * layout; then the host moves it to 648, the root 643, a step and a half off the line through
 * 637.5: the mutation moved nothing
 * from what the frame last read at 640, so the move is the host's own, and nothing is posted.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const animatedTickLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 640;
  run.wrapped.bottom = 636;
  dispatch(run.on, "resize", {});
  run.wrapped.bottom = 637.5;
  observe(637.5);

  for (const mutated of run.mutations) {
    mutated([]);
  }

  run.viewport.height = 648;
  run.wrapped.bottom = 643;
  dispatch(run.on, "resize", {});
  observe(643);
  await setImmediate();
};

/**
 * Drive a run whose host moves the frame from its stop, 632, a pixel up, to 633, and a mutation
 * there finds the root a step and a half below the kept line, 631 where it puts 632.5, before the
 * frame's `resize` at 633 has read the content: content that crosses a threshold of its own at the
 * host's move reads so, as RED i10r7's staircase did under a step tween, so a mutation at a
 * viewport the frame has not read the content at, however near, marks no change, and the move,
 * the host's own, posts nothing.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const unanchoredLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 633;
  run.wrapped.bottom = 631;

  for (const mutated of run.mutations) {
    mutated([]);
  }

  dispatch(run.on, "resize", {});
  observe(631);
  await setImmediate();
};

/**
 * Drive a run whose host moves the frame from its stop, 632, to 640 as a mutation moves no layout,
 * the root as tall as the kept line puts it there, 636, and then 300 px fewer stand: no change the
 * mutation made, so the move is the host's own, and nothing is posted.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const stillMutationLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(572);
  land(632, 512);
  run.viewport.height = 632;
  observe(632);
  run.viewport.height = 640;
  run.wrapped.bottom = 636;

  for (const mutated of run.mutations) {
    mutated([]);
  }

  observe(336);
  await setImmediate();
};

/**
 * Give a drive of a run through content that shrinks as the frame grows, `820 − V/2`: its chain's
 * two echoes read a slope of −0.5 with the content above the viewport, so that line's fixed point
 * is posted and echoed, the content there moved off the line by a jump, none, a step down as a
 * flipping query's, or a rise as a picture's.
 *
 * @param jump How far the content stands off its line from the fixed point's echo on.
 * @returns The drive.
 */
const shrinkingLife =
  (jump: number) =>
  async (run: Run): Promise<void> => {
    const observe = (viewport: number): void => {
      const posted = run.posted.filter((message) => message.kind === "height").length;

      run.viewport.height = viewport;

      for (const observer of run.observers) {
        observer([
          {
            borderBoxSize: [
              { blockSize: 820 - viewport / 2 + (posted >= 3 ? jump : 0), inlineSize: 600 },
            ],
          },
        ]);
      }

      ranOut(run);
    };

    dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
    observe(300);

    for (const _ of [0, 1, 2, 3]) {
      const posts = run.posted.flatMap((message) =>
        message.kind === "height" ? [message.pixels] : [],
      );
      const posted = posts.at(-1) ?? 300;
      const from = run.viewport.height;

      observe(posted);
      dispatch(
        run.on,
        "message",
        fromIsland(run, { from, height: posted, kind: "landed", nonce, pixels: posted, ratio: 1 }),
      );
      dispatch(
        run.on,
        "message",
        fromIsland(run, { height: posted, kind: "settled", nonce, pixels: posted }),
      );
      ranOut(run);
    }

    await setImmediate();
  };

/**
 * Drive a run through a host's own moves of a frame beside 50vh over 300 px, its slope of 0.5 kept
 * and its fixed point, 600, posted and echoed: the host moves the frame to 500 as 20 px more
 * comes, the content above the viewport there, and the frame's answer, 640, is echoed; then the
 * host moves it to 600, the content still above it, its fixed point the last post; then to 700,
 * the content below it.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const hostMovedLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };
  const posts = (): readonly number[] =>
    run.posted.flatMap((message) => (message.kind === "height" ? [message.pixels] : []));
  const echoed = (from: number, content: (viewport: number) => number): void => {
    const posted = posts().at(-1) ?? from;

    run.viewport.height = posted;
    observe(content(posted));
    land(posted, from);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 300;
  observe(450);

  for (const _ of [0, 1, 2, 3]) {
    echoed(run.viewport.height, (viewport) => 300 + viewport / 2);
  }

  const moved = (viewport: number, content: number): void => {
    run.viewport.height = viewport;
    observe(content);
    dispatch(run.on, "resize", {});
    ranOut(run);
  };

  moved(500, 570);
  echoed(500, (viewport) => 320 + viewport / 2);
  moved(600, 620);
  moved(700, 670);

  await setImmediate();
};

/**
 * Drive a run through a host's tween whose pause a change lands in: 50vh over 300 px with a 25vh
 * block, its slope of 0.75 kept and its fixed point estimated, 1264; the island settling that post
 * where the element had not moved; the tween's first step to 1214, and its `resize`; the block
 * removed there; and the tween's rest at the post.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const tweenPaused = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number, height: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(run.on, "message", fromIsland(run, { height, kind: "settled", nonce, pixels }));
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 300;
  observe(541);
  land(541, 300, 541);
  run.viewport.height = 541;
  observe(721.75);
  land(722, 541, 722);
  run.viewport.height = 722;
  observe(857.5);
  land(1264, 722, 722);
  run.viewport.height = 1214;
  observe(1226.5);
  dispatch(run.on, "resize", {});
  ranOut(run);
  observe(923);
  run.viewport.height = 1264;
  observe(948);
  await setImmediate();
};

/**
 * Drive a run through probes' echoes: a heading over a 100vh block, its slope of 1 kept, then 20 px
 * more at its stop, probed a pixel below, the island settling the probe where the element had not
 * moved, which judges nothing, then the element at the probe, a line, and back to the stop; then
 * content no longer sized from the viewport, probed, its line flat, a chain; then, at a width of
 * its own, two full-height panels, whose second echo keeps a slope of 2 and drops its echo, which a
 * picture's `load` posts.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const probedLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number, inlineSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number, height: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(run.on, "message", fromIsland(run, { height, kind: "settled", nonce, pixels }));
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 300;
  observe(372, 600);
  land(372, 300, 372);
  run.viewport.height = 372;
  observe(444, 600);
  land(444, 372, 444);
  run.viewport.height = 444;
  observe(516, 600);
  land(443, 444, 444);
  run.viewport.height = 443;
  observe(515, 600);
  dispatch(run.on, "resize", {});
  ranOut(run);
  land(444, 443, 444);
  run.viewport.height = 444;
  observe(516, 600);
  observe(536, 600);
  land(443, 444, 444);
  run.viewport.height = 443;
  observe(535, 600);
  dispatch(run.on, "resize", {});
  ranOut(run);
  land(444, 443, 444);
  run.viewport.height = 444;
  observe(536, 600);
  observe(600, 600);
  run.viewport.height = 443;
  land(443, 444, 443);
  observe(600, 600);
  run.viewport.height = 300;
  observe(620, 610);
  run.viewport.height = 620;
  observe(1260, 610);
  land(620, 300, 620);
  run.viewport.height = 1260;
  observe(2540, 610);
  land(1260, 620, 1260);
  land(1259, 1260, 1260);
  run.viewport.height = 1259;
  observe(2538, 610);
  dispatch(run.on, "resize", {});
  ranOut(run);
  land(1260, 1259, 1260);
  run.viewport.height = 1260;
  observe(2540, 610);
  observe(500, 610);
  dispatch(run.onDocument, "load", {});
  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run at a resolution of 0.8, its step more than a pixel: its first post's echo finds the
 * content a pixel taller, a chain's next post less than a step above the last, posted a step up.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const steppedLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.resolution = 0.8;
  run.viewport.height = 300;
  observe(200);
  acked(run, false);
  run.viewport.height = 200;
  observe(201);
  await setImmediate();
};

/**
 * Drive a run whose content falls as fast as the viewport falls, beneath it: at a width of its
 * own, a chain down from 100, its second echo at slope 1 below the viewport, dropped, which a
 * picture's `load` posts, followed along the kept slope.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const fellLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number, inlineSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize }] }]);
    }

    ranOut(run);
  };
  const land = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 300;
  observe(200, 600);
  land(200, 300);
  run.viewport.height = 200;
  observe(100, 610);
  land(100, 200);
  run.viewport.height = 100;
  observe(60, 610);
  land(60, 100);
  run.viewport.height = 60;
  observe(20, 610);
  dispatch(run.onDocument, "load", {});
  ranOut(run);
  land(20, 60);
  run.viewport.height = 20;
  observe(19, 610);
  observe(10, 610);
  land(10, 20);
  run.viewport.height = 10;
  observe(10, 610);
  run.viewport.resolution = 0.5;
  observe(11, 620);
  land(12, 10);
  run.viewport.height = 12;
  observe(12, 620);
  land(14, 10);
  run.viewport.height = 16;
  observe(30, 620);
  run.viewport.height = 18;
  observe(29, 620);
  await setImmediate();
};

/**
 * A release as the island would send it to the frame, or with one field of the wrong kind, which
 * the frame must not take as one.
 */
interface ReleaseData {
  readonly isPrimary: boolean | string;
  readonly kind: "release";
  readonly nonce: string;
  readonly pointerId: number | string;
  readonly pointerType: number | string;
  readonly type: string;
  readonly x: number | string;
  readonly y: number | string;
}

/**
 * A mouse's release the island hands on, 12 px right of the frame's left edge and 14 px above it.
 *
 * @param type The event's type.
 * @param pointerId The pointer, a number or, for a malformed message, its text.
 * @returns The message.
 */
const releaseOf = (type: string, pointerId: number | string): ReleaseData => ({
  isPrimary: true,
  kind: "release",
  nonce,
  pointerId,
  pointerType: "mouse",
  type,
  x: 12,
  y: -14,
});

/**
 * Drive a run through releases the island hands on, a drag begun in the frame and let go outside
 * it: messages that are no release, a release no element's capture waits for, captures taken and
 * lost by elements and by what is no element, a release given to the element holding its pointer,
 * whose capture the boot then ends, and a cancellation whose dispatch ended the capture itself.
 *
 * @param run The run.
 */
const releasedLife = async (run: Run): Promise<void> => {
  const tell = (data: IslandData): void => {
    dispatch(run.on, "message", fromIsland(run, data));
  };
  const holder = new RunCapturing(false);
  const selfReleasing = new RunCapturing(true);

  for (const data of [
    releaseOf("click", 1),
    releaseOf("pointerup", "1"),
    { ...releaseOf("pointerup", 1), pointerType: 1 },
    { ...releaseOf("pointerup", 1), isPrimary: "yes" },
    { ...releaseOf("pointerup", 1), x: "12" },
    { ...releaseOf("pointerup", 1), y: "-14" },
    releaseOf("pointerup", 1),
  ]) {
    tell(data);
  }

  dispatch(run.onDocument, "gotpointercapture", { pointerId: 1, target: {} });
  dispatch(run.onDocument, "gotpointercapture", { pointerId: 1, target: holder });
  tell(releaseOf("pointerup", 1));
  assert.lengthOf(holder.heard, 0, "a release whose pointer no element holds goes nowhere");
  holder.captured.add(1);
  tell(releaseOf("pointerup", 1));
  assert.deepStrictEqual(
    holder.heard.map(({ button, clientX, clientY, type }) => ({ button, clientX, clientY, type })),
    [{ button: 0, clientX: 12, clientY: -14, type: "pointerup" }],
    "the release goes to the element holding its pointer, at its place in the frame",
  );
  assert.isFalse(holder.hasPointerCapture(1), "the boot ends the capture the release ended");
  dispatch(run.onDocument, "gotpointercapture", { pointerId: 1, target: selfReleasing });
  selfReleasing.captured.add(1);
  tell(releaseOf("pointercancel", 1));
  assert.strictEqual(selfReleasing.heard[0]?.button, -1, "a cancellation presses no button");
  dispatch(run.onDocument, "lostpointercapture", { pointerId: 1, target: holder });
  dispatch(run.onDocument, "lostpointercapture", { pointerId: 1, target: selfReleasing });
  selfReleasing.captured.add(1);
  tell(releaseOf("pointerup", 1));
  assert.lengthOf(selfReleasing.heard, 1, "a capture the browser said was lost takes no release");
  await setImmediate();
};

/**
 * Drive a run whose PCI writes the `style` attribute of each of the boot's elements and of its
 * `dom`, puts a new body in the body's place and moves its content with no box resized, each write
 * reported to the frame's mutation observer as a browser reports it: the frame's first post, 300,
 * its echo; the root's, the body's and the wrapper's attributes written, which the boot sets again
 * at once, and written again before the next animation frame, which it sets again at that frame;
 * the `dom`'s, which it sets nothing on; a new body, whose box the frame observes in the old one's
 * place and whose declarations it sets; 40 px more of its top margin, no observation of which
 * comes; and 40 px more again, taken back before the move's check, which finds the content where
 * it was observed.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const restyledLife = async (run: Run): Promise<void> => {
  const restyled = (targets: readonly (object | undefined)[]): void => {
    for (const mutated of run.mutations) {
      mutated(targets.map((target) => ({ attributeName: "style", target })));
    }
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;

  for (const observer of run.observers) {
    observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
  }

  ranOut(run);
  dispatch(
    run.on,
    "message",
    fromIsland(run, { from: 150, height: 300, kind: "landed", nonce, pixels: 300, ratio: 1 }),
  );
  run.viewport.height = 300;
  dispatch(run.on, "resize", {});
  ranOut(run);
  dispatch(
    run.on,
    "message",
    fromIsland(run, { height: 300, kind: "settled", nonce, pixels: 300 }),
  );
  ranOut(run);

  const dom = run.elements.find(({ dataset }) => dataset.pciDom === "");

  run.framing.held = true;
  restyled([run.page.root, run.page.body(), run.page.wrapper()]);
  restyled([run.page.root, run.page.body(), run.page.wrapper()]);
  run.framing.held = false;

  for (const frame of run.framing.frames.splice(0)) {
    frame();
  }

  restyled([dom]);
  run.replaceBody();
  restyled([]);
  run.wrapped.bottom = 340;
  restyled([]);
  ranOut(run);
  run.wrapped.bottom = 380;
  restyled([]);
  run.wrapped.bottom = 340;
  restyled([]);
  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run whose PCI's script opens the document anew after the frame's first post, before the
 * island's echo of it, as `document.open()` does: every listener of the window's and the
 * document's erased, and a new root and body in the old ones' place, reported to the frame's
 * mutation observer, which adds each of the boot's listeners again, once, and sets the boot's
 * declarations on the new root; then the echo of that post, 300, and the new body's 400 px.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const openedLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }
  };
  const listening = (): readonly string[] => [
    ...[...run.on].map(([type, added]) => `window ${type} ${String(added.length)}`),
    ...[...run.onDocument].map(([type, added]) => `document ${type} ${String(added.length)}`),
  ];

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(300);
  ranOut(run);

  const listened = listening();

  run.opened();

  for (const mutated of run.mutations) {
    mutated([]);
  }

  ranOut(run);
  assert.deepStrictEqual(
    listening(),
    listened,
    "the boot adds each listener of its own again, once, where `document.open()` erased them",
  );
  assert.strictEqual(
    run.declared(run.page.root)?.get("position"),
    "static",
    "the root put in the old one's place takes the boot's declarations",
  );
  dispatch(
    run.on,
    "message",
    fromIsland(run, { from: 150, height: 300, kind: "landed", nonce, pixels: 300, ratio: 1 }),
  );
  run.viewport.height = 300;
  dispatch(run.on, "resize", {});
  ranOut(run);
  dispatch(
    run.on,
    "message",
    fromIsland(run, { height: 300, kind: "settled", nonce, pixels: 300 }),
  );
  ranOut(run);
  observe(400);
  ranOut(run);
  assert.deepStrictEqual(
    run.posted.flatMap((message) => (message.kind === "height" ? [message.pixels] : [])),
    [300, 400],
    "the frame hears the echo of its post made before the document was opened anew, and posts the new body's height",
  );
  await setImmediate();
};

/**
 * Drive a run whose content toggles 20 px at each of the frame's looks for longer than the frame
 * waits, its viewport standing at the post: 50vh over 300 px posts 391, 512 and the kept slope's
 * fixed point, 632, and the island says it settled; then the content toggles between 652 and 632
 * px at 32 looks in a row.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const restlessLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }
  };
  const landed = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
  };
  const settled = (pixels: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  ranOut(run);
  landed(391, 150);
  settled(391);
  ranOut(run);
  run.viewport.height = 391;
  observe(511.5);
  ranOut(run);
  landed(512, 391);
  settled(512);
  ranOut(run);
  run.viewport.height = 512;
  observe(572);
  ranOut(run);
  landed(632, 512);
  run.viewport.height = 632;
  ranOut(run);
  settled(632);

  for (const at of Array.from({ length: 32 }, (_, index) => index)) {
    const [timer] = run.timers;

    observe(at % 2 === 0 ? 652 : 632);

    if (timer !== undefined) {
      run.timers.delete(timer[0]);
      timer[1].call(run.global);
    }
  }

  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run whose content goes back and forth over a frame too short for it, as a PCI's own
 * `ResizeObserver` on its `dom` that sets a block of its to 300 px or 301 in turn at each callback
 * makes it: 16 px of content, before the PCI draws, posts 16, and the island says it settled; the
 * content then stands at 335 and 334 px in turn at three of the frame's looks, fewer than the frame
 * waits (`restlessLooks`), and the third, which finds it back within what the two before found,
 * takes the echo at the most, 335; that post settles, and the content toggles on at more looks
 * than the frame waits, at most its post, which holds it there, and rests at 335: nothing more is
 * posted.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const turnedLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }
  };
  const settled = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    run.viewport.height = pixels;
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
  };
  const looks = (count: number): void => {
    for (const at of Array.from({ length: count }, (_, index) => index)) {
      const [timer] = run.timers;

      observe(at % 2 === 0 ? 335 : 334);

      if (timer !== undefined) {
        run.timers.delete(timer[0]);
        timer[1].call(run.global);
      }
    }
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(16);
  ranOut(run);
  settled(16, 150);
  looks(3);
  assert.deepStrictEqual(
    run.posted.flatMap((message) => (message.kind === "height" ? [message.pixels] : [])),
    [16, 335],
    "three looks that find the content back and forth over a frame too short for it take the echo at the most they found, where thirty kept the frame at 16",
  );
  settled(335, 16);
  looks(33);
  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run whose content goes back and forth below a frame too tall for it: 500 px of content
 * posts 500, and the island says it settled; the content then stands at 301 and 300 px in turn at
 * three of the frame's looks, fewer than the frame waits (`restlessLooks`), and the third, which
 * finds it back within what the two before found, takes the echo at the most, 301, which is
 * posted; that post settles, and the content toggles on at more looks than the frame waits, at
 * most its post, which holds it there: nothing more is posted.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const turnedBelowLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }
  };
  const settled = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    run.viewport.height = pixels;
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
  };
  const looks = (count: number): void => {
    for (const at of Array.from({ length: count }, (_, index) => index)) {
      const [timer] = run.timers;

      observe(at % 2 === 0 ? 301 : 300);

      if (timer !== undefined) {
        run.timers.delete(timer[0]);
        timer[1].call(run.global);
      }
    }
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(500);
  ranOut(run);
  settled(500, 150);
  looks(3);
  assert.deepStrictEqual(
    run.posted.flatMap((message) => (message.kind === "height" ? [message.pixels] : [])),
    [500, 301],
    "three looks that find the content back and forth below a frame too tall for it take the echo at the most they found, where thirty kept the frame at 500",
  );
  settled(301, 500);
  looks(33);
  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run until the frame holds content that keeps changing at a standing viewport: 300 px of
 * content beside no viewport length posts 300; the content then toggles between 320 and 300 px at
 * each of the frame's looks, through more looks than the frame waits, twice: the first judgment
 * posts the most the looks found, 320 (`heldAt`); the second, at a viewport of 320, finds that
 * most at its post and posts nothing, and the frame holds the content there (`banded`), its wait
 * for a rendering with no observation on.
 *
 * @param run The run, its script evaluated.
 * @returns The run's observation of a box of the content's.
 */
const bandOf = (run: Run): ((blockSize: number) => void) => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }
  };
  const landed = (pixels: number, from: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
  };
  const settled = (pixels: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
  };
  const alternated = (high: number, low: number): void => {
    for (const at of Array.from({ length: 32 }, (_, index) => index)) {
      const [timer] = run.timers;

      observe(at % 2 === 0 ? high : low);

      if (timer !== undefined) {
        run.timers.delete(timer[0]);
        timer[1].call(run.global);
      }
    }
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 300;
  observe(300);
  ranOut(run);
  landed(300, 300);
  settled(300);
  alternated(320, 300);
  run.viewport.height = 320;
  landed(320, 300);
  settled(320);
  alternated(320, 300);

  return observe;
};

/**
 * Drive a run whose content, held where it kept changing (`bandOf`), keeps toggling below the most
 * its looks found for a rendering more, then grows past it, to 340 px, which posts 340 and leaves
 * the wait for a rendering with no observation nothing to let go of; then toggles between 340 and
 * 320 px through more looks than the frame waits, which holds it at 340; and rests at 320, which
 * posts 320.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const bandedLife = async (run: Run): Promise<void> => {
  const observe = bandOf(run);
  const rendered = (): void => {
    const [timer] = run.timers;

    if (timer !== undefined) {
      run.timers.delete(timer[0]);
      timer[1].call(run.global);
    }
  };

  observe(320);
  rendered();
  observe(340);
  ranOut(run);
  run.viewport.height = 340;
  dispatch(
    run.on,
    "message",
    fromIsland(run, { from: 320, height: 340, kind: "landed", nonce, pixels: 340, ratio: 1 }),
  );
  dispatch(
    run.on,
    "message",
    fromIsland(run, { height: 340, kind: "settled", nonce, pixels: 340 }),
  );

  for (const at of Array.from({ length: 32 }, (_, index) => index)) {
    const [timer] = run.timers;

    observe(at % 2 === 0 ? 340 : 320);

    if (timer !== undefined) {
      run.timers.delete(timer[0]);
      timer[1].call(run.global);
    }
  }

  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run whose content, held where it kept changing (`bandOf`), rests at the most its looks
 * found, which posts nothing; the second judgment found that most at its post, a stop, so the
 * frame keeps no drop, and the document's web font face, loaded, posts nothing either (`heldAt`).
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const bandRestedLife = async (run: Run): Promise<void> => {
  const observe = bandOf(run);

  observe(320);
  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run under a host that holds the frame where it stands once the frame has posted the
 * fixed point of its line, its content then toggling past that post: 50vh over 300 px posts 391,
 * 512 and the kept slope's fixed point, 632, which the host leaves at 512, the element unmoved; the
 * content, grown, toggles between 652 and 632 px at 512 through more looks than the frame waits,
 * and the estimate's echo, at the viewport its sample stood at, is a stop (`checked`): the frame
 * stands short of the most its looks found, so it holds the content at its post, 632, and the
 * toggle's next 652 is a change past that, followed by the kept slope, its fixed point 792.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const bandShortLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }
  };
  const landed = (pixels: number, from: number, moved: number): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: moved, kind: "landed", nonce, pixels, ratio: 1 }),
    );
  };
  const settled = (pixels: number, moved: number): void => {
    dispatch(run.on, "message", fromIsland(run, { height: moved, kind: "settled", nonce, pixels }));
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  ranOut(run);
  landed(391, 150, 391);
  settled(391, 391);
  ranOut(run);
  run.viewport.height = 391;
  observe(511.5);
  ranOut(run);
  landed(512, 391, 512);
  settled(512, 512);
  ranOut(run);
  run.viewport.height = 512;
  observe(572);
  ranOut(run);
  landed(632, 512, 512);
  settled(632, 512);

  for (const at of Array.from({ length: 32 }, (_, index) => index)) {
    const [timer] = run.timers;

    observe(at % 2 === 0 ? 652 : 632);

    if (timer !== undefined) {
      run.timers.delete(timer[0]);
      timer[1].call(run.global);
    }
  }

  observe(652);
  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run whose content stands at 300 px through its chain's first echo, which posts 300 once
 * more, and then toggles between 320 and 300 px at each of the frame's looks, through more looks
 * than the frame waits: the second echo, at the viewport the first stood in, is no sample of the
 * chain's line, and the frame posts the most its looks found, 320 (`heldAt`).
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const heldPastLife = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }
  };
  const settled = (): void => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from: 300, height: 300, kind: "landed", nonce, pixels: 300, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: 300, kind: "settled", nonce, pixels: 300 }),
    );
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 300;
  observe(300);
  ranOut(run);
  observe(300);
  settled();
  ranOut(run);
  settled();

  for (const at of Array.from({ length: 32 }, (_, index) => index)) {
    const [timer] = run.timers;

    observe(at % 2 === 0 ? 320 : 300);

    if (timer !== undefined) {
      run.timers.delete(timer[0]);
      timer[1].call(run.global);
    }
  }

  observe(320);
  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run's island and its content's boxes, each post landed and settled at a viewport of its
 * own before the content there is observed.
 *
 * @param run The run, its script evaluated.
 * @returns How to observe a box, and how to land and settle a post.
 */
const echoesOf = (
  run: Run,
): {
  readonly land: (pixels: number, from: number) => void;
  readonly observe: (blockSize: number) => void;
} => ({
  land: (pixels, from) => {
    dispatch(
      run.on,
      "message",
      fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
    );
    ranOut(run);
  },
  observe: (blockSize) => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }

    ranOut(run);
  },
});

/**
 * Drive a run whose content, 50vh over 300 px, grows to 672 px and a quarter of the viewport while
 * the frame looks at its chain's second post, 512, once its `resize` has read the content there,
 * 572: that echo, 800, a mutation's change since the post, reads a slope of 2.38 through the first,
 * no line yet, so the frame probes a step below its stop, 511 (`probedAt`); the probe's echo,
 * 799.75, grows more slowly than the viewport, so a chain starts from the content, 800, and the
 * line through its echo, 872, and the next, 890, gives the fixed point, 896, which fits
 * (`fitted`). Each post lands at a viewport of its own before the content there is observed.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const lookGrownLife = async (run: Run): Promise<void> => {
  const { land, observe } = echoesOf(run);

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  run.wrapped.bottom = 572;
  dispatch(run.on, "resize", {});
  run.wrapped.bottom = 800;

  for (const mutated of run.mutations) {
    mutated([]);
  }

  observe(800);

  for (const [pixels, from] of [
    [511, 512],
    [800, 511],
    [872, 800],
    [896, 872],
  ] as const) {
    run.viewport.height = pixels;
    run.wrapped.bottom = 672 + pixels / 4;
    dispatch(run.on, "resize", {});
    observe(672 + pixels / 4);
    land(pixels, from);
  }

  await setImmediate();
};

/**
 * Drive a run whose content answers every height the frame takes: a block of 300 px, from a
 * viewport of 150, that a `resize` listener grows by 50 px at each of the frame's moves, the island
 * landing each of the frame's posts in a round, until a round in which the frame posted nothing.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const answeredLife = async (run: Run): Promise<void> => {
  const { land, observe } = echoesOf(run);
  const heights = (): readonly number[] =>
    run.posted.flatMap((message) => (message.kind === "height" ? [message.pixels] : []));
  let content = 300;
  let viewport = 150;
  let seen = 0;

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = viewport;
  run.wrapped.bottom = content;
  observe(content);

  for (const _round of Array.from({ length: 30 })) {
    await setImmediate();

    const posted = heights();
    const last = posted.at(-1);

    if (last === undefined || posted.length === seen) {
      break;
    }

    seen = posted.length;

    const from = viewport;

    viewport = last;
    content += 50;
    run.viewport.height = viewport;
    run.wrapped.bottom = content;
    dispatch(run.on, "resize", {});
    observe(content);
    land(last, from);
  }

  await setImmediate();
};

/**
 * Drive a run whose content, a `50vh` block over 300 px, grows by a block appended while each of
 * the frame's first eight posts is on its way, 37 to 89 px, the viewport still where it stood, so
 * each waits for that post's echo (`waited`) and none begins an episode; the island lands each
 * post in a round, until a round in which the frame posted nothing. The renderings of the round
 * that lands the tenth post are held and run one at a time, the island's renderings between them:
 * a picture loads, or 40 px more are appended at rest, between the first and the second.
 *
 * @param run The run, its script evaluated.
 * @param meanwhile What comes between the held round's first rendering and its second: a
 *   picture's `load`, or 40 px appended at rest.
 * @param rendered Called after each of the held round's renderings, with the posts by then.
 * @returns Once the run has been driven.
 */
const stilledLife = async (
  run: Run,
  meanwhile: "grown" | "loaded",
  rendered: (posts: readonly number[]) => void,
): Promise<void> => {
  const { land, observe } = echoesOf(run);
  const heights = (): readonly number[] =>
    run.posted.flatMap((message) => (message.kind === "height" ? [message.pixels] : []));
  const appended = [37, 89, 52, 71, 44, 60, 75, 48];
  let stack = 300;
  let viewport = 150;
  let seen = 0;
  const content = (): number => stack + viewport / 2;
  const rendering = (): void => {
    for (const frame of run.framing.frames.splice(0)) {
      frame();
    }

    ranOut(run);
    rendered(heights());
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = viewport;
  observe(content());

  for (const _round of Array.from({ length: 30 })) {
    await setImmediate();

    const posted = heights();
    const last = posted.at(-1);

    if (last === undefined || posted.length === seen) {
      break;
    }

    seen = posted.length;

    const block = appended.shift();

    if (block !== undefined) {
      stack += block;
      observe(content());
    }

    const from = viewport;

    viewport = last;
    run.viewport.height = viewport;
    run.wrapped.bottom = content();
    dispatch(run.on, "resize", {});
    observe(content());
    run.framing.held = posted.length === 10;
    land(last, from);

    if (run.framing.held) {
      rendering();
      rendering();

      if (meanwhile === "loaded") {
        dispatch(run.onDocument, "load", {});
      } else {
        stack += 40;
        observe(content());
      }

      rendering();
      run.framing.held = false;
      rendering();
    }
  }

  await setImmediate();
};

/**
 * Drive a run whose content, 300 px, fits its chain's first post, so its first echo posts 300 once
 * more, the element unmoved, and grows to 340 px while that post is on its way, a picture laid out
 * with no mutation: the second echo, at the viewport the first stood at, is no line, a stop, which
 * leaves the post 40 px short, so the frame starts a chain from the content (`pursued`), 340, which
 * fits. Stopped, it stood at 300 for 340 for good.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const repostedLife = async (run: Run): Promise<void> => {
  const { land, observe } = echoesOf(run);

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(300);
  land(300, 150);
  run.viewport.height = 300;
  observe(300);
  observe(340);
  land(300, 300);
  land(340, 300);
  run.viewport.height = 340;
  observe(340);
  land(340, 340);
  await setImmediate();
};

/**
 * Drive a run of 50vh over 300 px with 60 px more at a viewport of 500 or more, from 150: its
 * chain posts 391, 512, an estimate the step skews, 1144, and the refit through its echo, 752; a
 * picture laid out in the refit's echo adds 100 px, so the frame posts the content's own height
 * there, 852, whose echo, 902, lies on the kept slope, a stop that leaves the post 50 px short:
 * followed along the kept slope (`pursued`), its fixed point, 952, fits. Stopped, it stood at 852
 * for 902.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const refitLaidOutLife = async (run: Run): Promise<void> => {
  const { land, observe } = echoesOf(run);

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = 150;
  observe(391);
  land(391, 150);
  run.viewport.height = 391;
  observe(511.5);
  land(512, 391);
  run.viewport.height = 512;
  observe(632);
  land(1144, 512);
  run.viewport.height = 1144;
  observe(948);
  land(752, 1144);
  run.viewport.height = 752;
  observe(852);
  land(852, 752);
  run.viewport.height = 852;
  observe(902);
  land(952, 852);
  run.viewport.height = 952;
  observe(952);
  await setImmediate();
};

/**
 * Drive a run of 50vh over 300 px, from 150, the island landing each of the frame's posts in a
 * round, its `resize` reading the content at the viewport the post set: the chain posts 375 and
 * 488, and the estimate, 600; 10 px appended while the estimate is on its way skew it, so the
 * refit through its echo, 625, is no fixed point, and the frame posts the content's own height
 * there, 623, a post down; 100 px appended while that post is on its way, a mutation that moved the
 * content where the frame last read it, read a slope of −49.5 through the refit's echo and this
 * one, a change's and no line, so the frame starts a chain from the content, 722, whose line gives
 * the fixed point, 820, which fits (`fitted`). Each append's box is observed at the viewport it
 * came at, before the post lands. Dropped as the slope of a query that flips, the post its signal
 * made stood at 722 for 771 for good.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const appendedDownLife = async (run: Run): Promise<void> => {
  const { land, observe } = echoesOf(run);
  const heights = (): readonly number[] =>
    run.posted.flatMap((message) => (message.kind === "height" ? [message.pixels] : []));
  const appended: ReadonlyMap<number, number> = new Map([
    [3, 10],
    [5, 100],
  ]);
  let stack = 300;
  let viewport = 150;
  let seen = 0;
  const content = (): number => stack + viewport / 2;

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = viewport;
  run.wrapped.bottom = content();
  observe(content());

  for (const _round of Array.from({ length: 20 })) {
    await setImmediate();

    const posted = heights();
    const last = posted.at(-1);

    if (last === undefined || posted.length === seen) {
      break;
    }

    seen = posted.length;

    const block = appended.get(posted.length);

    if (block !== undefined) {
      stack += block;
      run.wrapped.bottom = content();

      for (const mutated of run.mutations) {
        mutated([]);
      }

      observe(content());
    }

    const from = viewport;

    viewport = last;
    run.viewport.height = viewport;
    run.wrapped.bottom = content();
    dispatch(run.on, "resize", {});
    observe(content());
    land(last, from);
  }

  await setImmediate();
};

/**
 * A moment in a round of the island's echoes: before the frame's `resize` reads the content at the
 * viewport the post set (0), after it and before the island settles the post (1), or after the
 * island settled it (2).
 */
type EchoMoment = 0 | 1 | 2;

/**
 * How a run's content grows twice in its chain (`grownTwice`): the share of the viewport's height
 * it takes beside its 316 px, whether a mutation grows it or a picture laid out with its `load`,
 * and whether that `load` fires after the observation of the layout it changed rather than before
 * it, the round of the island's echoes the first growth, 170 px, comes in and how many rounds
 * after it the second, 330 px, comes, and the moment of its round each comes at.
 */
interface Growth {
  readonly apart: number;
  readonly first: number;
  readonly late: boolean;
  readonly later: EchoMoment;
  readonly marked: boolean;
  readonly phase: EchoMoment;
  readonly screens: number;
}

/**
 * Where a run whose content grew twice in its chain stands once the frame posts nothing more: the
 * viewport the island last set, the content's extent there, and the heights the frame posted.
 */
interface Grown {
  readonly content: number;
  readonly posts: readonly number[];
  readonly viewport: number;
}

/**
 * Drive a run whose content, 316 px and a share of the viewport's height, grows twice in its
 * chain, from a viewport of 150: the island lands each of the frame's last posts in a round, the
 * frame's `resize` reading the content at the viewport it set, the content's box observed whenever
 * it changed, as a `ResizeObserver` reports, until a round in which the frame posted nothing; each
 * growth comes at its moment of its round, a mutation's, or a picture's, its `load` fired before
 * the observation of the layout it changed or, late, after it.
 *
 * @param run The run, its script evaluated.
 * @param growth How the content grows.
 * @returns Where the run stands once the frame posts nothing more.
 */
const grownTwice = async (run: Run, growth: Growth): Promise<Grown> => {
  const { land, observe } = echoesOf(run);
  const heights = (): readonly number[] =>
    run.posted.flatMap((message) => (message.kind === "height" ? [message.pixels] : []));
  let grown = 0;
  let viewport = 150;
  let seen = 0;
  let looked = 0;
  const content = (at: number): number => 316 + grown + growth.screens * at;
  const look = (): void => {
    if (content(viewport) !== looked) {
      looked = content(viewport);
      observe(looked);
    }
  };
  const grow = (by: number): void => {
    grown += by;
    run.wrapped.bottom = content(viewport);

    if (growth.marked) {
      for (const mutated of run.mutations) {
        mutated([]);
      }
    } else if (!growth.late) {
      dispatch(run.onDocument, "load", {});
      ranOut(run);
    }

    look();

    if (!growth.marked && growth.late) {
      dispatch(run.onDocument, "load", {});
      ranOut(run);
    }
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.height = viewport;
  run.wrapped.bottom = content(viewport);
  look();

  for (const round of Array.from({ length: 40 }, (_, at) => at)) {
    await setImmediate();

    const posted = heights();
    const last = posted.at(-1);

    if (last === undefined || posted.length === seen) {
      break;
    }

    seen = posted.length;

    const from = viewport;
    const step =
      round === growth.first
        ? { at: growth.phase, by: 170 }
        : round === growth.first + growth.apart
          ? { at: growth.later, by: 330 }
          : undefined;

    viewport = last;
    run.viewport.height = viewport;
    run.wrapped.bottom = content(viewport);

    if (last !== from) {
      dispatch(run.on, "resize", {});
    }

    if (step?.at === 0) {
      grow(step.by);
    }

    look();

    if (step?.at === 1) {
      grow(step.by);
    }

    land(last, from);

    if (step?.at === 2) {
      grow(step.by);
    }
  }

  await setImmediate();

  return { content: content(viewport), posts: heights(), viewport };
};

/**
 * Drive a run's island and content through the given phases, after the content's first box, 300
 * px at a viewport of 300, which posts 300: each phase lands and settles the last post at the
 * viewport it sets, then observes the content's boxes, one at each of the frame's looks, and, where
 * it says so, fires a picture's `load`.
 *
 * @param run The run, its script evaluated.
 * @param resolution The frame's resolution.
 * @param phases The phases: the viewport each lands the last post at, the element's height before
 *   that post, the boxes, and whether a `load` follows them.
 * @returns Once the run has been driven.
 */
const heldPhases = async (
  run: Run,
  resolution: number,
  phases: readonly {
    readonly boxes: readonly number[];
    readonly from: number;
    readonly loads?: boolean;
    readonly viewport: number;
  }[],
): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.viewport.resolution = resolution;
  run.viewport.height = 300;
  observe(300);
  ranOut(run);

  for (const { boxes, from, loads = false, viewport } of phases) {
    run.viewport.height = viewport;
    dispatch(
      run.on,
      "message",
      fromIsland(run, {
        from,
        height: viewport,
        kind: "landed",
        nonce,
        pixels: viewport,
        ratio: 1,
      }),
    );
    dispatch(
      run.on,
      "message",
      fromIsland(run, { height: viewport, kind: "settled", nonce, pixels: viewport }),
    );

    for (const blockSize of boxes) {
      const [timer] = run.timers;

      observe(blockSize);

      if (timer !== undefined) {
        run.timers.delete(timer[0]);
        timer[1].call(run.global);
      }
    }

    if (loads) {
      dispatch(run.onDocument, "load", {});
    }

    ranOut(run);
  }

  await setImmediate();
};

/**
 * The boxes of content that toggles between two heights, one at each of the frame's looks,
 * through more looks than the frame waits.
 *
 * @param high The higher.
 * @param low The lower.
 * @returns The boxes, the higher first.
 */
const toggling = (high: number, low: number): readonly number[] =>
  Array.from({ length: 32 }, (_, index) => (index % 2 === 0 ? high : low));

/**
 * Drive a run, at a resolution of 0.8 and so a step of 2 px, whose content keeps changing at the
 * echoes of the most it reached (`heldPhases`): toggling between 320 and 300 px at the first
 * post's echo, it posts the most, 320; toggling between 330 and 300 at that post's echo, a most
 * that grew more slowly than the viewport, the most again, 330; and toggling between 329 and 300
 * there, a most within a step below the post, it posts nothing and holds the content at 329, which
 * rests at 300 and posts 300.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const heldLife = async (run: Run): Promise<void> => {
  await heldPhases(run, 0.8, [
    { boxes: toggling(320, 300), from: 300, viewport: 300 },
    { boxes: toggling(330, 300), from: 300, viewport: 320 },
    { boxes: [...toggling(329, 300), 300], from: 320, viewport: 330 },
  ]);
};

/**
 * Drive a run whose content keeps changing at its first post's echo and at the echo of the most it
 * reached, that most grown twice as fast as the viewport (`heldPhases`): toggling between 320 and
 * 300 px at the first post's echo, it posts the most, 320; toggling between 360 and 340 at that
 * post's echo, content no height fits, it posts nothing, keeps the slope of 2 and holds the content
 * at 360; resting at 340, a change at a fixed viewport, it probes a pixel below its stop, 319; the
 * content 338 there, the slope holds, and it goes back to its stop, 320, where the content is 340
 * again, a stop.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const heldSteepLife = async (run: Run): Promise<void> => {
  await heldPhases(run, 1, [
    { boxes: toggling(320, 300), from: 300, viewport: 300 },
    { boxes: [...toggling(360, 340), 340], from: 300, viewport: 320 },
    { boxes: [338], from: 320, viewport: 319 },
    { boxes: [340], from: 319, viewport: 320 },
  ]);
};

/**
 * Drive a run whose content keeps changing at its first post's echo, then rests below the most it
 * reached (`heldPhases`): toggling between 320 and 300 px at that echo, it posts the most, 320;
 * resting at 300 at that post's echo, it posts 300, a chain's first echo; and as content of half
 * the viewport's height over 140 px, 290 at that post's echo, the fixed point of the line through
 * the two, 280.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const heldRestedLife = async (run: Run): Promise<void> => {
  await heldPhases(run, 1, [
    { boxes: toggling(320, 300), from: 300, viewport: 300 },
    { boxes: [300], from: 300, viewport: 320 },
    { boxes: [290], from: 320, viewport: 300 },
    { boxes: [280], from: 300, viewport: 280 },
  ]);
};

/**
 * Drive a run whose content keeps changing at its chain's second echo, the most it reaches there
 * that echo's post (`heldPhases`): 320 px of content at the first post's echo posts 320, a chain's
 * first echo posted once more; toggling between 320 and 300 at that post's echo, the most its
 * looks found stands at the post, a stop (`heldAt`), so the frame keeps no drop of an echo at its
 * post, and a picture's `load` as the content still changes posts nothing; the content rests at
 * 300, which posts 300.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const heldFitLife = async (run: Run): Promise<void> => {
  await heldPhases(run, 1, [
    { boxes: [320], from: 300, viewport: 300 },
    { boxes: toggling(320, 300), from: 300, loads: true, viewport: 320 },
  ]);
};

/**
 * Every run the coverage test drives, each in a context of its own: a frame with no nonce, which
 * does nothing, and each life above.
 */
const lives: readonly {
  readonly drive: (run: Run) => Promise<void>;
  readonly hash: string;
  readonly name: string;
}[] = [
  { drive: async () => {}, hash: "", name: "no nonce" },
  { drive: wholeLife, hash: `#${nonce}`, name: "its whole life" },
  { drive: fallenBack, hash: `#${nonce}`, name: "a fallback" },
  { drive: exhausted, hash: `#${nonce}`, name: "a route exhausted" },
  { drive: timedOut, hash: `#${nonce}`, name: "a wait run out" },
  {
    drive: missingDependency,
    hash: `#${nonce}`,
    name: "a missing dependency",
  },
  { drive: missingEntry, hash: `#${nonce}`, name: "a missing entry" },
  {
    drive: brokenLoad,
    hash: `#${nonce}`,
    name: "its own code throwing as it loads",
  },
  {
    drive: strayAfter,
    hash: `#${nonce}`,
    name: "errors after it registers",
  },
  {
    drive: strayBefore,
    hash: `#${nonce}`,
    name: "an error before it answers",
  },
  {
    drive: refusedInstance,
    hash: `#${nonce}`,
    name: "a factory refusing",
  },
  {
    drive: thrownEarly,
    hash: `#${nonce}`,
    name: "errors before the PCI runs",
  },
  {
    drive: factoryThrew,
    hash: `#${nonce}`,
    name: "a factory that throws",
  },
  {
    drive: caughtRequire,
    hash: `#${nonce}`,
    name: "a require's throw caught",
  },
  { drive: staleLoad, hash: `#${nonce}`, name: "a stale load" },
  { drive: noInteraction, hash: `#${nonce}`, name: "no interaction" },
  {
    drive: releasedLife,
    hash: `#${nonce}`,
    name: "a drag let go outside the frame",
  },
  {
    drive: probedLife,
    hash: `#${nonce}`,
    name: "probes' echoes",
  },
  {
    drive: tweenPaused,
    hash: `#${nonce}`,
    name: "a change in a host's tween's pause",
  },
  {
    drive: shrinkingLife(0),
    hash: `#${nonce}`,
    name: "content that shrinks as the frame grows",
  },
  {
    drive: shrinkingLife(-300),
    hash: `#${nonce}`,
    name: "content that shrinks as the frame grows, stepping down at its fixed point",
  },
  {
    drive: shrinkingLife(80),
    hash: `#${nonce}`,
    name: "content that shrinks as the frame grows, rising at its fixed point",
  },
  {
    drive: hostMovedLife,
    hash: `#${nonce}`,
    name: "a host's own moves beside a contracting slope",
  },
  {
    drive: jitteredDropLife,
    hash: `#${nonce}`,
    name: "a host moving the frame back to near where it stood, the content less",
  },
  {
    drive: stillMutationLife,
    hash: `#${nonce}`,
    name: "a mutation moving no layout as a host moves the frame",
  },
  {
    drive: animatedTickLife,
    hash: `#${nonce}`,
    name: "a tick after an observation the frame's resize did not read",
  },
  {
    drive: stillMoveLife,
    hash: `#${nonce}`,
    name: "a change in a host's move with no slope kept",
  },
  {
    drive: revisitedBy(100, false),
    hash: `#${nonce}`,
    name: "a change read at a host's move back to a viewport read since the post",
  },
  {
    drive: revisitedBy(1.5, false),
    hash: `#${nonce}`,
    name: "a step and a half read at a host's move back to a viewport read since the post",
  },
  {
    drive: revisitedBy(0.5, false),
    hash: `#${nonce}`,
    name: "half a step read at a host's move back to a viewport read since the post",
  },
  {
    drive: revisitedBy(100, true),
    hash: `#${nonce}`,
    name: "a change read at a host's move back as a transition runs",
  },
  {
    drive: jitteredSplashLife,
    hash: `#${nonce}`,
    name: "a splash replaced under a host that jitters every rendering",
  },
  {
    drive: pastJitterLife,
    hash: `#${nonce}`,
    name: "a change found at a viewport read since the post, under a host past its post",
  },
  {
    drive: twoViewportLife,
    hash: `#${nonce}`,
    name: "a change at a viewport read since the post, under a host 5 and 9 px past its post",
  },
  {
    drive: overflowedEchoLife,
    hash: `#${nonce}`,
    name: "an echo past its post that still overflows, under a host 5 and 9 px past each post",
  },
  {
    drive: thresholdTickLife,
    hash: `#${nonce}`,
    name: "a tick beside a threshold the host's move crossed",
  },
  {
    drive: resizeMutationLife,
    hash: `#${nonce}`,
    name: "a resize listener's mutation as a host moves the frame",
  },
  {
    drive: steppedOffLife,
    hash: `#${nonce}`,
    name: "a mutation a step and a half off the line in a host's move",
  },
  {
    drive: unanchoredLife,
    hash: `#${nonce}`,
    name: "a mutation off the line at a viewport the frame has not read",
  },
  {
    drive: transitionedOffLife,
    hash: `#${nonce}`,
    name: "a mutation off the line as a transition runs, in a host's move",
  },
  {
    drive: nudgedLife,
    hash: `#${nonce}`,
    name: "a mutation half a step off the line in a host's move",
  },
  {
    drive: revertedLife,
    hash: `#${nonce}`,
    name: "a mutation off the line, back on it at the host's move",
  },
  {
    drive: mutatedMoveLife,
    hash: `#${nonce}`,
    name: "a mutation landing in a host's move",
  },
  {
    drive: jitteredBackLife,
    hash: `#${nonce}`,
    name: "a host moving the frame to a viewport seen since the post",
  },
  {
    drive: steppedLife,
    hash: `#${nonce}`,
    name: "a step above the last post at a resolution of 0.8",
  },
  {
    drive: fellLife,
    hash: `#${nonce}`,
    name: "content falling as fast as the viewport",
  },
  {
    drive: toggledLife,
    hash: `#${nonce}`,
    name: "content toggled at each look",
  },
  {
    drive: jitteredLife,
    hash: `#${nonce}`,
    name: "a host moving the frame back and forth",
  },
  {
    drive: restyledLife,
    hash: `#${nonce}`,
    name: "the boot's elements restyled and the body replaced",
  },
  {
    drive: openedLife,
    hash: `#${nonce}`,
    name: "the document opened anew after the first post",
  },
  {
    drive: restlessLife,
    hash: `#${nonce}`,
    name: "content toggled at more looks than the frame waits",
  },
  {
    drive: turnedLife,
    hash: `#${nonce}`,
    name: "content toggled over a frame too short for it at fewer looks than the frame waits",
  },
  {
    drive: turnedBelowLife,
    hash: `#${nonce}`,
    name: "content toggled below a frame too tall for it at fewer looks than the frame waits",
  },
  {
    drive: bandedLife,
    hash: `#${nonce}`,
    name: "content held where it kept changing, grown past it, held again and rested below it",
  },
  {
    drive: bandRestedLife,
    hash: `#${nonce}`,
    name: "content held where it kept changing, rested at its most",
  },
  {
    drive: bandShortLife,
    hash: `#${nonce}`,
    name: "content held where it kept changing past its post",
  },
  {
    drive: heldLife,
    hash: `#${nonce}`,
    name: "content still changing at the echoes of the most it reached",
  },
  {
    drive: heldSteepLife,
    hash: `#${nonce}`,
    name: "content whose most grew twice as fast as the viewport",
  },
  {
    drive: heldRestedLife,
    hash: `#${nonce}`,
    name: "content resting below the most it reached",
  },
  {
    drive: heldFitLife,
    hash: `#${nonce}`,
    name: "content changing at its second echo, at most that echo's post",
  },
  {
    drive: heldPastLife,
    hash: `#${nonce}`,
    name: "content changing at its second echo, past that echo's post",
  },
  {
    drive: lookGrownLife,
    hash: `#${nonce}`,
    name: "content grown as the frame looks at its chain's second post",
  },
  {
    drive: answeredLife,
    hash: `#${nonce}`,
    name: "content that answers every height the frame takes",
  },
  {
    drive: async (run) => {
      await stilledLife(run, "loaded", () => {});
    },
    hash: `#${nonce}`,
    name: "content appended while each of its first eight posts is on its way, a picture loaded as the frame waits",
  },
  {
    drive: async (run) => {
      await stilledLife(run, "grown", () => {});
    },
    hash: `#${nonce}`,
    name: "content appended while each of its first eight posts is on its way, grown at rest as the frame waits",
  },
  {
    drive: repostedLife,
    hash: `#${nonce}`,
    name: "content grown while its first echo's post is on its way, the element unmoved",
  },
  {
    drive: refitLaidOutLife,
    hash: `#${nonce}`,
    name: "a picture laid out in a refit's echo",
  },
  {
    drive: appendedDownLife,
    hash: `#${nonce}`,
    name: "content appended while an estimate is on its way and while the refit's post down is",
  },
  {
    drive: async (run) => {
      await grownTwice(run, {
        apart: 2,
        first: 2,
        late: false,
        later: 0,
        marked: true,
        phase: 0,
        screens: 0.5,
      });
    },
    hash: `#${nonce}`,
    name: "content grown by mutations at an estimate's echo and its refit's",
  },
  {
    drive: async (run) => {
      await grownTwice(run, {
        apart: 1,
        first: 0,
        late: false,
        later: 0,
        marked: false,
        phase: 0,
        screens: 0,
      });
    },
    hash: `#${nonce}`,
    name: "pictures laid out at a chain's first two echoes",
  },
  {
    drive: async (run) => {
      await grownTwice(run, {
        apart: 1,
        first: 0,
        late: true,
        later: 0,
        marked: false,
        phase: 0,
        screens: 0,
      });
    },
    hash: `#${nonce}`,
    name: "pictures laid out at a chain's first two echoes, each `load` after the layout's observation",
  },
];

/**
 * The frame page's one script, inline.
 */
const inlineScript = regex("<script>(?<text>[\\s\\S]*)</script>", "u");

/**
 * The frame page's script, as its HTML carries it.
 *
 * @param html The page's HTML.
 * @returns The script's text.
 */
const scriptOf = (html: string): string => inlineScript.exec(html)?.groups.text ?? "";

/**
 * Write what a run posted, as the posts test lists it: a failure with its closed cause as JSON, a
 * height with its pixels, any other message by its kind.
 *
 * @param message The message.
 * @returns Its text.
 */
const postedAs = (message: FrameToPage): string => {
  if (message.kind === "failed") {
    return `failed ${JSON.stringify(message.failure)}`;
  }

  return message.kind === "height" ? `height ${String(message.pixels)}` : message.kind;
};

describe("the frame's boot, run", () => {
  it("runs every block of the boot, and in every run reads `parent` once, before it installs `define`, and no other replaceable attribute of its window", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const session = new Session();

    session.connect();
    await session.post("Profiler.enable");
    await session.post("Profiler.startPreciseCoverage", { callCount: true, detailed: true });

    const reads = await Effect.runPromise(
      Effect.forEach(lives, (life) =>
        Effect.promise(async () => {
          const run = ran(script, life.hash);

          await life.drive(run);

          return `${life.name}: ${run.log.join(", ")}`;
        }),
      ),
    );

    const { result } = await session.post("Profiler.takePreciseCoverage");

    await session.post("Profiler.stopPreciseCoverage");
    session.disconnect();

    assert.deepStrictEqual(
      unrunBlocks(
        script,
        result.filter((each) => each.url === bootFile),
      ),
      [],
      "every block of the boot runs in one run or another, so no path of it escapes the read record",
    );
    assert.deepStrictEqual(
      reads,
      lives.map(({ name }) => `${name}: ${name === "no nonce" ? "" : "parent, define"}`),
      "the boot reads `parent` once, before any PCI's code can run, and reads no other attribute a PCI's script could put its own value in place of; with no nonce, it reads nothing",
    );
  });

  it("runs in a realm with no built-in or DOM member past the hosts' browser floor, and names none, nor any later syntax, in its source", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const run = ran(script, `#${nonce}`);
    const paths = laterMembers;

    assert.deepStrictEqual(
      {
        lacked: lackedIn(bootFile, script),
        reached: run.reached(paths),
      },
      { lacked: [], reached: "" },
      "the boot runs as written in a browser of the floor, with no polyfill: the runs drive it in a realm that lacks every member of `#plate/test/browser-floor.ts`'s roster, and its source names none of them and uses no syntax that came later",
    );
  });

  it("refuses a load that names another frame page by its digest, or none, as stale, and loads no script for it", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`);

    await staleLoad(run);
    assert.deepStrictEqual(
      run.posted.map(postedAs),
      ["booted", 'failed {"cause":"stale","digest":"another"}', 'failed {"cause":"stale"}'],
      "each load is refused by the closed cause stale, with the digest it carried where it carried one",
    );
    assert.deepStrictEqual(
      run.elements.filter(({ tag }) => tag === "script" || tag === "div"),
      [],
      "and the frame wrote no markup and loaded no module script for either",
    );
  });

  it("names its page by its digest, the SHA-256 of the page's HTML as this build writes it, its own digest written empty, which the boot holds as its own", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const unsigned = page.html.replace(`(${JSON.stringify(page.digest)});`, () => '("");');
    const run = ran(scriptOf(page.html), `#${nonce}`);

    assert.include(
      page.html,
      `(${JSON.stringify(page.digest)});`,
      "the page writes it as the boot's argument",
    );
    assert.strictEqual(
      page.digest,
      createHash("sha256").update(unsigned).digest("hex"),
      "the digest is the page's own HTML's, whatever text of the boot this build writes",
    );
    dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
    assert.deepStrictEqual(
      run.posted.map(postedAs),
      ["booted"],
      "and the boot takes a load that carries it",
    );
  });

  it("posts touched on each event of a device's input the browser fires for the user at its window, at most once per beacon period, and none for an event its own layout fires, a scroll or a resize as it settles its height, nor for one a script fires", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const touchesBy = (
      times: readonly number[],
      kinds: readonly string[],
      isTrusted: boolean,
    ): number => {
      const run = ran(scriptOf(page.html), `#${nonce}`);

      for (const [index, timeStamp] of times.entries()) {
        dispatch(
          run.on,
          kinds[index % kinds.length] ?? "",
          atWindow(run, { isTrusted, timeStamp }),
        );
      }

      return run.posted.filter(({ kind }) => kind === "touched").length;
    };
    const touchesAt = (times: readonly number[], kinds: readonly string[]): number =>
      touchesBy(times, kinds, true);
    const period = presenceBeaconPeriodMillis;

    assert.deepStrictEqual(
      deviceInput.map((kind) => touchesAt([0], [kind])),
      deviceInput.map(() => 1),
      "each event of a pointer, a key, a touch or a wheel the user causes at the frame's window posts touched, and a click with no pointer and a beforeinput with no key, as a screen reader and dictation send them",
    );

    const sent = (
      events: readonly { readonly kind: string; readonly event: RunEvent }[],
    ): number => {
      const run = ran(scriptOf(page.html), `#${nonce}`);

      for (const { event, kind } of events) {
        dispatch(run.on, kind, atWindow(run, { isTrusted: true, ...event }));
      }

      return run.posted.filter(({ kind }) => kind === "touched").length;
    };

    assert.strictEqual(
      sent([{ event: { inputType: "insertText", timeStamp: 0 }, kind: "beforeinput" }]),
      1,
      "text a child dictates, which comes as an insertText beforeinput with no key, posts touched",
    );
    assert.strictEqual(
      sent(
        Array.from({ length: 20 }, (_unused, step) => ({
          event: { repeat: step > 0, timeStamp: step * period },
          kind: "keydown",
        })),
      ),
      1,
      "a key held down over twenty beacon periods posts touched for its first keydown alone, never for a repeat",
    );
    assert.deepStrictEqual(
      [...layoutEvents, ...scriptableInput].map((kind) => touchesAt([0], [kind])),
      [...layoutEvents, ...scriptableInput].map(() => 0),
      "a scroll or a resize, which the frame's layout fires as trusted as it settles its height, posts nothing, nor an input, which a script's execCommand fires trusted",
    );
    assert.strictEqual(
      touchesAt(
        Array.from({ length: 20 }, (_unused, step) => step * period),
        layoutEvents,
      ),
      0,
      "a frame settling its height across twenty beacon periods, a scroll and a resize each, marks no child present",
    );
    assert.deepStrictEqual(
      deviceInput.map((kind) => touchesBy([0], [kind], false)),
      deviceInput.map(() => 0),
      "an event a PCI's script fires, element.click() or a dispatched one, posts nothing",
    );
    assert.strictEqual(
      touchesAt(
        Array.from({ length: 50 }, (_unused, step) => step * (period / 10)),
        deviceInput,
      ),
      5,
      "a stream of input, ten events a period for five periods, posts once a period",
    );
    assert.strictEqual(
      touchesAt([0, period - 1, period, 2 * period + 1], ["pointermove"]),
      3,
      "input a period apart posts each time, and input within a period of the last post does not",
    );
  });

  it("throws a factory's error into the PCI's own require, which may catch it, and fails the frame only for a throw the boot's own resolution meets", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`);

    await caughtRequire(run);
    assert.deepStrictEqual(
      run.posted.map(postedAs),
      ["booted", "registered"],
      "a module whose factory catches the throw of a module it requires registers, and nothing fails",
    );
  });

  it("names a script's uncaught error though a PCI's own listener at the window, in capture, stops it at once", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`);

    run.evaluate(
      'addEventListener("error", function (event) { event.stopImmediatePropagation(); }, true);',
    );
    dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
    dispatch(
      run.on,
      "error",
      atWindow(run, { colno: 2, filename: thrower, lineno: 4, message: "thrown past a stopper" }),
    );
    run.ranAs("define(function () {});", lastScript(run));
    lastScript(run)?.fire("load", {});
    await setImmediate();
    assert.deepStrictEqual(
      run.posted.map(postedAs),
      [
        "booted",
        `failed {"cause":"threw","column":2,"line":4,"message":"thrown past a stopper","url":"${thrower}"}`,
      ],
      "the boot's listener, added in capture before any PCI code, runs first at the window, so no PCI's listener can hide an error from it",
    );
  });

  it("loads every module script it makes in CORS mode, crossOrigin anonymous, so no error a module throws is masked", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const made = await Effect.runPromise(
      Effect.forEach(lives, (life) =>
        Effect.promise(async () => {
          const run = ran(script, life.hash);

          await life.drive(run);

          return run.elements
            .filter(({ tag }) => tag === "script")
            .map((each) => each.crossOrigin ?? "none");
        }),
      ),
    );
    const scripts = made.flat();

    assert.isNotEmpty(scripts, "the lives load module scripts");
    assert.deepStrictEqual(
      scripts,
      scripts.map(() => "anonymous"),
      "every module script the frame makes is fetched with crossOrigin anonymous",
    );
  });

  /**
   * The lives whose island sends no load the frame takes, which answer none, and the one that
   * sends two loads the frame refuses as stale, each refused once; every other life answers one.
   */
  const answersExpected: ReadonlyMap<string, number> = new Map([
    ["a host moving the frame back and forth", 0],
    ["a stale load", 2],
    ["content toggled at each look", 0],
    ["a drag let go outside the frame", 0],
    ["no nonce", 0],
    ["probes' echoes", 0],
    ["content grown as the frame looks at its chain's second post", 0],
    ["content that answers every height the frame takes", 0],
    [
      "content appended while each of its first eight posts is on its way, a picture loaded as the frame waits",
      0,
    ],
    [
      "content appended while each of its first eight posts is on its way, grown at rest as the frame waits",
      0,
    ],
    ["content grown while its first echo's post is on its way, the element unmoved", 0],
    ["a picture laid out in a refit's echo", 0],
    ["content appended while an estimate is on its way and while the refit's post down is", 0],
    ["content grown by mutations at an estimate's echo and its refit's", 0],
    ["pictures laid out at a chain's first two echoes", 0],
    [
      "pictures laid out at a chain's first two echoes, each `load` after the layout's observation",
      0,
    ],
    ["a change in a host's tween's pause", 0],
    ["content that shrinks as the frame grows", 0],
    ["content that shrinks as the frame grows, stepping down at its fixed point", 0],
    ["content that shrinks as the frame grows, rising at its fixed point", 0],
    ["a host's own moves beside a contracting slope", 0],
    ["a host moving the frame back to near where it stood, the content less", 0],
    ["a mutation moving no layout as a host moves the frame", 0],
    ["a tick after an observation the frame's resize did not read", 0],
    ["a change in a host's move with no slope kept", 0],
    ["a change read at a host's move back to a viewport read since the post", 0],
    ["a step and a half read at a host's move back to a viewport read since the post", 0],
    ["half a step read at a host's move back to a viewport read since the post", 0],
    ["a change read at a host's move back as a transition runs", 0],
    ["a splash replaced under a host that jitters every rendering", 0],
    ["a change found at a viewport read since the post, under a host past its post", 0],
    ["a change at a viewport read since the post, under a host 5 and 9 px past its post", 0],
    ["an echo past its post that still overflows, under a host 5 and 9 px past each post", 0],
    ["a tick beside a threshold the host's move crossed", 0],
    ["a resize listener's mutation as a host moves the frame", 0],
    ["a mutation a step and a half off the line in a host's move", 0],
    ["a mutation off the line at a viewport the frame has not read", 0],
    ["a mutation off the line as a transition runs, in a host's move", 0],
    ["a mutation half a step off the line in a host's move", 0],
    ["a mutation off the line, back on it at the host's move", 0],
    ["a mutation landing in a host's move", 0],
    ["a host moving the frame to a viewport seen since the post", 0],
    ["a step above the last post at a resolution of 0.8", 0],
    ["content falling as fast as the viewport", 0],
    ["the boot's elements restyled and the body replaced", 0],
    ["the document opened anew after the first post", 0],
    ["content toggled at more looks than the frame waits", 0],
    ["content toggled over a frame too short for it at fewer looks than the frame waits", 0],
    ["content toggled below a frame too tall for it at fewer looks than the frame waits", 0],
    ["content held where it kept changing, grown past it, held again and rested below it", 0],
    ["content held where it kept changing, rested at its most", 0],
    ["content held where it kept changing past its post", 0],
    ["content still changing at the echoes of the most it reached", 0],
    ["content whose most grew twice as fast as the viewport", 0],
    ["content resting below the most it reached", 0],
    ["content changing at its second echo, at most that echo's post", 0],
    ["content changing at its second echo, past that echo's post", 0],
  ]);

  it("answers each load it takes once: one registered or failed before the island instantiates", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const answers = await Effect.runPromise(
      Effect.forEach(lives, (life) =>
        Effect.promise(async () => {
          const run = ran(script, life.hash);

          await life.drive(run);

          const loaded = run.sent.findIndex(({ kind }) => kind === "load");
          const asked =
            run.sent.find(({ kind }, at) => kind === "instantiate" && loaded !== -1 && at > loaded)
              ?.posts ?? run.posted.length;

          return `${life.name}: ${String(
            run.posted
              .slice(0, asked)
              .filter(({ kind }) => kind === "registered" || kind === "failed").length,
          )}`;
        }),
      ),
    );

    assert.deepStrictEqual(
      answers,
      lives.map(({ name }) => `${name}: ${String(answersExpected.get(name) ?? 1)}`),
      "a load the frame takes is answered once, by `registered` or `failed`, before the island instantiates: an error before the answer is the `failed` it answers, and one after it answers nothing again; a load it refuses as stale, which it never takes, is refused once each, and a life that hands it no load is answered nothing",
    );
  });

  it("sets its declarations again on its root, its body and its wrapper when a script writes their `style` attributes, once an animation frame, taking back its own writes, on a body put in the body's place, which it observes in the page's body's place, and nothing on the PCI's `dom`", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`);
    const restyled = (targets: readonly (object | undefined)[]): void => {
      for (const mutated of run.mutations) {
        mutated(targets.map((target) => ({ attributeName: "style", target })));
      }
    };
    const own = (): readonly (object | undefined)[] => [
      run.page.root,
      run.page.body(),
      run.page.wrapper(),
    ];
    const snapshot = (): readonly (readonly (readonly [string, string])[])[] =>
      own().map((element) => [...(run.declared(element) ?? new Map<string, string>())]);
    const wiped = (): void => {
      for (const element of own()) {
        run.declared(element)?.clear();
      }
    };

    dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));

    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
    }

    ranOut(run);

    const loaded = snapshot();
    const dom = run.elements.find(({ dataset }) => dataset.pciDom === "");

    assert.deepStrictEqual(
      [...(run.declared(dom) ?? new Map<string, string>())],
      [],
      "the boot declares nothing on the PCI's `dom`",
    );

    assert.isTrue(
      loaded.every((declarations) => declarations.length > 0),
      "the boot declared its own on each of its elements",
    );
    run.framing.held = true;

    const taken = run.taken.count;

    wiped();
    restyled(own());
    assert.deepStrictEqual(snapshot(), loaded, "an attribute written is set again at once");
    assert.strictEqual(
      run.taken.count,
      taken + 1,
      "and the boot's own writes are taken back from the mutation observer before it reports them, no change of the content's",
    );
    wiped();
    restyled(own());
    assert.isTrue(
      snapshot().every((declarations) => declarations.length === 0),
      "one written again before the next animation frame waits for it",
    );

    run.framing.held = false;

    for (const frame of run.framing.frames.splice(0)) {
      frame();
    }

    assert.deepStrictEqual(snapshot(), loaded, "and is set again at that frame");
    restyled([dom]);
    assert.deepStrictEqual(
      [...(run.declared(dom) ?? new Map<string, string>())],
      [],
      "and a script's write of the `dom`'s `style` attribute sets nothing on it",
    );

    const [, kept] = loaded;
    const replaced = run.page.body();

    run.replaceBody();
    restyled([]);
    assert.deepStrictEqual(
      [...(run.declared(run.page.body()) ?? new Map<string, string>())],
      kept,
      "a body put in the body's place takes the boot's declarations",
    );
    assert.include(run.watched, run.page.body(), "and is observed in the page's body's place");
    assert.notInclude(run.watched, replaced, "the body it took the place of no longer");
  });

  it("holds content that keeps changing at a standing viewport at the most its looks found, posting nothing while it changes below that, its root held there too, and follows the content once it rests", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`);
    const observe = bandOf(run);
    const heights = (): readonly string[] =>
      run.posted.map(postedAs).filter((post) => post.startsWith("height"));
    const held = (): string | undefined => run.declared(run.page.root)?.get("min-height");

    assert.deepStrictEqual(
      [heights(), held()],
      [["height 300", "height 320"], "320px"],
      "300 px of content toggling between 320 and 300 at each look posts the most its looks found once more looks than the frame waits found it changed, and the frame holds it there, its root held at 320 while the content stands at 300",
    );

    for (const at of Array.from({ length: 4 }, (_, index) => index)) {
      const [timer] = run.timers;

      observe(at % 2 === 0 ? 320 : 300);

      if (timer !== undefined) {
        run.timers.delete(timer[0]);
        timer[1].call(run.global);
      }
    }

    assert.deepStrictEqual(
      [heights(), held()],
      [["height 300", "height 320"], "320px"],
      "the content toggling on below the most posts nothing, a rendering at a time, the root still held at the most",
    );
    ranOut(run);
    assert.deepStrictEqual(
      [heights(), held()],
      [["height 300", "height 320", "height 300"], "300px"],
      "once a rendering comes with no observation, the content resting at 300, the frame follows it, a change at a fixed viewport from the most, and the root goes back to the content",
    );
  });

  it("lets go of content held at the most its looks found once a rendering comes with no observation, though it rests at that most, and probes below its stop where the slope of 1 or more two mosts read lies on no probe's line: content grown by the clock a few pixels a look", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`);
    const heights = (): readonly string[] =>
      run.posted.map(postedAs).filter((post) => post.startsWith("height"));
    const held = (): string | undefined => run.declared(run.page.root)?.get("min-height");
    const observe = (blockSize: number): void => {
      for (const observer of run.observers) {
        observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
      }
    };
    const echoed = (pixels: number, from: number): void => {
      run.viewport.height = pixels;
      dispatch(
        run.on,
        "message",
        fromIsland(run, { from, height: pixels, kind: "landed", nonce, pixels, ratio: 1 }),
      );
      dispatch(
        run.on,
        "message",
        fromIsland(run, { height: pixels, kind: "settled", nonce, pixels }),
      );
    };
    const grown = (from: number, by: number, looks: number): void => {
      for (const at of Array.from({ length: looks }, (_, index) => index + 1)) {
        const [timer] = run.timers;

        observe(from + by * at);

        if (timer !== undefined) {
          run.timers.delete(timer[0]);
          timer[1].call(run.global);
        }
      }
    };

    dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
    run.viewport.height = 300;
    observe(300);
    ranOut(run);
    echoed(300, 300);
    grown(300, 5, 31);
    echoed(455, 300);
    grown(455, 10, 31);
    assert.deepStrictEqual(
      [heights(), held()],
      [["height 300", "height 455"], "765px"],
      "300 px of content growing 5 px at each look posts the most its looks found once more looks than the frame waits found it changed, 455; growing 10 px a look on, its next judgment reads a slope of 2 through the two mosts, posts nothing and holds the content at the most, 765, its root held there",
    );
    ranOut(run);
    assert.deepStrictEqual(
      heights(),
      ["height 300", "height 455", "height 454"],
      "once a rendering comes with no observation, the content resting at the most, the frame lets go of it and follows the slope no probe confirmed as a change at a fixed viewport: a probe one step below the stop",
    );
    echoed(454, 455);
    ranOut(run);
    assert.deepStrictEqual(
      heights(),
      ["height 300", "height 455", "height 454", "height 765"],
      "the probe's echo finds the content where it stood, a slope of 0 from the stop, and starts a chain from it",
    );
    echoed(765, 454);
    ranOut(run);
    assert.deepStrictEqual(
      [heights(), held()],
      [["height 300", "height 455", "height 454", "height 765"], "765px"],
      "whose echo fits it, and the frame posts nothing more, its root held at the content",
    );
  });

  it("waits, once an episode's posts run out, for the content's rest, a rendering with no observation and no content event in it, and fits the content in the one episode that rest grants, unless a change at rest begins one first: blocks appended while each post is on its way", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const phases = async (meanwhile: "grown" | "loaded"): Promise<readonly string[]> => {
      const run = ran(script, `#${nonce}`);
      const seen: string[] = [];

      await stilledLife(run, meanwhile, (posts) => {
        seen.push(`${String(posts.length)} posts, the last ${String(posts.at(-1))}`);
      });

      return [
        ...seen,
        run.posted
          .map(postedAs)
          .filter((post) => post.startsWith("height"))
          .slice(10)
          .join(", "),
      ];
    };

    assert.deepStrictEqual(
      await phases("loaded"),
      [
        "10 posts, the last 1038",
        "10 posts, the last 1038",
        "10 posts, the last 1038",
        "11 posts, the last 1295",
        "height 1295, height 1424, height 1552",
      ],
      "eight blocks appended while the frame's first eight posts are on their way, each taken at that post's echo, spend its ten posts, the last 1038, short of 1295 there; its eleventh is refused at that echo's judgment, in the round's second rendering, and it posts nothing in the third, a picture's load since then holding the rest back a rendering more; in the fourth it judges the content at rest, 1295, and the episode that rest grants ends at the fixed point, 1552",
    );
    assert.deepStrictEqual(
      await phases("grown"),
      [
        "10 posts, the last 1038",
        "10 posts, the last 1038",
        "11 posts, the last 1335",
        "11 posts, the last 1335",
        "height 1335, height 1484, height 1632",
      ],
      "40 px appended at rest once the eleventh is refused begin an episode of their own at once, 1335, which ends the wait for the rest with nothing to grant, and the frame fits the content, 1632",
    );
  });

  it("ends where its content fits, wherever in its chain the content grows twice, by a mutation or a picture's layout, at any moment of the island's echoes", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const moments: readonly EchoMoment[] = [0, 1, 2];
    const growths = [0.5, 0].flatMap((screens) =>
      [false, true].flatMap((marked) =>
        (marked ? [false] : [false, true]).flatMap((late) =>
          [0, 1, 2, 3, 4, 5].flatMap((first) =>
            [1, 2, 3].flatMap((apart) =>
              moments.flatMap((phase) =>
                moments.map((later) => ({ apart, first, late, later, marked, phase, screens })),
              ),
            ),
          ),
        ),
      ),
    );
    const ends = await Effect.runPromise(
      Effect.forEach(growths, (growth) =>
        Effect.promise(async () => ({
          growth,
          ...(await grownTwice(ran(script, `#${nonce}`), growth)),
        })),
      ),
    );

    assert.deepStrictEqual(
      ends.flatMap(({ content, growth, posts, viewport }) =>
        Math.abs(viewport - Math.ceil(content)) <= 1
          ? []
          : [
              `${JSON.stringify(growth)}: ${String(viewport)} for ${String(content)}; ${posts.join(", ")}`,
            ],
      ),
      [],
      "in each of 972 cases, 50vh or nothing over 316 px grown by 170 px and 330 px, by a mutation or by a picture whose `load` fires before the observation of its layout or after it, at any round of its chain and any moment of it, the frame's last post is the content's own height there: a slope of 1 or more read through two echoes a growth came between is no line, and a judgment that ends the chain there probes below its stop, whose echo reads the content's line (`pursued`). Taken for content no height fits, it stood at 1302 for 1467 in 27 cases, a slope of 2.44 read through an estimate's echo",
    );
    assert.isAtMost(
      ends.reduce((most, { posts }) => Math.max(most, posts.length), 0),
      10,
      "and no case takes more than ten posts",
    );
  });

  it("posts what its whole life posts, each failure by its closed cause", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const posts = await Effect.runPromise(
      Effect.forEach(lives, (life) =>
        Effect.promise(async () => {
          const run = ran(script, life.hash);

          await life.drive(run);

          return `${life.name}: ${run.posted.map(postedAs).join(", ")}`;
        }),
      ),
    );

    assert.deepStrictEqual(posts, [
      "no nonce: ",
      'its whole life: booted, touched, registered, failed {"cause":"no-instance","typeIdentifier":"urn:qti-pie:test:unregistered"}, ready, changed, changed, changed, changed, changed, done, height 216, height 240, height 250, height 300, height 360, height 375, height 438, height 500, height 520, height 520, height 520, height 530, height 600, height 600, height 612, height 900, height 888, height 1100, height 1300, height 1500, height 1540, height 1540, height 1600, height 1620, height 2050, height 2125, height 2350, height 2238, height 3762, height 3116, height 3150, height 3149, height 3148, height 3150, height 4534, height 5183, height 4600, height 8530, height 5400, height 5398, height 6000, height 6100, height 6099, height 6098, height 6100, height 6099, height 6098, height 6100, height 6099, height 6100, height 6099, height 6098, height 6100, height 6099, height 6100, height 300, height 500, height 600, height 599, height 598, height 600, height 599, height 300, height 800, height 900, height 300, height 3000, height 3100, height 3200, height 3700, height 4200, height 4534, height 4600, height 4650, height 300, height 9000, height 9100, height 9099, height 9098, height 9099, height 9098, height 9100, height 300, height 372, height 444, height 443, height 442, height 444, height 443, height 442, height 300, height 300, height 300, height 299, height 300, height 299, height 300, completed',
      "a fallback: booted, registered, completed",
      'a route exhausted: booted, failed {"cause":"load","module":"a","url":"modules/a.js"}',
      'a wait run out: booted, failed {"cause":"undefined-module","module":"a","url":"modules/fallback.js","primary":{"cause":"timeout","module":"a","url":"modules/a.js","waitSeconds":5}}',
      'a missing dependency: booted, failed {"cause":"dependency","from":"a","module":"missing"}',
      'a missing entry: booted, failed {"cause":"undefined-entry","module":"x"}',
      'its own code throwing as it loads: booted, failed {"cause":"rejected","message":"append refused"}',
      "errors after it registers: booted, registered",
      'an error before it answers: booted, failed {"cause":"threw","column":3,"line":9,"message":"thrown in a timer while b loads","url":"https://frame.example/modules/thrower.js"}',
      'a factory refusing: booted, registered, failed {"cause":"threw","column":1,"line":2,"message":"refused by its factory","url":"https://frame.example/modules/a.js"}',
      'errors before the PCI runs: booted, failed {"cause":"threw","column":7,"line":3,"message":"thrown while loading","url":"https://frame.example/modules/fallback.js","module":"a","primary":{"cause":"masked","module":"a","url":"modules/a.js"}}',
      'a factory that throws: booted, failed {"cause":"threw","column":1,"line":1,"message":"Uncaught Error: thrown in its factory","url":"https://frame.example/module.js"}',
      "a require's throw caught: booted, registered",
      'a stale load: booted, failed {"cause":"stale","digest":"another"}, failed {"cause":"stale"}',
      'no interaction: booted, registered, failed {"cause":"no-instance","typeIdentifier":"urn:qti-pie:test:none"}',
      "a drag let go outside the frame: booted",
      "probes' echoes: booted, height 372, height 444, height 443, height 444, height 443, height 444, height 443, height 600, height 620, height 1260, height 1259, height 1260, height 500",
      "a change in a host's tween's pause: booted, height 541, height 722, height 1264, height 885",
      "content that shrinks as the frame grows: booted, height 670, height 485, height 547, height 547",
      "content that shrinks as the frame grows, stepping down at its fixed point: booted, height 670, height 485, height 547, height 670, height 185",
      "content that shrinks as the frame grows, rising at its fixed point: booted, height 670, height 485, height 547, height 927, height 437",
      "a host's own moves beside a contracting slope: booted, height 450, height 525, height 600, height 600, height 640",
      "a host moving the frame back to near where it stood, the content less: booted, height 391, height 512, height 632, height 432",
      "a mutation moving no layout as a host moves the frame: booted, height 391, height 512, height 632",
      "a tick after an observation the frame's resize did not read: booted, height 391, height 512, height 632",
      "a change in a host's move with no slope kept: booted, height 400, height 700",
      "a change read at a host's move back to a viewport read since the post: booted, height 391, height 512, height 632, height 432",
      "a step and a half read at a host's move back to a viewport read since the post: booted, height 391, height 512, height 632, height 629",
      "half a step read at a host's move back to a viewport read since the post: booted, height 391, height 512, height 632",
      "a change read at a host's move back as a transition runs: booted, height 391, height 512, height 632",
      "a splash replaced under a host that jitters every rendering: booted, height 166, height 182, height 181, height 180, height 182, height 181, height 180, height 178, height 1516, height 1516",
      "a change found at a viewport read since the post, under a host past its post: booted, height 877, height 477, height 1177",
      "a change at a viewport read since the post, under a host 5 and 9 px past its post: booted, height 434, height 734",
      "an echo past its post that still overflows, under a host 5 and 9 px past each post: booted, height 409, height 541, height 1213, height 984, height 989, height 988, height 988, height 991, height 1088",
      "a tick beside a threshold the host's move crossed: booted, height 391, height 512, height 632",
      "a resize listener's mutation as a host moves the frame: booted, height 391, height 512, height 632, height 32",
      "a mutation a step and a half off the line in a host's move: booted, height 391, height 512, height 632, height 635",
      "a mutation off the line at a viewport the frame has not read: booted, height 391, height 512, height 632",
      "a mutation off the line as a transition runs, in a host's move: booted, height 391, height 512, height 632",
      "a mutation half a step off the line in a host's move: booted, height 391, height 512, height 632",
      "a mutation off the line, back on it at the host's move: booted, height 391, height 512, height 632",
      "a mutation landing in a host's move: booted, height 391, height 512, height 632, height 32",
      "a host moving the frame to a viewport seen since the post: booted, height 391, height 512, height 632, height 1232",
      "a step above the last post at a resolution of 0.8: booted, height 200, height 202",
      "content falling as fast as the viewport: booted, height 200, height 100, height 60, height 20, height 19, height 11",
      "content toggled at each look: booted, height 300, height 320",
      "a host moving the frame back and forth: booted, height 300",
      "the boot's elements restyled and the body replaced: booted, height 300, height 340",
      "the document opened anew after the first post: booted, height 300, height 400",
      "content toggled at more looks than the frame waits: booted, height 391, height 512, height 632, height 692",
      "content toggled over a frame too short for it at fewer looks than the frame waits: booted, height 16, height 335",
      "content toggled below a frame too tall for it at fewer looks than the frame waits: booted, height 500, height 301",
      "content held where it kept changing, grown past it, held again and rested below it: booted, height 300, height 320, height 340, height 320",
      "content held where it kept changing, rested at its most: booted, height 300, height 320",
      "content held where it kept changing past its post: booted, height 391, height 512, height 632, height 792",
      "content still changing at the echoes of the most it reached: booted, height 300, height 320, height 330, height 300",
      "content whose most grew twice as fast as the viewport: booted, height 300, height 320, height 319, height 320",
      "content resting below the most it reached: booted, height 300, height 320, height 300, height 280",
      "content changing at its second echo, at most that echo's post: booted, height 300, height 320, height 300",
      "content changing at its second echo, past that echo's post: booted, height 300, height 300, height 320",
      "content grown as the frame looks at its chain's second post: booted, height 391, height 512, height 511, height 800, height 872, height 896",
      "content that answers every height the frame takes: booted, height 300, height 350, height 349, height 450, height 500, height 499, height 600, height 650, height 649, height 750, height 800, height 850, height 849, height 950, height 1000, height 999, height 1100, height 1150, height 1149, height 1250",
      "content appended while each of its first eight posts is on its way, a picture loaded as the frame waits: booted, height 375, height 525, height 524, height 525, height 524, height 525, height 524, height 525, height 524, height 1038, height 1295, height 1424, height 1552",
      "content appended while each of its first eight posts is on its way, grown at rest as the frame waits: booted, height 375, height 525, height 524, height 525, height 524, height 525, height 524, height 525, height 524, height 1038, height 1335, height 1484, height 1632",
      "content grown while its first echo's post is on its way, the element unmoved: booted, height 300, height 300, height 340, height 340",
      "a picture laid out in a refit's echo: booted, height 391, height 512, height 1144, height 752, height 852, height 952",
      "content appended while an estimate is on its way and while the refit's post down is: booted, height 375, height 488, height 600, height 625, height 623, height 722, height 771, height 820",
      "content grown by mutations at an estimate's echo and its refit's: booted, height 391, height 512, height 632, height 802, height 972, height 1302, height 1301, height 1467, height 1550, height 1632",
      "pictures laid out at a chain's first two echoes: booted, height 316, height 486, height 485, height 816",
      "pictures laid out at a chain's first two echoes, each `load` after the layout's observation: booted, height 316, height 486, height 485, height 816",
    ]);
  });

  it("records a read the syntax scan cannot see: through `this`, a value, an event's window, a computed member", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const planted = [
      "(() => {",
      "  const own = this; void own.frames;",
      "  void Object.assign(window, {}).opener;",
      '  void document["defaultView"].length;',
      '  void document["default" + "View"].origin;',
      '  void document.body.ownerDocument["defaultView"].status;',
      "  class Late { static { void name; } } void Late;",
      '  addEventListener("message", (event) => { void [event.currentTarget.toolbar, event.target.menubar, event.source.personalbar]; });',
      '  document.addEventListener("pointerup", (event) => { void event.view.scrollbars; }, true);',
      "  setTimeout(function () { void this.locationbar; }, 0);",
      '  addEventListener("resize", function () { void this.statusbar; });',
      '  addEventListener("message", (event) => { void [event.srcElement.screenLeft, event.composedPath()[0].screenTop]; });',
      "})();",
    ].join("\n");
    const run = ran(`${scriptOf(page.html)}\n${planted}`, `#${nonce}`);

    await wholeLife(run);

    assertThat(
      [...new Set(run.log)],
      multisetOf([
        "define",
        "frames",
        "length",
        "locationbar",
        "menubar",
        "name",
        "opener",
        "origin",
        "parent",
        "personalbar",
        "screenLeft",
        "screenTop",
        "scrollbars",
        "status",
        "statusbar",
        "toolbar",
      ]),
      "each planted read is recorded, however it reached the window: COLD's Q1–Q8, RED's six, and RED's four more, a timer's and a listener's `this`, an event's `srcElement` and its `composedPath()`",
    );
  });
});
