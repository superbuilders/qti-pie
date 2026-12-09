/**
 * Plate's island, `hostFrame` (`#plate/ui/portable-custom/host.ts`), as it answers its frame,
 * against a frame end and a page of the test's own: the `load` it sends once the frame has booted,
 * and its two acknowledgments of each height the frame posts (`landHeight` in
 * `#plate/ui/portable-custom/landing.ts`, every island's one): `landed` as it applies it, and
 * `settled` once the element's height has come to rest.
 *
 * The oracle is the frame protocol as `#plate/ui/portable-custom/protocol.ts` states it, written by
 * hand: a `load` carries the page's device pixel ratio; a `PageLanded` the height the frame posted,
 * the frame element's height just before the island applied it and just after, and the page's
 * ratio; and a `PageSettled` the height the element read the same in two consecutive animation
 * frames. The page's animation frames and the frame element's laid-out height are the test's: the
 * element takes a written height at once, or as a host's script tweens it frame by frame; its
 * border adds to its border box, and a transform scales the box as painted, never as laid out.
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html#animation-frames
 */
import { Effect, Function } from "effect";
import { Digest } from "effect/crypto";
import { afterEach, assert, beforeEach, describe, it, vi } from "vitest";
import type { FrameFailure, FrameToPage } from "#plate/pci/frame-protocol.ts";
import { framePage } from "#plate/ui/portable-custom/frame-page.ts";
import { hostFrame } from "#plate/ui/portable-custom/host.ts";
import type { HeardRelease, HostedPci } from "#plate/ui/portable-custom/host.ts";
import type { PciFailureCause } from "#plate/ui/portable-custom/failures.tsx";
import type { PageMessage } from "#plate/ui/portable-custom/protocol.ts";
import {
  presenceBeaconPeriodMillis,
  presenceIdleMillis,
  runPresenceBeacon,
} from "#plate/ui/presence/run.ts";

/**
 * A failure as a frame other than plate's might post it: a cause and fields of any name, or a free
 * sentence, which the island's check must refuse.
 */
interface RefusedFailure {
  readonly failure?: Readonly<
    Record<
      string,
      | number
      | string
      | Readonly<Record<string, string>>
      | readonly Readonly<Record<string, string>>[]
    >
  >;
  readonly kind: "failed";
  readonly nonce: string;
  readonly reason?: string;
}

/**
 * What a frame may post the page: a message of the protocol, or a failure it must refuse.
 */
type Posted = FrameToPage | RefusedFailure;

/**
 * A message event the page's `message` listener is handed: the frame's message and the window it
 * came from.
 */
interface FrameEvent {
  readonly data: Posted;
  readonly source: object;
}

/**
 * A host's own script that moves the frame element's laid-out height in the page's animation
 * frames, as a tween does: given the height the island wrote and the element's height now, the
 * height it sets in the next frame, none where it leaves the element to take the written height
 * at once.
 */
type Tween = (written: number, now: number) => number | undefined;

/**
 * How the host shows the frame element: its border's width on each side, and whether an infinite
 * animation pulses its `transform` between `scale(1)` and `scale(1.03)`, a frame each, which scales
 * the box `getBoundingClientRect()` gives and leaves its used height as it was.
 */
interface Shown {
  readonly border: number;
  readonly pulsing: boolean;
}

/**
 * A frame element with no border and no transform.
 */
const plainly: Shown = { border: 0, pulsing: false };

/**
 * The page and the frame end as the test holds them: the frame element's `height` attribute as the
 * island wrote it; the failures the island was told of, in order; a way to post the island a
 * message from the frame, and one to post it anything at all; the frame's nonce and its `src`; what
 * the island told the frame, in order; and a way to run the page's next animation frame, the host's
 * tween first and then the callbacks queued for it.
 */
interface Hosted {
  readonly attribute: () => string;
  readonly failures: PciFailureCause[];
  readonly frame: () => void;
  readonly from: (message: FrameToPage) => void;
  readonly fromAny: (data: Posted) => void;
  readonly heard: (type: string, event: HeardRelease) => void;
  readonly nonce: string;
  readonly src: string;
  readonly told: PageMessage[];
}

/**
 * The digest of the frame page this build writes, as `framePage` computes it, which the host
 * hands the island.
 */
