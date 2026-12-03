/**
 * The one way the alpha suites press into a Portable Custom Interaction's document, let a drag go
 * there, and send it keys: a press is aimed at a point of the document's own and meant for an
 * element of it, and succeeds only once the document reports exactly one trusted `pointerdown`
 * more, heard at that point on that element; a drag's release ({@link releaseInto}) only once the
 * document Chrome gives it to reports exactly one trusted `pointerup` more, at the point meant and
 * over what the drop was meant for; a key only once it reports the trusted `keydown`s, or the
 * `keyup`, the key makes; and a Tab only once it reports exactly one trusted `focusin` more.
 * Otherwise the press fails as `tap not delivered`, the release as `drop not delivered`, the key as
 * `key not delivered`, never as the rule's own failure.
 *
 * A PCI's frame is a sandboxed document of an opaque origin, which Chrome renders in a process of
 * its own. Its frame posts `ready` from its script, which says nothing of the browser: until the
 * browser can hit-test the new frame, a press at its place lands on the host page and is lost,
 * and a rule that then reads the PCI reads a part never pressed. The frame learns its size, and
 * the browser learns where the page draws it, after the page lays it out: a frame its host has just
 * grown to the height it posted can still have its old viewport, or be routed input by its old
 * place, so a press there is lost on a page that is right.
 *
 * - **Listening first.** Every harness installs {@link listening} in each document of its page before
 *   any of that document's own scripts run (`page.addInitScript`), so the harness's listeners are
 *   the first of every event's, ahead of the PCI's and its frame page's; and every wait the harness
 *   runs in a document runs on the clock that document had then, which no script of the PCI's can
 *   replace.
 * - **Aimed from the meant element's own box, read with the hit test.** A harness names what the
 *   press is meant for, the very element by a selector and its place ({@link meantFor}), never the
 *   whole PCI, and where inside that element's box it lands ({@link Anchor}); or, where a rule
 *   rests a finger beside the PCI's parts, the page beside them at a point ({@link besideParts}).
 *   The press reads the element's box itself, in the same step as the document's own hit test
 *   there, keeps that very element, and aims at the frame's content corner, past its border and its
 *   padding, plus the point in the box. A harness never aims from a box it read before, nor from
 *   the frame's outer box, so an element the PCI removed or moved since the harness last looked
 *   cannot lend its place to another.
 * - **A child of the page, drawn at its own size.** The aim holds only for a frame whose parent is
 *   the page and whose content is drawn at its document's own size. A frame inside another frame
 *   fails at once, as not delivered. A frame scaled by a transform or by zoom shows as a press
 *   heard elsewhere than meant, which is a press not delivered, named as scaled where the two sizes
 *   differ.
 * - **Settled to what the frame asked for, before any read, press or release.** A harness's start,
 *   once the frame is ready, and every press and release wait ({@link settledFor}) for what the
 *   frame's layout says is still to come, and no more: the harness's own mark from that frame,
 *   taken on every settle, which follows every height it posted; and the frame's own viewport, as
 *   the frame last told the page at its mark or its `resize`, being the content box the page lays
 *   its element out at, compared in the page as each size is heard, never across two readings; then
 *   two of the frame's own frames and two of the page's, so the page has drawn the frame where it
 *   lays it out. Every read of what a PCI draws waits for it too. The harness holds no copy of how
 *   plate's frame page measures its height. Each wait ends on an event, and nothing waits for a
 *   layout that stays the same: a frame whose content keeps changing its height is pressed all the
 *   same, and the check after the press says whether it was delivered. A point outside the content
 *   the frame draws fails at once by name. The page's own hit test first finds the frame drawn at
 *   the middle of what of it the page's viewport shows ({@link shownFor}), so a hidden or clipped
 *   frame, whose frames would not come, fails at once instead.
 * - **Two hit tests, before any wait.** The document's own `elementFromPoint` at the point, in the
 *   step that reads the box, must find the element the press is meant for or one inside it; then
 *   the page's own, at the aim, inside the page's viewport, must find the frame's element. An
 *   element gone, a point where the meant element is not, a frame hidden, clipped by an ancestor,
 *   covered, or out of view there, and an aim outside the viewport fail at once, as not delivered.
 *   Both tests are synchronous and always answer. A key is held to the page's test at the frame's
 *   centre, and to no size.
 * - **Painted, then sent.** Each input waits for two of the document's own frames, which come only
 *   once it paints, is sent, waits for two more, which come after every input event sent before
 *   them, and reads the counts again.
 * - **Exactly as many, the browser's, where and on what it was meant.** Only a trusted event counts,
 *   one the browser made from input, never one a script dispatched; one press is one `pointerdown`,
 *   so a press heard twice fails too; and the document must have heard it within a pixel of the
 *   point meant, on the very element it was meant for, still in the document, so a press whose
 *   element moved away or was removed before it came fails as well. Whether it landed on that
 *   element is decided by the press's composed path, which is fixed when its dispatch begins, in
 *   the harness's listener, the first of the press's listeners, so a PCI that replaces or moves the
 *   pressed node in its own handler cannot fail a press it was given.
 *
 * Every wait ends on a hit test or an event of the page's or the frame's own: a frame, a `resize`,
 * a `message`, a change of an element's size; none on a delay.
 *
 * Test support for the alpha suites under `src/alpha/`.
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html#animation-frames
 * @see https://drafts.csswg.org/cssom-view/#dom-document-elementfrompoint
 * @see https://w3c.github.io/pointerevents/#the-pointerdown-event
 * @see https://dom.spec.whatwg.org/#dom-event-istrusted
 * @see https://dom.spec.whatwg.org/#dom-event-composedpath
 */
import { randomUUID } from "node:crypto";
import { Brand, Data, Effect } from "effect";
import type { Frame, Page } from "playwright-core";

/**
 * A press the harness sent into a PCI's document that the document did not hear exactly once, at
 * the point meant, on the element meant: the browser gave it to the host page or to nothing, a hit
 * test found something else there, the frame is nested or scaled, it was heard twice, or it was
 * heard somewhere else or on something else.
 */
export class TapNotDelivered extends Data.TaggedError("TapNotDelivered")<{
  readonly step: string;
  readonly why: string;
}> {
  /**
   * The press, and how it was lost.
   */
  override get message(): string {
    return `tap not delivered: ${this.step}: ${this.why}, so the rule's reading after it would be of a press never made`;
  }
}

/**
 * A drag's release the harness sent that was not heard where it was meant: not exactly one trusted
 * `pointerup` more in the document Chrome gives it to, at the point meant, over the element meant,
 * or, for a release meant outside the PCI's frame, heard inside it.
 */
export class DropNotDelivered extends Data.TaggedError("DropNotDelivered")<{
  readonly step: string;
  readonly why: string;
}> {
  /**
   * The release, and how it was lost.
   */
  override get message(): string {
    return `drop not delivered: ${this.step}: ${this.why}, so the rule's reading after it would be of a drop never made`;
  }
}

/**
 * A key the harness sent into a PCI's document that the document did not hear as the key makes
 * it, or a focus it did not take.
 */
export class KeyNotDelivered extends Data.TaggedError("KeyNotDelivered")<{
  readonly step: string;
  readonly why: string;
}> {
  /**
   * The key, and how it was lost.
   */
  override get message(): string {
    return `key not delivered: ${this.step}: ${this.why}, so the rule's reading after it would be of a key never pressed`;
  }
}

/**
 * A point, in a viewport's pixels: the page's, or a PCI document's own.
 */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/**
 * The element a press is meant for: the one a selector finds at a place, from 0, the press landing
 * on it or on one inside it.
 */
export interface ElementMeant {
  readonly kind: "element";
  readonly nth: number;
  readonly selector: string;
}

/**
 * The page beside the PCI's parts, as what a press is meant for: the page's own root or body or the
 * PCI's own background, never one of the parts a selector names, nor an element laid over the PCI.
 */
export interface BesideMeant {
  readonly kind: "beside";
  readonly parts: string;
}

/**
 * What a press is meant for.
 */
export type Meant = BesideMeant | ElementMeant;

/**
 * Where inside its element's box a press lands: a fraction of the box's width and height from its
 * corner, then a number of pixels on.
 */
export interface Anchor {
  readonly fraction: Point;
  readonly pixels: Point;
}

/**
 * A press's target: an element and where inside its box, or the page beside the PCI's parts at a
 * point of the document's own.
 */
export type Target =
  | { readonly anchor: Anchor; readonly meant: ElementMeant }
  | { readonly at: Point; readonly meant: BesideMeant };

/**
 * Outside the PCI's frame, as what a drag's release is meant for: a point of the page below what
 * the frame draws, which no part of the frame covers.
 */
export interface OutsideMeant {
  readonly kind: "outside";
}

/**
 * Outside the PCI's frame, as what a drag's release is meant for.
 */
export const outsideFrame: OutsideMeant = { kind: "outside" };

/**
 * Where a drag's release is meant to land: on an element, at a point inside its box, or beside the
 * PCI's parts at a point of the document's own, as a press is aimed ({@link Target}); or outside
 * the PCI's frame, a number of pixels below what it draws, at a point across of the document's own.
 */
export type Drop =
  | { readonly across: number; readonly below: number; readonly meant: OutsideMeant }
  | Target;

/**
 * The pointer a drag's release lifts: a mouse, whose release Chrome gives the document under it,
 * or a finger, whose release Chrome gives the document it went down in, wherever it lifts.
 */
export type Lifted = "mouse" | "touch";

/**
 * Name the element a press is meant for: the one a selector finds at a place, from 0.
 *
 * @param selector The selector.
 * @param nth The place.
 * @returns What the press is meant for.
 */
export const meantFor = (selector: string, nth: number): ElementMeant => ({
  kind: "element",
  nth,
  selector,
});

/**
 * Name the page beside a PCI's parts as what a press is meant for, as a finger a child rests there
 * lands: on the page's own root or body, or on the PCI's own background, never on a part.
 *
 * @param parts The selector of the parts it must miss.
 * @returns What the press is meant for.
 */
export const besideParts = (parts: string): BesideMeant => ({ kind: "beside", parts });

/**
 * Name a point inside an element's box: a fraction of its width and height from its corner, then
 * pixels on.
 *
 * @param fractionX The fraction of the width.
 * @param fractionY The fraction of the height.
 * @param pixelsX The pixels on, across.
 * @param pixelsY The pixels on, down.
 * @returns The point inside the box.
 */
export const anchoredAt = (
  fractionX: number,
  fractionY: number,
  pixelsX: number,
  pixelsY: number,
): Anchor => ({ fraction: { x: fractionX, y: fractionY }, pixels: { x: pixelsX, y: pixelsY } });

