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
import type { PrimaryWait } from "#plate/pci/route.ts";
import { boxHolds } from "#plate/test/box.ts";
import { unrunBlocks } from "#plate/test/coverage.ts";
import { stubPromise } from "#plate/test/stub-promise.ts";
import { bootFrame } from "#plate/ui/portable-custom/frame-boot.ts";
import {
  isChildInput,
  presenceBeaconPeriodMillis,
  presenceInputEvents,
} from "#plate/ui/presence/run.ts";
import { framePage } from "#plate/ui/portable-custom/frame-page.ts";
import {
  lackedIn,
  laterMembers,
  reachedMembers,
  removeLaterMembers,
} from "#plate/test/browser-floor.ts";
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
 * An element of the test's document: the listeners the frame adds to it, by type, and the
 * elements appended to it; every other member the frame writes or calls does nothing.
 */
interface LoaderElement {
  readonly addEventListener: (type: string, listener: () => void) => void;
  readonly append: (child: LoaderElement) => void;
  readonly appended: LoaderElement[];
  readonly children: readonly LoaderElement[];
  readonly getAnimations: () => readonly object[];
  readonly getBoundingClientRect: () => { readonly height: number; readonly top: number };
  readonly prepend: () => void;
  readonly dataset: Record<string, string>;
  readonly getAttribute: (name: string) => string | null;
  readonly innerHTML: string;
  readonly listeners: Map<string, () => void>;
  readonly src: string;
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
    children: [],
    dataset: {},
    getAnimations: () => [],
    getAttribute: () => null,
    getBoundingClientRect: () => ({ height: 0, top: 0 }),
    innerHTML: "",
    listeners,
    prepend: () => {},
    src: "",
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
      documentElement: {
        children: [],
        dir: "",
        getAnimations: () => [],
        getAttribute: () => null,
        getBoundingClientRect: () => ({ height: 0 }),
        lang: "",
      },
      fonts: [],
      getAnimations: () => [],
      head,
      querySelector: () => null,
      styleSheets: [],
      title: "",
    }),
  );
  vi.stubGlobal("ResizeObserver", NotedObserver);
  vi.stubGlobal("MutationObserver", NotedObserver);
  vi.stubGlobal("Element", RunCapturing);
  vi.stubGlobal("PointerEvent", RunPointerEvent);
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: () => "" }));
  bootFrame(frameDigest, presenceInputEvents, isChildInput);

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
 * @param route The route, its locations and its wait.
 * @returns The frame.
 */
const loadingFrame = (route: PciFrameRoute): LoaderFrame => routedFrame([route], "a");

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
  {
    fallback: fallbackAt,
    id: "a",
    kind: "primary-then-fallback",
    primary,
    wait: { kind: "seconds", seconds: 1 },
  },
  { id: "b", kind: "primary", primary: secondAt },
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
 * the load is never failed, and the script waited for registers its module once it arrives. A
 * wait of 0, the guide's "no timeout", reaches the frame as `none`, as plate's resolution reads a
 * configuration's `waitSeconds` of 0.
 *
 * @param wait The wait, in milliseconds.
 * @returns Whether the wait is a limit, which the case notes.
 */
