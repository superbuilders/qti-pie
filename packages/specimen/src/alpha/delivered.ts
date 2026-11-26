/**
 * The one way the alpha suites press into a Portable Custom Interaction's document, and send it
 * keys: a press is aimed at a point of the document's own and meant for an element of it, and
 * succeeds only once the document reports exactly one trusted `pointerdown` more, heard at that
 * point on that element; a key only once it reports the trusted `keydown`s, or the `keyup`, the key
 * makes; and a Tab only once it reports exactly one trusted `focusin` more. Otherwise the press
 * fails as `tap not delivered`, the key as `key not delivered`, never as the rule's own failure.
 *
 * A PCI's frame is a sandboxed document of an opaque origin, which Chrome renders in a process of
 * its own. Its frame posts `ready` from its script, which says nothing of the browser: until the
 * browser can hit-test the new frame, a press at its place lands on the host page and is lost,
 * and a rule that then reads the PCI reads a part never pressed.
 *
 * - **Aimed by the document's own coordinates, at what it is meant for.** A harness names the point
 *   it means in the PCI's document and the element the press is meant for there: the PCI's own
 *   element ({@link thePci}), or the PCI's page itself where a rule rests a finger beside the PCI's
 *   parts ({@link onThePage}). The press is aimed at the frame's content corner, past its border
 *   and its padding, plus that point, within the content the frame draws. A harness cannot aim from
 *   the frame's outer box.
 * - **A child of the page, drawn at its own size.** The aim holds only for a frame whose parent is
 *   the page and whose content is drawn at its document's own size. A frame inside another frame
 *   fails at once, as not delivered. A frame scaled by a transform or by zoom shows as a press
 *   heard elsewhere than meant, which is a press not delivered, named as scaled where the two
 *   sizes, both settled once the press has been heard, differ. Nothing compares sizes before a
 *   press or a key: an out-of-process frame learns its size from its own frames, which lag under
 *   load.
 * - **The page's own hit test first, then the document's.** Before anything waits inside the frame,
 *   the page's own `elementFromPoint` at the aim, inside the page's viewport, must find the frame's
 *   element; then the document's own, at the point, the element the press is meant for or one
 *   inside it. A frame hidden, clipped by an ancestor, covered, or out of view there, an aim
 *   outside the viewport, and a point where the meant element is not, fail at once, as not
 *   delivered. Both tests are synchronous and always answer; and a frame the page's hit test finds
 *   is one Chrome draws, so its frames come. A key is held to the page's test at the frame's
 *   centre, and to no size.
 * - **Painted, then sent.** Each input waits for two of the document's own frames, which come only
 *   once it paints, is sent, waits for two more, which come after every input event sent before
 *   them, and reads the counts again.
 * - **Exactly as many, the browser's, where and on what it was meant.** Only a trusted event counts,
 *   one the browser made from input, never one a script dispatched; one press is one `pointerdown`,
 *   so a press heard twice fails too; and the document must have heard it within a pixel of the
 *   point meant, on the element it was meant for, so a press whose element moved away before it
 *   came fails as well.
 *
 * Every wait ends on a hit test or the document's frames, which come whether the page is right or
 * broken once the page's hit test has found the frame; none on a delay.
 *
 * Test support for the alpha suites under `src/alpha/`.
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html#animation-frames
 * @see https://drafts.csswg.org/cssom-view/#dom-document-elementfrompoint
 * @see https://w3c.github.io/pointerevents/#the-pointerdown-event
 * @see https://dom.spec.whatwg.org/#dom-event-istrusted
 */
import { Data, Effect } from "effect";
import type { Frame } from "playwright-core";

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
 * What a press is meant for: an element of the PCI's document, by its selector and its place among
 * those the selector finds, the press landing on it or on one inside it; or the PCI's page itself,
 * its own root or the PCI's element, wherever a press lands on either, never on an element laid
 * over them.
 */
export type Meant =
  | { readonly kind: "element"; readonly nth: number; readonly selector: string }
  | { readonly kind: "page" };

/**
 * The PCI's own element, the one the frame hands the PCI as its `dom`: what a press is meant for
 * unless a rule says otherwise.
 */