/**
 * The centre of an element's box.
 */
export const centred: Anchor = anchoredAt(0.5, 0.5, 0, 0);

/**
 * Name what a press or a drop is meant for, for a step or a failure.
 *
 * @param meant What the press or the drop is meant for.
 * @returns Its name.
 */
export const nameOf = (meant: Meant | OutsideMeant): string => {
  if (meant.kind === "outside") {
    return "the page outside the PCI's frame";
  }

  return meant.kind === "element"
    ? `${meant.selector} #${String(meant.nth)}`
    : `the page beside the PCI's parts (${meant.parts})`;
};

/**
 * Where a press landed: the point of the page it was aimed at, and the point of the PCI's document
 * that is, for the moves of a drag after it or a press after it at the same point.
 */
export interface Pressed {
  readonly aim: Point;
  readonly at: Point;
}

/**
 * A size, in pixels.
 */
interface Size {
  readonly height: number;
  readonly width: number;
}

/**
 * Where a PCI's document stands in the page, by the page's own layout: the page point its own
 * coordinates start at, the corner of its frame's content, and the size that content is drawn at.
 */
interface Placed {
  readonly corner: Point;
  readonly drawn: Size;
}

/**
 * Where a PCI's document stands once its layout has settled, as {@link settledFor} alone gives it:
 * the one value a press is aimed from ({@link pressInto}, {@link pressHeldInto}), so a press aimed
 * from a place read without a settle does not compile. Minted here alone.
 */
export type Settled = Brand.Branded<Placed, "Settled">;

/**
 * The mint of {@link Settled}, which only {@link settledFor} calls.
 */
const settledPlace = Brand.nominal<Settled>();

/**
 * What an input under way is meant for, as a PCI's document keeps it: the very element its hit
 * test found, or the parts an input beside them must miss.
 */
interface Meaning {
  readonly beside: string | null;
  readonly element: Element | null;
}

/**
 * Which input a hit test aims: a press, or a release.
 */
type Slot = "press" | "release";

/**
 * A press's slot.
 */
const pressSlot: Slot = "press";

/**
 * A release's slot.
 */
const releaseSlot: Slot = "release";

/**
 * The trusted events the harness counts in a PCI's document.
 */
type Counted =
  | "focusin"
  | "keydown"
  | "keyup"
  | "pointercancel"
  | "pointerdown"
  | "pointermove"
  | "pointerup";

/**
 * The trusted pointer events a wait in a PCI's document can end on: a move, a release, or the
 * browser's cancel of a pointer it took a gesture for.
 */
type Ending = "pointercancel" | "pointermove" | "pointerup";

/**
 * Where, in a document's own coordinates, it heard a pointer event, and whether over what the
 * input was meant for.
 */
interface HeardAt {
  readonly onMeant: boolean;
  readonly x: number;
  readonly y: number;
}

/**
 * What a PCI's document has heard since the harness first asked: how many of each trusted event;
 * where it heard the last press, and whether on the element a press was meant for; where it heard
 * the last release, and whether over the element a drop was meant for; and its own viewport's
 * size.
 */
interface Heard {
  readonly counts: Readonly<Record<Counted, number>>;
  /**
   * Where the document heard the last trusted `pointermove`, in its own coordinates.
   */
  readonly moved: Point;
  readonly onMeant: boolean;
  readonly release: HeardAt;
  readonly size: Size;
  readonly x: number;
  readonly y: number;
}

/**
 * The pictures of a read that are not drawn, each by its address: those whose request had not
 * ended, and of the rest, those that did not decode.
 */
interface Pictured {
  readonly undecoded: readonly string[];
  readonly unloaded: readonly string[];
}

/**
 * The document's own clock and viewport, as its window had them before any of its own scripts ran
 * (`listening`): its animation frames, a 0 ms timer, each picture's decode, and its viewport's
 * size.
 */
interface Kept {
  readonly decoded: (pictures: readonly HTMLImageElement[]) => Promise<Pictured>;
  readonly frames: () => Promise<void>;
  readonly later: () => Promise<void>;
  /**
   * Whether a picture has loaded: its request ended with an image of some width, read by the
   * getters of `complete` and `naturalWidth` the document had before any of its own scripts ran.
   */
  readonly loaded: (picture: HTMLImageElement) => boolean;
  /**
   * Wait until the document has heard more trusted pointer events of some kinds, `pointermove`s,
   * `pointerup`s or both, than a count: at once where it has, else as each such event is heard, by
   * the listeners the harness installed first.
   */
  readonly heardPast: (kinds: readonly Ending[], count: number) => Promise<void>;
  readonly viewport: () => Size;
}

declare global {
  interface Window {
    /**
     * What the document has heard since it was created, and whether its last press landed on what
     * that press was meant for, as the press's dispatch began.
     */
    harnessHeard?: {
      counts: Record<Counted, number>;
      moved: { x: number; y: number };
      onMeant: boolean;
      release: { onMeant: boolean; x: number; y: number };
      x: number;
      y: number;
    };
    /**
     * The document's own clock and viewport, kept before any of its own scripts ran, a property no
     * script can write or redefine, its members frozen.
     */
    readonly harnessKept?: Kept;
    /**
     * Post the harness's mark, carrying a nonce and the document's own viewport then, to the
     * document's parent, the one it had before any of its own scripts ran, after two of its frames
     * and a 0 ms timer of its kept clock.
     */
    readonly harnessMark?: (nonce: string) => Promise<void>;
    /**
     * The nonces of the harness's marks each of the document's child frames posted that its window
     * has heard, keyed by the frame's window.
     */
    harnessMarks?: Map<MessageEventSource, Set<string>>;
    /**
     * What the press under way is meant for: the very element the document's hit test found
     * before it, or the parts a press beside them must miss. A press is judged against this slot
     * alone, and a release against its own ({@link Window.harnessReleaseMeant}), so a release aimed
     * while a press is still on its way cannot change what the press is judged against.
     */
    harnessPressMeant?: Meaning;
    /**
     * What the release under way is meant for, as the press's slot says it for a press.
     */
    harnessReleaseMeant?: Meaning;
    /**
     * The viewport each of the document's child frames last told its window it has, keyed by the
     * frame's window: the size its latest message of the harness's carried, a mark or a `resize`,
     * in the order the window heard them.
     */
    harnessSizes?: Map<MessageEventSource, Size>;
  }
}

/**
 * The harness's listeners, which every alpha harness installs in each document of its page before
 * any script of that document's own runs (`page.addInitScript(listening)`), so they are the first
 * of every event's listeners, ahead of the PCI's and of its frame page's.
 *
 * - At the window, in capture: every trusted `pointerdown`, `pointerup`, `focusin`, `keydown` and
 *   `keyup` counted, where the last press and the last release landed, and whether each was on what
 *   it was meant for. A press is judged by its composed path, which is fixed when its dispatch
 *   begins, so nothing a listener does to the node after can change it. A release is judged by the
 *   document's own hit test at its point as its dispatch begins, never by its target: a pointer the
 *   PCI captured, or a touch, which Chrome captures to the element it began on, is released on that
 *   element wherever it lands.
 * - At the window, in capture: the nonce of every harness's mark a child frame posts, by that frame,
 *   and the viewport the frame last told it has, in its mark or at its own `resize`.
 * - In a frame, at its window, by the listener it kept: at each of its `resize`s, its viewport then,
 *   posted through the kept parent, so the page hears every size the frame takes, in order, and
 *   never reads one it took before or after the page's own reading.
 * - The document's parent, kept before any script of the document's own can replace `parent`, a
 *   replaceable global; and the document's own clock and viewport (`harnessKept`): its
 *   `requestAnimationFrame`, `setTimeout`, `Promise.withResolvers`, `Promise.allSettled`,
 *   `addEventListener`, the getters of `innerWidth` and `innerHeight`, and a picture's `decode` and
 *   the getters of its `complete`, `currentSrc`, `src`, `loading` and `naturalWidth`, each kept as
 *   it was before any script ran. Every wait the harness runs in a document, and every read of
 *   whether a picture loaded, runs on those alone, so a PCI that replaces one cannot move, stop or
 *   end a wait, or change a reading.
 * - A picture's decode is waited for only where its `load` or `error` must come: a picture whose
 *   request has ended (`complete`), or an eager one whose address is a `data:` or `blob:` URL,
 *   which the document reads itself. Any other picture is named as one that did not load, before
 *   any wait, so a picture served by an address that never answers fails by name and never hangs.
 * - The harness's mark (`harnessMark`): two of the kept frames, a kept 0 ms timer, then the mark
 *   posted through the kept parent, carrying the viewport the document has then. It and
 *   `harnessKept` are properties no script can write or redefine, and `harnessKept`'s members are
 *   frozen.
 *
 * @see https://html.spec.whatwg.org/multipage/nav-history-apis.html#dom-parent
 * @see https://webidl.spec.whatwg.org/#Replaceable
 * @see https://w3c.github.io/pointerevents/#implicit-pointer-capture
 */