const { digest: frameDigest } = await Effect.runPromise(
  framePage.pipe(Effect.provide(Digest.layerWebCrypto)),
);

/**
 * The PCI the island hosts: one route, plain configuration, an integer response.
 */
const pci: HostedPci = {
  configuration: {
    contextVariables: {},
    properties: {},
    responseIdentifier: "RESPONSE",
    status: "interacting",
    templateVariables: {},
  },
  facts: {
    digest: frameDigest,
    loader: "https://host.test/frame",
    routes: [{ id: "a", kind: "primary", primary: "modules/a.js" }],
  },
  placed: { dir: "ltr", lang: "en" },
  posted: { baseType: "integer", cardinality: "single", identifier: "RESPONSE" },
  source: { markup: "", templates: [] },
  title: "PCI",
  typeIdentifier: "urn:qti-pie:test:host",
};

/**
 * The page's device pixel ratio in every case.
 */
const pageRatio = 1.25;

/**
 * The frame element's height before the island writes one, an `iframe`'s default.
 */
const defaultHeight = 150;

/**
 * Host the PCI with `hostFrame` on a page and a frame end of the test's own, and let the frame
 * boot.
 *
 * @param tween The host's own script's tween of the element's height, `null` for no tween.
 * @param shown How the host shows the element.
 * @param touched What the island hands each `touched` the frame posts: the presence beacon's
 *   `touch`, or nothing.
 * @returns The page and the frame end.
 */
const hosted = (tween: Tween | null, shown: Shown, touched: () => void): Hosted => {
  const told: PageMessage[] = [];
  const failures: PciFailureCause[] = [];
  const listeners = new Map<string, (event: FrameEvent) => void>();
  const pointerListeners = new Map<string, (event: HeardRelease) => void>();
  const queued: (() => void)[] = [];
  const contentWindow = {
    postMessage: (message: PageMessage) => {
      told.push(message);
    },
  };
  let attribute = "";
  let laid = defaultHeight;
  let scale = 1;
  const frame = {
    clientLeft: 2,
    clientTop: 3,
    contentWindow,
    dataset: {},
    getBoundingClientRect: () => ({
      height: (laid + 2 * shown.border) * scale,
      left: 100,
      top: 40,
    }),
    get height() {
      return attribute;
    },
    set height(written: string) {
      attribute = written;

      if (tween === null) {
        laid = Number(written);
      }
    },
    loading: "",
    referrerPolicy: "",
    remove: () => {},
    setAttribute: () => {},
    src: "",
    title: "",
  };
  const ownerDocument = {
    activeElement: null,
    addEventListener: (type: string, listener: (event: HeardRelease) => void) => {
      pointerListeners.set(type, listener);
    },
    createElement: () => Object.assign(frame, { ownerDocument }),
    defaultView: {
      addEventListener: (type: string, listener: (event: FrameEvent) => void) => {
        listeners.set(type, listener);
      },
    },
  };

  vi.stubGlobal("requestAnimationFrame", (rendered: () => void) => queued.push(rendered));
  vi.stubGlobal("getComputedStyle", () => ({
    borderBottomWidth: `${String(shown.border)}px`,
    borderTopWidth: `${String(shown.border)}px`,
    boxSizing: "content-box",
    height: `${String(laid)}px`,
    paddingBottom: "0px",
    paddingTop: "0px",
  }));
  vi.stubGlobal("document", {
    baseURI: "https://host.test/item",
    body: { append: () => {}, ownerDocument },
  });
  hostFrame(document.body, new URL(pci.facts.loader), pci, {
    bound: () => ({ base: null }),
    failed: (failure) => {
      failures.push(failure);
    },
    ready: () => {},
    response: () => {},
    touched,
  });

  const nonce = decodeURIComponent(new URL(frame.src).hash.slice(1));
  const fromAny = (data: Posted): void => {
    listeners.get("message")?.({ data, source: contentWindow });
  };
  const from = (message: FrameToPage): void => {
    fromAny(message);
  };

  from({ kind: "booted", nonce });

  return {
    attribute: () => attribute,
    failures,
    frame: () => {
      laid = tween?.(Number(attribute), laid) ?? laid;
      scale = shown.pulsing && scale === 1 ? 1.03 : 1;

      for (const rendered of queued.splice(0)) {
        rendered();
      }
    },
    from,
    fromAny,
    heard: (type, event) => {
      pointerListeners.get(type)?.(event);
    },
    nonce,
    src: frame.src,
    told,
  };
};