export const thePci: Meant = { kind: "element", nth: 0, selector: "[data-pci-dom]" };

/**
 * The PCI's page itself, as a finger a child rests beside the PCI's parts lands: on the page's own
 * root, or on the PCI's element outside its parts, wherever the page's layout puts the spot.
 */
export const onThePage: Meant = { kind: "page" };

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
 * The trusted events the harness counts in a PCI's document.
 */
type Counted = "focusin" | "keydown" | "keyup" | "pointerdown";

/**
 * What a PCI's document has heard since the harness first asked: how many of each trusted event;
 * where, in its own coordinates, it heard the last press, and whether on the element a press was
 * meant for; and its own viewport's size.
 */
interface Heard {
  readonly counts: Readonly<Record<Counted, number>>;
  readonly onMeant: boolean;
  readonly size: Size;
  readonly x: number;
  readonly y: number;
}

declare global {
  interface Window {
    /**
     * What the document has heard since the harness first asked, the last press's target among it.
     */
    harnessHeard?: {
      counts: Record<Counted, number>;
      target: EventTarget | null;
      x: number;
      y: number;
    };
  }
}

/**
 * Count, in the PCI's document, every trusted press, focus move and key it hears from now on, and
 * keep where and on what it heard the last press, where it keeps none of this yet, each at its
 * window as it is captured, before any of the PCI's own listeners can stop it. Then wait for two of
 * the document's frames and give what it has heard, the last press measured against what a press
 * is meant for.
 *
 * @param meant What a press is meant for.
 * @returns What the document has heard.
 */
const heardSoFar = async (meant: Meant): Promise<Heard> => {
  if (window.harnessHeard === undefined) {
    const heard: NonNullable<Window["harnessHeard"]> = {
      counts: { focusin: 0, keydown: 0, keyup: 0, pointerdown: 0 },
      target: null,
      x: Number.NaN,
      y: Number.NaN,
    };

    window.harnessHeard = heard;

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

        heard.counts.pointerdown += 1;
        heard.target = event.target;
        heard.x = event.clientX;
        heard.y = event.clientY;
      },
      { capture: true },
    );
  }

  const first = Promise.withResolvers<number>();

  requestAnimationFrame(first.resolve);
  await first.promise;

  const second = Promise.withResolvers<number>();

  requestAnimationFrame(second.resolve);
  await second.promise;

  const { counts, target, x, y } = window.harnessHeard;
  const element =
    meant.kind === "element" ? document.querySelectorAll(meant.selector)[meant.nth] : undefined;
  const onMeant =
    meant.kind === "element"
      ? element !== undefined && target instanceof Node && element.contains(target)
      : target === document.documentElement ||
        target === document.body ||
        (target instanceof Node &&
          document.querySelector("[data-pci-dom]")?.contains(target) === true);

  return { counts: { ...counts }, onMeant, size: { height: innerHeight, width: innerWidth }, x, y };
};

/**
 * Tell, in a PCI's document, what its own `elementFromPoint` finds at a point instead of what a
 * press there is meant for: the meant element or one inside it, or, on the PCI's page, the page's
 * own root or the PCI's element.
 *
 * @param probe The point, in the document, and what a press there is meant for.
 * @param probe.meant What it is meant for.
 * @param probe.point The point.
 * @returns What the test found instead, empty where it found what was meant.
 */