export const listening = (): void => {
  if (window.harnessHeard !== undefined) {
    return;
  }

  const host = window.parent;
  const frame = window.requestAnimationFrame.bind(window);
  const timer = window.setTimeout.bind(window);
  const resolvers = Promise.withResolvers.bind(Promise);
  const settled = Promise.allSettled.bind(Promise);
  const listen = window.addEventListener.bind(window);
  const picture = HTMLImageElement.prototype;
  const held: Pick<HTMLImageElement, "decode"> = Object.defineProperties(
    { decode: () => Promise.reject(new Error("the document had no picture decode to keep")) },
    { decode: Object.getOwnPropertyDescriptor(picture, "decode") ?? {} },
  );
  const complete = Object.getOwnPropertyDescriptor(picture, "complete");
  const currentSource = Object.getOwnPropertyDescriptor(picture, "currentSrc");
  const source = Object.getOwnPropertyDescriptor(picture, "src");
  const loading = Object.getOwnPropertyDescriptor(picture, "loading");
  const naturalWidth = Object.getOwnPropertyDescriptor(picture, "naturalWidth");
  const nameOfPicture = (image: HTMLImageElement): string =>
    String(currentSource?.get?.call(image) ?? "") || String(source?.get?.call(image) ?? "");
  const ends = (image: HTMLImageElement): boolean =>
    Boolean(complete?.get?.call(image)) ||
    (String(loading?.get?.call(image) ?? "") !== "lazy" &&
      ["data:", "blob:"].some((scheme) => nameOfPicture(image).startsWith(scheme)));
  const decoding = (image: HTMLImageElement): Promise<void> => held.decode.call(image);
  const widthOf =
    Object.getOwnPropertyDescriptor(window, "innerWidth")?.get?.bind(window) ?? (() => innerWidth);
  const heightOf =
    Object.getOwnPropertyDescriptor(window, "innerHeight")?.get?.bind(window) ??
    (() => innerHeight);
  const nextFrame = async (): Promise<void> => {
    const { promise, resolve } = resolvers<number>();

    frame(resolve);
    await promise;
  };
  const viewport = (): Size => ({ height: Number(heightOf()), width: Number(widthOf()) });
  const waiting = new Set<() => void>();

  const kept: Kept = Object.freeze({
    decoded: async (pictures: readonly HTMLImageElement[]) => {
      const unloaded = pictures.filter((image) => !ends(image)).map(nameOfPicture);

      if (unloaded.length > 0) {
        return { undecoded: [], unloaded };
      }

      const decodes = await settled(pictures.map(decoding));

      return {
        undecoded: pictures.flatMap((image, at) =>
          decodes[at]?.status === "rejected" ? [nameOfPicture(image)] : [],
        ),
        unloaded: [],
      };
    },
    frames: async () => {
      await nextFrame();
      await nextFrame();
    },
    heardPast: async (kinds: readonly Ending[], count: number) => {
      const past = (): boolean => {
        let total = 0;

        for (const kind of kinds) {
          total += window.harnessHeard?.counts[kind] ?? 0;
        }

        return total > count;
      };

      if (past()) {
        return;
      }

      const { promise, resolve } = resolvers<null>();
      const heardOne = (): void => {
        if (past()) {
          waiting.delete(heardOne);
          resolve(null);
        }
      };

      waiting.add(heardOne);
      await promise;
    },
    later: async () => {
      const { promise, resolve } = resolvers<null>();

      timer(() => {
        resolve(null);
      }, 0);
      await promise;
    },
    loaded: (image: HTMLImageElement) =>
      Boolean(complete?.get?.call(image)) && Number(naturalWidth?.get?.call(image) ?? 0) > 0,
    viewport,
  });
  const heard: NonNullable<Window["harnessHeard"]> = {
    counts: {
      focusin: 0,
      keydown: 0,
      keyup: 0,
      pointercancel: 0,
      pointerdown: 0,
      pointermove: 0,
      pointerup: 0,
    },
    moved: { x: Number.NaN, y: Number.NaN },
    onMeant: false,
    release: { onMeant: false, x: Number.NaN, y: Number.NaN },
    x: Number.NaN,
    y: Number.NaN,
  };
  const marks: NonNullable<Window["harnessMarks"]> = new Map();
  const sizes: NonNullable<Window["harnessSizes"]> = new Map();

  window.harnessHeard = heard;
  window.harnessMarks = marks;
  window.harnessSizes = sizes;
  Object.defineProperty(window, "harnessKept", {
    configurable: false,
    enumerable: false,
    value: kept,
    writable: false,
  });
  Object.defineProperty(window, "harnessMark", {
    configurable: false,
    enumerable: false,
    value: async (nonce: string): Promise<void> => {
      await kept.frames();
      await kept.later();
      host.postMessage({ kind: "harness-mark", nonce, size: viewport() }, "*");
    },
    writable: false,
  });

  if (host !== window) {
    listen("resize", () => {
      host.postMessage({ kind: "harness-size", size: viewport() }, "*");
    });
  }

  for (const kind of ["focusin", "keydown", "keyup"] as const) {
    window.addEventListener(
      kind,
      (event) => {
        heard.counts[kind] += event.isTrusted ? 1 : 0;
      },
      { capture: true },
    );
  }

  window.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isTrusted) {
        return;
      }

      const path = event.composedPath();
      const element = window.harnessPressMeant?.element ?? null;
      const parts = window.harnessPressMeant?.beside ?? null;
      const dom = document.querySelector("[data-pci-dom]");
      /**
       * The div plate's frame wraps the PCI's `dom` in, which takes a press beside the content.
       */
      const wrapper = dom?.parentElement;
      const beside =
        parts !== null &&
        (event.target === document.documentElement ||
          event.target === document.body ||
          event.target === wrapper ||
          (dom !== null && path.includes(dom))) &&
        !path.some((node) => node instanceof Element && node.matches(parts));

      heard.counts.pointerdown += 1;
      heard.onMeant = element === null ? beside : path.includes(element);
      heard.x = event.clientX;
      heard.y = event.clientY;
    },
    { capture: true },
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (!event.isTrusted) {
        return;
      }

      heard.counts.pointermove += 1;
      heard.moved = { x: event.clientX, y: event.clientY };

      for (const heardOne of waiting) {
        heardOne();
      }
    },
    { capture: true },
  );
  window.addEventListener(
    "pointercancel",
    (event) => {
      if (!event.isTrusted) {
        return;
      }

      heard.counts.pointercancel += 1;

      for (const heardOne of waiting) {
        heardOne();
      }
    },
    { capture: true },
  );
  window.addEventListener(
    "pointerup",
    (event) => {
      if (!event.isTrusted) {
        return;
      }

      const element = window.harnessReleaseMeant?.element ?? null;
      const parts = window.harnessReleaseMeant?.beside ?? null;
      const under = document.elementsFromPoint(event.clientX, event.clientY);

      heard.counts.pointerup += 1;
      heard.release = {
        onMeant:
          element === null
            ? parts !== null && !under.some((node) => node.matches(parts))
            : under.some((node) => element.contains(node)),
        x: event.clientX,
        y: event.clientY,
      };

      for (const heardOne of waiting) {
        heardOne();
      }
    },
    { capture: true },
  );
  window.addEventListener(
    "message",
    (event) => {
      const data: unknown = event.data;

      if (
        event.source === null ||
        !(data instanceof Object) ||
        !("kind" in data) ||
        (data.kind !== "harness-mark" && data.kind !== "harness-size") ||
        !("size" in data) ||
        !(data.size instanceof Object) ||
        !("height" in data.size) ||
        !("width" in data.size)
      ) {
        return;
      }

      sizes.set(event.source, { height: Number(data.size.height), width: Number(data.size.width) });

      if (data.kind === "harness-mark" && "nonce" in data) {
        const nonces = marks.get(event.source) ?? new Set<string>();

        nonces.add(String(data.nonce));
        marks.set(event.source, nonces);
      }
    },
    { capture: true },
  );
};

/**
 * Wait, in a document, for two of its frames on the clock it kept before its own scripts ran,
 * then give what it has heard since it was created: none where the harness's listeners were never
 * installed in it.
 *
 * @returns What the document has heard.
 */
const heardSoFar = async (): Promise<Heard | null> => {
  const kept = window.harnessKept;

  if (kept === undefined || window.harnessHeard === undefined) {
    return null;
  }

  await kept.frames();

  const { counts, moved, onMeant, release, x, y } = window.harnessHeard;

  return {
    counts: { ...counts },
    moved: { ...moved },
    onMeant,
    release: { ...release },
    size: kept.viewport(),
    x,
    y,
  };
};

/**
 * Give, in a document, what it has heard since it was created, at once: none where the harness's
 * listeners were never installed in it.
 *
 * @returns What the document has heard.
 */
const heardNow = (): Heard | null => {
  const kept = window.harnessKept;

  if (kept === undefined || window.harnessHeard === undefined) {
    return null;
  }

  const { counts, moved, onMeant, release, x, y } = window.harnessHeard;

  return {
    counts: { ...counts },
    moved: { ...moved },
    onMeant,
    release: { ...release },
    size: kept.viewport(),
    x,
    y,
  };
};

/**
 * Wait, in a document, until it has heard trusted pointer events of some kinds past a count, by
 * the listeners the harness installed before any of its own scripts ran ({@link listening}): the
 * receipt of the input sent after a press.
 *
 * @param receipt The kinds, and how many of them it had heard before the input was sent.
 * @param receipt.count How many it had heard.
 * @param receipt.kinds The kinds.
 * @returns Once it has; false, waiting for nothing, where the harness's listeners are not in it.
 */
const receiptHeard = async (receipt: {
  readonly count: number;
  readonly kinds: readonly Ending[];
}): Promise<boolean> => {
  const kept = window.harnessKept;

  if (kept === undefined) {
    return false;
  }

  await kept.heardPast(receipt.kinds, receipt.count);

  return true;
};

/**
 * Wait, in a document, for two of its frames, on the clock it kept before its own scripts ran.
 *
 * @returns Once both have come; false, waiting for nothing, where the harness's listeners are not
 *   in the document.
 */
export const framesIn = async (): Promise<boolean> => {
  const kept = window.harnessKept;

  if (kept === undefined) {
    return false;
  }

  await kept.frames();

  return true;
};

/**
 * What a PCI document's own hit test found where a press is meant to land: the point, in the
 * document, and what was found there instead of what the press is meant for, empty where it found
 * that; `absent` where the document holds no such element, and `boxless` where it draws no box.
 */
interface Found {
  readonly at: Point;
  readonly found: string;
}

/**
 * Find, in a PCI's document, where a press is meant to land, and what its own `elementFromPoint`
 * finds there instead of what the press is meant for: the meant element's own box, read now, and
 * the point inside it, kept with that very element for the press that follows; or, beside the
 * PCI's parts, the point given, where the page's root or body or the PCI's own background must be,
 * never a part.
 *
 * @param aimed What the input is meant for, and where, and which input it is, whose own slot it
 *   keeps the element in.
 * @param aimed.slot Which input: a press, or a release.
 * @param aimed.target What it is meant for, and where.
 * @returns The point, and what was found there.
 */
const meantAt = (aimed: { readonly slot: Slot; readonly target: Target }): Found => {
  const { slot, target } = aimed;
  const keep = (meaning: Meaning): void => {
    if (slot === "press") {
      window.harnessPressMeant = meaning;
    } else {
      window.harnessReleaseMeant = meaning;
    }
  };

  if ("at" in target) {
    const { at } = target;
    const hit = document.elementFromPoint(at.x, at.y);
    const dom = document.querySelector("[data-pci-dom]");
    /**
     * The div plate's frame wraps the PCI's `dom` in, which takes a press beside the content.
     */
    const wrapper = dom?.parentElement;

    keep({ beside: target.meant.parts, element: null });

    if (hit === null) {
      return { at, found: "nothing" };
    }

    return {
      at,
      found:
        hit === document.documentElement ||
        hit === document.body ||
        hit === wrapper ||
        (dom?.contains(hit) === true && hit.closest(target.meant.parts) === null)
          ? ""
          : `its ${hit.localName}`,
    };
  }

  const element = document.querySelectorAll(target.meant.selector)[target.meant.nth];

  keep({ beside: null, element: element ?? null });

  if (element === undefined) {
    return { at: { x: Number.NaN, y: Number.NaN }, found: "absent" };
  }

  const box = element.getBoundingClientRect();
  const at = {
    x: box.left + target.anchor.fraction.x * box.width + target.anchor.pixels.x,
    y: box.top + target.anchor.fraction.y * box.height + target.anchor.pixels.y,
  };
  const hit = document.elementFromPoint(at.x, at.y);

  if (box.width === 0 || box.height === 0) {
    return { at, found: "boxless" };
  }

  if (hit === null) {
    return { at, found: "nothing" };
  }

  return { at, found: element.contains(hit) ? "" : `its ${hit.localName}` };
};