const fallsBackAtItsWait = async (wait: number): Promise<"a limit" | "no limit"> => {
  await setImmediate();

  const limit = limits(wait);
  const frame = loadingFrame({
    fallback: fallbackAt,
    id: "a",
    kind: "primary-then-fallback",
    primary,
    wait: wait === 0 ? { kind: "none" } : { kind: "seconds", seconds: wait / 1000 },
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
    const frame = loadingFrame({ id: "a", kind: "primary", primary });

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
    const frame = loadingFrame({ id: "a", kind: "primary", primary });

    fire(frame, 0, "load");
    await setImmediate();
    assert.isTrue(failedIn(frame), "failed once its script had run");
  });

  it("refuses a module its script defines only in a task after its load, and answers the load once, the define after it answering nothing", async () => {
    const frame = loadingFrame({ id: "a", kind: "primary", primary });

    fire(frame, 0, "load");
    await setImmediate();
    frame.window.define?.(() => ({}));
    runOut(frame);
    await setImmediate();
    assert.deepStrictEqual(
      failuresIn(frame),
      [{ cause: "route", locations: [{ cause: "undefined-module", module: "a", url: primary }] }],
      "refused at its script's load; the define that came after, which no script runs, answers nothing again",
    );
    assert.isFalse(registeredIn(frame), "the define that came after registers nothing");
  });

  it("falls back as soon as a primary's script loads defining no module, and fails when the fallback's does too", async () => {
    const frame = loadingFrame({
      fallback: fallbackAt,
      id: "a",
      kind: "primary-then-fallback",
      primary,
      wait: { kind: "seconds", seconds: 30 },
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
      fallback: fallbackAt,
      id: "a",
      kind: "primary-then-fallback",
      primary,
      wait: { kind: "seconds", seconds: 30 },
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
      fallback: fallbackAt,
      id: "a",
      kind: "primary-then-fallback",
      primary,
      wait: { kind: "seconds", seconds: 1 },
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
          cause: "route",
          locations: [
            { cause: "timeout", module: "a", url: primary, waitSeconds: 1 },
            { cause: "load", module: "a", url: fallbackAt },
          ],
        },
      ],
      "one failure, the primary's cause before the fallback's",
    );
  });

  it("loads a fallback alone at once, with no clock", async () => {
    const frame = loadingFrame({ fallback: fallbackAt, id: "a", kind: "fallback" });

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
      [{ cause: "route", locations: [{ cause: "undefined-module", module: "b", url: secondAt }] }],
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
      fallback: fallbackAt,
      id: "a",
      kind: "primary-then-fallback",
      primary,
      wait: { kind: "seconds", seconds: 30 },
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
      fallback: fallbackAt,
      id: "a",
      kind: "primary-then-fallback",
      primary,
      wait: { kind: "seconds", seconds: 30 },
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
          cause: "route",
          locations: [
            {
              cause: "threw",
              column: 7,
              line: 3,
              message: "thrown as it ran",
              module: "a",
              url: thrower,
            },
            { cause: "masked", module: "a", url: fallbackAt },
          ],
        },
      ],
      "the route fails as its fallback's masked error, the primary's throw before it with its file, line and column; a masked error no script of the frame's runs after the load is answered answers nothing again",
    );
  });

  it("fails the load, by the first one's name, for an anonymous define or an uncaught error that no script of the frame's runs before it answers, and leaves the route loading its own", async () => {
    const frame = loadingFrame({
      fallback: fallbackAt,
      id: "a",
      kind: "primary-then-fallback",
      primary,
      wait: { kind: "seconds", seconds: 30 },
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
 * island measured and its device pixel ratio, and its word that the post settled there, and a
 * script's run as an element the frame made.
 */
interface Booted {
  readonly animations: RunAnimation[];
  readonly fontJoined: () => void;
  readonly fontLoaded: () => Promise<void>;
  readonly island: Island;
  readonly landed: (pixels: number, from: number, rect: number, ratio: number) => void;
  readonly later: () => void;
  readonly made: readonly Made[];
  readonly mutated: () => void;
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
  };

  made.push(element);

  return element;
};

/**
 * The test document's element, as the frame reads and sets it: its direction and language, its
 * data states, its attributes, none of which the tests' pages set, and its box's height.
 */
interface Root {
  readonly children: readonly object[];
  readonly dataset: { padded?: string };
  readonly getAnimations: () => readonly object[];
  dir: string;
  readonly getAttribute: (name: string) => string | null;
  readonly getBoundingClientRect: () => { readonly height: number };
  lang: string;
}

/**
 * A `ResizeObserver` the frame constructs, given the frame's callback.
 */
type ObserverClass = new (callback: (entries: readonly ResizeObserverEntry[]) => void) => {
  readonly observe: (target: Element, ...options: readonly ResizeObserverOptions[]) => void;
};

/**
 * Give the test document's element when no layout matters: no padding, and a box of no height.
 *
 * @returns The element.
 */
const plainRoot = (): Root => ({
  children: [],
  dataset: {},
  dir: "",
  getAnimations: () => [],
  getAttribute: () => null,
  getBoundingClientRect: () => ({ height: 0 }),
  lang: "",
});

/**
 * What `getComputedStyle` answers for an element of the test's document: its writing mode, and
 * any property's value by name, empty in these tests, which lay out no pinned property's value
 * but the writing mode, as an engine answers for a property it does not compute.
 */
type ComputedOf = (element: Root) => {
  readonly getPropertyValue: (property: string) => string;
  readonly writingMode: string;
};

/**
 * What `getComputedStyle` answers where no case sets a writing mode: `horizontal-tb`, for every
 * element.
 *
 * @returns The answer.
 */
const horizontalOnly: ComputedOf = () => ({
  getPropertyValue: () => "",
  writingMode: "horizontal-tb",
});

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
 * Boot a frame in the test's document under an island.
 *
 * @param root The document's element.
 * @param observer The `ResizeObserver` the frame constructs.
 * @param computedOf What `getComputedStyle` answers, element by element.
 * @param viewportHeight The frame's viewport's height now, which `matchMedia` answers by.
 * @param resolution The frame's resolution now, its zoom times its device's pixel ratio, which
 *   `matchMedia` answers by.
 * @returns The frame, booted.
 */
const booted = (
  root: Root,
  observer: ObserverClass,
  computedOf: ComputedOf,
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

  vi.stubGlobal("location", { hash: `#${nonce}` });
  vi.stubGlobal("window", frameWindow);
  vi.stubGlobal(
    "document",
    Object.assign(frameDocument, {
      addEventListener: (type: string, listener: () => void) => {
        onDocument.set(type, [...(onDocument.get(type) ?? []), listener]);
      },
      body: elementOf(),
      createElement: (tag: string) => (tag === "style" ? elementOf() : keptElement(made)),
      documentElement: root,
      fonts: faces,
      getAnimations: () => animations,
      head: elementOf(),
      querySelector: () => null,
      styleSheets: [],
      title: "",
    }),
  );
  vi.stubGlobal("ResizeObserver", observer);
  vi.stubGlobal("Element", RunCapturing);
  vi.stubGlobal("PointerEvent", RunPointerEvent);
  vi.stubGlobal("getComputedStyle", computedOf);
  vi.stubGlobal(
    "MutationObserver",
    class {
      readonly observed: Document[] = [];

      constructor(report: () => void) {
        mutations.push(report);
      }

      observe(target: Document): void {
        this.observed.push(target);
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
  bootFrame(frameDigest, presenceInputEvents, isChildInput);

  return {
    animations,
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
    made,
    mutated: () => {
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
  routes: [{ id: "a", kind: "primary", primary: "modules/a.js" }],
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
      plainRoot(),
      NotedObserver,
      horizontalOnly,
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
 * The frame's document laid out at one height of the frame: the root's border box in its used
 * writing mode, its inline and block sizes, and its content box's block size, each in the root's
 * own pixels, as a `ResizeObserver` reports them; its bounding rectangle's height, transforms and
 * zoom applied; and the height the document takes in the frame, what it paints and the margins
 * around it, in the frame's pixels.
 */
interface Laid {
  readonly block: number;
  readonly content: number;
  readonly inline: number;
  readonly rect: number;
  readonly taken: number;
}

/**
 * A box a `ResizeObserver` of the test's layout watches: the box it was asked for, the frame's
 * callback, that box's sizes when it last reported them, and the element.
 */
interface Watched {
  readonly box: ResizeObserverBoxOptions;
  last: string;
  readonly report: (entries: readonly ResizeObserverEntry[]) => void;
  readonly target: Element;
}

/**
 * A layout for the test's document: its element; a `ResizeObserver` that, as a browser's, reports
 * a change of the box it was asked to observe and of no other; the layout's step, which lays the
 * document out at the frame's height and delivers each observation due; the viewport's move to a
 * height alone, before the rendering that lays the document out there; how the frame is shown, the
 * host's zoom of it and the device's pixel ratio; and the viewport's height it was last laid out
 * at.
 */
interface Layout {
  readonly layOut: (height: number) => Laid;
  readonly moveTo: (height: number) => void;
  readonly observer: ObserverClass;
  readonly root: Root;
  readonly shown: { readonly ratio: number; readonly zoom: number };
  readonly viewport: () => number;
}

/**
 * Give the observation of a document element laid out as given.
 *
 * @param target The element.
 * @param laid Its layout.
 * @returns The observation's entry.
 */
const entryOf = (target: Element, laid: Laid): ResizeObserverEntry => ({
  borderBoxSize: [{ blockSize: laid.block, inlineSize: laid.inline }],
  contentBoxSize: [{ blockSize: laid.content, inlineSize: laid.inline }],
  contentRect: {
    bottom: laid.content,
    height: laid.content,
    left: 0,
    right: laid.inline,
    toJSON: () => ({ height: laid.content, width: laid.inline }),
    top: 0,
    width: laid.inline,
    x: 0,
    y: 0,
  },
  devicePixelContentBoxSize: [{ blockSize: laid.content, inlineSize: laid.inline }],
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
 * Lay the test's document out as a browser would, observed by the frame's `ResizeObserver`, the
 * frame's viewport snapped as Chrome snaps it (`snappedAt`).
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

  return {
    layOut: (height) => {
      viewport = snappedAt(height, shown);
      laid = laidAt(viewport);

      for (const each of watched) {
        const block = each.box === "border-box" ? laid.block : laid.content;
        const size = `${String(laid.inline)} ${String(block)}`;

        if (size !== each.last) {
          each.last = size;
          each.report([entryOf(each.target, laid)]);
        }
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

      observe(target: Element, ...options: readonly ResizeObserverOptions[]): void {
        watched.push({
          box: options[0]?.box ?? "content-box",
          last: "",
          report: this.#report,
          target,
        });
      }
    },
    root: {
      children: [],
      dataset,
      dir: "",
      getAnimations: () => [],
      getAttribute: () => null,
      getBoundingClientRect: () => ({ height: laid.rect }),
      lang: "",
    },
    shown,
    viewport: () => viewport,
  };
};

/**
 * Lay the test's document out: its element 410 px of content, its bottom padding 40 px where its
 * `data-padded` state is on, as a stylesheet rule keyed on that state would lay it out.
 *
 * @returns The layout.
 */
const paddedLayout = (): Layout => {
  const content = 410;
  const dataset: Root["dataset"] = {};

  return observedLayout(
    () => {
      const border = content + (dataset.padded === undefined ? 0 : 40);

      return { block: border, content, inline: 1000, rect: border, taken: border };
    },
    dataset,
    unzoomed,
  );
};

/**
 * The fixture PCI's module, as its script runs it: a PCI whose `getInstance` turns on its
 * document's element's `data-padded` state, which grows that element's own bottom padding by 40 px,
 * a change of its border box and not of its content box, then tells the bridge it is ready.
 *
 * @param typeIdentifier Its type identifier.
 * @returns The module's factory, which registers the PCI with the bridge.
 */
const paddingGrowing =
  (typeIdentifier: string) =>
  (context: FixtureContext): void => {
    context.register({
      getInstance: (_dom, configuration) => {
        document.documentElement.dataset["padded"] = "";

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

describe("a PCI that grows its frame's root element's own padding", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("has the frame post the root's new height, its border box's", async () => {
    const layout = paddedLayout();
    const booting = booted(layout.root, layout.observer, horizontalOnly, layout.viewport, () => 1);
    const typeIdentifier = "urn:qti-pie:test:padding";

    booting.receive(loadOfA, booting.island);
    layout.layOut(iframe.firstHeight);
    layout.layOut(410);
    booting.landed(410, iframe.firstHeight, 410, 1);
    booting.resized();
    booting.later();
    booting.ran(1, () => {
      booting.window.define?.(["qtiCustomInteractionContext"], paddingGrowing(typeIdentifier));
    });
    booting.made[1]?.listeners.get("load")?.(new Event("load"));
    await postedBy(booting.island, "registered");
    booting.receive(instantiateOf(typeIdentifier), booting.island);
    layout.layOut(410);

    assert.deepStrictEqual(
      heightsOf(booting.island),
      [410, 450],
      "the frame posts its height once laid out with its markup, and, the island having written that, again once the PCI's padding grows it by 40 px",
    );
  });
});

/**
 * A declaration a stylesheet or a `style` attribute makes on an element: its value, and whether it
 * is `!important`.
 */
interface Declared {
  readonly important: boolean;
  readonly value: string;
}

/**
 * The declarations a stylesheet or a `style` attribute makes on one element, by property.
 */
type Declarations = ReadonlyMap<string, Declared>;

/**
 * The longhands a one-value `margin` sets, the ones the test's layout reads.
 */
const marginSides = ["margin-bottom", "margin-left", "margin-right", "margin-top"] as const;

/**
 * Read declarations as a `style` attribute or a rule's block writes them: `property: value`, each
 * ended by `;`, and `!important` where it is. A `margin` of one value sets each of its sides.
 *
 * @param text The declarations' text.
 * @returns The declarations.
 */
const declarationsOf = (text: string): Declarations =>
  new Map(
    text.split(";").flatMap((written): (readonly [string, Declared])[] => {
      const [named = "", ...rest] = written.split(":");
      const property = named.trim();
      const stated = rest.join(":").trim();
      const important = stated.endsWith("!important");
      const declared = {
        important,
        value: important ? stated.slice(0, -"!important".length).trim() : stated,
      };

      if (property === "") {
        return [];
      }

      return property === "margin"
        ? marginSides.map((side) => [side, declared] as const)
        : [[property, declared] as const];
    }),
  );

/**
 * The initial value of each property the test's layout reads, where neither the frame page nor a
 * PCI's stylesheet sets it.
 */
const initialValues: ReadonlyMap<string, string> = new Map([
  ["contain", "none"],
  ["content-visibility", "visible"],
  ["display", "block"],
  ["flex-basis", "auto"],
  ["grid-template-rows", "none"],
  ["height", "auto"],
  ["margin-bottom", "0"],
  ["margin-left", "0"],
  ["margin-right", "0"],
  ["margin-top", "0"],
  ["max-height", "none"],
  ["min-height", "auto"],
  ["offset-path", "none"],
  ["overflow-y", "visible"],
  ["padding-bottom", "0"],
  ["position", "static"],
  ["rotate", "none"],
  ["scale", "none"],
  ["transform", "none"],
  ["translate", "none"],
  ["writing-mode", "horizontal-tb"],
  ["zoom", "1"],
]);

/**
 * The declarations the frame's root and body carry from one source: the frame page's pins, a
 * PCI's stylesheet, or its script's writes to their `style`.
 */
interface Sourced {
  readonly body: Declarations;
  readonly root: Declarations;
}

/**
 * The frame page's own stylesheet, in its HTML.
 */
const pageStyle = regex("@layer\\{(?<sheet>html\\{[^}]*\\}body\\{[^}]*\\})\\}", "u");

/**
 * A rule of the frame page's own stylesheet for its `html` or its `body` element, by the element.
 */
const pinnedRule = regex("(?<element>html|body)\\{(?<declared>[^}]*)\\}", "gu");

/**
 * No declarations on either element.
 */
const declaredNone: Sourced = { body: new Map(), root: new Map() };

/**
 * Read the frame page's own stylesheet's rules for its `html` and `body` elements from its HTML,
 * none where it writes none. Each of them is `!important` in the stylesheet's first layer, so,
 * among a PCI's declarations, only an element-attached `!important` one sorts before them.
 *
 * @param html The page's HTML.
 * @returns Their declarations.
 */
const pinnedOf = (html: string): Sourced => {
  const sheet = pageStyle.exec(html)?.groups.sheet ?? "";
  const declared = new Map(
    [...sheet.matchAll(pinnedRule)].map((match) => [
      match.groups?.["element"] ?? "",
      match.groups?.["declared"] ?? "",
    ]),
  );

  return {
    body: declarationsOf(declared.get("body") ?? ""),
    root: declarationsOf(declared.get("html") ?? ""),
  };
};

/**
 * An element of the frame's document whose properties the test's layout reads.
 */
type Styled = keyof Sourced;

/**
 * The value an element's property takes.
 */
type Style = (element: Styled, property: string) => string;

/**
 * Give the value each property of the root and the body takes, as CSS Cascade 5 sorts its
 * declarations: importance first; among `!important` ones, an element-attached one, which a PCI's
 * script writes with `setProperty(…, "important")`, then the frame page's pins, in the page's first
 * layer, then a PCI's stylesheet's; among the rest, an element-attached one, which a PCI's script
 * writes as CSSOM writes it plainly, then a PCI's stylesheet's. Else, for the body's writing mode,
 * the root's, which it inherits; else the property's initial value.
 *
 * @param pinned The frame page's pins.
 * @param sheet A PCI's stylesheet's declarations on the root and the body.
 * @param script What a PCI's script writes in the root's and the body's `style`.
 * @returns The value of a property of either element.
 */
const styleOf =
  (pinned: Sourced, sheet: Sourced, script: Sourced): Style =>
  (element, property) => {
    const sources = [script, pinned, sheet].map((each) => each[element].get(property));
    const declared =
      sources.find((each) => each?.important === true) ??
      sources.find((each) => each !== undefined);

    if (declared !== undefined) {
      return declared.value;
    }

    return element === "body" && property === "writing-mode"
      ? styleOf(pinned, sheet, script)("root", property)
      : (initialValues.get(property) ?? "");
  };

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
 * The body's margin, on each side, as a browser's own stylesheet gives it.
 */
const bodyMargin = 8;

/**
 * The unit of a length in pixels.
 */
const pixelUnit = regex("px$", "u");

/**
 * The two transforms the cases write: a scale, and a translation down.
 */
const transforms = {
  down: regex("^translateY\\((?<down>[\\d.]+)px\\)$", "u"),
  scale: regex("^scale\\((?<factor>[\\d.]+)\\)$", "u"),
} as const;

/**
 * Read a length in pixels, or a number, as written: `10px`, `0`, `2`.
 *
 * @param value The value.
 * @returns The number.
 */
const pixelsIn = (value: string): number => Number(value.replace(pixelUnit, ""));

/**
 * Read a length: pixels, or a percentage of the size given; `undefined` for `auto` or `none`.
 *
 * @param value The value, as written.
 * @param of The size a percentage is of.
 * @returns The length.
 */
const lengthOf = (value: string, of: number): number | undefined => {
  if (value.endsWith("%")) {
    return (Number(value.slice(0, -1)) / 100) * of;
  }

  return value === "auto" || value === "none" ? undefined : pixelsIn(value);
};

/**
 * The body's extent in the root, and how far its content reaches, each with the body's margins.
 */
interface Flow {
  readonly box: number;
  readonly reach: number;
}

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
 * Read one of the body's lengths: pixels, or the viewport's height in `vh`; `undefined` for
 * `auto` or `none`.
 *
 * @param value The value, as written.
 * @param viewport The viewport's height.
 * @returns The length.
 */
const bodyLengthOf = (value: string, viewport: number): number | undefined => {
  if (value.endsWith("vh")) {
    return (Number(value.slice(0, -"vh".length)) / 100) * viewport;
  }

  return value === "auto" || value === "none" ? undefined : pixelsIn(value);
};

/**
 * Tell whether the root or the body is laid out as if it held nothing: size containment, by
 * `contain` or by `content-visibility: hidden`.
 *
 * @param style The root's and the body's styles.
 * @param element The root or the body.
 * @returns Whether it is.
 */
const sizeContained = (style: Style, element: Styled): boolean =>
  ["size", "strict"].includes(style(element, "contain")) ||
  style(element, "content-visibility") === "hidden";

/**
 * Give the extent the body takes in the root, margins included: its content's, a block's own
 * height, with each screen the viewport's height, or the text's lines at the body's inline size,
 * in the block direction of the root's writing mode; held to the body's own `height`,
 * `min-height` and `max-height`; and how far its content reaches, which may overflow it.
 *
 * @param style The root's and the body's styles.
 * @param content The content.
 * @param inline The root's inline size.
 * @param viewport The viewport's height.
 * @returns The body's extent, and its content's reach, each with the body's margins.
 */
const flowOf = (style: Style, content: Content, inline: number, viewport: number): Flow => {
  const own = contentHeightOf(content, inline, viewport);
  const stated =
    bodyLengthOf(style("body", "height"), viewport) ?? (sizeContained(style, "body") ? 0 : own);
  const held = Math.min(
    Math.max(stated, bodyLengthOf(style("body", "min-height"), viewport) ?? 0),
    bodyLengthOf(style("body", "max-height"), viewport) ?? Number.POSITIVE_INFINITY,
  );

  return { box: held + 2 * bodyMargin, reach: Math.max(held, own) + 2 * bodyMargin };
};

/**
 * The root's box before its transforms, in its own pixels: its border box's inline and block
 * sizes and its content box's block size, in its used writing mode; its physical width and height;
 * and the physical height its content reaches, which may overflow the box.
 */
interface Box {
  readonly block: number;
  readonly content: number;
  readonly height: number;
  readonly inline: number;
  readonly reach: number;
  readonly width: number;
}

/**
 * The viewport the root is laid out in, in its own pixels: the frame's, divided by its zoom.
 */
interface Viewport {
  readonly height: number;
  readonly width: number;
}

/**
 * Give one of the root's lengths, by property, in pixels: 0 where it sets none.
 *
 * @param style The root's and the body's styles.
 * @param property The property.
 * @param of The size a percentage is of.
 * @returns The length.
 */
const pixelsOf = (style: Style, property: string, of: number): number =>
  lengthOf(style("root", property), of) ?? 0;

/**
 * Give the height the root's content takes in it: the body's extent, laid out in the root's flow;
 * none where the body is positioned `absolute` or `fixed`, out of that flow; or, where the root is
 * a flex container, the body's flex basis and its margins, and, where it is a grid, its rows' own
 * height.
 *
 * @param style The root's and the body's styles.
 * @param flow The body's extent, margins included, and its content's reach.
 * @param viewport The viewport's height.
 * @returns The height.
 */
const shellOf = (style: Style, flow: Flow, viewport: number): number => {
  const display = style("root", "display");

  if (["absolute", "fixed"].includes(style("body", "position"))) {
    return 0;
  }

  if (display === "flex") {
    return (bodyLengthOf(style("body", "flex-basis"), viewport) ?? flow.box) + 2 * bodyMargin;
  }

  return display === "grid"
    ? (bodyLengthOf(style("root", "grid-template-rows"), viewport) ?? flow.box)
    : flow.box;
};

/**
 * Lay the root out in a horizontal writing mode: its width the viewport's less its margins, its
 * height its content's, or the viewport's where it is positioned with insets 0, or its own
 * `height`, held to its `min-height` and `max-height`, then its bottom padding.
 *
 * @param style The root's and the body's styles.
 * @param content What the document holds.
 * @param viewport The viewport.
 * @returns The box.
 */
const horizontalBox = (style: Style, content: Content, viewport: Viewport): Box => {
  const inline =
    viewport.width - pixelsOf(style, "margin-left", 0) - pixelsOf(style, "margin-right", 0);
  const flow = flowOf(style, content, inline, viewport.height);
  const margins = pixelsOf(style, "margin-top", 0) + pixelsOf(style, "margin-bottom", 0);
  const auto = sizeContained(style, "root") ? 0 : shellOf(style, flow, viewport.height);
  const stated =
    style("root", "position") === "static"
      ? (lengthOf(style("root", "height"), viewport.height) ?? auto)
      : viewport.height - margins;
  const held = Math.min(
    Math.max(stated, pixelsOf(style, "min-height", viewport.height)),
    lengthOf(style("root", "max-height"), viewport.height) ?? Number.POSITIVE_INFINITY,
  );
  const block = held + pixelsOf(style, "padding-bottom", 0);

  return {
    block,
    content: held,
    height: block,
    inline,
    reach: Math.max(block, flow.reach),
    width: inline,
  };
};

/**
 * Lay the root out in a vertical writing mode: its inline size, its physical height, the
 * viewport's height less its margins, or its own `height`; its block size, its physical width, the
 * text's columns at that height.
 *
 * @param style The root's and the body's styles.
 * @param content What the document holds.
 * @param viewport The viewport.
 * @returns The box.
 */
const verticalBox = (style: Style, content: Content, viewport: Viewport): Box => {
  const margins = pixelsOf(style, "margin-top", 0) + pixelsOf(style, "margin-bottom", 0);
  const inline = lengthOf(style("root", "height"), viewport.height) ?? viewport.height - margins;
  const block = sizeContained(style, "root")
    ? 0
    : flowOf(style, content, inline, viewport.height).box;

  return { block, content: block, height: inline, inline, reach: inline, width: block };
};

/**
 * Give how far below the root's box its painting reaches under a `transform` of `scale(…)` or
 * `translateY(…)`, the two the cases write.
 *
 * @param value The transform.
 * @param box The box.
 * @returns The depth.
 */
const transformOf = (value: string, box: Box): number => {
  const scale = transforms.scale.exec(value)?.groups.factor;

  return scale === undefined
    ? box.reach + Number(transforms.down.exec(value)?.groups.down ?? "0")
    : (box.reach * (1 + Number(scale))) / 2;
};

/**
 * Give how far below the root's box its painting reaches under one of its transforms, from the
 * top of its border box, in its own pixels, as each transform moves the box: a scale about its
 * centre, a translation down, a quarter turn about its centre, or a motion path from the origin
 * downwards, which centres the box on the path's start and turns it along the path.
 */
const transformed: readonly (readonly [string, (value: string, box: Box) => number])[] = [
  ["transform", (value, box) => transformOf(value, box)],
  ["scale", (value, box) => (box.reach * (1 + Number(value))) / 2],
  ["translate", (value, box) => box.reach + pixelsIn(value.split(" ").at(-1) ?? "0")],
  ["rotate", (_value, box) => (box.reach + box.width) / 2],
  ["offset-path", (_value, box) => box.width / 2],
];

/**
 * Lay the frame's document out at a height of the frame: the root in its used writing mode, the
 * body's, or its own where either has containment (CSS Writing Modes 4, §8); at its zoom; its
 * painting moved by its transforms.
 *
 * @param style The root's and the body's styles.
 * @param content What the document holds.
 * @param height The frame's height.
 * @returns The layout.
 */
const laidOut = (style: Style, content: Content, height: number): Laid => {
  const zoom = Number(style("root", "zoom"));
  const contained = style("root", "contain") !== "none" || style("body", "contain") !== "none";
  const mode = style(contained ? "root" : "body", "writing-mode");
  const viewport = { height: height / zoom, width: iframe.width / zoom };
  const box =
    mode === "horizontal-tb"
      ? horizontalBox(style, content, viewport)
      : verticalBox(style, content, viewport);
  let { reach } = box;

  for (const [property, depth] of transformed) {
    const value = style("root", property);

    if (value !== "none") {
      reach = Math.max(reach, depth(value, box));
    }
  }

  const scale = transforms.scale.exec(style("root", "transform"))?.groups.factor;
  const margins = pixelsOf(style, "margin-top", 0) + pixelsOf(style, "margin-bottom", 0);

  return {
    block: box.block,
    content: box.content,
    inline: box.inline,
    rect: zoom * box.height * Number(scale ?? "1"),
    taken: zoom * (margins + reach),
  };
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
 * A case of the frame's layout: what a PCI's stylesheet declares on the root and the body, what
 * its script writes in the root's `style`, none where it writes nothing, and what the document
 * holds.
 */
interface HeightCase {
  readonly body: string;
  readonly content: Content;
  readonly name: string;
  readonly root: string;
  readonly script?: string;
}

/**
 * The text of COLD's vertical cases: 600 glyphs 16 px wide.
 */
const glyphs: Content = { text: 9600 };

/**
 * COLD i2's cases (C2–C15), RED i2's (its root at `height: 100%` with padding, and its margins),
 * and one more for each property the frame page pins that they leave out. Each, without its pin,
 * posts a height the document does not take, or posts without end; C14 and the padding are right
 * either way.
 */
const heightCases: readonly HeightCase[] = [
  {
    body: "",
    content: { block: 200 },
    name: "C2, the root's bottom padding",
    root: "padding-bottom: 40px",
  },
  { body: "", content: { block: 200 }, name: "C3, the root's margins", root: "margin: 10px" },
  {
    body: "",
    content: { block: 1000 },
    name: "C4, the root at the viewport's height",
    root: "height: 100%",
  },
  {
    body: "",
    content: { block: 20 },
    name: "C5, the root at half the viewport's height",
    root: "height: 50%",
  },
  { body: "", content: glyphs, name: "C6, the root vertical", root: "writing-mode: vertical-rl" },
  {
    body: "",
    content: glyphs,
    name: "C7, the root vertical, with margins",
    root: "writing-mode: vertical-rl; margin: 10px",
  },
  {
    body: "writing-mode: vertical-rl",
    content: glyphs,
    name: "C8, the body vertical and the root not",
    root: "",
  },
  { body: "", content: { block: 200 }, name: "C9, the root scaled", root: "transform: scale(2)" },
  { body: "", content: glyphs, name: "C10, the root sideways", root: "writing-mode: sideways-rl" },
  {
    body: "",
    content: glyphs,
    name: "C11, the root in the legacy tb-rl",
    root: "writing-mode: tb-rl",
  },
  { body: "", content: { block: 200 }, name: "C12, the root zoomed", root: "zoom: 2" },
  {
    body: "",
    content: { block: 200 },
    name: "C13, the root translated",
    root: "transform: translateY(100px)",
  },
  {
    body: "writing-mode: horizontal-tb",
    content: glyphs,
    name: "C14, the root vertical and the body not",
    root: "writing-mode: vertical-rl",
  },
  {
    body: "",
    content: { block: 200 },
    name: "C15, a scale, a zoom, margins and half the viewport's height, each !important",
    root: "transform: scale(2) !important; zoom: 2 !important; margin: 10px !important; height: 50% !important",
  },
  {
    body: "",
    content: { block: 200 },
    name: "RED's root at the viewport's height with bottom padding",
    root: "height: 100%; padding-bottom: 10px",
  },
  {
    body: "",
    content: { block: 200 },
    name: "RED's root bottom margin",
    root: "margin-bottom: 30px",
  },
  {
    body: "min-height: 100vh",
    content: { block: 20 },
    name: "RED's body at least the viewport's height, with the root's bottom padding",
    root: "padding-bottom: 10px",
  },
  {
    body: "height: 100vh",
    content: { block: 20 },
    name: "the body at the viewport's height, with the root's bottom padding",
    root: "padding-bottom: 10px",
  },
  {
    body: "max-height: 50vh",
    content: { block: 400 },
    name: "the body at most half the viewport's height",
    root: "",
  },
  {
    body: "",
    content: { block: 200 },
    name: "RED's R1 by script, the root's `style.height` 100% and its bottom padding",
    root: "",
    script: "height: 100%; padding-bottom: 10px",
  },
  {
    body: "",
    content: { block: 200 },
    name: "the root's margin, transform and zoom by script",
    root: "",
    script: "margin-bottom: 30px; transform: scale(2); zoom: 2",
  },
  {
    body: "",
    content: { block: 200 },
    name: "the root at least the viewport's height, with bottom padding",
    root: "min-height: 100%; padding-bottom: 10px",
  },
  {
    body: "",
    content: { block: 200 },
    name: "the root at most half the viewport's height",
    root: "max-height: 50%",
  },
  {
    body: "",
    content: { block: 1000 },
    name: "the root positioned with insets 0",
    root: "position: absolute",
  },
  { body: "", content: { block: 200 }, name: "the root's size contained", root: "contain: size" },
  {
    body: "",
    content: { block: 200 },
    name: "the root's content hidden",
    root: "content-visibility: hidden",
  },
  { body: "", content: { block: 200 }, name: "the root scaled by `scale`", root: "scale: 2" },
  {
    body: "",
    content: { block: 200 },
    name: "the root translated by `translate`",
    root: "translate: 0 100px",
  },
  { body: "", content: { block: 200 }, name: "the root turned a quarter", root: "rotate: 90deg" },
  {
    body: "",
    content: { block: 200 },
    name: "the root on a motion path",
    root: "offset-path: path('M0,0 L0,100')",
  },
  {
    body: "contain: layout",
    content: glyphs,
    name: "the root vertical, and the body contained",
    root: "writing-mode: vertical-rl",
  },
  {
    body: "position: fixed; inset: 0; overflow: auto",
    content: { block: 200 },
    name: "RED's body fixed with insets 0, scrolling what it holds",
    root: "",
  },
  {
    body: "position: absolute; inset: 0; overflow: auto",
    content: { block: 200 },
    name: "RED's body absolute with insets 0, scrolling what it holds",
    root: "",
  },
  {
    body: "flex-basis: 0px; min-height: 0px; overflow: auto",
    content: { block: 200 },
    name: "RED's app shell, the root a column flexbox and the body's flex basis 0",
    root: "display: flex; flex-direction: column",
  },
  {
    body: "overflow: auto",
    content: { block: 200 },
    name: "RED's app shell, the root a grid of one 100vh row",
    root: "display: grid; grid-template-rows: 100vh",
  },
  {
    body: "contain: size; overflow: auto",
    content: { block: 200 },
    name: "RED's body size contained",
    root: "",
  },
  {
    body: "content-visibility: hidden",
    content: { block: 200 },
    name: "the body's content hidden",
    root: "",
  },
];

/**
 * A frame booted on the test's layout of a case: the frame, the layout, and the case's style.
 */
interface BootedOn {
  readonly booting: Booted;
  readonly layout: Layout;
  readonly styled: Style;
}

/**
 * Tell whether the frame's viewport scrolls what overflows it: by the root's `overflow-y`, or,
 * where the root's is `visible`, the body's, which propagates to the viewport in its place (CSS
 * Overflow 3); `hidden` or `clip` there leaves what overflows unreachable.
 *
 * @param style The root's and the body's styles.
 * @returns Whether it scrolls.
 */
const scrollsOf = (style: Style): boolean => {
  const root = style("root", "overflow-y");
  const viewport = root === "visible" ? style("body", "overflow-y") : root;

  return viewport !== "hidden" && viewport !== "clip";
};

/**
 * A frame booted on the test's layout of a case, as `bootedOn` boots it, in a frame a host zooms
 * on a device of a pixel ratio: its viewport whole host pixels, its resolution the two's product,
 * as Chrome gives a zoomed frame (`car-i7/probe/zoom-measure.log` in the lane's directory).
 *
 * @param html The served page's HTML.
 * @param sheet The case's stylesheet, on the root and the body.
 * @param sheet.body On the body.
 * @param sheet.root On the root.
 * @param sheet.script What the PCI's script writes in the root's `style`.
 * @param content What the document holds, by the frame's height.
 * @param shown How the frame is shown.
 * @param shown.ratio The device's pixel ratio.
 * @param shown.zoom The host's zoom of the frame.
 * @returns The frame, its layout, which the island acknowledges each post at, the first time it
 *   lays the document out at it, and its style.
 */
const zoomedOn = (
  html: string,
  sheet: { readonly body: string; readonly root: string; readonly script?: string | undefined },
  content: () => Content,
  shown: { readonly ratio: number; readonly zoom: number },
): BootedOn => {
  const style = styleOf(
    pinnedOf(html),
    { body: declarationsOf(sheet.body), root: declarationsOf(sheet.root) },
    { body: declarationsOf(""), root: declarationsOf(sheet.script ?? "") },
  );
  const layout = observedLayout((height) => laidOut(style, content(), height), {}, shown);
  const booting = booted(
    layout.root,
    layout.observer,
    (element) => ({
      getPropertyValue: () => "",
      writingMode: style(element === layout.root ? "root" : "body", "writing-mode"),
    }),
    layout.viewport,
    () => shown.zoom * shown.ratio,
  );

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
    styled: style,
  };
};

/**
 * A frame booted on the test's layout of a case, the island's `load` given it: the case's
 * stylesheet over the served page's `style` attributes, its writing modes answered element by
 * element.
 *
 * @param html The served page's HTML.
 * @param sheet The case's stylesheet, on the root and the body.
 * @param sheet.body On the body.
 * @param sheet.root On the root.
 * @param sheet.script What the PCI's script writes in the root's `style`.
 * @param content What the document holds, by the frame's height.
 * @returns The frame, its layout, which the island acknowledges each post at, the first time it
 *   lays the document out at it, and its style.
 */
const bootedOn = (
  html: string,
  sheet: { readonly body: string; readonly root: string; readonly script?: string | undefined },
  content: () => Content,
): BootedOn => zoomedOn(html, sheet, content, unzoomed);

describe("the frame's height, followed post by post as the island writes it", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts once for each of COLD's and RED's cases and each pin's, the height the document takes", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const posted = heightCases.map(({ body, content, name, root, script }) => {
      const { booting, layout } = bootedOn(page.html, { body, root, script }, () => content);
      const laid = followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      return { expected: [Math.ceil(laid.taken)], heights: heightsOf(booting.island), name };
    });

    assert.deepStrictEqual(
      posted.map(({ heights, name }) => `${name}: ${heights.join(", ")}`),
      posted.map(({ expected, name }) => `${name}: ${expected.join(", ")}`),
      "each case posts once, the height the document takes in the frame: that post changes no box the frame observes, so nothing is clipped and no post follows",
    );
  });

  it("pins the root's sideways overscroll to none, which no PCI sheet moves, so a horizontal swipe never chains out of the frame", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const pci: Sourced = {
      body: new Map(),
      root: declarationsOf("overscroll-behavior-x: auto !important"),
    };

    assert.deepStrictEqual(
      pinnedOf(page.html).root.get("overscroll-behavior-x"),
      { important: true, value: "none" },
      "the boot's pins hold the root's overscroll-behavior-x at none, important, in their first layer",
    );
    assert.strictEqual(
      styleOf(pinnedOf(page.html), pci, declaredNone)("root", "overscroll-behavior-x"),
      "none",
      "a PCI's stylesheet that sets the root's overscroll-behavior-x back to auto, even !important, leaves it none",
    );
  });
});

/**
 * The cases with no height to post: content sized from the viewport's own height, `V + c` at a
 * viewport of `V`, with `c` above zero. RED i2's two loops, RED's two stacked panels, a heading
 * over a full-height block, and COLD i2's C17, an orthogonal flow, whose available inline size is
 * the viewport's height, laid out as tall as the viewport plus the body's margins.
 */
const unfittedCases: readonly HeightCase[] = [
  {
    body: "",
    content: { block: 0, screens: 1 },
    name: "a block as tall as the viewport, with the root's bottom padding",
    root: "padding-bottom: 10px",
  },
  {
    body: "",
    content: { block: 0, screens: 1 },
    name: "the same, the root's overflow hidden",
    root: "padding-bottom: 10px; overflow-y: hidden",
  },
  {
    body: "overflow-y: hidden",
    content: { block: 0, screens: 1 },
    name: "the same, the body's overflow hidden",
    root: "padding-bottom: 10px",
  },
  {
    body: "",
    content: { block: 72, screens: 1 },
    name: "a heading over a block as tall as the viewport",
    root: "",
  },
  {
    body: "",
    content: { block: 0, screens: 2 },
    name: "RED's two stacked full-height panels",
    root: "",
  },
  {
    body: "",
    content: { block: 0, screens: 1 },
    name: "C17, an orthogonal flow as tall as the viewport",
    root: "",
  },
  {
    body: "",
    content: { block: 200 },
    name: 'R1 by a script\'s `setProperty(…, "important")`, which sorts before the pins',
    root: "",
    script: "height: 100% !important; padding-bottom: 10px",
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
 * @param html The served page's HTML.
 * @param content The content, before the change and after it.
 * @param by How the change comes: a mutation, or a picture's `load`.
 * @returns The posts, and the frame's height and the content's at the end.
 */
const changedOnce = (
  html: string,
  content: (changed: boolean) => Content,
  by: "load" | "mutation",
): string => {
  let changed = false;
  const { booting, layout } = bootedOn(html, { body: "", root: "" }, () => content(changed));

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

  return `${heightsOf(booting.island).join(", ")}; frame ${String(frame)} for ${String(Math.ceil(laid.block))}`;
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
 * A frame booted under an island whose root the test reports by hand: the frame, and a way to
 * report the root at an inline and a block size through each `ResizeObserver` the frame
 * constructs.
 */
interface Reported {
  readonly booting: Booted;
  readonly observed: (inline: number, block: number) => void;
}

/**
 * Boot a frame under an island whose root the test reports by hand.
 *
 * @param viewport The frame's viewport's height now.
 * @param resolution The frame's resolution, its zoom times its device's pixel ratio.
 * @returns The frame and its report.
 */
const reportedFrame = (viewport: () => number, resolution: () => number): Reported => {
  const reports: ((entries: readonly ResizeObserverEntry[]) => void)[] = [];
  const laid = { block: 0 };
  const booting = booted(
    { ...plainRoot(), getBoundingClientRect: () => ({ height: laid.block }) },
    class {
      readonly observed: Element[] = [];

      constructor(report: (entries: readonly ResizeObserverEntry[]) => void) {
        reports.push(report);
      }

      observe(target: Element): void {
        this.observed.push(target);
      }
    },
    horizontalOnly,
    viewport,
    resolution,
  );

  return {
    booting,
    observed: (inline, block) => {
      laid.block = block;

      for (const report of reports) {
        report([
          entryOf(document.documentElement, {
            block,
            content: block,
            inline,
            rect: block,
            taken: block,
          }),
        ]);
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

  it("stops at the second post, its first echo's, and scrolls the rest", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const posted = unfittedCases.map(({ body, content, name, root, script }) => {
      const {
        booting,
        layout,
        styled: style,
      } = bootedOn(page.html, { body, root, script }, () => content);
      const laid = followed(booting, layout, iframe.firstHeight, iframe.firstHeight);
      const heights = heightsOf(booting.island);
      const shown = heights.at(-1) ?? iframe.firstHeight;
      const first = Math.ceil(laidOut(style, content, iframe.firstHeight).block);
      const second = Math.ceil(laidOut(style, content, first).block);
      const over = Math.ceil(laidOut(style, content, second).taken) - second;

      return {
        actual: `${name}: posts ${heights.join(", ")}; then ${scrollsOf(style) ? `scrolls ${String(Math.ceil(laid.taken) - shown)} px` : "cannot scroll"}`,
        expected: `${name}: posts ${String(first)}, ${String(second)}, ${String(second - 1)}, ${String(second)}; then scrolls ${String(over)} px`,
      };
    });

    assert.deepStrictEqual(
      posted.map(({ actual }) => actual),
      posted.map(({ expected }) => expected),
      "each posts the height its content takes at the frame's first height, then, for the first echo of the frame's own resize, once more; the echo of that post is dropped; and the root, which the page pins to scroll, scrolls the overflow, so nothing is lost",
    );
  });

  it("posts no height before the island's load has written the PCI's markup", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    let written = 0;
    const style = styleOf(pinnedOf(page.html), declaredNone, declaredNone);
    const layout = observedLayout(
      (height) => laidOut(style, { block: written }, height),
      {},
      unzoomed,
    );
    const booting = booted(layout.root, layout.observer, horizontalOnly, layout.viewport, () => 1);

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
    const reports: ((entries: readonly ResizeObserverEntry[]) => void)[] = [];
    let viewport: number = iframe.firstHeight;
    const booting = booted(
      plainRoot(),
      class {
        readonly observed: Element[] = [];

        constructor(report: (entries: readonly ResizeObserverEntry[]) => void) {
          reports.push(report);
        }

        observe(target: Element): void {
          this.observed.push(target);
        }
      },
      horizontalOnly,
      () => viewport,
      () => 1,
    );
    const observed = (inline: number, block: number): void => {
      for (const report of reports) {
        report([
          entryOf(document.documentElement, {
            block,
            content: block,
            inline,
            rect: block,
            taken: block,
          }),
        ]);
      }
    };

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

  it("posts a picture that loads after the echo, and one that loads in the very rendering the echo comes in", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const sheet = { body: "", root: "padding-bottom: 10px" };
    let after = 0;
    let within = 0;
    const later = bootedOn(page.html, sheet, () => ({ block: after, screens: 1 }));
    const stopped = followed(later.booting, later.layout, iframe.firstHeight, iframe.firstHeight);
    const shown = heightsOf(later.booting.island).at(-1) ?? iframe.firstHeight;

    after = 100;
    later.booting.signalled("load");
    followed(later.booting, later.layout, shown, shown);

    const same = bootedOn(page.html, sheet, () => ({ block: within, screens: 1 }));

    same.layout.layOut(iframe.firstHeight);
    same.booting.later();

    const first = heightsOf(same.booting.island).at(-1) ?? iframe.firstHeight;

    within = 100;
    same.booting.signalled("load");
    followed(same.booting, same.layout, first, iframe.firstHeight);

    assert.deepStrictEqual(
      {
        after: heightsOf(later.booting.island),
        stopped: Math.ceil(stopped.block),
        within: heightsOf(same.booting.island),
      },
      { after: [326, 352, 351, 352, 351, 352], stopped: 378, within: [326, 452, 451, 452] },
      "the frame stops at 352 with 378 to show; a picture 100 px tall that loads once it has stopped is a change at a fixed viewport beside content that grows as fast as the viewport, slope 1, which still overflows the frame: the frame probes one pixel below its stop, whose echo shows the slope still 1, so no height fits it and the frame goes back to 352; one whose load, a content signal, lands just before the observation that echoes the frame's resize to 326 is posted as that echo, 452, and the echo of that post is dropped",
    );
  });

  it("posts a web font served late under Safari, whose font set fires no event, whose swap lands in the echo it drops, its face loaded after that observation or before it", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const sheet = { body: "", root: "padding-bottom: 10px" };
    let afterSwap = 0;
    let beforeSwap = 0;
    const after = bootedOn(page.html, sheet, () => ({ block: afterSwap, screens: 1 }));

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

    const before = bootedOn(page.html, sheet, () => ({ block: beforeSwap, screens: 1 }));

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

  it("stops RED's loops, a script that writes the document every frame or at each resize beside content sized from the viewport or a flipping query, as it stops the same content alone", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const runs = scriptedCases.map(({ content, name, posts, writes }) => {
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => content);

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

  it("reaches a two-step query's fixed point where each step lands after the frame has looked at its viewport", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const queried: Content = { block: 400, queries: twoSteps };
    let seen: number = iframe.firstHeight;
    const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
      block: contentHeightOf(queried, iframe.width, seen),
    }));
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

  it("posts a picture whose layout lands in the echo it drops once the picture's load comes after it", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    let picture = 0;
    const late = bootedOn(page.html, { body: "", root: "padding-bottom: 10px" }, () => ({
      block: picture,
      screens: 1,
    }));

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

  it("posts what a mutation draws in the echo it drops, whose signal comes before that observation and no later one", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    let drawn = 0;
    const late = bootedOn(page.html, { body: "", root: "padding-bottom: 10px" }, () => ({
      block: drawn,
      screens: 1,
    }));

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

  it("checks an estimate at its own echo and refits once, so a step between the two echoes ends where the content fits, never at the estimate, and no post is above the content plus its viewport", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const runs = misfitCases.map(({ content, name, posts }) => {
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => content);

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

  it("posts a picture laid out between the two echoes of content that contracts, its load a signal, at the fixed point its drop and that post's echo give", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    let picture = 0;
    const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
      block: 20 + picture,
      screens: 0.5,
    }));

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

  it("follows a change at a fixed viewport by the slope its content measured: COLD's T1 toggle beside V + c stays within 20 px of its first stop, and a contraction's toggle moves to its new fixed point", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const toggling = (content: (shown: number) => Content) => {
      let shown = 0;
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => content(shown));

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

  it("probes one quantum below its stop after a change beside content that grows as fast as the viewport and overflows, and ends where the content fits, or, where no height does, at its stop: COLD i7's SC1 to SC5 and PIC1 to PIC3, and P10", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const runs = {
      pic1: changedOnce(
        page.html,
        (changed) => ({ block: changed ? 500 : 300, screens: 0.5 }),
        "load",
      ),
      pic2: changedOnce(
        page.html,
        (changed) => ({ block: changed ? 272 : 72, screens: 1 }),
        "load",
      ),
      pic3: changedOnce(page.html, (changed) => ({ block: changed ? 500 : 300 }), "load"),
      sc1: changedOnce(
        page.html,
        (changed) => (changed ? { block: 2072 } : { block: 72, screens: 1 }),
        "mutation",
      ),
      sc2: changedOnce(
        page.html,
        (changed) => (changed ? { block: 1500 } : { block: 0, screens: 1 }),
        "mutation",
      ),
      sc3: changedOnce(
        page.html,
        (changed) => (changed ? { block: 72 } : { block: 72, screens: 1 }),
        "mutation",
      ),
      sc4: changedOnce(
        page.html,
        (changed) => (changed ? { block: 2000, screens: 1 } : { block: 0, screens: 2 }),
        "mutation",
      ),
      sc5: changedOnce(
        page.html,
        (changed) => (changed ? { block: 672, screens: 0.5 } : { block: 72, screens: 1 }),
        "mutation",
      ),
    };
    let shown = 0;
    const stepped = bootedOn(page.html, { body: "", root: "" }, () => ({
      block: 400 + shown,
      queries: twoSteps.map(({ height, minHeight }) => ({ height: height + shown, minHeight })),
    }));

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

  it("follows a change after a flip only from a frame that fit its content, so RED i7's SH7, SH8 and SH11 end where their fixed content fits", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const flipped = (after: Content) =>
      changedOnce(
        page.html,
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

  it("follows a change only from a post that was its content's own height: not from a viewport a host holds above it, nor from a post above content that shrinks as the frame grows", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const changedUnder = (host: Host, content: (shown: number) => Content) => {
      let shown = 0;
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => content(shown));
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

        return `${String(heightsOf(booting.island).at(-1))} for ${String(Math.ceil(layout.layOut(frame.height).block))}`;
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

  it("is echoed at the island's acknowledgment where a host holds the frame, and meets a host's own resize with no post: COLD i7′'s strand (b), a fixed height, and RED i7′'s hosts adding 13 px or a tenth after each post", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const hosted = (host: Host, content: (shown: number) => Content, toggles: number) => {
      let shown = 0;
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => content(shown));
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
        end: `frame ${String(frame.height)} for ${String(Math.ceil(laid.block))}`,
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
            end: "frame 31614 for 31614",
            posts: "613, 923, 2153, 4601, 4871, 10036, 20288, 20402, 31600; then 1 a change",
          },
        ],
        tenth: [
          { end: "frame 524 for 612", posts: "388, 476, 475, 476; then 2 a change" },
          { end: "frame 1373 for 2762", posts: "616, 1248, 1247, 1248; then 2 a change" },
          { end: "frame 695 for 664", posts: "466, 549, 632; then 1 a change" },
          {
            end: "frame 34761 for 34730",
            posts: "613, 923, 2153, 4601, 4871, 10979, 22165, 22260, 31600; then 1 a change",
          },
        ],
      },
      "plate's island acknowledges each post with the frame element's height it measured, before and after. A host's `min-height: 400px` holds the first post, 316, at 400, which the acknowledgment shows, so its echo is taken there, and 500 px added later is posted, 816, which fits (COLD i7′'s strand (b): 400 for 816 before). A host that holds the frame at 400 px echoes each post at its acknowledgment, the element unmoved, so the frame posts once a change and never waits. A host that sets the frame to each post plus 13 px, or a tenth more, once it has applied it, moves the frame on its own: that move is no echo, and where the content moved along its kept line it is met with no post, so a heading over 100vh, two full-height panels and 50vh over 300 px take at most two posts a change, a probe and the stop, and end where the host holds them, with no post back and forth; 99vh over 300 px reaches its own fixed point, 31,614 under +13 px and 34,730 under a tenth, each host's move that leaves the content above the viewport answered with that fixed point, held to the content and the viewport, and then one post a change. Before, the host's +13 px drew a post at each resize: an @property transition beside a heading over 100vh reached 333,033 px in 9 s, and a script's animation posted 180 times in 9 s (RED i7′)",
    );
  });

  it("takes each post's echo once the island says it settled, whichever way that word and the frame's viewport come: before the viewport moves, between its move and the rendering, after the rendering, and after the frame has looked", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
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
      const blank = { body: declarationsOf(""), root: declarationsOf("") };
      const style = styleOf(pinnedOf(page.html), blank, blank);
      const layout = observedLayout(
        (height) => laidOut(style, content(shown), height),
        {},
        unzoomed,
      );
      const booting = booted(
        layout.root,
        layout.observer,
        horizontalOnly,
        layout.viewport,
        () => 1,
      );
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

  it("takes each post's echo under a host that moves the frame to the post and 1 px more in alternate frames for ever, once a look finds the viewport moved and no nearer the post: RED i10's rafjitter", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const blank = { body: declarationsOf(""), root: declarationsOf("") };
    const style = styleOf(pinnedOf(page.html), blank, blank);
    const jittered = (content: Content, moved: (look: number) => number): string => {
      const layout = observedLayout((height) => laidOut(style, content, height), {}, unzoomed);
      const booting = booted(
        layout.root,
        layout.observer,
        horizontalOnly,
        layout.viewport,
        () => 1,
      );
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

      return `${heightsOf(booting.island).join(", ")}; frame ${String(layout.viewport())} for ${String(Math.ceil(layout.layOut(layout.viewport()).block))}`;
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

  it("starts each post's looks afresh, so a box the last post's echo was taken at is no echo of the next before two looks find it: a post the host holds, its content changed back and on again between the looks", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    let grown = 0;
    const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
      block: 300 + grown,
      screens: 0.5,
    }));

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

  it("stands a host's move where its layout ends, read in a task after the move's resize, so a change there is one at a fixed viewport: RED i10's N21", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    let grown = 0;
    const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
      block: 400 + grown,
    }));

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

  it("takes a host's move of a tenth of a pixel, shown at ten times its size, as the host's: RED i10's N20", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const moved = (by: number): string => {
      const { booting, layout } = zoomedOn(
        page.html,
        { body: "", root: "" },
        () => ({ block: 300, screens: 0.5 }),
        { ratio: 1, zoom: 10 },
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
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const short: Mover = { held: true, moves: (posted) => [posted - 1, posted] };
    const tweened = async (content: Content): Promise<string> => {
      const motion: Moving = { at: 1, from: 0, runs: false, target: () => 0, to: 0 };
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => content);
      const run = { change: () => {}, changes: 0, height: unsizedFrameHeight };

      layout.layOut(unsizedFrameHeight);
      booting.later();
      await movedBy(booting, layout, short, motion, run, 30);

      return `${heightsOf(booting.island).join(", ")}; frame ${String(run.height)} for ${String(Math.ceil(layout.layOut(run.height).block))}`;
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
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    let grown = 0;
    const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
      block: 400 + grown,
    }));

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

  it("answers a host's own move that leaves content of a slope below 1 above the viewport with its fixed point, once: COLD i10's RT0n and SH9", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const moved = (shrinking: number, added: number): string => {
      let block = 0;
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
        block: 920 + block,
        screens: -0.5,
      }));

      followed(booting, layout, iframe.firstHeight, iframe.firstHeight);

      const stop = heightsOf(booting.island).at(-1) ?? 0;
      const first = heightsOf(booting.island).length;

      block = added;
      layout.layOut(stop - shrinking);
      booting.resized();
      booting.later();
      followed(booting, layout, heightsOf(booting.island).at(-1) ?? stop, stop - shrinking);

      const end = layout.viewport();

      return `${heightsOf(booting.island).slice(0, first).join(", ")} | ${heightsOf(booting.island).slice(first).join(", ")}; frame ${String(end)} for ${String(Math.ceil(layout.layOut(end).block))}`;
    };

    assert.deepStrictEqual(
      [moved(118, 0), moved(24, 300)],
      ["786, 543, 624 | ; frame 624 for 624", "786, 543, 624 | 824; frame 824 for 824"],
      "`calc(900px − 50vh)` and 20 px, a slope of −0.5, chains 786 and 543, and the content above the viewport there, that line's fixed point is posted, 624, which fits (COLD i10's RT0n, 506 for 683 on main, I6 and I10 under a plain host); a host then moves the frame 118 px down, the content above the viewport, its fixed point the last post, which stands; or 24 px down as a 300 px block comes, and the move, the host's own, is answered with the content's new fixed point, 824, which fits (SH9). Answered with nothing, the frame stood at 624 for 924",
    );
  });

  it("posts the fixed point of content that shrinks as the frame grows only where the content is a step off the frame and no change came with the echo, and goes back to where the content stood shown where the echo leaves the line: CLEAN i10r's venture", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const ventured = (start: number, signalAt: number): string => {
      let block = start;
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
        block,
        screens: -0.1,
      }));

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

      return `${heightsOf(booting.island).join(", ")}; frame ${String(end)} for ${String(Math.ceil(layout.layOut(end).block))}`;
    };
    const flipped = (): string[] => {
      let shown = 0;
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
        block: 323 + shown,
        queries: [{ height: 23 + shown, minHeight: 400 }],
        screens: 0.4,
      }));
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

        return `${String(frame.height)} for ${String(Math.ceil(layout.layOut(frame.height).block))}`;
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

  it("probes below its stop where a chain's two echoes read a slope of 1 or more and the content still overflows, so a step between them is never read as content no height fits: RED i10's F19", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const stepped = (host: Host): string => {
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
        block: 300,
        queries: [
          { height: 360, minHeight: 500 },
          { height: 460, minHeight: 900 },
          { height: 510, minHeight: 1000 },
        ],
        screens: 0.5,
      }));
      const frame = { height: iframe.firstHeight };

      layout.layOut(iframe.firstHeight);
      booting.later();
      hostFollowed(booting, layout, host, frame);

      return `${heightsOf(booting.island).join(", ")}; frame ${String(frame.height)} for ${String(Math.ceil(layout.layOut(frame.height).block))}`;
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

  it("stops waiting for the viewport's rest at a post once a host moves it farther from the post, so a change that waited for that rest is taken: I10R's SH9 under RED's drift", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const drifted = (host: Host): string => {
      let block = 0;
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
        block: 920 + block,
        screens: -0.5,
      }));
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

      return `${heightsOf(booting.island).slice(0, first).join(", ")} | ${heightsOf(booting.island).slice(first).join(", ")}; frame ${String(frame.height)} for ${String(Math.ceil(layout.layOut(frame.height).block))}`;
    };

    assert.deepStrictEqual(
      [drifted({ applied: (posted) => posted + 1, later: (posted) => posted + 3 })],
      ["786, 543, 624 | 923, 774, 824; frame 827 for 823"],
      "`calc(900px − 50vh)` and 20 px reach their fixed point, 624, under a host that sets the frame a pixel past each post and then 3 px past it: the echo is judged at 625, a step off the post, so the frame waits for the viewport's rest at 624, as a host's tween brings it; the host then moves it to 627, farther from the post, so no such rest is coming, and 300 px added there is taken as a change, its chain ending at 824, which fits under the host's 3 px. Waiting on, the change waited for good, and the frame stood at 627 for 923 (Chrome: 638 for 917 under RED's drift, where I6 fits)",
    );
  });

  it("takes no change seen where the frame stood, its post acknowledged but its viewport not yet moved, as that post's echo", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    let content: Content = { block: 72, screens: 1 };
    const blank = { body: declarationsOf(""), root: declarationsOf("") };
    const style = styleOf(pinnedOf(page.html), blank, blank);
    const layout = observedLayout((height) => laidOut(style, content, height), {}, unzoomed);
    const booting = booted(layout.root, layout.observer, horizontalOnly, layout.viewport, () => 1);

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

  it("holds a change every frame beside content that grows as fast as the viewport within a step of its stop: COLD i7′'s RT1 and RT3, through 120 frames", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const perFrame = (content: (frame: number) => Content): string => {
      let frame = 0;
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => content(frame));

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
        rt1: "stop 476; 122 posts within -1..0 of it",
        rt3: "stop 1248; 80 posts within -1..0 of it",
      },
      "a change every frame, its mutation before each observation: a block growing a pixel a frame beside a heading over 100vh (RT1), and 20 px shown and hidden every frame beside two full-height panels (RT3). Each probe's echo carries the next frame's change, so its two samples are no line, and the frame goes back to its stop: every post within a pixel of the stop through 120 frames. Chained from the overflowing content's own height instead, RT3 reached 172,344 px in 2 s and RT1 7928 for 8136 (COLD i7′)",
    );
  });

  it("moves the viewport at every probe where a host zooms the frame below 1 on a device ratio above 1, so a later change is posted: COLD i7′'s strand (a)", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const stranded = (zoom: number, ratio: number): string => {
      let content: Content = { block: 72, screens: 1 };
      const { booting, layout } = zoomedOn(page.html, { body: "", root: "" }, () => content, {
        ratio,
        zoom,
      });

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

      return `${String(zoom)} x ${String(ratio)}: ${heightsOf(booting.island).join(", ")}; content ${String(Math.ceil(laid.block))}`;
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

  it("holds a chain to nine posts, the ninth at a signal: RED's 95vh over 300 px with a late step", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
      block: 761,
      queries: [{ height: 1261, minHeight: 2000 }],
      screens: 0.95,
    }));

    followed(booting, layout, 477, 477);

    const chain = heightsOf(booting.island);

    booting.signalled("load");
    followed(booting, layout, heightsOf(booting.island).at(-1) ?? 0, chain.at(-1) ?? 0);
    booting.signalled("load");
    followed(booting, layout, heightsOf(booting.island).at(-1) ?? 0, chain.at(-1) ?? 0);

    assert.deepStrictEqual(
      { chain, signalled: heightsOf(booting.island).slice(chain.length) },
      { chain: [1231, 1947, 4574, 5623, 12_242, 25_149, 25_169], signalled: [25_188] },
      "RED i6's 95vh over 300 px with 500 px more at a min-height of 2000, from 477: the first echo posted once more, the estimate, its refit's own height, which the step puts off the kept slope, the line through that and its echo fitted once more, that refit, and its own height, seven posts; the load posts the drop that last echo held, the eighth, and the next load nothing. Nine is the bound: a chain posts its first post, its first echo's, an estimate, a refit and the content's own height, then once more for a change those find off the line, an estimate, a refit and the content's own height, and one at a signal",
    );
  });

  it("holds COLD's runaways to a budget: a periodic change at a fixed viewport beside content that grows with the viewport, and one whose observation lands while a post is on its way", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const runs = runawayCases.map(({ content, name, twice }) => {
      let shown = 0;
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => content(shown));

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

  it("judges a change seen while a post is on its way at that post's echo, so a contraction toggled twice, the second while the first's post is on its way, moves between its fixed points", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    let shown = 0;
    const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => ({
      block: 300 + shown,
      screens: 0.5,
    }));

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
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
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
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () =>
        filling.content(motion.from + (motion.to - motion.from) * motion.at, shown),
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

      return `${heights.slice(0, Math.min(first, 6)).join(", ")}${first > 6 ? " …" : ""}; ${String(heights.length)} posts${each.length > 0 ? `, ${[...new Set(each)].join("/")} a change` : ""}; highest ${String(highestOf(heights))}; frame ${String(run.height)} for ${String(Math.ceil(laid.block))}`;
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
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const runs = await Effect.runPromise(
      Effect.forEach(transitionCases, ({ content, name, target }) =>
        Effect.promise(async () => {
          const motion = {
            at: 1,
            from: target(unsizedFrameHeight),
            target,
            to: target(unsizedFrameHeight),
          };
          const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () =>
            content(motion.from + (motion.to - motion.from) * motion.at),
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
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const beside = async (
      running: RunAnimation,
      content: (added: number) => Content,
    ): Promise<string> => {
      let added = 0;
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => content(added));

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
    const streamed = bootedOn(page.html, { body: "", root: "" }, () => ({ block: 300 + added }));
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

  it("finds its echoes at a zoom, its viewport whole host pixels, and probes by a quantum the zoom tells apart: r4 with 200 px added at zooms 1.25, 1.1, 0.8, 1.5 on a device ratio of 1.25, and 0.5, and on device ratios of 1.25 and 1.1 alone, 2 at a zoom of 1.25, 2.75 at 1.1, and 1.25 at 0.9", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const zoomed = (zoom: number, ratio: number): string => {
      let added = 0;
      const { booting, layout } = zoomedOn(
        page.html,
        { body: "", root: "" },
        () => ({ block: 72 + added, screens: 1 }),
        { ratio, zoom },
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
      page.html,
      { body: "", root: "" },
      () => ({ block: 65 + 1 / 64 + shown, screens: 1 }),
      { ratio: 1, zoom: 1.25 },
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

  it("reaches a height media query's fixed point, stops one that flips at the posted height, and stays stopped through later signals", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const runs = queryCases.map(({ content, name }) => {
      const { booting, layout } = bootedOn(page.html, { body: "", root: "" }, () => content);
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
  readonly before: (moved: SheetOwner) => void;
  readonly dataset: { pciDom?: string };
  readonly fire: (type: string, event: RunEvent) => void;
  innerHTML: string;
  readonly listeners: Map<string, (event: RunEvent) => void>;
  readonly ownerDocument: object;
  sheet: object | null;
  src: string;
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
 * read and the moment
 * `define` was installed, in order; the context's window; the island; the listeners added to the
 * window and to the document; the elements the frame made, in order; the island's posts; the timers
 * the frame set, by their ids; its `ResizeObserver` and `MutationObserver` callbacks; the
 * viewport's height and resolution, which `matchMedia` answers by; the document's style sheets, in
 * order, the page's pins among them where the run has them, the pins' node and a way to make
 * another, as a PCI's `style` is, and the nodes whose sheet has not loaded, a link's, which the
 * document's order holds and `styleSheets` does not; two ways to run a script of the PCI's in the
 * same context: as code of the PCI's own outside any module script, and as a module file the frame
 * loaded runs, the document's `currentScript` that script element while it runs; a way to put the
 * island's message into the context's realm, as HTML's structured clone does; a way to read
 * which of some members the realm has; and what `getComputedStyle` answers for the root's and the
 * body's properties, by `root:` or `body:` and the property's name, empty for any it is not given,
 * as for a property an engine does not compute, a height a declaration that outranks the pins
 * gives, by the same key, before any, the elements whose content overflows them, by name, how
 * many times the boot has moved its own height to see whether its pin holds, the root's and the
 * body's boxes, by name, the boxes the body holds, and the properties, by the same key, whose
 * change a transition the boot's `transition: none` does not outrank runs, the animations the
 * body runs, and, by the same key, how a probed value reads where a layout makes it read otherwise.
 */
interface Run {
  readonly clone: (data: IslandData) => object | number | undefined;
  readonly computed: Map<string, string>;
  readonly boxes: Map<string, { height: number; top: number }>;
  readonly held: { bottom: number; height: number; width: number }[];
  readonly tweens: Set<string>;
  readonly reads: Map<string, (probed: number) => number>;
  readonly running: object[];
  readonly tweening: Set<string>;
  readonly transitionOf: (property: string, finished: Promise<null>, playState: string) => object;
  readonly animationOf: (
    properties: readonly string[],
    finished: Promise<null>,
    playState: string,
  ) => object;
  readonly outranked: Map<string, string>;
  readonly overflows: Set<string>;
  readonly probes: { count: number };
  readonly framing: { frames: (() => void)[]; held: boolean };
  readonly elements: RunElement[];
  readonly evaluate: (source: string) => void;
  readonly ranAs: (source: string, as: RunElement | undefined) => void;
  readonly global: object;
  readonly island: object;
  readonly log: string[];
  readonly mutations: (() => void)[];
  readonly observers: ((entries: readonly object[]) => void)[];
  readonly on: Listeners;
  readonly onDocument: Listeners;
  readonly owner: () => SheetOwner;
  readonly pending: Set<SheetOwner>;
  readonly animations: RunAnimation[];
  readonly pins: SheetOwner | undefined;
  readonly posted: FrameToPage[];
  readonly reached: (paths: readonly string[]) => string;
  readonly sheets: RunSheet[];
  readonly timers: Map<number, () => void>;
  readonly viewport: { height: number; resolution: number };
  readonly acked: { count: number };
  readonly sent: { readonly kind: string; readonly posts: number }[];
}

/**
 * A node that owns a style sheet in a run, a `style` element, which another can be put before, as
 * the DOM's `before` puts it.
 */
interface SheetOwner {
  readonly before: (moved: SheetOwner) => void;
}

/**
 * A style sheet of a run's document, by its node and where the node stands: in the head, or in
 * the root before the head, where a PCI can put a `style` with `documentElement.prepend`, ahead of
 * everything the head holds.
 */
interface RunSheet {
  readonly ownerNode: SheetOwner;
  place: "before the head" | "in the head";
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
 * query's answer, copied as JSON is; and the document's style sheets, font faces and animations,
 * each list a realm's array of the stubs' own objects, whose identity the boot compares.
 */
const inRealm = `(() => {
  const Observer = ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(report) { this.observer = new Observer((entries) => report(JSON.parse(JSON.stringify(entries)))); }
    observe(target) { this.observer.observe(target); }
  };
  const answer = matchMedia;
  globalThis.matchMedia = (query) => JSON.parse(JSON.stringify(answer(query)));
  const sheets = Object.getOwnPropertyDescriptor(document, "styleSheets").get;
  const faces = document.fonts;
  const animations = document.getAnimations;
  Object.defineProperty(document, "styleSheets", { get: () => Array.from(sheets.call(document)) });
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
 * @param styled Whether the page's policy lets an inline style apply, as the frame page's does: a
 *   `style` element put in the head gets its sheet, or, refused, none.
 * @param outranked The root's height a declaration that outranks the pins gives, as a host's frame
 *   page's own `style` attribute can, its content overflowing it; empty for none.
 * @returns The run, its script evaluated.
 */
const ran = (script: string, hash: string, styled: boolean, outranked: string): Run => {
  const computed = new Map<string, string>();
  const outranking = new Map<string, string>(outranked === "" ? [] : [["root:height", outranked]]);
  const overflows = new Set<string>(outranked === "" ? [] : ["root"]);
  const probed = new Map<string, string>();
  const tweens = new Set<string>();
  const reads = new Map<string, (probed: number) => number>();
  const tweening = new Set<string>();
  /**
   * A transition of the run's, as the platform's `CSSTransition`: the property it runs, and the
   * way to bring it to its end.
   */
  class RunTransition {
    readonly #key: string;

    readonly transitionProperty: string;

    readonly finished: Promise<null>;

    readonly playState: string;

    constructor(key: string, finished: Promise<null>, playState: string) {
      this.#key = key;
      this.transitionProperty = key.slice(key.indexOf(":") + 1);
      this.finished = finished;
      this.playState = playState;
    }

    cancel(): void {
      tweening.delete(this.#key);
    }
  }
  class RunEffect {
    readonly #properties: readonly string[];

    constructor(properties: readonly string[]) {
      this.#properties = properties;
    }

    getKeyframes(): readonly Record<string, number | string>[] {
      return [0, 1].map((offset) => {
        const entries: [string, number | string][] = [
          ["computedOffset", offset],
          ["easing", "linear"],
          ["offset", offset],
          ...this.#properties.map((property): [string, string] => [
            property,
            `${String(offset)}px`,
          ]),
        ];

        return Object.fromEntries(entries);
      });
    }
  }
  const running: object[] = [];
  const animationsOf = (name: string) => (): readonly object[] => [
    ...[...tweening]
      .filter((key) => key.startsWith(`${name}:`))
      .map((key) => new RunTransition(key, Promise.resolve(null), "running")),
    ...(name === "body" ? running : []),
  ];
  const probes = { count: 0 };
  const frames: (() => void)[] = [];
  const framing = { frames, held: false };
  const scrolled = <Element extends object>(name: string, element: Element): Element =>
    Object.defineProperties(element, {
      clientHeight: { value: 1 },
      scrollHeight: { get: () => (overflows.has(name) ? 2 : 1) },
    });
  const boxes = new Map<string, { height: number; top: number }>();
  const held: { bottom: number; height: number; width: number }[] = [];
  const rootElement = scrolled("root", {
    children: [],
    dataset: {},
    dir: "",
    getAnimations: animationsOf("root"),
    getAttribute: () => null,
    getBoundingClientRect: () => boxes.get("root") ?? { height: 0, top: 0 },
    lang: "",
  });
  const log: string[] = [];
  const posted: FrameToPage[] = [];
  const on = listenersOf();
  const onDocument = listenersOf();
  const elements: RunElement[] = [];
  const timers = new Map<number, () => void>();
  const observers: ((entries: readonly object[]) => void)[] = [];
  const mutations: (() => void)[] = [];
  const viewport = { height: 0, resolution: 1 };
  const acked = { count: 0 };
  const sent: { readonly kind: string; readonly posts: number }[] = [];
  const sheets: RunSheet[] = [];
  const taken = (moved: SheetOwner, place: RunSheet["place"]): RunSheet => {
    const at = sheets.findIndex(({ ownerNode }) => ownerNode === moved);
    const sheet = (at === -1 ? undefined : sheets.splice(at, 1)[0]) ?? { ownerNode: moved, place };

    sheet.place = place;

    return sheet;
  };
  const placedBefore = (node: SheetOwner, moved: SheetOwner): void => {
    const at = sheets.findIndex(({ ownerNode }) => ownerNode === node);

    sheets.splice(at, 0, taken(moved, sheets[at]?.place ?? "in the head"));
  };
  const owner = (): SheetOwner => {
    const node: SheetOwner = {
      before: (moved) => {
        placedBefore(node, moved);
      },
    };

    return node;
  };
  const pending = new Set<SheetOwner>();
  const animations: RunAnimation[] = [];

  const installed = new Map<string, FixtureContext | FixtureDefine>();
  let timed = 0;
  const island = {
    postMessage: (message: FrameToPage) => {
      posted.push(message);
    },
  };
  const sandbox = {
    CSSTransition: RunTransition,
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
    KeyframeEffect: RunEffect,
    MutationObserver: class {
      readonly observed: Document[] = [];

      constructor(report: () => void) {
        mutations.push(report);
      }

      observe(target: Document): void {
        this.observed.push(target);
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
            boxes.set("root", { height: size.blockSize, top: 0 });
          }

          report(entries);
        });
      }

      observe(target: Element): void {
        this.observed.push(target);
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
    getComputedStyle: (element: { readonly getAttribute: (name: string) => string | null }) => ({
      getPropertyValue: (property: string) => {
        const key = `${element === rootElement ? "root" : "body"}:${property}`;

        const moved = tweening.has(key) ? undefined : probed.get(key);
        const pixels = Number(moved?.slice(0, -"px".length));
        const read =
          Number.isFinite(pixels) && reads.has(key)
            ? `${String((reads.get(key) ?? String)(pixels))}px`
            : moved;

        return outranking.get(key) ?? read ?? computed.get(key) ?? "";
      },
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
  const documentOf = {
    addEventListener: (
      type: string,
      listener: (event: RunEvent) => void,
      options: AddEventListenerOptions | boolean | undefined,
    ) => {
      listen(onDocument, type, listener, options);
    },
    body: scrolled("body", {
      append: () => {},
      get children() {
        return held.map((rect) => ({ getBoundingClientRect: () => rect }));
      },
      getAnimations: animationsOf("body"),
      getAttribute: () => null,
      getBoundingClientRect: () => boxes.get("body") ?? { height: 0, top: 0 },
      ownerDocument: {},
    }),
    createElement: (tag: string): RunElement => {
      const listeners = new Map<string, (event: RunEvent) => void>();
      const element: RunElement = {
        addEventListener: (type, listener) => {
          listeners.set(type, listener);
        },
        append: () => {},
        before: (moved) => {
          placedBefore(element, moved);
        },
        dataset: {},
        fire: (type, event) => {
          const listener = listeners.get(type);

          listener?.call(element, event);
        },
        innerHTML: "",
        listeners,
        ownerDocument: documentOf,
        sheet: null,
        src: "",
        tag,
      };

      elements.push(element);

      return element;
    },
    get currentScript() {
      return scripted.currentScript;
    },
    defaultView: sandbox,
    documentElement: rootElement,
    fonts: faces,
    getAnimations: () => animations,
    head: {
      append: () => {},
      prepend: (moved: SheetOwner) => {
        const sheet = taken(moved, "in the head");
        const made = elements.find((each) => each === moved);

        if (made?.tag === "style") {
          made.sheet = styled
            ? {
                deleteRule: () => {
                  probed.clear();
                },
                insertRule: (rule: string) => {
                  const element = rule.startsWith("@layer{html{") ? "root" : "body";
                  const body = rule.slice(rule.indexOf("{", "@layer{".length) + 1, -"}}".length);

                  if (!body.startsWith("transition:")) {
                    probes.count += 1;
                  }

                  for (const declaration of body.split(";")) {
                    const colon = declaration.indexOf(":");
                    const value = declaration.slice(colon + 1, declaration.indexOf("!important"));

                    const key = `${element}:${declaration.slice(0, colon)}`;

                    if (value !== "") {
                      probed.set(key, value);
                    }

                    if (tweens.has(key)) {
                      tweening.add(key);
                    }
                  }

                  return 0;
                },
              }
            : null;
        }

        sheets.splice(sheets.filter(({ place }) => place === "before the head").length, 0, sheet);
      },
    },
    made: elements,
    querySelector: () => sheets[0]?.ownerNode ?? null,
    get styleSheets() {
      return sheets.filter(({ ownerNode }) => !pending.has(ownerNode));
    },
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
    animationOf: (properties: readonly string[], finished: Promise<null>, playState: string) => ({
      effect: new RunEffect(properties),
      finished,
      playState,
    }),
    animations,
    boxes,
    clone: (data) => {
      const cloned: unknown = runInContext(
        `JSON.parse(${JSON.stringify(JSON.stringify(data))})`,
        context,
      );

      return Predicate.isObject(cloned) || Predicate.isNumber(cloned) ? cloned : undefined;
    },
    computed,
    elements,
    evaluate: (source) => {
      runInContext(source, context, { filename: "module.js" });
    },
    framing,
    global: sandbox,
    held,
    island,
    log,
    mutations,
    observers,
    on,
    onDocument,
    outranked: outranking,
    overflows,
    owner,
    pending,
    get pins() {
      return elements.find(({ tag }) => tag === "style");
    },
    posted,
    probes,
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
    reads,
    running,
    sent,
    sheets,
    timers,
    transitionOf: (property: string, finished: Promise<null>, playState: string) =>
      new RunTransition(`body:${property}`, finished, playState),
    tweening,
    tweens,
    viewport,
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
const routeOf = (id: string): PciFrameRoute => ({
  id,
  kind: "primary",
  primary: `modules/${id}.js`,
});

/**
 * A route of one primary location and a fallback after it, `modules/fallback.js`, which alone
 * holds a wait for the primary (reading `pci-wait-before-fallback`).
 *
 * @param id The route's id.
 * @param wait The primary's wait before the fallback.
 * @returns The route.
 */
const fallingBackOf = (id: string, wait: PrimaryWait): PciFrameRoute => ({
  fallback: "modules/fallback.js",
  id,
  kind: "primary-then-fallback",
  primary: `modules/${id}.js`,
  wait,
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
 * Play RED i5's `pins-fight` in a run: the boot's observer takes the document's mutations, and a
 * PCI whose own observer answers each move of the pins ahead of its sheet by putting the sheet
 * back first, or, where it makes them anew, a new sheet, for at most a number of rounds, all in
 * one task.
 *
 * @param run The run, its script evaluated.
 * @param sheet The PCI's sheet, first in the document.
 * @param rounds The most rounds to play.
 * @param anew Whether the PCI puts a new sheet first each time, rather than its own back.
 * @returns How many times the boot moved the pins ahead of the PCI's sheet.
 */
const fought = (run: Run, sheet: RunSheet, rounds: number, anew: boolean): number => {
  for (const mutated of run.mutations) {
    mutated();
  }

  if (rounds === 0 || run.sheets[0] === sheet) {
    return 0;
  }

  const next: RunSheet = anew ? { ownerNode: run.owner(), place: "in the head" } : sheet;

  run.sheets.splice(run.sheets.indexOf(next), anew ? 0 : 1);
  run.sheets.unshift(next);

  return 1 + fought(run, next, rounds - 1, anew);
};

/**
 * Play RED i5's `pins-fight-new` in a run, for a number of tasks: in each, the boot's observer
 * takes the document's mutations, and a PCI whose own observer answers each move of the pins by
 * putting a new sheet first, for at most a number of rounds; then the task's timers run.
 *
 * @param run The run, its script evaluated.
 * @param tasks How many tasks to play.
 * @returns How many times the boot moved the pins in each task.
 */
const foughtAnew = (run: Run, tasks: number): readonly number[] => {
  if (tasks === 0) {
    return [];
  }

  run.sheets.unshift({ ownerNode: run.owner(), place: "in the head" });

  const moves = fought(
    run,
    run.sheets[0] ?? { ownerNode: run.owner(), place: "in the head" },
    100,
    true,
  );

  ranOut(run);

  return [moves, ...foughtAnew(run, tasks - 1)];
};

/**
 * Play RED i5's `pins-fight` in a run across a number of tasks: in each, the document changes, the
 * boot's observer takes the mutation, and the PCI's observer puts its own sheet back first each
 * time the boot moves the pins ahead of it; then the task's timers run.
 *
 * @param run The run, its script evaluated.
 * @param sheet The PCI's sheet, first in the document.
 * @param tasks How many tasks to play.
 * @returns How many times the boot moved the pins in each task.
 */
const foughtAcross = (run: Run, sheet: RunSheet, tasks: number): readonly number[] => {
  if (tasks === 0) {
    return [];
  }

  const moves = fought(run, sheet, 100, false);

  ranOut(run);

  return [moves, ...foughtAcross(run, sheet, tasks - 1)];
};

/**
 * Put a PCI's sheet first in a run's document, a mutation the boot's observer takes.
 *
 * @param run The run, its script evaluated.
 */
const prepended = (run: Run): void => {
  run.sheets.unshift({ ownerNode: run.owner(), place: "in the head" });

  for (const mutated of run.mutations) {
    mutated();
  }
};

/**
 * Play RED i5's `pins-fight-new` in a run through its timers: the frame's timers run one by one,
 * and wherever one leaves the pins first, the PCI's observer answers with a new sheet put first,
 * a mutation the boot's observer takes, for at most a number of timers.
 *
 * @param run The run, its script evaluated.
 * @param rounds The most timers to run.
 * @returns How many times a timer left the pins first.
 */
const answered = (run: Run, rounds: number): number => {
  const [next] = [...run.timers];

  if (next === undefined || rounds === 0) {
    return 0;
  }

  run.timers.delete(next[0]);
  next[1].call(run.global);

  const first = run.sheets[0]?.ownerNode === run.pins;

  if (first) {
    prepended(run);
  }

  return (first ? 1 : 0) + answered(run, rounds - 1);
};

/**
 * Play COLD i5's case in a run: a PCI puts a sheet first, the pins move ahead of it, and the PCI
 * puts a second sheet first later in that task, in a later microtask or after an `await`, or in a
 * 0 ms timer of its own set before the boot's; then the task's timers run.
 *
 * @param run The run, its script evaluated.
 * @param own Whether the second sheet comes in a timer of the PCI's own.
 * @returns Whether the pins end first.
 */
const secondLater = (run: Run, own: boolean): boolean => {
  if (own) {
    run.timers.set(0, () => {
      prepended(run);
    });
  }

  prepended(run);

  if (!own) {
    prepended(run);
  }

  ranOut(run);

  return run.sheets[0]?.ownerNode === run.pins;
};

/**
 * Run the timer a run's frame set last, and only that one.
 *
 * @param run The run.
 */
const ranLast = (run: Run): void => {
  const [last] = [...run.timers].slice(-1);

  if (last !== undefined) {
    run.timers.delete(last[0]);
    last[1].call(run.global);
  }
};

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
    mutated();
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
    mutated();
  }

  run.sheets.unshift({ ownerNode: run.owner(), place: "in the head" });

  for (const mutated of run.mutations) {
    mutated();
  }

  run.sheets.splice(0);

  for (const mutated of run.mutations) {
    mutated();
  }

  ranLast(run);

  for (const mutated of run.mutations) {
    mutated();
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
    mutated();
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
    mutated();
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
    mutated();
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
 * starts afresh (an entry with no box; an echo of the frame's own resize posted once more; a change
 * at a fixed viewport with no slope kept; a change seen while that chain's post is on its way,
 * waited for and judged by the timer after the `resize` as its echo, and a contraction's fixed
 * point from there, which fits; `V + c`'s echo dropped; content of slope 0 followed at a fixed
 * viewport, its echo as the slope says, a change below a pixel there, its post the height the
 * viewport stands at, a fall within the step at a resolution of 0.8, posted as the height again,
 * and a change after it, followed from a frame that fit its content by the viewport measured; a
 * change seen while a post is on its way, waited for and judged by the timer after the `resize`,
 * off the slope and refitted, its drop posted at a `load`, whose echo is dropped as spent; at a
 * resolution of 0.8, content that still overflows at a slope above 1, probed two pixels below its
 * stop, the slope holding there, and back, content that now fits, a chain, and a rise of a pixel,
 * which no post of less than the step shows, posted as the step; a contraction's fixed point, which
 * fits, a change at a fixed viewport posted at the kept slope's fixed point, a host's own resize of
 * the frame taken at its `resize`, and a change at the viewport it set, posted, then the host's own
 * resizes, met with no post where the content moved along its line nor where it did not, and an
 * acknowledgment of no post of the frame's; an estimate a step skews, refitted to a point that
 * fits; an estimate whose refit has no fixed point, whose own height is followed, off the slope,
 * refitted once more, that refit's own height posted with no slope to check, which fits, and, a
 * second time, does not, kept and posted at once for a mutation before it, and a look with nothing
 * to check; estimates the timer checks, the bound holding one; a drop a mutation before its
 * observation posts at once; changes a transition moves, deferred and judged once it has ended, by
 * the timer after its `finished`, a probe whose echo shows a steeper slope and goes back, or by the
 * next observation, whose probe's echo, which the timer after the `resize` checks, shows content
 * that no longer grows with the viewport, a chain, the timer after its `finished` then judging
 * nothing, and the `resize` timer looking at nothing meanwhile; a drop a `load` posts, followed; a
 * viewport half a pixel below its posts, where a probe one pixel below the stop moves the element
 * by less than a host pixel, so it is echoed at the acknowledgment and tells nothing, and the frame
 * goes back to its stop; a change at a fixed viewport, probed, whose stop's echo shows a change the
 * probe's flight hid, followed; a host holding the frame where it was, a change seen before the
 * acknowledgment and a second echo at the first's viewport, no line, so the chain stops; a width
 * change beside content that overflows at a kept slope of 1, observed at one width and then another
 * before the probe's echo, each probed below the same stop, the probe swallowed and probed deeper,
 * and back; a host's tween resting between its steps, the island settling the post where the
 * element had not moved, its next step short of the post posting nothing, and its rest at the post
 * judged as the post's echo, posted once more; a box observed while a transition runs, which a move
 * of the viewport restarts, the box judged only once the restarted one has ended, and a post
 * settled while a transition runs, which a move of the viewport restarts, its look waiting for the
 * restarted one; and a width change, which forgets the slope; each width after a slope of 1 or more
 * kept begun with content that fits, so its chain starts afresh), a style sheet put before the pins
 * and the pins removed, each with the mutation that puts them back first, a `resize`, an uncaught
 * error, unhandled rejections, a message the frame posts itself, a `pagehide` the back/forward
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
 * Drive a run whose first route's primary does not load, but its fallback does, beside a route of
 * a fallback alone, which loads at once, the PCI naming no entry module, then complete it before
 * any factory is chosen.
 *
 * @param run The run.
 * @returns Once driven.
 */
const fallenBack = async (run: Run): Promise<void> => {
  dispatch(
    run.on,
    "message",
    fromIsland(
      run,
      loadOf(
        [
          fallingBackOf("a", { kind: "none" }),
          { fallback: "modules/z.js", id: "z", kind: "fallback" },
        ],
        null,
      ),
    ),
  );
  lastScript(run)?.fire("error", {});
  await setImmediate();
  run.ranAs("define(function () { return 1; });", lastScript(run));
  lastScript(run)?.fire("load", {});
  await setImmediate();
  run.ranAs("define(function () { return 2; });", lastScript(run));
  lastScript(run)?.fire("load", {});
  await setImmediate();
  dispatch(run.on, "message", fromIsland(run, { kind: "complete", nonce }));
};

/**
 * Drive a run whose first route's only location does not load, and whose script then reports
 * loading after all, which the settled load ignores; then a mutation of its document, which holds
 * no pins to keep first.
 *
 * @param run The run.
 * @returns Once driven.
 */
const exhausted = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a"), routeOf("b")], "a")));
  lastScript(run)?.fire("error", {});
  lastScript(run)?.fire("load", {});

  for (const mutated of run.mutations) {
    mutated();
  }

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
  dispatch(
    run.on,
    "message",
    fromIsland(run, loadOf([fallingBackOf("a", { kind: "seconds", seconds: 5 })], "a")),
  );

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
  dispatch(
    run.on,
    "message",
    fromIsland(run, loadOf([fallingBackOf("a", { kind: "seconds", seconds: 1e9 })], "a")),
  );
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
  dispatch(run.on, "message", fromIsland(run, loadOf([fallingBackOf("a", { kind: "none" })], "a")));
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
 * Drive a run whose PCI's script, once the frame has posted a height, gives the body's position an
 * `!important` of its own, which outranks the pins: the root's display and minimum height read as
 * their pins, the latter as an engine that resolves `auto` reads it, and its zoom as an engine
 * might spell its `1`, `100%`, which the pin's own value moves; then the body's position as the
 * script left it, at the next observation and at one after.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const unpinnedLater = async (run: Run): Promise<void> => {
  const observe = (entries: readonly object[]): void => {
    for (const observer of run.observers) {
      observer(entries);
    }
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.computed.set("root:display", "block");
  run.computed.set("root:min-height", "0px");
  run.computed.set("root:zoom", "100%");
  observe([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
  run.outranked.set("body:position", "fixed");
  observe([{ borderBoxSize: [{ blockSize: 0, inlineSize: 600 }] }]);
  observe([{ borderBoxSize: [{ blockSize: 0, inlineSize: 600 }] }]);
  await setImmediate();
};

/**
 * Drive a run whose body's content overflows it once the frame has posted, its height still the
 * pin's, then outranked, as a shadow root's `:host` rule or a replaced body's own attribute does,
 * at 200 px: each at an observation.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const bodyOutranked = async (run: Run): Promise<void> => {
  const observe = (blockSize: number): void => {
    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize, inlineSize: 600 }] }]);
    }
  };

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  observe(300);
  run.overflows.add("body");
  observe(1216);
  run.outranked.set("body:height", "200px");
  observe(216);
  await setImmediate();
};

/**
 * Drive a run whose root's height runs a transition that outranks the boot's own `transition:
 * none`, as its own style attribute's `transition: all 1s !important` does, its content
 * overflowing it: at an observation.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const rootTweened = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.tweens.add("root:height");
  run.overflows.add("root");

  for (const observer of run.observers) {
    observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
  }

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
  run.boxes.set("root", { height: 636, top: 0 });
  dispatch(run.on, "resize", {});
  observe(636);
  run.boxes.set("root", { height: 336, top: 0 });

  for (const mutated of run.mutations) {
    mutated();
  }

  run.viewport.height = 648;
  run.boxes.set("root", { height: 340, top: 0 });
  dispatch(run.on, "resize", {});

  for (const mutated of run.mutations) {
    mutated();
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
  run.boxes.set("root", { height: 636, top: 0 });
  dispatch(run.on, "resize", {});
  observe(636);
  run.boxes.set("root", { height: 637.5, top: 0 });

  for (const mutated of run.mutations) {
    mutated();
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
  run.boxes.set("root", { height: 636, top: 0 });
  dispatch(run.on, "resize", {});
  observe(636);
  run.boxes.set("root", { height: 637.5, top: 0 });

  for (const mutated of run.mutations) {
    mutated();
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
 * beside a transition of every property, stepped toward each post in halves, 8 posts for 3).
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
  run.boxes.set("root", { height: 636, top: 0 });
  dispatch(run.on, "resize", {});
  observe(636);
  run.animations.push(runningOn("height"));
  run.boxes.set("root", { height: 637.5, top: 0 });

  for (const mutated of run.mutations) {
    mutated();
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
  run.boxes.set("root", { height: 636, top: 0 });
  dispatch(run.on, "resize", {});
  observe(636);
  run.boxes.set("root", { height: 636.5, top: 0 });

  for (const mutated of run.mutations) {
    mutated();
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
  run.boxes.set("root", { height: 636, top: 0 });
  run.framing.held = true;
  dispatch(run.on, "resize", {});
  run.boxes.set("root", { height: 336, top: 0 });

  for (const mutated of run.mutations) {
    mutated();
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
  run.boxes.set("root", { height: 620, top: 0 });
  dispatch(run.on, "resize", {});

  for (const mutated of run.mutations) {
    mutated();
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
    run.boxes.set("root", { height: root, top: 0 });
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
  run.boxes.set("root", { height: 409, top: 0 });
  observe(409);
  run.viewport.height = 414;
  run.boxes.set("root", { height: 541, top: 0 });
  dispatch(run.on, "resize", {});
  observe(541);
  land(409, 150);
  run.viewport.height = 546;
  run.boxes.set("root", { height: 667, top: 0 });
  dispatch(run.on, "resize", {});
  observe(667);
  land(541, 414);
  land(1213, 546);
  run.viewport.height = 993;
  run.boxes.set("root", { height: 990.5, top: 0 });
  dispatch(run.on, "resize", {});
  observe(990.5);
  run.viewport.height = 989;
  run.boxes.set("root", { height: 988.5, top: 0 });
  dispatch(run.on, "resize", {});
  observe(988.5);
  land(984, 1218);
  run.viewport.height = 994;
  run.boxes.set("root", { height: 991, top: 0 });
  dispatch(run.on, "resize", {});
  observe(991);
  land(989, 989);
  run.viewport.height = 997;
  run.boxes.set("root", { height: 992.5, top: 0 });
  dispatch(run.on, "resize", {});
  observe(992.5);
  land(988, 994);
  run.viewport.height = 993;
  run.boxes.set("root", { height: 990.5, top: 0 });
  dispatch(run.on, "resize", {});
  observe(990.5);
  land(988, 997);
  run.viewport.height = 1000;
  run.boxes.set("root", { height: 1044, top: 0 });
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
  run.boxes.set("root", { height: 877, top: 0 });
  observe(877);
  land(877, 150);
  run.viewport.height = 877;
  run.boxes.set("root", { height: 477, top: 0 });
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
  run.boxes.set("root", { height: 1177, top: 0 });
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
  run.boxes.set("root", { height: 434, top: 0 });
  observe(434);
  run.viewport.height = 439;
  land(434, 150);
  stood(439);
  stood(443);
  stood(439);
  run.viewport.height = 443;
  run.boxes.set("root", { height: 734, top: 0 });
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
  run.boxes.set("root", { height: 700, top: 0 });

  for (const mutated of run.mutations) {
    mutated();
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
    run.boxes.set("root", { height: 632.5, top: 0 });
    dispatch(run.on, "resize", {});
    observe(632.5);
    run.viewport.height = 634;
    run.boxes.set("root", { height: 633 - drop, top: 0 });

    for (const mutated of run.mutations) {
      mutated();
    }

    dispatch(run.on, "resize", {});
    observe(633 - drop);
    run.viewport.height = 633 + 1 / 64;
    run.boxes.set("root", { height: 632.5 - drop, top: 0 });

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
  run.boxes.set("root", { height: 636, top: 0 });
  dispatch(run.on, "resize", {});
  run.boxes.set("root", { height: 637.5, top: 0 });
  observe(637.5);

  for (const mutated of run.mutations) {
    mutated();
  }

  run.viewport.height = 648;
  run.boxes.set("root", { height: 643, top: 0 });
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
  run.boxes.set("root", { height: 631, top: 0 });

  for (const mutated of run.mutations) {
    mutated();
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
  run.boxes.set("root", { height: 636, top: 0 });

  for (const mutated of run.mutations) {
    mutated();
  }

  observe(336);
  await setImmediate();
};

/**
 * Drive a run whose body pulses its background for ever, beside an animation with no keyframe
 * effect, while its height a declaration outranks holds it at 200 px over what overflows it: at
 * an observation.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const bodyPulsed = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.running.push(run.animationOf(["backgroundColor"], stubPromise().settled, "running"), {
    effect: null,
    finished: stubPromise().settled,
    playState: "running",
  });
  run.overflows.add("body");
  run.outranked.set("body:height", "200px");

  for (const observer of run.observers) {
    observer([{ borderBoxSize: [{ blockSize: 216, inlineSize: 600 }] }]);
  }

  ranOut(run);
  await setImmediate();
};

/**
 * Drive a run whose body runs a transition of its height as the frame observes it, then, as that
 * one ends, a paused one of its top margin, which ends too: the pins are checked only once both
 * have.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const bodyAnimated = async (run: Run): Promise<void> => {
  const first = stubPromise();
  const second = stubPromise();

  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.running.push(
    run.transitionOf("height", first.settled, "running"),
    run.animationOf(["height"], Promise.resolve(null), "finished"),
  );

  for (const observer of run.observers) {
    observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
  }

  ranOut(run);
  run.running.splice(0, 1, run.transitionOf("margin-top", second.settled, "paused"));
  first.settle();
  await setImmediate();
  run.running.splice(0, 1);
  second.settle();
  await setImmediate();
};

/**
 * Drive a run whose body a declaration holds at 5000 px, taller than the 300 px it holds, which no
 * overflow tells, beside a script element laid out at no size: at an observation.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const bodyTaller = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.boxes.set("body", { height: 5000, top: 8 });
  run.held.push({ bottom: 308, height: 300, width: 600 }, { bottom: 0, height: 0, width: 0 });
  run.outranked.set("body:height", "5000px");

  for (const observer of run.observers) {
    observer([{ borderBoxSize: [{ blockSize: 5016, inlineSize: 600 }] }]);
  }

  await setImmediate();
};

/**
 * Drive a run whose root's height a declaration outranks once the frame has posted, at the height
 * it stands at, so its box does not change and no observation comes, while the content the PCI
 * draws then overflows it: twice a mutation of the document, the second before the check the
 * first set has run, and the timers run.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const rootHeldQuiet = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));

  for (const observer of run.observers) {
    observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
  }

  run.outranked.set("root:height", "300px");
  run.overflows.add("root");

  for (const _ of [0, 1]) {
    for (const report of run.mutations) {
      report();
    }
  }

  ranOut(run);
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
 * Drive a run whose root and body read `min-height` as `0px`, as Chrome reads their pin's `auto`,
 * at an observation.
 *
 * @param run The run, its script evaluated.
 * @returns Once the run has been driven.
 */
const zeroMinimum = async (run: Run): Promise<void> => {
  dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
  run.computed.set("root:min-height", "0px");
  run.computed.set("body:min-height", "0px");

  for (const observer of run.observers) {
    observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
  }

  await setImmediate();
};

/**
 * Every run the coverage test drives: a frame with no nonce, which does nothing, each life above, a
 * change in a host's tween's pause, a page whose policy refuses the boot's inline pins, a page
 * whose root's height a declaration outranks, its content overflowing it, a body whose content
 * overflows it at the pin's height and then at a height that outranks it, a root held at its height
 * by one that outranks it while the content it holds grows, which no observation tells, a PCI's
 * script that outranks a pin once the frame has posted, content that toggles at each of the frame's
 * looks, and a host that moves the frame back and forth every frame, each in a context of its own.
 */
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

const lives: readonly {
  readonly drive: (run: Run) => Promise<void>;
  readonly hash: string;
  readonly name: string;
  readonly outranked: string;
  readonly styled: boolean;
}[] = [
  { drive: async () => {}, hash: "", name: "no nonce", outranked: "", styled: true },
  { drive: wholeLife, hash: `#${nonce}`, name: "its whole life", outranked: "", styled: true },
  { drive: fallenBack, hash: `#${nonce}`, name: "a fallback", outranked: "", styled: true },
  { drive: exhausted, hash: `#${nonce}`, name: "a route exhausted", outranked: "", styled: true },
  { drive: timedOut, hash: `#${nonce}`, name: "a wait run out", outranked: "", styled: true },
  {
    drive: missingDependency,
    hash: `#${nonce}`,
    name: "a missing dependency",
    outranked: "",
    styled: true,
  },
  { drive: missingEntry, hash: `#${nonce}`, name: "a missing entry", outranked: "", styled: true },
  {
    drive: brokenLoad,
    hash: `#${nonce}`,
    name: "its own code throwing as it loads",
    outranked: "",
    styled: true,
  },
  {
    drive: strayAfter,
    hash: `#${nonce}`,
    name: "errors after it registers",
    outranked: "",
    styled: true,
  },
  {
    drive: strayBefore,
    hash: `#${nonce}`,
    name: "an error before it answers",
    outranked: "",
    styled: true,
  },
  {
    drive: refusedInstance,
    hash: `#${nonce}`,
    name: "a factory refusing",
    outranked: "",
    styled: true,
  },
  {
    drive: thrownEarly,
    hash: `#${nonce}`,
    name: "errors before the PCI runs",
    outranked: "",
    styled: true,
  },
  {
    drive: factoryThrew,
    hash: `#${nonce}`,
    name: "a factory that throws",
    outranked: "",
    styled: true,
  },
  {
    drive: caughtRequire,
    hash: `#${nonce}`,
    name: "a require's throw caught",
    outranked: "",
    styled: true,
  },
  { drive: staleLoad, hash: `#${nonce}`, name: "a stale load", outranked: "", styled: true },
  { drive: noInteraction, hash: `#${nonce}`, name: "no interaction", outranked: "", styled: true },
  {
    drive: releasedLife,
    hash: `#${nonce}`,
    name: "a drag let go outside the frame",
    outranked: "",
    styled: true,
  },
  {
    drive: async () => {},
    hash: `#${nonce}`,
    name: "a policy refusing the pins",
    outranked: "",
    styled: false,
  },
  {
    drive: async () => {},
    hash: `#${nonce}`,
    name: "a declaration outranking the pins' height",
    outranked: "150px",
    styled: true,
  },
  {
    drive: probedLife,
    hash: `#${nonce}`,
    name: "probes' echoes",
    outranked: "",
    styled: true,
  },
  {
    drive: tweenPaused,
    hash: `#${nonce}`,
    name: "a change in a host's tween's pause",
    outranked: "",
    styled: true,
  },
  {
    drive: bodyOutranked,
    hash: `#${nonce}`,
    name: "the body's height outranked",
    outranked: "",
    styled: true,
  },
  {
    drive: shrinkingLife(0),
    hash: `#${nonce}`,
    name: "content that shrinks as the frame grows",
    outranked: "",
    styled: true,
  },
  {
    drive: shrinkingLife(-300),
    hash: `#${nonce}`,
    name: "content that shrinks as the frame grows, stepping down at its fixed point",
    outranked: "",
    styled: true,
  },
  {
    drive: shrinkingLife(80),
    hash: `#${nonce}`,
    name: "content that shrinks as the frame grows, rising at its fixed point",
    outranked: "",
    styled: true,
  },
  {
    drive: hostMovedLife,
    hash: `#${nonce}`,
    name: "a host's own moves beside a contracting slope",
    outranked: "",
    styled: true,
  },
  {
    drive: rootTweened,
    hash: `#${nonce}`,
    name: "the root's height tweened past the boot's own transition",
    outranked: "",
    styled: true,
  },
  {
    drive: bodyAnimated,
    hash: `#${nonce}`,
    name: "the body animated as the frame observes it",
    outranked: "",
    styled: true,
  },
  {
    drive: jitteredDropLife,
    hash: `#${nonce}`,
    name: "a host moving the frame back to near where it stood, the content less",
    outranked: "",
    styled: true,
  },
  {
    drive: stillMutationLife,
    hash: `#${nonce}`,
    name: "a mutation moving no layout as a host moves the frame",
    outranked: "",
    styled: true,
  },
  {
    drive: animatedTickLife,
    hash: `#${nonce}`,
    name: "a tick after an observation the frame's resize did not read",
    outranked: "",
    styled: true,
  },
  {
    drive: stillMoveLife,
    hash: `#${nonce}`,
    name: "a change in a host's move with no slope kept",
    outranked: "",
    styled: true,
  },
  {
    drive: revisitedBy(100, false),
    hash: `#${nonce}`,
    name: "a change read at a host's move back to a viewport read since the post",
    outranked: "",
    styled: true,
  },
  {
    drive: revisitedBy(1.5, false),
    hash: `#${nonce}`,
    name: "a step and a half read at a host's move back to a viewport read since the post",
    outranked: "",
    styled: true,
  },
  {
    drive: revisitedBy(0.5, false),
    hash: `#${nonce}`,
    name: "half a step read at a host's move back to a viewport read since the post",
    outranked: "",
    styled: true,
  },
  {
    drive: revisitedBy(100, true),
    hash: `#${nonce}`,
    name: "a change read at a host's move back as a transition runs",
    outranked: "",
    styled: true,
  },
  {
    drive: jitteredSplashLife,
    hash: `#${nonce}`,
    name: "a splash replaced under a host that jitters every rendering",
    outranked: "",
    styled: true,
  },
  {
    drive: pastJitterLife,
    hash: `#${nonce}`,
    name: "a change found at a viewport read since the post, under a host past its post",
    outranked: "",
    styled: true,
  },
  {
    drive: twoViewportLife,
    hash: `#${nonce}`,
    name: "a change at a viewport read since the post, under a host 5 and 9 px past its post",
    outranked: "",
    styled: true,
  },
  {
    drive: overflowedEchoLife,
    hash: `#${nonce}`,
    name: "an echo past its post that still overflows, under a host 5 and 9 px past each post",
    outranked: "",
    styled: true,
  },
  {
    drive: thresholdTickLife,
    hash: `#${nonce}`,
    name: "a tick beside a threshold the host's move crossed",
    outranked: "",
    styled: true,
  },
  {
    drive: resizeMutationLife,
    hash: `#${nonce}`,
    name: "a resize listener's mutation as a host moves the frame",
    outranked: "",
    styled: true,
  },
  {
    drive: steppedOffLife,
    hash: `#${nonce}`,
    name: "a mutation a step and a half off the line in a host's move",
    outranked: "",
    styled: true,
  },
  {
    drive: unanchoredLife,
    hash: `#${nonce}`,
    name: "a mutation off the line at a viewport the frame has not read",
    outranked: "",
    styled: true,
  },
  {
    drive: transitionedOffLife,
    hash: `#${nonce}`,
    name: "a mutation off the line as a transition runs, in a host's move",
    outranked: "",
    styled: true,
  },
  {
    drive: nudgedLife,
    hash: `#${nonce}`,
    name: "a mutation half a step off the line in a host's move",
    outranked: "",
    styled: true,
  },
  {
    drive: revertedLife,
    hash: `#${nonce}`,
    name: "a mutation off the line, back on it at the host's move",
    outranked: "",
    styled: true,
  },
  {
    drive: mutatedMoveLife,
    hash: `#${nonce}`,
    name: "a mutation landing in a host's move",
    outranked: "",
    styled: true,
  },
  {
    drive: jitteredBackLife,
    hash: `#${nonce}`,
    name: "a host moving the frame to a viewport seen since the post",
    outranked: "",
    styled: true,
  },
  {
    drive: steppedLife,
    hash: `#${nonce}`,
    name: "a step above the last post at a resolution of 0.8",
    outranked: "",
    styled: true,
  },
  {
    drive: fellLife,
    hash: `#${nonce}`,
    name: "content falling as fast as the viewport",
    outranked: "",
    styled: true,
  },
  {
    drive: bodyPulsed,
    hash: `#${nonce}`,
    name: "the body pulsing for ever beside its height outranked",
    outranked: "",
    styled: true,
  },
  {
    drive: bodyTaller,
    hash: `#${nonce}`,
    name: "the body's height outranked above its content",
    outranked: "",
    styled: true,
  },
  {
    drive: rootHeldQuiet,
    hash: `#${nonce}`,
    name: "the root's height outranked with no observation",
    outranked: "",
    styled: true,
  },
  {
    drive: unpinnedLater,
    hash: `#${nonce}`,
    name: "a PCI's script outranking a pin",
    outranked: "",
    styled: true,
  },
  {
    drive: toggledLife,
    hash: `#${nonce}`,
    name: "content toggled at each look",
    outranked: "",
    styled: true,
  },
  {
    drive: jitteredLife,
    hash: `#${nonce}`,
    name: "a host moving the frame back and forth",
    outranked: "",
    styled: true,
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
          const run = ran(script, life.hash, life.styled, life.outranked);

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
    const run = ran(script, `#${nonce}`, true, "");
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
    const run = ran(scriptOf(page.html), `#${nonce}`, true, "");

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
    const unsigned = page.html.replace(`(${JSON.stringify(page.digest)},`, () => '("",');
    const run = ran(scriptOf(page.html), `#${nonce}`, true, "");

    assert.include(
      page.html,
      `(${JSON.stringify(page.digest)},`,
      "the page writes it as the boot's first argument",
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
      const run = ran(scriptOf(page.html), `#${nonce}`, true, "");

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
      const run = ran(scriptOf(page.html), `#${nonce}`, true, "");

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
    const run = ran(scriptOf(page.html), `#${nonce}`, true, "");

    await caughtRequire(run);
    assert.deepStrictEqual(
      run.posted.map(postedAs),
      ["booted", "registered"],
      "a module whose factory catches the throw of a module it requires registers, and nothing fails",
    );
  });

  it("names a script's uncaught error though a PCI's own listener at the window, in capture, stops it at once", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`, true, "");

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
          const run = ran(script, life.hash, life.styled, life.outranked);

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
    ["a change in a host's tween's pause", 0],
    ["content that shrinks as the frame grows", 0],
    ["content that shrinks as the frame grows, stepping down at its fixed point", 0],
    ["content that shrinks as the frame grows, rising at its fixed point", 0],
    ["a host's own moves beside a contracting slope", 0],
    ["the root's height tweened past the boot's own transition", 0],
    ["the body animated as the frame observes it", 0],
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
  ]);

  it("answers each load it takes once: one registered or failed before the island instantiates", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const answers = await Effect.runPromise(
      Effect.forEach(lives, (life) =>
        Effect.promise(async () => {
          const run = ran(script, life.hash, life.styled, life.outranked);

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

  it("posts what its whole life posts, each failure by its closed cause", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const posts = await Effect.runPromise(
      Effect.forEach(lives, (life) =>
        Effect.promise(async () => {
          const run = ran(script, life.hash, life.styled, life.outranked);

          await life.drive(run);

          return `${life.name}: ${run.posted.map(postedAs).join(", ")}`;
        }),
      ),
    );

    assert.deepStrictEqual(posts, [
      "no nonce: ",
      'its whole life: booted, touched, registered, failed {"cause":"no-instance","typeIdentifier":"urn:qti-pie:test:unregistered"}, ready, changed, changed, changed, changed, changed, done, height 216, height 240, height 258, height 343, height 360, height 375, height 425, height 500, height 520, height 520, height 520, height 530, height 600, height 610, height 900, height 888, height 1100, height 1300, height 1500, height 1540, height 1540, height 1600, height 1620, height 2050, height 2125, height 2350, height 2238, height 3762, height 3116, height 3150, height 3149, height 3148, height 3150, height 4534, height 5183, height 4600, height 8530, height 5400, height 5398, height 6602, height 6120, height 6300, height 6299, height 6298, height 6300, height 6299, height 6300, height 6299, height 7200, height 8000, height 8100, height 8099, height 8098, height 8100, height 300, height 500, height 600, height 599, height 598, height 600, height 300, height 800, height 900, height 300, height 3000, height 3100, height 3200, height 3700, height 4200, height 4534, height 4600, height 4650, height 300, height 9000, height 9100, height 9099, height 9098, height 9099, height 9098, height 9100, height 300, height 372, height 444, height 443, height 442, height 444, height 443, height 442, height 300, height 300, height 300, height 299, height 300, height 299, height 300, completed',
      "a fallback: booted, registered, completed",
      'a route exhausted: booted, failed {"cause":"route","locations":[{"cause":"load","module":"a","url":"modules/a.js"}]}',
      'a wait run out: booted, failed {"cause":"route","locations":[{"cause":"timeout","module":"a","url":"modules/a.js","waitSeconds":5},{"cause":"undefined-module","module":"a","url":"modules/fallback.js"}]}',
      'a missing dependency: booted, failed {"cause":"dependency","from":"a","module":"missing"}',
      'a missing entry: booted, failed {"cause":"undefined-entry","module":"x"}',
      'its own code throwing as it loads: booted, failed {"cause":"rejected","message":"append refused"}',
      "errors after it registers: booted, registered",
      'an error before it answers: booted, failed {"cause":"threw","column":3,"line":9,"message":"thrown in a timer while b loads","url":"https://frame.example/modules/thrower.js"}',
      'a factory refusing: booted, registered, failed {"cause":"threw","column":1,"line":2,"message":"refused by its factory","url":"https://frame.example/modules/a.js"}',
      'errors before the PCI runs: booted, failed {"cause":"route","locations":[{"cause":"masked","module":"a","url":"modules/a.js"},{"cause":"threw","column":7,"line":3,"message":"thrown while loading","url":"https://frame.example/modules/fallback.js","module":"a"}]}',
      'a factory that throws: booted, failed {"cause":"threw","column":1,"line":1,"message":"Uncaught Error: thrown in its factory","url":"https://frame.example/module.js"}',
      "a require's throw caught: booted, registered",
      'a stale load: booted, failed {"cause":"stale","digest":"another"}, failed {"cause":"stale"}',
      'no interaction: booted, registered, failed {"cause":"no-instance","typeIdentifier":"urn:qti-pie:test:none"}',
      "a drag let go outside the frame: booted",
      'a policy refusing the pins: failed {"cause":"pins"}',
      'a declaration outranking the pins\' height: failed {"cause":"unpinned","element":"root","property":"height"}',
      "probes' echoes: booted, height 372, height 444, height 443, height 444, height 443, height 444, height 443, height 600, height 620, height 1260, height 1259, height 1260, height 500",
      "a change in a host's tween's pause: booted, height 541, height 722, height 1264, height 885",
      'the body\'s height outranked: booted, height 300, failed {"cause":"unpinned","element":"body","property":"height"}',
      "content that shrinks as the frame grows: booted, height 670, height 485, height 547, height 547",
      "content that shrinks as the frame grows, stepping down at its fixed point: booted, height 670, height 485, height 547, height 670, height 185",
      "content that shrinks as the frame grows, rising at its fixed point: booted, height 670, height 485, height 547, height 927, height 437",
      "a host's own moves beside a contracting slope: booted, height 450, height 525, height 600, height 600, height 640",
      "the root's height tweened past the boot's own transition: booted, height 300",
      "the body animated as the frame observes it: booted, height 300",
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
      'the body pulsing for ever beside its height outranked: booted, failed {"cause":"unpinned","element":"body","property":"height"}',
      'the body\'s height outranked above its content: booted, failed {"cause":"unpinned","element":"body","property":"height"}',
      'the root\'s height outranked with no observation: booted, height 300, failed {"cause":"unpinned","element":"root","property":"height"}',
      'a PCI\'s script outranking a pin: booted, height 300, failed {"cause":"unpinned","element":"body","property":"position"}',
      "content toggled at each look: booted, height 300, height 320",
      "a host moving the frame back and forth: booted, height 300",
    ]);
  });

  it("moves its own height to see whether its pin holds only where the content overflows the root or the body, so a life with none moves it never", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const counted = async (drive: (run: Run) => Promise<void>): Promise<number> => {
      const run = ran(script, `#${nonce}`, true, "");

      await drive(run);

      return run.probes.count;
    };

    assert.deepStrictEqual(
      {
        overflowing: await counted(bodyOutranked),
        tween: await counted(tweenPaused),
        zero: await counted(zeroMinimum),
      },
      { overflowing: 2, tween: 0, zero: 0 },
      "each observation reads the pins' computed values, and tries by its effect only a pin that reads otherwise than its text, `0px` for `auto` reading as the pin's, as Chrome reads `min-height` on the root and the body, so it moves nothing there; the height, whose resolved value is its used one, is read by moving it, which lays the document out once more, and only where an element's content overflows it, the only place an outranked height hides any: through a host's tween's posts and its pause, never; beside a body that overflows, at each of its two observations, the pin holding at the first and outranked at the second",
    );
  });

  it("has another value for every pin it probes by effect: COLD's note on FP's overscroll-behavior-x", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const sheet = script.slice(
      script.indexOf("@layer{html{"),
      script.indexOf("}}", script.indexOf("@layer{html{")),
    );
    const pinned = new Set(
      sheet
        .replaceAll("{", ";")
        .replaceAll("}", ";")
        .split(";")
        .filter((declaration) => declaration.includes(":"))
        .map((declaration) => declaration.slice(0, declaration.indexOf(":")).trim())
        .filter((property) => property !== "" && !["height", "margin"].includes(property)),
    );
    const table = script.slice(
      script.indexOf("const others = {") + "const others = {".length,
      script.indexOf("}", script.indexOf("const others = {")),
    );
    const others = new Set(
      table
        .split(",")
        .filter((entry) => entry.includes(":"))
        .map((entry) => entry.slice(0, entry.indexOf(":")).trim().replaceAll('"', "")),
    );

    assert.deepStrictEqual(
      [...pinned].filter((property) => !others.has(property)),
      [],
      "each pinned property but the height, which moves by the element's own height, and the margins, by 1px, has another value the boot sets for a moment (`others`); one without would be set to nothing, and its pin read as outranked wherever its computed value reads otherwise than the pin's text, failing every PCI on the page",
    );
  });

  it("probes no pin while the body runs an animation, and probes them once it has ended: CLEAN i10r's fade", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`, true, "");
    const fade = stubPromise();

    dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
    run.overflows.add("body");
    run.running.push(run.transitionOf("background-color", fade.settled, "running"));

    for (const observer of run.observers) {
      observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
    }

    ranOut(run);

    const during = run.probes.count;

    run.running.splice(0);
    fade.settle();
    await setImmediate();
    ranOut(run);

    assert.deepStrictEqual(
      { after: run.probes.count > 0, during },
      { after: true, during: 0 },
      "a probe sets the body's height with `transition: none`, which cancels a transition of the body's own running then, a 2 s background fade jumping to its end (CLEAN i10r): an observation while the body animates posts its height and leaves the pins to a check once the animation has ended, and that check probes them",
    );
  });

  it("checks the pins while the root or the body runs an animation, an infinite one too, whatever it animates, and waits only for a transition: RED i10r4's B8 and CLEAN i10r4's X7", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const failedBeside = async (made: (run: Run) => object): Promise<boolean> => {
      const run = ran(scriptOf(page.html), `#${nonce}`, true, "");

      dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
      run.running.push(made(run));
      run.overflows.add("body");
      run.outranked.set("body:height", "200px");

      for (const observer of run.observers) {
        observer([{ borderBoxSize: [{ blockSize: 216, inlineSize: 600 }] }]);
      }

      ranOut(run);
      await setImmediate();

      return run.posted.some(({ kind }) => kind === "failed");
    };

    assert.deepStrictEqual(
      {
        background: await failedBeside((run) =>
          run.animationOf(["backgroundColor"], stubPromise().settled, "running"),
        ),
        height: await failedBeside((run) =>
          run.animationOf(["height"], stubPromise().settled, "running"),
        ),
        outline: await failedBeside((run) =>
          run.animationOf(["outlineWidth"], stubPromise().settled, "paused"),
        ),
        transition: await failedBeside((run) =>
          run.transitionOf("background-color", stubPromise().settled, "running"),
        ),
      },
      { background: true, height: true, outline: true, transition: false },
      "a body held at 200 px over its content by its own `!important` height, beside an infinite animation of its background, its height or its outline, running or paused, fails by name at once: an animation's values sit below every `!important` author declaration, the probe's layer among them, so none can move what the probe reads. Beside a transition, which outranks the probe and which the probe's `transition: none` would cancel, the check waits for its end. Waiting for every animation, the check never ran beside an infinite pulse, and the height went unnamed (RED i10r4's B8: Q16 and Q19 in Chrome, 216 px for 1200; CLEAN i10r4's X7 and X8)",
    );
  });

  it("cancels a transition its own probe starts, where a page's `!important` transition outranks the probe's `transition: none`: RED i10r4's Z3", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`, true, "");

    await rootTweened(run);

    assert.deepStrictEqual(
      { failed: run.posted.some(({ kind }) => kind === "failed"), running: [...run.tweening] },
      { failed: false, running: [] },
      "the root's own `transition: all 1s !important` outranks the probe's `transition: none`, so the probe's move of its height starts a transition: the boot cancels it and makes no read, so no tween of its own is left running on the page's root and no verdict comes from one. Left running, the root's height ran a second's tween to the probed height and back at each probe (RED i10r's Q15)",
    );
  });

  it("checks the pins a mutation calls for only once the transitions running then have ended: CLEAN i10r4's deferral on the mutation path", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`, true, "");
    const fade = stubPromise();

    dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
    run.running.push(run.transitionOf("background-color", fade.settled, "running"));
    run.overflows.add("body");
    run.outranked.set("body:height", "200px");

    for (const mutated of run.mutations) {
      mutated();
    }

    ranOut(run);
    await setImmediate();

    const during = {
      failed: run.posted.some(({ kind }) => kind === "failed"),
      probes: run.probes.count,
    };

    run.running.splice(0);
    fade.settle();
    await setImmediate();

    assert.deepStrictEqual(
      { after: run.posted.some(({ kind }) => kind === "failed"), during },
      { after: true, during: { failed: false, probes: 0 } },
      "a mutation of the document calls for a check of the pins (`checkedSoon`), and the body runs a transition then: the check waits for the transition's end, an event, probing nothing meanwhile, and then names the body's outranked height. Checked at once, the probe's `transition: none` cut the page's own transition short",
    );
  });

  it("takes its height pin to hold only where the element reads the probed height, to a layout unit: RED i10r's X1 and X2", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    const failedWhere = async (
      read: (probed: number) => number,
      height: string,
    ): Promise<boolean> => {
      const run = ran(script, `#${nonce}`, true, "");

      run.computed.set("body:height", height);

      dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
      run.overflows.add("body");
      run.reads.set("body:height", read);

      for (const observer of run.observers) {
        observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
      }

      await setImmediate();

      return run.posted.some(({ kind }) => kind === "failed");
    };

    assert.deepStrictEqual(
      {
        partway: await failedWhere((probed) => probed - 70, ""),
        serialized: await failedWhere(
          (probed) => Math.trunc((Math.floor(probed * 64) / 64) * 1000) / 1000,
          "411.078px",
        ),
        snapped: await failedWhere((probed) => probed - 1 / 128, ""),
        stopped: await failedWhere((probed) => Math.min(probed, 60), ""),
      },
      { partway: true, serialized: false, snapped: false, stopped: true },
      "the boot moves the body's height 100 px and reads it back: read 30 px moved, held there by what outranks the pin, it fails by name; read 1/128 px short, as a layout's grid takes it, the pin holds. A verdict of any move held the first, and one of the whole move failed the second. A height of 411.078125 px reads `411.078px`, as Chrome serializes a computed length to six significant digits: moved to that reading plus 100, it lays out at 511.0625 and reads `511.062px`, 0.016 px off, past a layout unit, and the pin read as outranked (TR1 in Chrome 158); moved to a whole number of pixels, 511, it reads exactly that. Stopped 40 px short of the move, as a maximum that outranks the pin stops it, it fails by name: a tolerance of a few dozen pixels held it, and so did a move of a pixel, which such a maximum lets through (RED i10r4's Z1 and Z5)",
    );
  });

  it("takes its height pin to hold at every height of a frame drawn below a resolution of 1, as Chrome lays out and serializes it there, and to fail where a declaration stops it short by a device pixel: mastery-track-player #15", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = scriptOf(page.html);
    /**
     * A length as Chrome reads it back at a resolution: laid out to a layout unit of a device
     * pixel, cut down, and serialized to six significant digits.
     */
    const asChrome =
      (resolution: number, short: number) =>
      (probed: number): number =>
        Number((Math.floor((probed - short) * resolution * 64) / 64 / resolution).toPrecision(6));
    const failedAt = async (
      resolution: number,
      height: number,
      short: number,
    ): Promise<boolean> => {
      const run = ran(script, `#${nonce}`, true, "");

      run.viewport.resolution = resolution;
      run.computed.set("body:height", `${String(height)}px`);
      dispatch(run.on, "message", fromIsland(run, loadOf([routeOf("a")], "a")));
      run.overflows.add("body");
      run.reads.set("body:height", asChrome(resolution, short));

      for (const observer of run.observers) {
        observer([{ borderBoxSize: [{ blockSize: 300, inlineSize: 600 }] }]);
      }

      await setImmediate();

      return run.posted.some(({ kind }) => kind === "failed");
    };
    const resolutions = [1, 0.95, 0.8, 2 / 3, 0.55, 0.5, 0.3, 0.2, 0.125];
    const heights = [
      ...Array.from({ length: 20 }, (_, step) => 160 + step),
      911,
      1169,
      9901,
      9911,
      10169,
      99911,
    ];
    const refused = async (short: (resolution: number) => number) => {
      const found: string[] = [];

      for (const resolution of resolutions) {
        for (const height of heights) {
          if (await failedAt(resolution, height, short(resolution))) {
            found.push(`${String(resolution)}: ${String(height)}`);
          }
        }
      }

      return found;
    };

    assert.deepStrictEqual(
      {
        held: await refused(() => 0),
        stoppedByADevicePixel: (await refused((resolution) => Math.max(1, 1 / resolution))).length,
      },
      { held: [], stoppedByADevicePixel: resolutions.length * heights.length },
      "the boot moves the body's height to a whole number of pixels and reads it back as Chrome does in a frame at each resolution, the player's zoom times the device's pixel ratio: laid out to a layout unit of a device pixel, cut down, and serialized to six significant digits, so at 0.2, Chrome's least zoom of 25% under the player's 80%, 10001 px reads `10000.9px`. At 0.8 a height of 269 reads `268.984px`, 0.016 px off, and the pin, taken to hold only within 1/64 px, was read as outranked at one height in five, so number entry and shade parts showed only that the question can't be shown (mastery-track-player #15). Every height holds at every resolution; held short of the move by a device pixel, or by a pixel where that is less, it fails by name at each",
    );
  });

  it("keeps the page's pins first among the document's style sheets, before one a PCI puts ahead of them and back in where a PCI removed them", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const settled = (change: (run: Run) => void) => {
      const run = ran(scriptOf(page.html), `#${nonce}`, true, "");

      change(run);

      for (const mutated of run.mutations) {
        mutated();
      }

      return { first: run.sheets[0]?.ownerNode === run.pins, sheets: run.sheets.length };
    };

    assert.deepStrictEqual(
      {
        emptied: settled((run) => {
          run.sheets.splice(0);
        }),
        linked: settled((run) => {
          const link = run.owner();

          run.sheets.unshift({ ownerNode: link, place: "in the head" });
          run.pending.add(link);
        }),
        prepended: settled((run) => {
          run.sheets.unshift({ ownerNode: run.owner(), place: "in the head" });
        }),
        removed: settled((run) => {
          run.sheets.push({ ownerNode: run.owner(), place: "in the head" });
          run.sheets.shift();
        }),
        rooted: settled((run) => {
          run.sheets.unshift({ ownerNode: run.owner(), place: "before the head" });
        }),
      },
      {
        emptied: { first: true, sheets: 1 },
        linked: { first: true, sheets: 2 },
        prepended: { first: true, sheets: 2 },
        removed: { first: true, sheets: 2 },
        rooted: { first: true, sheets: 2 },
      },
      "a style sheet put before the pins, first in the head or in the root ahead of the head, or a stylesheet link whose sheet has not loaded, and so is not yet among the document's sheets, whose layer would come first, and a removal of the pins, with another sheet left and with none, are each undone at the mutation: the pins are put back before the document's first style or link, wherever it stands, or first in the head",
    );
  });

  it("lets a PCI whose own observer keeps its sheet first win after one move, and one that puts a new sheet first at each move win after one move a task, so the frame stays live", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`, true, "");
    const sheet: RunSheet = { ownerNode: run.owner(), place: "in the head" };

    run.sheets.unshift(sheet);

    const moves = fought(run, sheet, 100, false);
    const anew = ran(scriptOf(page.html), `#${nonce}`, true, "");
    const across = ran(scriptOf(page.html), `#${nonce}`, true, "");
    const kept: RunSheet = { ownerNode: across.owner(), place: "in the head" };
    const timed = ran(scriptOf(page.html), `#${nonce}`, true, "");

    across.sheets.unshift(kept);
    prepended(timed);
    prepended(timed);

    assert.deepStrictEqual(
      {
        across: foughtAcross(across, kept, 3),
        anew: foughtAnew(anew, 3),
        answered: answered(timed, 100),
        first: run.sheets[0] === sheet,
        moves,
      },
      { across: [1, 0, 0], anew: [1, 1, 1], answered: 1, first: true, moves: 1 },
      "RED i5's pins-fight: the boot puts the pins ahead of the PCI's sheet once, the PCI's observer puts its sheet back first, and the boot leaves it there; without the once, the two trade places at every mutation, a microtask loop that freezes the frame. The same fight across three tasks, the document changed in each, moves the pins once in all: the sheet has been passed, so the task's bound alone, which would move them once every task, forever, is not what holds it. RED's pins-fight-new, a new sheet put first at each move, costs the boot one move a task, three tasks three moves, and the page renders between; without the task's bound, a hundred moves in one task at the test's cap. Answered in its timers too, the fight costs one move more, the look that ends the task, which is not looked at again; a look that looked again would trade moves with the PCI timer after timer, a hundred at the test's cap",
    );
  });

  it("puts the pins back first where a PCI puts a second sheet first later in the task they moved in, in a later microtask, after an await or in a 0 ms timer of its own", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));

    assert.deepStrictEqual(
      {
        microtask: secondLater(ran(scriptOf(page.html), `#${nonce}`, true, ""), false),
        timer: secondLater(ran(scriptOf(page.html), `#${nonce}`, true, ""), true),
      },
      { microtask: true, timer: true },
      "COLD i5: a CSS-in-JS PCI writes a sheet first, the pins move ahead of it, and it writes a second first in the same task, in a later microtask or after an await, or in a 0 ms timer set in that task, which runs before the boot's; the pins cannot move again in that task, and the timer that ends its bound looks once more, so the pins end first in each. Without that look, they stayed second, the root's overflow hidden",
    );
  });

  it("leaves first, as frame-page.ts names, a sheet a PCI puts first after the last look's move and before the timer that ends it", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const run = ran(scriptOf(page.html), `#${nonce}`, true, "");

    prepended(run);
    prepended(run);
    run.timers.set(Number.MAX_SAFE_INTEGER, () => {
      prepended(run);
    });
    ranOut(run);

    assert.isFalse(
      run.sheets[0]?.ownerNode === run.pins,
      "COLD i5's residue: a sheet, the pins moved ahead of it; a second after an await, in the same task, which the timer ending the task's bound looks at and moves the pins ahead of; and a third in a 0 ms timer the PCI set after another await, queued after that look and before the timer that ends the look's own bound, which looks no more: the third keeps its place, the pins second. A look that looked again would trade moves with a fight timer after timer, and no bound on it but a tuned count is known",
    );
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
    const run = ran(`${scriptOf(page.html)}\n${planted}`, `#${nonce}`, true, "");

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