/**
 * What the island told the frame of its heights, each acknowledgment by its kind and height, in
 * order.
 *
 * @param page The page.
 * @returns The acknowledgments.
 */
const landingsIn = (page: Hosted): readonly string[] =>
  page.told.flatMap((message) =>
    message.kind === "landed" || message.kind === "settled"
      ? [`${message.kind} ${String(message.height)}`]
      : [],
  );

/**
 * What the island told the frame of a post of 400 px under a host that moves the element to the
 * height written plus an offset of the frame's count, through eight animation frames.
 *
 * @param moved The offset, by the frame's count since the post, from 1.
 * @returns The acknowledgments.
 */
const settledUnder = (moved: (frame: number) => number): readonly string[] => {
  let frames = 0;
  const page = hosted(
    (written) => {
      frames += 1;

      return written + moved(frames);
    },
    plainly,
    Function.constVoid,
  );

  page.from({ kind: "height", nonce: page.nonce, pixels: 400 });

  for (const _ of Array.from({ length: 8 })) {
    page.frame();
  }

  return landingsIn(page);
};

/**
 * What the island told the frame of a post of 400 px under a host that drifts the element up from
 * below the height written, through it, for ever.
 *
 * @param start How far below the height written the host starts the element.
 * @param perFrame How far it moves it up each frame.
 * @returns The acknowledgments.
 */
const drifted = (start: number, perFrame: number): readonly string[] => {
  let frames = 0;
  const page = hosted(
    (written) => {
      frames += 1;

      return written - start + frames * perFrame;
    },
    plainly,
    Function.constVoid,
  );

  page.from({ kind: "height", nonce: page.nonce, pixels: 400 });

  for (const _ of Array.from({ length: 64 })) {
    page.frame();
  }

  return landingsIn(page);
};