/**
 * Say how a press missed what it is meant for before it was sent, by what the PCI document's own
 * hit test found.
 *
 * @param found What the hit test found.
 * @param meant What the press is meant for.
 * @returns How it missed, empty where it found what was meant.
 */
const missedAt = (found: Found, meant: Meant): string => {
  if (found.found === "") {
    return "";
  }

  if (found.found === "absent") {
    return `the PCI's document holds no ${nameOf(meant)}, which the press is meant for`;
  }

  if (found.found === "boxless") {
    return `${nameOf(meant)}, which the press is meant for, draws no box in the PCI's document`;
  }

  return `the PCI document's own hit test at ${String(found.at.x)},${String(found.at.y)} finds ${found.found}, not ${nameOf(meant)}, which the press is meant for`;
};

/**
 * Give, in the page, where a frame's element draws its content: the corner past its border and its
 * padding, which a computed style gives in pixels, and the size its content box is drawn at.
 *
 * @param element The frame's element.
 * @returns Where it draws its content.
 */
const contentOf = (element: Element): Placed => {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const [
    borderLeft = 0,
    borderTop = 0,
    borderRight = 0,
    borderBottom = 0,
    paddingLeft = 0,
    paddingTop = 0,
    paddingRight = 0,
    paddingBottom = 0,
  ] = [
    style.borderLeftWidth,
    style.borderTopWidth,
    style.borderRightWidth,
    style.borderBottomWidth,
    style.paddingLeft,
    style.paddingTop,
    style.paddingRight,
    style.paddingBottom,
  ].map((value) => Number(value.slice(0, -"px".length)));

  return {
    corner: { x: rect.left + borderLeft + paddingLeft, y: rect.top + borderTop + paddingTop },
    drawn: {
      height: rect.height - borderTop - paddingTop - paddingBottom - borderBottom,
      width: rect.width - borderLeft - paddingLeft - paddingRight - borderRight,
    },
  };
};

/**
 * Give where a PCI's document stands in the page, by the page's own layout: its frame's content
 * corner and drawn size, or the page's own viewport where it is the page.
 *
 * @param frame The document's frame.
 * @returns Where it stands.
 */
const placedIn = async (frame: Frame): Promise<Placed> => {
  if (frame.parentFrame() === null) {
    return await frame.evaluate(() => ({
      corner: { x: 0, y: 0 },
      drawn: window.harnessKept?.viewport() ?? { height: 0, width: 0 },
    }));
  }

  const element = await frame.frameElement();
  const placed = await element.evaluate(contentOf);

  await element.dispose();

  return placed;
};

/**
 * Hit-test the page at a point, by its own `elementFromPoint`, the point inside the page's
 * viewport, which the test itself would round onto its edge: where the PCI stands in a frame, the
 * frame's element must be what it finds. Where the PCI is the page, the document's own test says
 * the rest.
 *
 * @param frame The PCI's document's frame.
 * @param aim The point, in the page.
 * @returns What the test found instead, empty where it found the frame or the PCI is the page.
 */
const pageHitAt = async (frame: Frame, aim: Point): Promise<string> => {
  if (frame.parentFrame() === null) {
    return (await frame.evaluate((point) => {
      const size = window.harnessKept?.viewport() ?? { height: 0, width: 0 };

      return point.x < 0 || point.y < 0 || point.x >= size.width || point.y >= size.height;
    }, aim))
      ? "nothing, the point lying outside the page's viewport"
      : "";
  }

  const element = await frame.frameElement();
  const found = await element.evaluate((owner, point) => {
    if (point.x < 0 || point.y < 0 || point.x >= innerWidth || point.y >= innerHeight) {
      return "nothing, the point lying outside the page's viewport";
    }

    const hit = document.elementFromPoint(point.x, point.y);

    if (hit === owner) {
      return "";
    }

    return hit === null ? "nothing" : `the page's ${hit.localName}`;
  }, aim);

  await element.dispose();

  return found;
};

/**
 * The harness's own run of a promise of Chrome's, which fails as the harness does.
 */
type Attempt<F> = <A>(step: string, run: () => Promise<A>) => Effect.Effect<A, F>;

/**
 * Find where a PCI's document stands in the page, once its frame is a child of the page that draws
 * content, or fail as the input it was found for was lost.
 *
 * @param frame The document's frame.
 * @param attempt The harness's run of a promise.
 * @param step The input, for a failure.
 * @param lost The failure where the document cannot take the input.
 * @returns Where it stands.
 */
const standing = <F, L>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  lost: (why: string) => L,
): Effect.Effect<Placed, F | L> =>
  Effect.gen(function* stood() {
    const parent = frame.parentFrame();

    if (parent !== null && parent.parentFrame() !== null) {
      return yield* Effect.fail(lost("the PCI's frame stands inside another frame, not the page"));
    }

    const placed = yield* attempt(`find where the PCI stands for ${step}`, () => placedIn(frame));

    if (placed.drawn.width <= 0 || placed.drawn.height <= 0) {
      return yield* Effect.fail(lost("the PCI's frame draws no content: it is not displayed"));
    }

    return placed;
  });

/**
 * Hit-test the page where the PCI's document is aimed at, and fail at once where the page's own
 * test finds something else there.
 *
 * @param frame The document's frame.
 * @param attempt The harness's run of a promise.
 * @param step The input, for a failure.
 * @param aim The point, in the page.
 * @param lost The failure where the test finds something else.
 * @returns Nothing, where it finds the frame.
 */
const pageHitTested = <F, L>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  aim: Point,
  lost: (why: string) => L,
): Effect.Effect<void, F | L> =>
  Effect.flatMap(
    attempt(`hit-test the page for ${step}`, () => pageHitAt(frame, aim)),
    (found) =>
      found === ""
        ? Effect.void
        : Effect.fail(
            lost(
              `the page's own hit test at ${String(aim.x)},${String(aim.y)} finds ${found}, not the PCI`,
            ),
          ),
  );

/**
 * Read what a PCI's document has heard, after two of its frames, or fail as the input it was read
 * for was lost where the harness's listeners were never installed in it.
 *
 * @param frame The document's frame.
 * @param attempt The harness's run of a promise.
 * @param step The input and the reading, for a failure.
 * @param lost The failure.
 * @returns What it has heard.
 */
const heardIn = <F, L>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  lost: (why: string) => L,
): Effect.Effect<Heard, F | L> =>
  Effect.flatMap(
    attempt(`read what the PCI heard ${step}`, () => frame.evaluate(heardSoFar)),
    (heard) =>
      heard === null
        ? Effect.fail(
            lost(
              "the PCI's document has none of the harness's listeners: its page did not install `listening` before the document's own scripts",
            ),
          )
        : Effect.succeed(heard),
  );

/**
 * Wait, in the page, until its window has heard the harness's mark carrying a nonce from a frame,
 * and the viewport the frame last told it has is the content box the page lays the frame's element
 * out at now: the box by its computed `width` and `height`, untransformed and unrounded, less its
 * borders and padding where its box sizing counts them in, and the viewport whole pixels, so less
 * than a pixel apart. It looks at once, and again on each `message` from that frame, the mark, a
 * `resize` the frame told, or a height the frame posted, which the page's frame host applies to
 * the element in its own listener, ahead of this one. Where the element holds no frame, nothing is
 * waited for.
 *
 * The page never compares a size it read with one the frame read at another moment: the frame
 * tells every size it takes, in order, and the box is read as each is heard, so a height applied,
 * or a size taken, between two readings cannot leave the wait looking for a change that has
 * already come.
 *
 * @param element The frame's element.
 * @param nonce The mark's nonce.
 * @returns Once the mark has been heard and the frame's viewport is its box; false, waiting for
 *   nothing, where the page has none of the harness's listeners.
 * @constraint The page's frame host listens for the frame's messages at the window from the start
 *   of the frame (`window.onmessage`, set before the frame is made), so its listener runs ahead of
 *   this one, which is added later, for every message: a height it applies is in the box by the time
 *   this listener looks.
 * @see https://dom.spec.whatwg.org/#concept-event-listener-invoke
 */
const sizeHeard = async (element: Element, nonce: string): Promise<boolean> => {
  const marks = window.harnessMarks;
  const sizes = window.harnessSizes;

  if (marks === undefined || sizes === undefined) {
    return false;
  }

  const source = element instanceof HTMLIFrameElement ? element.contentWindow : null;

  if (source === null) {
    return true;
  }

  const settled = (): boolean => {
    const told = sizes.get(source);

    if (marks.get(source)?.has(nonce) !== true || told === undefined) {
      return false;
    }

    const style = getComputedStyle(element);
    const counted = style.boxSizing === "border-box";
    const [width = 0, height = 0, across = 0, down = 0] = [
      [style.width],
      [style.height],
      counted
        ? [style.borderLeftWidth, style.paddingLeft, style.paddingRight, style.borderRightWidth]
        : [],
      counted
        ? [style.borderTopWidth, style.paddingTop, style.paddingBottom, style.borderBottomWidth]
        : [],
    ].map((values) =>
      values.reduce((total, value) => total + Number(value.slice(0, -"px".length)), 0),
    );

    return Math.abs(width - across - told.width) < 1 && Math.abs(height - down - told.height) < 1;
  };

  if (settled()) {
    return true;
  }

  const ended = Promise.withResolvers<null>();
  const listener = (event: MessageEvent): void => {
    if (event.source === source && settled()) {
      ended.resolve(null);
    }
  };

  window.addEventListener("message", listener);
  await ended.promise;
  window.removeEventListener("message", listener);

  return true;
};