const meantAt = (probe: { readonly meant: Meant; readonly point: Point }): string => {
  const hit = document.elementFromPoint(probe.point.x, probe.point.y);

  if (hit === null) {
    return "nothing";
  }

  if (probe.meant.kind === "page") {
    return hit === document.documentElement ||
      hit === document.body ||
      document.querySelector("[data-pci-dom]")?.contains(hit) === true
      ? ""
      : `its ${hit.localName}`;
  }

  const element = document.querySelectorAll(probe.meant.selector)[probe.meant.nth];

  return element?.contains(hit) === true ? "" : `its ${hit.localName}`;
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
      drawn: { height: innerHeight, width: innerWidth },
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
    return (await frame.evaluate(
      (point) => point.x < 0 || point.y < 0 || point.x >= innerWidth || point.y >= innerHeight,
      aim,
    ))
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
 * @returns Why, empty where the press was delivered.
 */
const pressMissed = (before: Heard, after: Heard, target: Point, drawn: Size): string => {
  const presses = after.counts.pointerdown - before.counts.pointerdown;

  if (presses !== 1) {
    return `the PCI's document heard ${String(presses)} trusted pointerdown events, not one`;
  }

  if (Math.abs(after.x - target.x) >= 1 || Math.abs(after.y - target.y) >= 1) {
    return missedBy(after, target, drawn);
  }

  return after.onMeant ? "" : "the PCI's document heard it on something else than it was meant for";
};

/**
 * Press into a PCI's document at a point of its own, meant for an element of it, and succeed only
 * once the document reports the press: the frame a child of the page, the point inside the content
 * it draws, the page's own hit test at the aim finding the frame and the document's own at the
 * point finding the element meant, then after two of its frames, the press, and two more, it has
 * heard exactly one trusted `pointerdown` more than before, at that point, on that element.
 *
 * @param frame The PCI's document's frame: the frame it stands in, a child of the page, or the page
 *   where it stands at the top of its tab.
 * @param attempt The harness's own run of a promise of Chrome's, which fails as the harness does.
 * @param step The press, for a failure.
 * @param target The point meant, in the document's own coordinates, and what the press is meant
 *   for there.
 * @param target.at The point.
 * @param target.meant What it is meant for: {@link thePci}, or {@link onThePage}.
 * @param press The press at a point of the page: a click, a tap, or the press that starts a drag,
 *   which makes one new pointer.
 * @returns The press, delivered.
 */
export const pressInto = <F>(
  frame: Frame,
  attempt: Attempt<F>,
  step: string,
  target: { readonly at: Point; readonly meant: Meant },
  press: (aim: Point) => Effect.Effect<void, F>,
): Effect.Effect<void, F | TapNotDelivered> =>
  Effect.gen(function* delivered() {
    const lost = (why: string) => new TapNotDelivered({ step, why });
    const placed = yield* standing(frame, attempt, step, lost);
    const { at, meant } = target;

    yield* at.x < 0 || at.y < 0 || at.x >= placed.drawn.width || at.y >= placed.drawn.height
      ? Effect.fail(
          lost(
            `it is meant for ${String(at.x)},${String(at.y)}, outside the content the PCI's frame draws, ${String(placed.drawn.width)} by ${String(placed.drawn.height)}`,
          ),
        )
      : Effect.void;

    const aim = { x: placed.corner.x + at.x, y: placed.corner.y + at.y };

    yield* pageHitTested(frame, attempt, step, aim, lost);

    const found = yield* attempt(`hit-test the PCI's document for ${step}`, () =>
      frame.evaluate(meantAt, { meant, point: at }),
    );

    yield* found === ""
      ? Effect.void
      : Effect.fail(
          lost(
            `the PCI document's own hit test at ${String(at.x)},${String(at.y)} finds ${found}, not what the press is meant for`,
          ),
        );

    const before = yield* attempt(`read what the PCI heard before ${step}`, () =>
      frame.evaluate(heardSoFar, meant),
    );

    yield* press(aim);

    const after = yield* attempt(`read what the PCI heard after ${step}`, () =>
      frame.evaluate(heardSoFar, meant),
    );
    const why = pressMissed(before, after, at, placed.drawn);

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
    yield* keyable(frame, attempt, step);

    const before = yield* attempt(`read what the PCI heard before ${step}`, () =>
      frame.evaluate(heardSoFar, thePci),
    );

    yield* input;

    const after = yield* attempt(`read what the PCI heard after ${step}`, () =>
      frame.evaluate(heardSoFar, thePci),
    );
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
 * its place among those it finds, once two of its frames have come.
 *
 * @param target The selector, and the place.
 * @param target.nth The place, from 0.
 * @param target.selector The selector.
 * @returns Whether the document has focus and that element is its active element.
 */
const focusedOn = async (target: { readonly nth: number; readonly selector: string }) => {
  const first = Promise.withResolvers<number>();

  requestAnimationFrame(first.resolve);
  await first.promise;

  const second = Promise.withResolvers<number>();

  requestAnimationFrame(second.resolve);
  await second.promise;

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