describe("plate's island, as it answers its frame", () => {
  beforeEach(() => {
    vi.stubGlobal("devicePixelRatio", pageRatio);
  });

  it("hands the frame each pointer release and cancellation the page hears, which fell outside the frame, at its place in the frame's own client coordinates", () => {
    const page = hosted(null, plainly, Function.constVoid);

    const heard = {
      clientX: 150,
      clientY: 30,
      isPrimary: true,
      pointerId: 7,
      pointerType: "mouse",
    };

    page.heard("pointerup", { ...heard, type: "pointerup" });
    page.heard("pointercancel", { ...heard, type: "pointercancel" });

    assert.deepStrictEqual(
      page.told.filter((message) => message.kind === "release"),
      [
        {
          isPrimary: true,
          kind: "release",
          nonce: page.nonce,
          pointerId: 7,
          pointerType: "mouse",
          type: "pointerup",
          x: 48,
          y: -13,
        },
        {
          isPrimary: true,
          kind: "release",
          nonce: page.nonce,
          pointerId: 7,
          pointerType: "mouse",
          type: "pointercancel",
          x: 48,
          y: -13,
        },
      ],
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("hears each failure the frame posts by its closed cause, and none whose cause it does not know, a free sentence, or a throw with no file, which only a masked error has, or with a file that is no absolute URL", () => {
    const page = hosted(null, plainly, Function.constVoid);
    const failure: FrameFailure = {
      cause: "route",
      locations: [
        { cause: "timeout", module: "a", url: "modules/a.js", waitSeconds: 5 },
        {
          cause: "threw",
          column: 7,
          line: 3,
          message: "thrown as it ran",
          module: "a",
          url: "https://host.test/modules/fallback.js",
        },
      ],
    };

    page.fromAny({
      failure: { cause: "threw", column: 0, line: 0, message: "Script error.", url: "" },
      kind: "failed",
      nonce: page.nonce,
    });
    page.fromAny({
      failure: { cause: "threw", column: 1, line: 1, message: "thrown", url: "x.js" },
      kind: "failed",
      nonce: page.nonce,
    });
    page.fromAny({
      failure: { cause: "threw", column: 1, line: 1, message: "thrown", url: "/modules/a.js" },
      kind: "failed",
      nonce: page.nonce,
    });
    page.fromAny({ failure: { cause: "exploded" }, kind: "failed", nonce: page.nonce });
    page.fromAny({ kind: "failed", nonce: page.nonce, reason: "A script in the frame threw." });
    page.fromAny({
      failure: { cause: "route", locations: [{ cause: "load" }] },
      kind: "failed",
      nonce: page.nonce,
    });
    assert.deepStrictEqual(page.failures, [], "none of those is a failure the frame posts");
    page.from({ failure, kind: "failed", nonce: page.nonce });
    assert.deepStrictEqual(page.failures, [failure], "a closed cause is heard as it came");
  });

  it("keeps the presence beacon posting while the child's input reaches the PCI's frame alone, longer than the idle limit, and lets it stop once that input stops", () => {
    const touchedFor = presenceIdleMillis + 100 * presenceBeaconPeriodMillis;
    const lifeMs = touchedFor + presenceIdleMillis + 100 * presenceBeaconPeriodMillis;
    const relayed = (relay: boolean): readonly number[] => {
      const clock = { now: 0 };
      const posts: number[] = [];
      const ticks: (() => void)[] = [];
      const beacon = runPresenceBeacon(
        () => {
          posts.push(clock.now);
        },
        {
          document: { hasFocus: () => true, visibilityState: "visible" },
          now: () => clock.now,
          window: {
            addEventListener: () => {},
            clearInterval: () => {},
            setInterval: (tick: () => void) => ticks.push(tick),
          },
        },
      );
      const page = hosted(null, plainly, relay ? beacon.touch : Function.constVoid);

      for (let at = presenceBeaconPeriodMillis; at <= lifeMs; at += presenceBeaconPeriodMillis) {
        clock.now = at;

        if (at <= touchedFor) {
          page.from({ kind: "touched", nonce: page.nonce });
        }

        for (const tick of ticks) {
          tick();
        }
      }

      return [posts.length, posts.at(-1) ?? -1];
    };
    const lastPost = touchedFor + presenceIdleMillis - presenceBeaconPeriodMillis;

    assert.deepStrictEqual(
      relayed(true),
      [lastPost / presenceBeaconPeriodMillis + 1, lastPost],
      "with the frame's touched handed to the beacon, it posts every period until the idle limit after the frame's last input, past the idle limit since the page's own last input",
    );
    assert.deepStrictEqual(
      relayed(false),
      [
        presenceIdleMillis / presenceBeaconPeriodMillis,
        presenceIdleMillis - presenceBeaconPeriodMillis,
      ],
      "without the relay, the beacon stops at the idle limit though the child is at the PCI",
    );
  });

  it("loads the host's frame page under the digest of the page it was built with, so no cache keyed by URL gives it another page", () => {
    const page = hosted(null, plainly, Function.constVoid);
    const src = new URL(page.src);

    assert.deepStrictEqual(
      { digest: src.searchParams.get("digest"), page: `${src.origin}${src.pathname}` },
      { digest: frameDigest, page: pci.facts.loader },
      "the frame's src is the host's loader with the island's frame digest as its digest parameter",
    );
  });

  it("sends the frame its load with the page's device pixel ratio and the digest of the frame page it was built with", () => {
    const page = hosted(null, plainly, Function.constVoid);

    assert.deepStrictEqual(
      page.told.map((message) =>
        message.kind === "load" ? { digest: message.digest, ratio: message.ratio } : message.kind,
      ),
      [{ digest: frameDigest, ratio: pageRatio }],
      "the frame's first posts take their step from the page's ratio, and the boot holds the digest to its own",
    );
  });

  it("writes each height the frame posts whole, acknowledges it as it applies it, and says it settled once two animation frames read the element's height the same", () => {
    const page = hosted(null, plainly, Function.constVoid);

    page.from({ kind: "height", nonce: page.nonce, pixels: 400.4 });

    const applied = [...page.told];

    page.frame();

    const first = landingsIn(page);

    page.frame();

    assert.deepStrictEqual(
      {
        applied: applied.filter(({ kind }) => kind === "landed"),
        attribute: page.attribute(),
        first,
        settled: page.told.filter(({ kind }) => kind === "settled"),
      },
      {
        applied: [
          {
            from: defaultHeight,
            height: 401,
            kind: "landed",
            nonce: page.nonce,
            pixels: 400.4,
            ratio: pageRatio,
          },
        ],
        attribute: "401",
        first: ["landed 401"],
        settled: [{ height: 401, kind: "settled", nonce: page.nonce, pixels: 400.4 }],
      },
      "`landed` at the apply, the element's height before and after; `settled` at the second frame that read it",
    );
  });

  it("settles a height a host's script tweens frame by frame only once the tween has stopped: RED i7″'s script-animated host", () => {
    const page = hosted((written, now) => Math.min(written, now + 50), plainly, Function.constVoid);

    page.from({ kind: "height", nonce: page.nonce, pixels: 400 });

    for (const _ of Array.from({ length: 8 })) {
      page.frame();
    }

    assert.deepStrictEqual(
      landingsIn(page),
      ["landed 150", "settled 400"],
      "the element moves 50 px a frame from 150 to 400, and settles at the frame after the one it arrived in; acknowledged at the apply alone, each step read as the host's own resize ran the frame to 6,592,961 px in 9 s",
    );
  });

  it("settles a height a host moves back and forth every frame for ever, once a frame reads a height an earlier one read: RED i10's rafjitter", () => {
    let flips = 0;
    const page = hosted(
      (written) => {
        flips += 1;

        return written + (flips % 2);
      },
      plainly,
      Function.constVoid,
    );

    page.from({ kind: "height", nonce: page.nonce, pixels: 400 });

    for (const _ of Array.from({ length: 8 })) {
      page.frame();
    }

    assert.deepStrictEqual(
      landingsIn(page),
      ["landed 150", "settled 401"],
      "the element reads 401, 400 and 401 again; the host sets the element to the post, then 1 px more, in alternate frames, so no two consecutive frames read the same: nothing settled, and the frame stood short of its content for good (416 for 616 px)",
    );
  });

  it("settles a height a host moves ever further from the post, whose reading never comes again, once a frame finds it no nearer the post: RED i10l's drift and growjitter", () => {
    assert.deepStrictEqual(
      {
        drift: settledUnder((frame) => frame * 0.025),
        growjitter: settledUnder((frame) => ((frame % 2) * 2 - 1) * (frame / 64)),
      },
      { drift: ["landed 150", "settled 400.05"], growjitter: ["landed 150", "settled 399.96875"] },
      "the host moves the element 0.025 px further each frame, or 1/64 px more either side of the post each frame, so no reading comes again and none rests: settled only at a reading found again, nothing settled and the frame stood at its first post (RED i10l: 430 for 616 px); a frame that finds the element no nearer the post than the frame before settles it there",
    );
  });

  it("settles a tween toward the post at its end by the element's used height, not its border box, which passes the post's number before the element reaches it", () => {
    const page = hosted(
      (written, now) => (now < written - 10 ? written - 10 : Math.min(written, now + 1)),
      { border: 2, pulsing: false },
      Function.constVoid,
    );

    page.from({ kind: "height", nonce: page.nonce, pixels: 400 });

    for (const _ of Array.from({ length: 16 })) {
      page.frame();
    }

    assert.deepStrictEqual(
      landingsIn(page),
      ["landed 154", "settled 404"],
      "the host's tween takes the element to 390 px and then 1 px a frame to the 400 written, its two 2 px borders around it: the used height comes nearer 400 at each frame until it rests there, 404 with the borders; measured by the border box, which reads 400 with the element at 396, the wait ended there, mid-tween",
    );
  });

  it("waits through a tween that overshoots the post until it comes back, and reads each frame's used height to the layout unit, unrounded: RED i10l's backtween and M8", () => {
    const steps = [300, 380, 420, 430, 420, 405, 400];
    let frames = 0;
    const overshot = hosted(
      () => {
        frames += 1;

        return steps[Math.min(frames, steps.length) - 1] ?? 400;
      },
      plainly,
      Function.constVoid,
    );

    overshot.from({ kind: "height", nonce: overshot.nonce, pixels: 400 });

    for (const _ of Array.from({ length: 10 })) {
      overshot.frame();
    }

    const crept = hosted(
      (written, now) => (now < written - 5 ? written - 5 : Math.min(written, now + 0.25)),
      plainly,
      Function.constVoid,
    );

    crept.from({ kind: "height", nonce: crept.nonce, pixels: 400 });

    for (const _ of Array.from({ length: 30 })) {
      crept.frame();
    }

    assert.deepStrictEqual(
      { crept: landingsIn(crept), overshot: landingsIn(overshot) },
      {
        crept: ["landed 150", "settled 400"],
        overshot: ["landed 150", "settled 400"],
      },
      "a tween from 150 that passes the 400 written, to 430, and comes back settles at its rest at 400: settled at the first frame no nearer, it settled at 430, on the overshoot's far side, and the frame judged content there that the return left (RED i10l's backtween: 616 for 814); a tween that comes nearer by 0.25 px a frame settles at its end: its heights read in whole pixels, it read no nearer for three frames in four, and settled mid-tween",
    );
  });

  it("settles an element that drifts up through the post for ever, once it has gone as far past the post as it started below it: COLD i10l's drift through the post", () => {
    let frames = 0;
    const swung = hosted(
      (written) => {
        frames += 1;

        return frames === 1 ? written - 5 : written + 1 + (frames % 2);
      },
      plainly,
      Function.constVoid,
    );

    swung.from({ kind: "height", nonce: swung.nonce, pixels: 400 });

    for (const _ of Array.from({ length: 16 })) {
      swung.frame();
    }

    assert.deepStrictEqual(
      landingsIn(swung),
      ["landed 150", "settled 402"],
      "a host takes the element 5 px below the 400 written, then past it, and swings it between 401 and 402 for ever: 401 and 402 each take it farther past than before, and 401 again comes nearer, but 402 again goes no farther than it has been, and the word comes there, at 402; waited for on every frame past the post within the distance it started at, it never settled",
    );
    assert.deepStrictEqual(
      [drifted(5, 0.5), drifted(0.25, 1 / 64)],
      [
        ["landed 150", "settled 404.5"],
        ["landed 150", "settled 400.234375"],
      ],
      "a host drifts the element up from below the 400 written, 0.5 px a frame from 4.5 px below, or 1/64 px a frame from 0.234 px below, through it and on for ever: it comes nearer up to the post, then each frame takes it farther past, and the word comes once it is as far past as it started below, 404.5 and 400.234; waited for on every frame that moved it past the post, it never settled (COLD i10l, 20,000 frames)",
    );
  });

  it("lets only the first passage past the post rise, so a host that rocks the element past it ever wider settles linearly in its distance: RED i10l's pastgrow", () => {
    let frames = 0;
    const page = hosted(
      (written) => {
        frames += 1;

        if (frames === 1) {
          return written - 5;
        }

        return frames % 2 === 0 ? written : written + frames / 64;
      },
      plainly,
      Function.constVoid,
    );

    page.from({ kind: "height", nonce: page.nonce, pixels: 400 });

    for (const _ of Array.from({ length: 12 })) {
      page.frame();
    }

    assert.deepStrictEqual(
      landingsIn(page),
      ["landed 150", "settled 400.078125"],
      "the host takes the element 5 px below the 400 written, then to 400 and past it by k/64 px in each odd frame k: the first passage rises, to 3/64 px past, the next frame at 400 comes nearer, and the passage after that may not rise, so the word comes there, at 5/64 px past. With a rise allowed at every passage, the wait grew with the square of the distance, about 8.5 minutes for 50vh over 300 px (RED i10l's pastgrow)",
    );
  });

  it("settles beside an animation that never ends and moves no box, since only the height is read: CLEAN i7″'s and RED i7″'s infinite outline-colour pulse", () => {
    const page = hosted(null, plainly, Function.constVoid);

    page.from({ kind: "height", nonce: page.nonce, pixels: 400 });
    page.frame();
    page.frame();

    assert.deepStrictEqual(
      landingsIn(page),
      ["landed 400", "settled 400"],
      "an acknowledgment that waited for every animation's end never came beside one that runs for ever, and the frame stood at its first post for good",
    );
  });

  it("reads the element's border box as laid out, which no transform moves, so it settles beside a host's infinite scale pulse on the element: RED i7‴'s infscale", () => {
    const page = hosted(null, { border: 2, pulsing: true }, Function.constVoid);

    page.from({ kind: "height", nonce: page.nonce, pixels: 400 });
    page.frame();
    page.frame();

    assert.deepStrictEqual(
      landingsIn(page),
      ["landed 404", "settled 404"],
      "the element's 400 px and its two 2 px borders, as the rectangle reads them with no transform; read through the rectangle, scaled by 1.03 every other frame, no two frames read the same, nothing settled, and the frame stood at its first post (391 for 512 px)",
    );
  });
});