/**
 * Have a frame's document post the harness's mark, carrying a nonce, to its page: `harnessMark`,
 * which waits two of the document's frames and then a 0 ms timer, on the clock it kept before its
 * own scripts ran, and posts through the parent it had then, so no script of the PCI's can take
 * the mark, move it or stop it.
 *
 * @param nonce The mark's nonce.
 * @returns Once the mark is posted; false, posting nothing, where the harness's listeners are not
 *   in the document.
 * @constraint The mark follows every message the frame posted before it: a window's messages to
 *   another arrive in the order it posted them. Plate's frame page posts a height in its
 *   `ResizeObserver`'s callback, which runs in a frame's rendering, so two of the frame's frames
 *   come after every height it posts for a change already made; and it relays a change either at
 *   once, in the PCI's `qti-interaction-changed` handler, or in a 0 ms timer it sets in its
 *   capturing listener for an input event, which a 0 ms timer set later runs after. The timer
 *   orders the mark; it bounds nothing.
 * @source `packages/plate/src/ui/portable-custom/frame-boot.ts`: `onInput`, whose `setTimeout(…, 0)`
 *   calls `relay`; `relay`, which posts `kind: "changed"`; and the `ResizeObserver` posting
 *   `kind: "height"`.
 * @see https://html.spec.whatwg.org/multipage/web-messaging.html#posting-messages
 * @see https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#timers
 */
const postMark = async (nonce: string): Promise<boolean> => {
  const mark = window.harnessMark;

  if (mark === undefined) {
    return false;
  }

  await mark(nonce);

  return true;
};

/**
 * Hit-test, in the page, the middle of what of a frame's content its viewport shows, by its own
 * `elementFromPoint`, in the same step that reads where the frame's content box lies, so a frame
 * its host resizes between two reads cannot fail it.
 *
 * @param owner The frame's element.
 * @returns What the test found instead of the frame's element, empty where it found it.
 */
const shownAtMiddle = (owner: Element): string => {
  const rect = owner.getBoundingClientRect();
  const style = getComputedStyle(owner);
  const [
    borderLeft = 0,
    borderTop = 0,
    borderRight = 0,
    borderBottom = 0,
    paddingLeft = 0,
    paddingTop = 0,
    paddingRight = 0,
    paddingBottom = 0,
  ] = [
    style.borderLeftWidth,
    style.borderTopWidth,
    style.borderRightWidth,
    style.borderBottomWidth,
    style.paddingLeft,
    style.paddingTop,
    style.paddingRight,
    style.paddingBottom,
  ].map((value) => Number(value.slice(0, -"px".length)));
  const left = Math.max(rect.left + borderLeft + paddingLeft, 0);
  const top = Math.max(rect.top + borderTop + paddingTop, 0);
  const right = Math.min(rect.right - borderRight - paddingRight, innerWidth);
  const bottom = Math.min(rect.bottom - borderBottom - paddingBottom, innerHeight);

  if (right <= left || bottom <= top) {
    return "nothing of it, the frame lying outside the page's viewport";
  }

  const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);

  if (hit === owner) {
    return "";
  }

  return hit === null ? "nothing" : `the page's ${hit.localName}`;
};

/**
 * Hit-test the page at a PCI's frame before anything waits for the frame's own frames: its own
 * `elementFromPoint`, at the middle of what of the frame's content its viewport shows, read in the
 * same step, must find the frame's element. A frame hidden, clipped, covered or out of view, whose
 * frames would not come, fails at once. Where the PCI is the page, there is nothing to find.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's run of a promise.
 * @param step The step, for a failure.
 * @param lost The failure where the page does not show the frame.
 * @returns Nothing, where the page shows it.
 */
export const shownFor = <F, L>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  lost: (why: string) => L,
): Effect.Effect<void, F | L> =>
  frame.parentFrame() === null
    ? Effect.void
    : Effect.flatMap(
        attempt(`hit-test the page at the PCI's frame for ${step}`, async () => {
          const element = await frame.frameElement();
          const found = await element.evaluate(shownAtMiddle);

          await element.dispose();

          return found;
        }),
        (shown) =>
          shown === ""
            ? Effect.void
            : Effect.fail(
                lost(
                  `the page's own hit test at the middle of what of the PCI's frame its viewport shows finds ${shown}, not the PCI`,
                ),
              ),
      );

/**
 * Have a PCI's frame post the harness's mark, carrying a fresh nonce, to its page ({@link
 * postMark}), the page's hit test having found the frame drawn first ({@link shownFor}), since the
 * mark waits for the frame's own frames; and give the nonce, which only that mark carries, so no
 * script of the frame's can post it before and end a wait for it early.
 *
 * @param frame The PCI's frame, a child of the page.
 * @param attempt The harness's run of a promise.
 * @param step The step, for a failure.
 * @param lost The failure where the page does not show the frame, or the frame has none of the
 *   harness's listeners.
 * @returns The mark's nonce.
 */
export const markOf = <F, L>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  lost: (why: string) => L,
): Effect.Effect<string, F | L> =>
  Effect.gen(function* marked() {
    yield* shownFor(frame, attempt, step, lost);

    const nonce = randomUUID();
    const posted = yield* attempt(`have the PCI's frame post the harness's mark for ${step}`, () =>
      frame.evaluate(postMark, nonce),
    );

    if (!posted) {
      return yield* Effect.fail(
        lost(
          "the PCI's frame has none of the harness's listeners: its page did not install `listening` before the frame's own scripts",
        ),
      );
    }

    return nonce;
  });

/**
 * Wait for what a frame's layout says is still to come, and no more: the harness's own mark from
 * that frame ({@link markOf}), which follows every height the frame posted, each of which the
 * page's frame host applies as it hears it; and the frame's viewport, as the frame last told the
 * page, being the content box the page lays its element out at ({@link sizeHeard}); then two of
 * the frame's own frames and two of the page's, once, so the page has drawn the frame where it
 * lays it out.
 *
 * The mark is taken on every settle, so the harness holds no copy of how plate's frame page
 * measures the height it posts: whatever the frame posted before the mark has been heard and
 * applied once the mark has. The frame tells the page each size it takes, so the page compares its
 * box with the frame's latest size as it hears it, and never with one the harness read at another
 * moment: a height applied between two such readings once left the wait looking for a `resize`
 * that had already come. Nothing waits for a layout that stays the same: a frame whose content
 * changes its height every frame is pressed all the same, and the check after the press says
 * whether the press was delivered. Every wait ends on an event: a message of the frame's at the
 * page's window, its mark, which the harness itself has the frame post on the frame's kept clock,
 * or a size it tells at its `resize`; or a frame of either document's kept clock.
 *
 * @param frame The frame, a child of the page, which its mark ({@link markOf}) has the page's hit
 *   test find drawn first.
 * @param attempt The harness's run of a promise.
 * @param step The step it is waited for.
 * @param lost The failure where the page or the frame has none of the harness's listeners.
 * @returns Once what was to come has come.
 */
const layoutSettled = <F, L>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  lost: (why: string) => L,
): Effect.Effect<void, F | L> =>
  Effect.gen(function* settling() {
    const page = frame.parentFrame() ?? frame;
    const nonce = yield* markOf(frame, attempt, step, lost);
    const heard = yield* attempt(
      `wait for the page to hear the PCI frame's mark and its size for ${step}`,
      async () => {
        const element = await frame.frameElement();
        const listened = await element.evaluate(sizeHeard, nonce);

        await element.dispose();

        return listened;
      },
    );

    if (!heard) {
      return yield* Effect.fail(
        lost(
          "the page has none of the harness's listeners: it did not install `listening` before its own scripts",
        ),
      );
    }

    const framed = yield* attempt(`wait for two of the PCI's frames for ${step}`, () =>
      frame.evaluate(framesIn),
    );
    const paged = yield* attempt(`wait for two of the page's frames for ${step}`, () =>
      page.evaluate(framesIn),
    );

    if (!framed || !paged) {
      return yield* Effect.fail(
        lost(
          "the PCI's frame or its page has none of the harness's listeners: its page did not install `listening` before their own scripts",
        ),
      );
    }
  });

/**
 * Give the frame a host page's one `iframe` element holds now, none where the page holds no
 * `iframe` or its element no document. Read from the element, never from the page's list of
 * frames, which keeps a frame the page has removed until Playwright hears it detach: with a
 * renderer for each PCI frame (`#specimen/ui/chrome.ts`, `framePerProcess`), a removed frame's
 * process ends apart from the page's, later, so the first frame of the list, read right after a
 * PCI was started again, can be the removed one: 3 of 209 cases of the Alpha suites failed on
 * `frame.frameElement: Frame has been detached` as they started a PCI (2026-11-29).
 *
 * @param page The host page.
 * @returns The frame, `undefined` where there is none.
 */
export const pciFrameOf = async (page: Page): Promise<Frame | undefined> => {
  const element = await page.$("iframe");
  const frame = (await element?.contentFrame()) ?? undefined;

  await element?.dispose();

  return frame;
};

/**
 * Find where a PCI's document stands in the page once what its frame's layout says is still to
 * come has come (see `layoutSettled`), its frame a child of the page that draws content and that
 * the page's own hit test finds at the middle of what of it lies in the page's viewport; or fail
 * at once as the step it was found for was lost. Where the PCI is the page, its viewport is its
 * own.
 *
 * @param frame The document's frame.
 * @param attempt The harness's run of a promise.
 * @param step The step, for a failure.
 * @param lost The failure where the document cannot take the step.
 * @returns Where it stands, read once its layout has settled.
 */
export const settledFor = <F, L>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  lost: (why: string) => L,
): Effect.Effect<Settled, F | L> =>
  Effect.gen(function* settled() {
    const placed = yield* standing(frame, attempt, step, lost);

    if (frame.parentFrame() === null) {
      return settledPlace(placed);
    }

    yield* layoutSettled(frame, attempt, step, lost);

    return settledPlace(yield* standing(frame, attempt, step, lost));
  });

/**
 * Read what a PCI's document draws, by a reader run in it, only once what its frame's layout says
 * is still to come has come ({@link settledFor}): the one way a harness reads where a PCI's parts
 * stand, how large they are drawn, or what its own hit test finds among them, so no read of a
 * PCI's geometry wins a race with the frame's own layout.
 *
 * @param frame The document's frame.
 * @param attempt The harness's run of a promise.
 * @param step The read, for a failure.
 * @param lost The failure where the document cannot be read settled.
 * @param reader The reader, a function of no arguments that Playwright serializes, so it reaches
 *   nothing of the harness's scope.
 * @returns What the reader gave, read once the layout has settled.
 */
export const settledRead = <F, L, R>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  lost: (why: string) => L,
  reader: () => R | Promise<R>,
): Effect.Effect<R, F | L> =>
  Effect.andThen(
    settledFor(frame, attempt, step, lost),
    attempt(step, () => frame.evaluate(reader)),
  );

/**
 * What a state read gives: a PCI's state as its document holds it, booleans, text and counts, and
 * never a length, a box or a point of its layout, which only {@link settledRead} reads. The type
 * holds a reader to serializable values; that they are state, not geometry, is the reader's
 * contract with {@link stateRead}, whose name every caller states.
 */
export type State = boolean | number | object | string | null;

/**
 * Read what a PCI's document holds, by a reader run in it, at once and with no settle: its state
 * alone (an element's press, whether it takes input, how many of something it holds), never a box,
 * a size or a position, which only {@link settledRead} reads. It reads the document as it stands
 * when the question reaches it, ordered after nothing the document's own scripts have still to do
 * (an animation frame, a timer, a promise); a caller that must see the work an input left pending
 * reads it after a settle ({@link settledFor}), whose mark follows two of the document's frames and
 * a timer of its own.
 *
 * @param frame The document's frame.
 * @param attempt The harness's run of a promise.
 * @param step The read, for a failure.
 * @param reader The reader, a function of no arguments that Playwright serializes.
 * @returns What the reader gave.
 */
export const stateRead = <F, R extends State>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  reader: () => R,
): Effect.Effect<R, F> => attempt(step, () => frame.evaluate(reader));

/**
 * Give where a point of a PCI's document is in the page, for a move of a gesture already pressed:
 * its frame's content corner plus the point, the frame a child of the page.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param point The point, in the document.
 * @returns The point, in the page.
 */
export const screenOf = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  point: Point,
): Effect.Effect<Point, F | TapNotDelivered> =>
  Effect.map(
    standing(frame, attempt, "a move", (why) => new TapNotDelivered({ step: "a move", why })),
    (placed) => ({ x: placed.corner.x + point.x, y: placed.corner.y + point.y }),
  );

/**
 * Tell how a heard press missed the point meant: a frame drawn at another size than its document's,
 * both settled once the press has been heard, is scaled; else the press landed elsewhere.
 *
 * @param after What the document has heard since the press.
 * @param target The point meant, in the document's coordinates.
 * @param drawn The size the frame draws its content at.
 * @returns Why the press was not delivered.
 */
const missedBy = (after: Heard, target: Point, drawn: Size): string => {
  const heardAt = `the PCI's document heard it at ${String(after.x)},${String(after.y)}, not at ${String(target.x)},${String(target.y)}, the point meant`;

  return Math.abs(drawn.width - after.size.width) >= 1 ||
    Math.abs(drawn.height - after.size.height) >= 1
    ? `the PCI's frame is scaled: its content is drawn ${String(drawn.width)} by ${String(drawn.height)} pixels for its document's ${String(after.size.width)} by ${String(after.size.height)}, and ${heardAt}`
    : heardAt;
};

/**
 * Tell why a press was not delivered: the document heard not exactly one more trusted press, heard
 * it a pixel or more away from the point meant, or on something else than it was meant for.
 *
 * @param before What the document had heard before.
 * @param after What it has heard since.
 * @param target The point meant, in the document's coordinates.
 * @param drawn The size the frame draws its content at.
 * @param receipt The input whose receipt it was read at, for a failure.
 * @returns Why, empty where the press was delivered.
 */
const pressMissed = (
  before: Heard,
  after: Heard,
  target: Point,
  drawn: Size,
  receipt: string,
): string => {
  const presses = after.counts.pointerdown - before.counts.pointerdown;

  if (presses !== 1) {
    return `the PCI's document heard ${String(presses)} trusted pointerdown events, not one, by the time it heard ${receipt} (pointerdown ${String(before.counts.pointerdown)} to ${String(after.counts.pointerdown)}, pointerup ${String(before.counts.pointerup)} to ${String(after.counts.pointerup)}, pointermove ${String(before.counts.pointermove)} to ${String(after.counts.pointermove)})`;
  }

  if (Math.abs(after.x - target.x) >= 1 || Math.abs(after.y - target.y) >= 1) {
    return missedBy(after, target, drawn);
  }

  return after.onMeant ? "" : "the PCI's document heard it on something else than it was meant for";
};

/**
 * Where a press's probe moves its pointer: half a pixel across from where the press was aimed, so
 * the browser, which drops a move of a finger that stays where it was, sends it, and the press's
 * own release, a pixel's tolerance from the press, still lands where the press did.
 *
 * @param aim Where the press was aimed, in the page.
 * @returns Where the probe moves the pointer, in the page.
 */
export const probedAt = (aim: Point): Point => ({ x: aim.x + 0.5, y: aim.y });

/**
 * The failure where a PCI's document has none of the harness's listeners.
 */
const unlistened =
  "the PCI's document has none of the harness's listeners: its page did not install `listening` before the document's own scripts";

/**
 * Settle a PCI's frame for a press ({@link settledFor}), a settle that fails as the press not
 * delivered: the value every press is aimed from.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The press, for a failure.
 * @returns Where the document stands, settled.
 */
export const settledForPress = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
): Effect.Effect<Settled, F | TapNotDelivered> =>
  settledFor(frame, attempt, step, (why) => new TapNotDelivered({ step, why }));

/**
 * A press sent into a PCI's document whose receipt is still to be heard: where it was aimed and
 * what it was meant for, what the document had heard before it, and the size its frame draws.
 */
interface Sent {
  readonly at: Point;
  readonly before: Heard;
  readonly drawn: Size;
  readonly step: string;
}

/**
 * Aim a press into a PCI's document at what it is meant for and send it: from where the frame
 * stands once its layout has settled to what it asked for, the {@link Settled} value its caller has
 * just taken ({@link settledForPress}); the meant element's box read with the document's own hit
 * test there, which must find that element, and the point inside the content the frame draws; the
 * page's own hit test at the aim finding the frame, the settle's own frames having come; then the
 * press.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The press, for a failure.
 * @param placed Where the document stands, settled.
 * @param target What the press is meant for, and where.
 * @param press The press at a point of the page.
 * @returns Where the press was aimed, on the page and in the document, and what it was sent after.
 */
const pressSent = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  placed: Settled,
  target: Target,
  press: (aim: Point) => Effect.Effect<void, F>,
): Effect.Effect<Pressed & Sent, F | TapNotDelivered> =>
  Effect.gen(function* aimed() {
    const lost = (why: string) => new TapNotDelivered({ step, why });
    const { meant } = target;
    const found = yield* attempt(`hit-test the PCI's document for ${step}`, () =>
      frame.evaluate(meantAt, { slot: pressSlot, target }),
    );
    const { at } = found;
    const missed = missedAt(found, meant);

    yield* found.found !== "absent" &&
    (at.x < 0 || at.y < 0 || at.x >= placed.drawn.width || at.y >= placed.drawn.height)
      ? Effect.fail(
          lost(
            `it is meant for ${String(at.x)},${String(at.y)}, outside the content the PCI's frame draws, ${String(placed.drawn.width)} by ${String(placed.drawn.height)}`,
          ),
        )
      : Effect.void;
    yield* missed === "" ? Effect.void : Effect.fail(lost(missed));

    const aim = { x: placed.corner.x + at.x, y: placed.corner.y + at.y };

    yield* pageHitTested(frame, attempt, step, aim, lost);

    const before = yield* attempt(`read what the PCI heard before ${step}`, () =>
      frame.evaluate(heardNow),
    );

    if (before === null) {
      return yield* Effect.fail(lost(unlistened));
    }

    yield* press(aim);

    return { aim, at, before, drawn: placed.drawn, step };
  });

/**
 * Hear a sent press's receipt: send the input that follows it on the press's own channel, wait in
 * the document for that input's own trusted events, of the kinds given, past what it had heard
 * before the input was sent, and then hold the document to exactly one trusted `pointerdown` more
 * than before the press, at the point meant, on the very element it was meant for. The browser
 * routes one channel's input to a document in the order it was sent, so the following input's
 * receipt, an event of the document's own, says the press has arrived or never will: delivery is
 * confirmed by that event, never assumed from the press's return or a count of frames, and a press
 * the browser lost fails by name with the document's counts, never re-sent.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param sent The press, sent.
 * @param next The input that follows the press on its channel.
 * @param kinds The trusted events the document hears that input as.
 * @param receipt The input, as a failure names it.
 * @returns Nothing, once the press is heard.
 */
const receivedAfter = <F, E>(
  frame: Frame,
  attempt: Attempt<F>,
  sent: Sent,
  next: Effect.Effect<void, E>,
  kinds: readonly Ending[],
  receipt: string,
): Effect.Effect<void, E | F | TapNotDelivered> =>
  Effect.gen(function* received() {
    const lost = (why: string) => new TapNotDelivered({ step: sent.step, why });
    const ahead = yield* attempt(`count what the PCI heard before ${receipt}`, () =>
      frame.evaluate(heardNow),
    );

    if (ahead === null) {
      return yield* Effect.fail(lost(unlistened));
    }

    yield* next;

    const heard = yield* attempt(`wait for the PCI to hear ${receipt}`, () =>
      frame.evaluate(receiptHeard, {
        count: kinds.reduce((total, kind) => total + ahead.counts[kind], 0),
        kinds,
      }),
    );
    const after = yield* attempt(`read what the PCI heard after ${sent.step}`, () =>
      frame.evaluate(heardNow),
    );

    if (!heard || after === null) {
      return yield* Effect.fail(lost(unlistened));
    }

    const why = pressMissed(sent.before, after, sent.at, sent.drawn, receipt);

    yield* why === "" ? Effect.void : Effect.fail(lost(why));
  });

/**
 * Press into a PCI's document on what the press is meant for, and succeed only once the document
 * reports the press: aimed and sent as {@link pressSent} says, then a probe sent on the press's own
 * channel after it, and once the document has heard the probe as one trusted `pointermove` more, it
 * must have heard exactly one trusted `pointerdown` more than before, at the point meant, on that
 * very element, as the press's dispatch began ({@link receivedAfter}).
 *
 * @param frame The PCI's document's frame: the frame it stands in, a child of the page, or the page
 *   where it stands at the top of its tab.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The press, for a failure.
 * @param placed Where the document stands, settled ({@link settledForPress}), just taken.
 * @param target What the press is meant for, and where: an element ({@link meantFor}) and a point
 *   inside its box ({@link Anchor}), or the page beside the PCI's parts ({@link besideParts}) at a
 *   point of the document's own.
 * @param press The press at a point of the page: a click, a tap, or the press that starts a drag,
 *   which makes one new pointer.
 * @param probe The probe, sent on the press's own channel after it: every caller moves the same
 *   pointer half a pixel across from where the press was aimed ({@link probedAt}), a mouse by its
 *   move, a finger by a `touchMove`, which the document hears as one trusted `pointermove` more.
 * @returns Where the press landed, on the page and in the PCI's document.
 */
export const pressInto = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  placed: Settled,
  target: Target,
  press: (aim: Point) => Effect.Effect<void, F>,
  probe: (aim: Point) => Effect.Effect<void, F>,
): Effect.Effect<Pressed, F | TapNotDelivered> =>
  Effect.gen(function* delivered() {
    const sent = yield* pressSent(frame, attempt, step, placed, target, press);

    yield* receivedAfter(
      frame,
      attempt,
      sent,
      probe(sent.aim),
      ["pointermove"],
      "the probe sent after the press",
    );

    return { aim: sent.aim, at: sent.at };
  });

/**
 * The input that follows a held press on its channel, named by what it is: a release, which the
 * document hears as a `pointerup`, or a move, which it hears as a `pointermove`. A receipt waits
 * for that kind alone, so the input it waits on is one the gesture sends.
 */
export type Following<E> =
  | { readonly kind: "move"; readonly sent: Effect.Effect<void, E> }
  | { readonly kind: "release"; readonly sent: Effect.Effect<void, E> };

/**
 * A press sent and held, whose receipt is the next input of its own gesture.
 */
export interface Held<F> extends Pressed {
  /**
   * Send the gesture's next input on the press's channel, named by what it is, a release or a
   * move, and succeed only once the document has heard it as that input's own trusted event, a
   * `pointerup` or a `pointermove`, and the press before it ({@link receivedAfter}).
   */
  readonly heardWith: <E>(next: Following<E>) => Effect.Effect<void, E | F | TapNotDelivered>;
}

/**
 * Press into a PCI's document where its gesture must go on with no input between the press and
 * its own next one, as a release with no move before it does: aimed and sent as {@link pressSent}
 * says, with no probe, the gesture's own next input, its release or its first move, sent on the
 * same channel, is the press's receipt ({@link Held}).
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The press, for a failure.
 * @param placed Where the document stands, settled ({@link settledForPress}), just taken.
 * @param target What the press is meant for, and where.
 * @param press The press at a point of the page.
 * @returns Where the press landed, and its receipt to hear with the gesture's next input.
 */
export const pressHeldInto = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  placed: Settled,
  target: Target,
  press: (aim: Point) => Effect.Effect<void, F>,
): Effect.Effect<Held<F>, F | TapNotDelivered> =>
  Effect.map(pressSent(frame, attempt, step, placed, target, press), (sent) => ({
    aim: sent.aim,
    at: sent.at,
    heardWith: <E>(next: Following<E>) =>
      receivedAfter(
        frame,
        attempt,
        sent,
        next.sent,
        next.kind === "release" ? ["pointerup"] : ["pointermove"],
        `the gesture's ${next.kind} after the press`,
      ),
  }));

/**
 * The trusted events a stroke's end is heard as: its release, or the browser's cancel of its
 * pointer.
 */
const strokeEnds: readonly Ending[] = ["pointercancel", "pointerup"];

/**
 * What a stroke the harness sent into a PCI's document came to, as the document heard it: how many
 * of its pointers the browser cancelled, taking the gesture for its own, none where the stroke
 * ended in its own release.
 */
export interface Stroked {
  readonly cancelled: number;
}

/**
 * Send a stroke of a pointer already pressed into a PCI's document, its moves and its release
 * sent one after another without waiting on each, and succeed once the document reports the
 * stroke's end: one trusted `pointerup` or `pointercancel` more than before, an event of the
 * document's own, never a count of frames. The browser coalesces the moves that come within one of
 * its frames into one event, so the document is never asked for one `pointermove` a move; where
 * the stroke ended in its release it is asked for its last move heard where the stroke's last move
 * went, the position a coalesced move carries, so a stroke the browser cut short fails by name.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The stroke, for a failure.
 * @param to Where the stroke's last move goes, in the document's own coordinates.
 * @param stroke The moves and the release, sent in order.
 * @returns How many of the stroke's pointers the browser cancelled.
 */
export const strokeInto = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  to: Point,
  stroke: Effect.Effect<void, F>,
): Effect.Effect<Stroked, F | TapNotDelivered> =>
  Effect.gen(function* stroked() {
    const lost = (why: string) => new TapNotDelivered({ step, why });
    const before = yield* attempt(`read what the PCI heard before ${step}`, () =>
      frame.evaluate(heardNow),
    );

    if (before === null) {
      return yield* Effect.fail(lost(unlistened));
    }

    yield* stroke;

    const gone = <A>(read: Effect.Effect<A, F>): Effect.Effect<A, F | TapNotDelivered> =>
      Effect.catchCause(read, (cause): Effect.Effect<never, F | TapNotDelivered> =>
        frame.isDetached()
          ? Effect.fail(
              lost(
                "the PCI's frame went with its page during the stroke: the browser took the gesture for its own",
              ),
            )
          : Effect.failCause(cause),
      );
    const ended = yield* gone(
      attempt(`wait for the PCI to hear the end of ${step}`, () =>
        frame.evaluate(receiptHeard, {
          count: before.counts.pointerup + before.counts.pointercancel,
          kinds: strokeEnds,
        }),
      ),
    );
    const after = yield* gone(
      attempt(`read what the PCI heard after ${step}`, () => frame.evaluate(heardNow)),
    );

    if (!ended || after === null) {
      return yield* Effect.fail(lost(unlistened));
    }

    const cancelled = after.counts.pointercancel - before.counts.pointercancel;

    yield* cancelled === 0 &&
    (Math.abs(after.moved.x - to.x) >= 1 || Math.abs(after.moved.y - to.y) >= 1)
      ? Effect.fail(
          lost(
            `the PCI's document heard the stroke's last move at ${String(after.moved.x)},${String(after.moved.y)}, not at ${String(to.x)},${String(to.y)}, where it went`,
          ),
        )
      : Effect.void;

    return { cancelled };
  });

/**
 * Tell why a release meant at a point of a PCI's document was not delivered there: the document
 * heard not exactly one more trusted release, or heard it a pixel or more away from the point.
 *
 * @param before What the document had heard before.
 * @param after What it has heard since.
 * @param target The point meant, in the document's coordinates.
 * @returns Why, empty where the release was heard at the point.
 */
const releaseOffPoint = (before: Heard, after: Heard, target: Point): string => {
  const releases = after.counts.pointerup - before.counts.pointerup;

  if (releases !== 1) {
    return `the PCI's document heard ${String(releases)} trusted pointerup events, not one`;
  }

  return Math.abs(after.release.x - target.x) >= 1 || Math.abs(after.release.y - target.y) >= 1
    ? `the PCI's document heard it at ${String(after.release.x)},${String(after.release.y)}, not at ${String(target.x)},${String(target.y)}, the point meant`
    : "";
};

/**
 * Tell why a release meant for an element of a PCI's document was not delivered: it was not heard
 * at the point meant ({@link releaseOffPoint}), or the document's own hit test at the release's
 * point, as the release's dispatch began, found nothing of what the drop was meant for.
 *
 * @param before What the document had heard before.
 * @param after What it has heard since.
 * @param target The point meant, in the document's coordinates.
 * @returns Why, empty where the release was delivered.
 */
const releaseMissed = (before: Heard, after: Heard, target: Point): string => {
  const off = releaseOffPoint(before, after, target);

  if (off !== "") {
    return off;
  }

  return after.release.onMeant
    ? ""
    : "the PCI document's own hit test at the release's point, as its dispatch began, finds nothing of what the drop was meant for";
};

/**
 * Tell why a release meant outside a PCI's frame was not delivered there: by a mouse, the page must
 * hear exactly one trusted release more, at the aim, and the frame's document none; by a finger,
 * which Chrome keeps for the document it went down in, the frame's document must hear exactly one,
 * at the aim in its own coordinates, outside its viewport, and the page none.
 *
 * @param lifted The pointer.
 * @param frame What the frame's document heard before and since.
 * @param frame.after Since.
 * @param frame.before Before.
 * @param page What the page heard before and since.
 * @param page.after Since.
 * @param page.before Before.
 * @param aim The aim, in the page's and in the frame's coordinates.
 * @param aim.at In the frame's.
 * @param aim.page In the page's.
 * @returns Why, empty where the release was delivered outside.
 */
const outsideMissed = (
  lifted: Lifted,
  frame: { readonly after: Heard; readonly before: Heard },
  page: { readonly after: Heard; readonly before: Heard },
  aim: { readonly at: Point; readonly page: Point },
): string => {
  const inFrame = frame.after.counts.pointerup - frame.before.counts.pointerup;
  const inPage = page.after.counts.pointerup - page.before.counts.pointerup;
  const [hearer, silent, heard, point] =
    lifted === "mouse"
      ? (["page", "PCI's document", page.after.release, aim.page] as const)
      : (["PCI's document", "page", frame.after.release, aim.at] as const);
  const [count, silentCount] = lifted === "mouse" ? [inPage, inFrame] : [inFrame, inPage];

  if (silentCount !== 0) {
    return `the ${silent} heard ${String(silentCount)} trusted pointerup events, where a ${lifted}'s release outside the PCI's frame is the ${hearer}'s alone`;
  }

  if (count !== 1) {
    return `the ${hearer} heard ${String(count)} trusted pointerup events, not one`;
  }

  return Math.abs(heard.x - point.x) >= 1 || Math.abs(heard.y - point.y) >= 1
    ? `the ${hearer} heard it at ${String(heard.x)},${String(heard.y)}, not at ${String(point.x)},${String(point.y)}, the point meant`
    : "";
};

/**
 * Let a drag go, and succeed only once the release is heard where it was meant, as a press is:
 * the frame settled to what it asked for ({@link settledFor}), the release aimed from what that
 * layout shows, never from a point converted before the moves that led there, and sent.
 *
 * - **Meant for an element** of the PCI's document, or beside its parts: the element's box read with
 *   the document's own hit test there, which must find it (beside the parts, no part), the point
 *   inside what the frame draws and the page's own hit test at the aim finding the frame; then the
 *   document must hear exactly one trusted `pointerup` more, at that point, over that element, or
 *   over no part, by its own hit test as the release's dispatch began. Its target is never read: a
 *   pointer the PCI captured, or a finger, is released on the element that holds it.
 * - **Meant outside the frame:** the aim, below what the frame draws, inside the page's viewport,
 *   where the page's own hit test finds no part of the frame; then the release must be heard where
 *   Chrome gives it: a mouse's by the page alone, at the aim; a finger's by the frame's document
 *   alone, at the aim in its own coordinates, outside its viewport. A frame that grew over the aim
 *   hears a mouse there, and the release fails.
 *
 * @param frame The PCI's document's frame: a child of the page, or the page.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The release, for a failure.
 * @param drop What the release is meant for, and where.
 * @param lifted The pointer it lifts.
 * @param release The release at a point of the page: the pointer brought to it, then lifted.
 * @returns Where the release landed, on the page and in the PCI's document.
 * @see https://w3c.github.io/pointerevents/#implicit-pointer-capture
 */
export const releaseInto = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  drop: Drop,
  lifted: Lifted,
  release: (aim: Point) => Effect.Effect<void, F>,
): Effect.Effect<Pressed, F | DropNotDelivered> =>
  Effect.gen(function* delivered() {
    const lost = (why: string) => new DropNotDelivered({ step, why });
    const placed = yield* settledFor(frame, attempt, step, lost);
    const page = frame.parentFrame();

    if ("below" in drop) {
      if (page === null) {
        return yield* Effect.fail(lost("the PCI is the page: nothing of the page lies outside it"));
      }

      const at = { x: drop.across, y: placed.drawn.height + drop.below };
      const aim = { x: placed.corner.x + at.x, y: placed.corner.y + at.y };
      const found = yield* attempt(`hit-test the page for ${step}`, () => pageHitAt(frame, aim));

      if (found === "" || found.startsWith("nothing, the point")) {
        return yield* Effect.fail(
          lost(
            `the page's own hit test at ${String(aim.x)},${String(aim.y)} finds ${found === "" ? "the PCI's frame" : found}, where the drop is meant outside the frame`,
          ),
        );
      }

      const frameBefore = yield* heardIn(frame, attempt, `before ${step}`, lost);
      const pageBefore = yield* heardIn(page, attempt, `in the page before ${step}`, lost);

      yield* release(aim);

      const frameAfter = yield* heardIn(frame, attempt, `after ${step}`, lost);
      const pageAfter = yield* heardIn(page, attempt, `in the page after ${step}`, lost);
      const why = outsideMissed(
        lifted,
        { after: frameAfter, before: frameBefore },
        { after: pageAfter, before: pageBefore },
        { at, page: aim },
      );

      yield* why === "" ? Effect.void : Effect.fail(lost(why));

      return { aim, at };
    }

    const found = yield* attempt(`hit-test the PCI's document for ${step}`, () =>
      frame.evaluate(meantAt, { slot: releaseSlot, target: drop }),
    );
    const { at } = found;
    const missed = missedAt(found, drop.meant);

    yield* found.found !== "absent" &&
    (at.x < 0 || at.y < 0 || at.x >= placed.drawn.width || at.y >= placed.drawn.height)
      ? Effect.fail(
          lost(
            `it is meant for ${String(at.x)},${String(at.y)}, outside the content the PCI's frame draws, ${String(placed.drawn.width)} by ${String(placed.drawn.height)}`,
          ),
        )
      : Effect.void;
    yield* missed === "" ? Effect.void : Effect.fail(lost(missed));

    const aim = { x: placed.corner.x + at.x, y: placed.corner.y + at.y };

    yield* pageHitTested(frame, attempt, step, aim, lost);

    const before = yield* heardIn(frame, attempt, `before ${step}`, lost);

    yield* release(aim);

    const after = yield* heardIn(frame, attempt, `after ${step}`, lost);
    const why = releaseMissed(before, after, at);

    yield* why === "" ? Effect.void : Effect.fail(lost(why));

    return { aim, at };
  });

/**
 * Lift a pointer where it pressed, as a tap does, and succeed only once the release is heard there:
 * the document that heard the press must hear exactly one trusted `pointerup` more, at the point of
 * its own the press was heard at, over what the press was meant for (the press's slot copied into
 * the release's before the release is sent) by its own hit test as the release's dispatch began. A
 * frame that moved between the press and the release hears it elsewhere, and the release fails as
 * not delivered, not as the rule's own failure.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The release, for a failure.
 * @param pressed Where the press landed.
 * @param release The release, the pointer not moved.
 * @returns The release, delivered.
 */
export const liftInto = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  pressed: Pressed,
  release: Effect.Effect<void, F>,
): Effect.Effect<void, F | DropNotDelivered> =>
  Effect.gen(function* lifted() {
    const lost = (why: string) => new DropNotDelivered({ step, why });

    yield* attempt(`mean ${step} for what the press was meant for`, () =>
      frame.evaluate(() => {
        const meaning = window.harnessPressMeant;

        if (meaning !== undefined) {
          window.harnessReleaseMeant = meaning;
        }
      }),
    );

    const before = yield* heardIn(frame, attempt, `before ${step}`, lost);

    yield* release;

    const after = yield* heardIn(frame, attempt, `after ${step}`, lost);
    const why = releaseMissed(before, after, pressed.at);

    yield* why === "" ? Effect.void : Effect.fail(lost(why));
  });

/**
 * Let a pointer go at the point it has moved to, as a press that drifts does, and succeed only once
 * the release is heard there: the document that heard the press must hear exactly one trusted
 * `pointerup` more, at that point of its own ({@link releaseOffPoint}). Nothing is meant there, so
 * no element is read.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The release, for a failure.
 * @param at The point the pointer has moved to, in the document's coordinates.
 * @param release The release, the pointer not moved from that point.
 * @returns The release, heard at the point.
 */
export const releasedAt = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  at: Point,
  release: Effect.Effect<void, F>,
): Effect.Effect<void, F | DropNotDelivered> =>
  Effect.gen(function* released() {
    const lost = (why: string) => new DropNotDelivered({ step, why });
    const before = yield* heardIn(frame, attempt, `before ${step}`, lost);

    yield* release;

    const after = yield* heardIn(frame, attempt, `after ${step}`, lost);
    const why = releaseOffPoint(before, after, at);

    yield* why === "" ? Effect.void : Effect.fail(lost(why));
  });

/**
 * Make sure a PCI's document can take a key: its frame a child of the page that draws content, the
 * page's own hit test at the centre of that content finding it, which a PCI that is the page needs
 * not. No size of the document's is read.
 *
 * @param frame The document's frame.
 * @param attempt The harness's run of a promise.
 * @param step The key, for a failure.
 * @returns Nothing, where the document can take it.
 */
const keyable = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
): Effect.Effect<void, F | KeyNotDelivered> =>
  Effect.gen(function* takes() {
    const lost = (why: string) => new KeyNotDelivered({ step, why });
    const placed = yield* standing(frame, attempt, step, lost);

    if (frame.parentFrame() !== null) {
      yield* pageHitTested(
        frame,
        attempt,
        step,
        {
          x: placed.corner.x + placed.drawn.width / 2,
          y: placed.corner.y + placed.drawn.height / 2,
        },
        lost,
      );
    }
  });

/**
 * Send a PCI's document an input it must hear as a number of one trusted event, and succeed only
 * once it has: the document able to take it, after two of its frames, the input, then two more, it
 * has heard exactly that many more than before.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The input, for a failure.
 * @param expected The event the document must hear, and how many of it.
 * @param expected.kind The event.
 * @param expected.count How many of it.
 * @param input The input.
 * @returns The input, delivered.
 */
const heardAs = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  expected: { readonly count: number; readonly kind: Exclude<Counted, "pointerdown"> },
  input: Effect.Effect<void, F>,
): Effect.Effect<void, F | KeyNotDelivered> =>
  Effect.gen(function* heardThat() {
    const lost = (why: string) => new KeyNotDelivered({ step, why });

    yield* keyable(frame, attempt, step);

    const before = yield* heardIn(frame, attempt, `before ${step}`, lost);

    yield* input;

    const after = yield* heardIn(frame, attempt, `after ${step}`, lost);
    const more = after.counts[expected.kind] - before.counts[expected.kind];

    yield* more === expected.count
      ? Effect.void
      : Effect.fail(
          new KeyNotDelivered({
            step,
            why: `the PCI's document heard ${String(more)} trusted ${expected.kind} events, not ${String(expected.count)}`,
          }),
        );
  });

/**
 * Press a key that moves focus into or within a PCI's document, Tab or Shift+Tab, and succeed only
 * once the document reports the move: exactly one trusted `focusin` more. A Tab from the host page
 * is heard there, not in the document, so its `focusin` is what says it arrived.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The key, for a failure.
 * @param key The key's press.
 * @returns The key, delivered.
 */
export const focusInto = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  key: Effect.Effect<void, F>,
): Effect.Effect<void, F | KeyNotDelivered> =>
  heardAs(frame, attempt, step, { count: 1, kind: "focusin" }, key);

/**
 * Send a key to a PCI's document that holds focus, as Playwright names it, and succeed only once
 * the document reports it: a press or a hold (`down:<key>`, a repeat where it is held already) as
 * one trusted `keydown` for each key of its chord (`Control+Enter` is two), a release (`up:<key>`)
 * as one trusted `keyup`.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param key The key, as the harness names it.
 * @param sent The key's sending.
 * @returns The key, delivered.
 */
export const keyInto = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  key: string,
  sent: Effect.Effect<void, F>,
): Effect.Effect<void, F | KeyNotDelivered> =>
  heardAs(
    frame,
    attempt,
    `press ${key}`,
    key.startsWith("up:")
      ? { count: 1, kind: "keyup" }
      : {
          count: (key.startsWith("down:") ? key.slice("down:".length) : key).split("+").length,
          kind: "keydown",
        },
    sent,
  );

/**
 * Tell, in a PCI's document, whether it holds the page's focus on an element a selector finds, at
 * its place among those it finds, once two of its frames have come on the clock it kept before its
 * own scripts ran; false where the harness's listeners are not in it.
 *
 * @param target The selector, and the place.
 * @param target.nth The place, from 0.
 * @param target.selector The selector.
 * @returns Whether the document has focus and that element is its active element.
 */
const focusedOn = async (target: { readonly nth: number; readonly selector: string }) => {
  if (window.harnessKept === undefined) {
    return false;
  }

  await window.harnessKept.frames();

  const element = [...document.querySelectorAll(target.selector)][target.nth];

  return document.hasFocus() && element !== undefined && document.activeElement === element;
};

/**
 * Focus an element of a PCI's document, and succeed only once the document holds the page's focus
 * on it: focusing an element that holds it already makes no `focusin`, so the document's own
 * answer is what says the focus is there.
 *
 * @param frame The PCI's document's frame.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param target The element, by its selector and its place among those it finds.
 * @param target.nth The place, from 0.
 * @param target.selector The selector.
 * @param focus The focusing.
 * @returns The focus, taken.
 */
export const focusOn = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  target: { readonly nth: number; readonly selector: string },
  focus: Effect.Effect<void, F>,
): Effect.Effect<void, F | KeyNotDelivered> =>
  Effect.gen(function* focused() {
    const step = `focus ${target.selector} #${String(target.nth)}`;

    yield* keyable(frame, attempt, step);
    yield* focus;

    const there = yield* attempt(`read where the PCI's focus is after ${step}`, () =>
      frame.evaluate(focusedOn, target),
    );

    yield* there
      ? Effect.void
      : Effect.fail(
          new KeyNotDelivered({ step, why: "the PCI's document does not hold the focus there" }),
        );
  });
