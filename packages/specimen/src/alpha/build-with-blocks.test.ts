/**
 * The base-ten blocks' PCI (`urn:fdc:alpha.school:2026:build-with-blocks`) on synthetic look-alikes
 * of the assessment lead's block builds (qti-pie is public, so none is one of her items), hosted as
 * a host hosts them and driven in headless Google Chrome as a child drives them
 * (`#specimen/alpha/build-with-blocks.ts`), and held to the interaction specification of her K–2
 * mastery forms ("Build a number with base-ten blocks, scored by kind") and the owner's rulings,
 * written down here by hand ({@link specification}), never from the module's code:
 *
 * - B1, the key: the item's number built from its standard decomposition, by tapping each piece and
 *   then the mat, and again by dragging each piece onto the mat, posts the count of each kind on
 *   the mat, flats, rods and cubes in place order whatever order the item lists its supply in, an
 *   ordered list of integers, which is the item's correct response, so its `match_correct` scores
 *   it.
 * - B2, the systematic wrong answers: the number made from cubes alone, which the specification
 *   names, cannot be built: cubes stop going onto the mat when the tray has none left, at the
 *   supply (twelve), and what is posted is that build's own counts, never the correct ones. The
 *   tens and the ones swapped, one kind alone (the tens without the ones, the ones without the
 *   tens), and with flats one flat short and the hundreds and the tens swapped (stopped at the
 *   supply's five flats where it holds too few), post their own counts too.
 * - B3, going back, tap then tap (the owner's ruling, 2026-11-25: tap-then-tap for placing and
 *   returning, never a single-tap return): a tap on a piece on the mat chooses it and moves
 *   nothing; the next tap on the tray takes it back, as does dragging it off the mat; and an empty
 *   mat posts NULL. After a tap sets a piece down on either mat, the next tap there is that
 *   gesture's second tap and does nothing, and the one after acts.
 * - B4, resume: a frame bound to the correct response opens with the key's pieces on the mat, relays
 *   nothing and completes with that response; a bound value the PCI could not have posted, one past
 *   the supply (the number in cubes alone) or every count zero (an empty mat it posts as NULL), is
 *   no interaction, and the frame fails rather than show it; an empty list is NULL, as plate reads
 *   it, and opens an empty mat, while NULL written as another cardinality's (`base` or `record` of
 *   `null`), which plate refuses for an ordered response, fails the frame too.
 * - B5, the drawing: the frame holds nothing before the module draws (the island's markup is empty),
 *   and the PCI's element holds no text at all, so no count and no numeral, before and after the
 *   build; ten cubes in a line match a rod and ten rods side by side a flat, on the screen; the
 *   pieces on the mat sit inside it, grouped by kind, the flats above the rods and the rods left of
 *   the cubes.
 * - B6, the module: the database admitted the item and plate accepts it; plate's resolution of its
 *   module facts against the package gives its `module` as the entry and one route, the module's
 *   file in the package, no fallback (the package holds one copy of the module) and no notice; the
 *   island's frame facts carry that route where the host serves it; and the module registers
 *   exactly the item's `custom-interaction-type-identifier`, the module's URN; the properties the
 *   module is handed are the item's supply, as the specification gives it ({@link specification}).
 * - B7, a double tap does what one tap does, on every target: on a piece of the tray it chooses it;
 *   on the mat, with a piece chosen, it puts that one piece there, even where the second tap lands
 *   on the piece the first put down; on a piece of the mat it chooses it; on the tray, with a piece
 *   of the mat chosen, it takes back that one piece. The pieces it does not move stay where they
 *   were.
 * - B8, a drag let go outside the frame: a piece dragged out of the frame is lifted there (faded,
 *   which the rule reads before the release, so a drag that never began cannot pass), and the
 *   release, which the page alone hears, reaches the module (plate's island hands it on), so a rod
 *   let go 40 px under the frame, its body still over the mat it came from, stays on that mat, and
 *   a cube let go there from the tray, touching neither mat, stays in the tray; nothing is left
 *   drawn, no copy follows the pointer, no mat is ringed, and the response is what the mats show.
 * - B8 also, a drag whose capture a right click's context menu takes midway ends there: the piece
 *   stays where it was, nothing is left drawn, and the next drag moves its piece.
 * - B8 also, the drawn box is the drop area under the frame too: a rod dragged from the tray and let
 *   go 8 px under the frame, below the mat's middle, its body over the mat's bottom edge, lands on
 *   the mat; a cube let go 40 px under it, touching no mat, goes back to the tray.
 * - B9, a finger (a touch screen, as Chrome's emulation sends it): tap then tap places a piece, a
 *   double tap is one tap, also where its second tap lands on the piece its first set down, a
 *   finger drags a piece onto the mat and back, and a sideways swipe on the tray's floor moves
 *   nothing and never takes the page anywhere.
 * - B10, a drag that starts on a mat's floor moves nothing, whatever is chosen and wherever it ends:
 *   with a tray piece chosen, a swipe from the mat's floor into the tray; with a mat piece chosen,
 *   a swipe from the tray's floor onto the mat.
 * - B11, the property contract: `data-supply-rods` and `data-supply-cubes` (1 to 19) and
 *   `data-supply-flats` (1 to 9) are the module's only properties, and the two the QTI schema
 *   declares on the element (`data-catalog-idref`, `data-qti-suppress-tts`) are passed over; any
 *   other property, a required one missing, or a count out of its range or written another way is
 *   refused, and the frame fails rather than draw a supply it was not given.
 * - B12, one press at a time: a finger that drags a piece while a mouse drag is open ends the mouse's
 *   drag, so one copy follows one pointer and one piece is lifted; the finger's piece goes onto the
 *   mat, and the mouse's release moves nothing.
 * - B13, the drawing takes every touch: its computed `touch-action` is `none`, so a touch that starts
 *   on it is the child's alone (B9's taps, drags and floor swipe), never a pan of the page or the
 *   browser's swipe back.
 * - B14, no line the child cannot see (the assessment lead's reviewer, 2026-11-29: a rod dragged too
 *   far right "bounces back"; main's ruling, free placement): a piece held at its centre and let go
 *   at any edge's middle or any corner inside a mat's box lands on that mat, inside it, posting its
 *   count; the first of a kind, let go on the empty mat, lies where it was let go, within one
 *   piece's width of the point; a piece dragged along its own mat stays on it and relays nothing;
 *   and every piece let go at the tray's edges and corners goes back to the tray.
 * - B15, the property contract: on every property set the module's record in
 *   `@qti-pie/plate/alpha/pci-modules` (`buildWithBlocks.properties`) admits, the PCI runs; a
 *   property outside the record is refused naming it and every name the record holds; a property
 *   every supply writes left out is refused naming it; and a value just outside its property's
 *   grammar is refused (`#specimen/alpha/pci-contract.ts`).
 * - B16, every hand: a flick (pressed and let go with no move between, by Chrome's own mouse input),
 *   a slow drag of sixty moves and a finger each move a piece of every kind onto the mat at an edge
 *   or corner, the three hands taking turns over B14's points, and back to the tray at the same
 *   point of the tray, each move posting its count.
 *
 * @module
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { availableParallelism } from "node:os";
import { isDeepStrictEqual } from "node:util";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { characterOf, element, int, oneOf, option, string } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Context, Effect, Layer, Option } from "effect";
import { buildWithBlocks } from "@qti-pie/plate/alpha/pci-modules";
import { anchoredAt } from "#specimen/alpha/delivered.ts";
import type { Anchor } from "#specimen/alpha/delivered.ts";
import { caseName, contractOf, judge } from "#specimen/alpha/pci-contract.ts";
import {
  blocksHosted,
  blocksItems,
  blocksPages,
  centreOf,
  chromeFrames,
} from "#specimen/alpha/build-with-blocks.ts";
import type {
  BlocksFrame,
  BlocksHosted,
  BlocksItem,
  Bound,
  Box,
  Kind,
  Place,
  Point,
  Response,
} from "#specimen/alpha/build-with-blocks.ts";
import { reviewedAppliedStyles } from "#specimen/ui/frame-watch.ts";
import { boxHolds } from "#specimen/test/box.ts";

/**
 * How many of a box's cases run at once, each in a page of its own: one per core, as the counter
 * tray's rules drive their trays.
 */
const pagesAtOnce = availableParallelism();

/**
 * Pieces of each kind: a supply, a key or a build.
 */
type Counts = Readonly<Partial<Record<Kind, number>>>;

/**
 * Each fixture's number, its key and its supply, by its name, as its stem and its supply state
 * them: the key is the number's standard decomposition, the one build the supply admits: no
 * other build of the number fits in it. `rods-cubes-74` lists its supply's cubes before its rods.
 */
const specification = {
  "flats-rods-cubes-153": {
    key: { cubes: 3, flats: 1, rods: 5 },
    number: 153,
    supply: { cubes: 12, flats: 5, rods: 9 },
  },
  "flats-rods-cubes-367": {
    key: { cubes: 7, flats: 3, rods: 6 },
    number: 367,
    supply: { cubes: 12, flats: 5, rods: 9 },
  },
  "rods-cubes-38": { key: { cubes: 8, rods: 3 }, number: 38, supply: { cubes: 12, rods: 9 } },
  "rods-cubes-74": { key: { cubes: 4, rods: 7 }, number: 74, supply: { cubes: 12, rods: 9 } },
} as const satisfies Readonly<
  Record<string, { readonly key: Counts; readonly number: number; readonly supply: Counts }>
>;

/**
 * The kinds, in place order.
 */
const kinds: readonly Kind[] = ["flats", "rods", "cubes"];

/**
 * The service that opens an item's PCI in a page of its own.
 */
class Pages extends Context.Service<Pages, Effect.Success<typeof blocksPages>>()(
  "specimen/ui/build-with-blocks.test/Pages",
) {}

/**
 * The response a build posts, as the specification writes it: each kind the supply names, in place
 * order, its count on the mat, an ordered list of integers; NULL for an empty mat.
 *
 * @param supply The supply.
 * @param counts The counts on the mat.
 * @returns The response.
 */
const posted = (supply: Counts, counts: Counts): Response => {
  const named = kinds.filter((kind) => supply[kind] !== undefined);

  return named.every((kind) => (counts[kind] ?? 0) === 0)
    ? { list: null }
    : { list: { integer: named.map((kind) => counts[kind] ?? 0) } };
};

/**
 * The points inside a mat's box a drop is let go at, its edges' middles and its corners, each
 * inside the mat by a fraction of a cube's side, so on the mat's own drawing (its rounded corners
 * included) and outside every piece's ring, which stays half a cube from the mat's edge wherever a
 * piece lies: the right edge first, then the left, as B14 reads them.
 *
 * @param cube A cube's side as drawn, in pixels.
 * @returns Each point, named.
 */
const edgesOf = (cube: number): readonly { readonly at: Anchor; readonly name: string }[] => {
  const edge = cube / 4;
  const corner = cube * 0.35;

  return [
    { at: anchoredAt(1, 0.5, -edge, 0), name: "right edge" },
    { at: anchoredAt(0, 0.5, edge, 0), name: "left edge" },
    { at: anchoredAt(0.5, 0, 0, edge), name: "top edge" },
    { at: anchoredAt(0.5, 1, 0, -edge), name: "bottom edge" },
    { at: anchoredAt(1, 0, -corner, corner), name: "top right corner" },
    { at: anchoredAt(1, 1, -corner, -corner), name: "bottom right corner" },
    { at: anchoredAt(0, 0, corner, corner), name: "top left corner" },
    { at: anchoredAt(0, 1, corner, -corner), name: "bottom left corner" },
  ];
};

/**
 * Give the box of the piece that arrived: the one among the boxes after a move that none before it
 * matches.
 *
 * @param before The boxes before.
 * @param after The boxes after.
 * @returns The box that arrived.
 */
const arrivedIn = (before: readonly Box[], after: readonly Box[]): Box => {
  const arrived = after.filter(
    (box) => !before.some((was) => Math.abs(was.x - box.x) < 0.5 && Math.abs(was.y - box.y) < 0.5),
  );

  assert.strictEqual(arrived.length, 1, "exactly one piece arrived");

  return arrived[0] ?? after[0] ?? { height: 0, width: 0, x: 0, y: 0 };
};

/**
 * Report whether a box lies inside another.
 *
 * @param inner The inner box.
 * @param outer The outer box.
 * @returns Whether it does.
 */
const insideOf = (inner: Box, outer: Box): boolean =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width &&
  inner.y + inner.height <= outer.y + outer.height;

/**
 * Give the point an anchor names inside a box.
 *
 * @param box The box.
 * @param at The anchor.
 * @returns The point.
 */
const anchorIn = (box: Box, at: Anchor): Point => ({
  x: box.x + at.fraction.x * box.width + at.pixels.x,
  y: box.y + at.fraction.y * box.height + at.pixels.y,
});

/**
 * Give how far a point lies from a box: 0 inside it.
 *
 * @param box The box.
 * @param point The point.
 * @returns The distance.
 */
const awayFrom = (box: Box, point: Point): number =>
  Math.hypot(
    Math.max(box.x - point.x, 0, point.x - (box.x + box.width)),
    Math.max(box.y - point.y, 0, point.y - (box.y + box.height)),
  );

/**
 * Put pieces on the mat, each kind's count of them, by tapping each piece and then the mat, or by
 * dragging each onto the mat.
 *
 * @param frame The frame.
 * @param counts The counts.
 * @param how By taps or by drags.
 * @returns The building.
 */
const build = (frame: BlocksFrame, counts: Counts, how: "drag" | "tap") =>
  Effect.asVoid(
    Effect.all(
      kinds
        .flatMap((kind) => Array.from({ length: counts[kind] ?? 0 }, () => kind))
        .map((kind) =>
          how === "tap"
            ? Effect.andThen(frame.tapPiece(kind, "tray"), frame.tapMat("mat"))
            : frame.drag(kind, "tray"),
        ),
    ),
  );

/**
 * Read the count in a place of each kind a supply names.
 *
 * @param frame The frame.
 * @param supply The supply.
 * @param place The place.
 * @returns Each kind's count.
 */
const countsIn = (frame: BlocksFrame, supply: Counts, place: Place) =>
  Effect.map(
    Effect.all(
      kinds
        .filter((kind) => supply[kind] !== undefined)
        .map((kind) => Effect.map(frame.count(kind, place), (count) => [kind, count] as const)),
    ),
    (entries): Counts => Object.fromEntries(entries),
  );

/**
 * Give an item's row of the specification's table, failing the case for an item it lacks.
 *
 * @param item The item.
 * @returns Its row.
 */
const rowOf = (
  item: BlocksItem,
): { readonly key: Counts; readonly number: number; readonly supply: Counts } =>
  Object.entries(specification).find(([id]) => id === item.id)?.[1] ??
  assert.fail(`${item.id} has no row in the specification's table`);

/**
 * A kind's property, by the name HTML's `dataset` gives its `data-*` attribute.
 *
 * @param kind The kind.
 * @returns Its name, `supplyRods` for rods.
 */
const nameOf = (kind: Kind): string => `supply${kind.charAt(0).toUpperCase()}${kind.slice(1)}`;

/**
 * The properties a supply is written as, by the name HTML's `dataset` gives each `data-*`
 * attribute: `supplyRods`, `supplyCubes` and, when flats are offered, `supplyFlats`.
 *
 * @param supply The supply.
 * @returns The properties.
 */
const propertiesOf = (supply: Counts): Readonly<Record<string, string>> =>
  Object.fromEntries(
    kinds.flatMap((kind) => {
      const count = supply[kind];

      return count === undefined ? [] : [[nameOf(kind), String(count)] as const];
    }),
  );

/**
 * The right edge of the rightmost box.
 *
 * @param boxes The boxes.
 * @returns The edge.
 */
const rightOf = (boxes: readonly Box[]): number =>
  Arr.reduce(boxes, Number.NEGATIVE_INFINITY, (most, box) => Math.max(most, box.x + box.width));

/**
 * The left edge of the leftmost box.
 *
 * @param boxes The boxes.
 * @returns The edge.
 */
const leftOf = (boxes: readonly Box[]): number =>
  Arr.reduce(boxes, Number.POSITIVE_INFINITY, (least, box) => Math.min(least, box.x));

/**
 * The bottom edge of the lowest box.
 *
 * @param boxes The boxes.
 * @returns The edge.
 */
const bottomOf = (boxes: readonly Box[]): number =>
  Arr.reduce(boxes, Number.NEGATIVE_INFINITY, (most, box) => Math.max(most, box.y + box.height));

/**
 * The top edge of the highest box.
 *
 * @param boxes The boxes.
 * @returns The edge.
 */
const topOf = (boxes: readonly Box[]): number =>
  Arr.reduce(boxes, Number.POSITIVE_INFINITY, (least, box) => Math.min(least, box.y));

/**
 * Report whether a box lies inside another.
 *
 * @param inner The box inside.
 * @param outer The box around it.
 * @returns Whether it does.
 */
const inside = (inner: Box, outer: Box): boolean =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width &&
  inner.y + inner.height <= outer.y + outer.height;

/**
 * Give a point from a box's corner, as a press names a point inside the box it is meant for.
 *
 * @param point The point.
 * @param box The box.
 * @returns The point from the box's corner.
 */
const fromCorner = (point: Point, box: Box): Point => ({ x: point.x - box.x, y: point.y - box.y });

/**
 * Open an item's PCI, bound to a response, and take it ready.
 *
 * @param hosted The item as hosted.
 * @param bound The response.
 * @returns The running frame.
 */
const opened = (hosted: BlocksHosted, bound: Response) =>
  Effect.gen(function* openedFrame() {
    const open = yield* Pages;
    const frame = yield* open(hosted, bound);

    assert.strictEqual(frame.started, "ready");

    return frame;
  });

/**
 * Give each kind's count of a build, held to its kind's supply: what can be built of it.
 *
 * @param supply The supply.
 * @param counts The build.
 * @returns The counts the supply holds.
 */
const heldTo = (supply: Counts, counts: Counts): Counts =>
  Object.fromEntries(
    kinds.flatMap((kind) => {
      const count = counts[kind];

      return count === undefined ? [] : [[kind, Math.min(count, supply[kind] ?? 0)] as const];
    }),
  );

/**
 * The module's property contract, drawn from its record, which ties no property to another.
 */
const propertyContract = contractOf(buildWithBlocks, () => true);

/**
 * How much work one case of a search may do before the testing library stops it as hung, judged by
 * its work, never the live clock: its process tree's CPU, and a whole window of wall time over
 * which that CPU must move (`caseHang`).
 */
const caseHang = "5 minutes";

/**
 * Give a box's corner, as a key two boxes at the same place share.
 *
 * @param box The box.
 * @returns The key.
 */
const cornerOf = (box: Box): string => `${box.x.toFixed(1)},${box.y.toFixed(1)}`;

/**
 * An item as hosted, with its correct response.
 */
interface HostedItem {
  readonly correct: Response;
  readonly hosted: BlocksHosted;
  readonly item: BlocksItem;
}

/**
 * Host an item, and give it with its correct response.
 *
 * @param item The item.
 * @returns The item as hosted.
 */
const hostedOf = (item: BlocksItem) =>
  Effect.map(blocksHosted(item), (hosted): HostedItem => ({
    correct: { list: { integer: hosted.correct } },
    hosted,
    item,
  }));

/**
 * Every item of the fixture folder as hosted.
 */
const hostedItems = Effect.forEach(blocksItems, hostedOf);

/**
 * Draw one of the items as hosted.
 *
 * @param items The items as hosted.
 * @returns The generator.
 */
const itemOf =
  (items: readonly HostedItem[]): Gen<HostedItem> =>
  (source) =>
    Arr.getUnsafe(items, source.draw(int(0, items.length - 1)));

/**
 * The kinds a supply names, in place order.
 *
 * @param supply The supply.
 * @returns The kinds.
 */
const namedIn = (supply: Counts): readonly Kind[] =>
  kinds.filter((kind) => supply[kind] !== undefined);

/**
 * A case of B1's box: an item, and how its key is put on the mat, by taps or by drags.
 */
interface Keyed {
  readonly entry: HostedItem;
  readonly how: "drag" | "tap";
}

/**
 * Draw a case of B1's box: one of the items, its key put on the mat by tapping each piece and
 * then the mat, or by dragging each piece onto the mat.
 *
 * @param items The items as hosted.
 * @returns The generator.
 */
const keyedOf =
  (items: readonly HostedItem[]): Gen<Keyed> =>
  (source) => ({
    entry: source.draw(itemOf(items)),
    how: source.draw(element(["tap", "drag"])),
  });

/**
 * How many cases {@link keyedOf} draws: each of the four items by taps and by drags.
 */
const KEYED = 4 * 2;

/**
 * A systematic slip of a key, as B2 names them: a kind's count dropped to none or one short, or two
 * kinds' counts swapped.
 */
type Slip =
  | { readonly kind: "dropped" | "short"; readonly of: Kind }
  | { readonly kind: "swapped"; readonly of: readonly [Kind, Kind] };

/**
 * A case of B2's box: an item, and a slip of its key.
 */
interface Slipped {
  readonly entry: HostedItem;
  readonly slip: Slip;
}

/**
 * Draw a case of B2's box: one of the items, and any slip of its key over the kinds its supply
 * names, the hundreds and the tens swapped, the tens and the ones, a kind alone, and one flat
 * short among them.
 *
 * @param items The items as hosted.
 * @returns The generator.
 */
const slippedOf =
  (items: readonly HostedItem[]): Gen<Slipped> =>
  (source) => {
    const entry = source.draw(itemOf(items));
    const named = namedIn(rowOf(entry.item).supply);
    const kind = source.draw(element(["dropped", "short", "swapped"]));

    if (kind === "swapped") {
      const first = source.draw(int(0, named.length - 2));
      const second = source.draw(int(first + 1, named.length - 1));

      return {
        entry,
        slip: { kind, of: [Arr.getUnsafe(named, first), Arr.getUnsafe(named, second)] },
      };
    }

    return {
      entry,
      slip: { kind, of: Arr.getUnsafe(named, source.draw(int(0, named.length - 1))) },
    };
  };

/**
 * How many cases {@link slippedOf} draws: for the two items with flats, each of three kinds dropped
 * or one short and each of three pairs swapped; for the two without, each of two kinds dropped or
 * one short and the one pair swapped.
 */
const SLIPPED = 2 * (3 + 3 + 3) + 2 * (2 + 2 + 1);

/**
 * Give the build a slip makes of a key.
 *
 * @param key The key.
 * @param slip The slip.
 * @returns The build.
 */
const slipOf = (key: Counts, slip: Slip): Counts => {
  switch (slip.kind) {
    case "dropped": {
      return { ...key, [slip.of]: 0 };
    }
    case "short": {
      return { ...key, [slip.of]: (key[slip.of] ?? 0) - 1 };
    }
    case "swapped": {
      const [one, other] = slip.of;

      return { ...key, [one]: key[other] ?? 0, [other]: key[one] ?? 0 };
    }
  }
};

/**
 * Name a slip for a message.
 *
 * @param slip The slip.
 * @returns Its name.
 */
const slipName = (slip: Slip): string => {
  switch (slip.kind) {
    case "dropped": {
      return `the ${slip.of} left out`;
    }
    case "short": {
      return `one of the ${slip.of} short`;
    }
    case "swapped": {
      return `the ${slip.of[0]} and the ${slip.of[1]} swapped`;
    }
  }
};

/**
 * The forms Appendix C writes a value in, by the cardinality it binds: `base` a single value,
 * `list` a multiple or an ordered one, `record` a record.
 */
type ValueForm = "base" | "list" | "record";

/**
 * NULL written in each of Appendix C's forms.
 */
const nullIn: Readonly<Record<ValueForm, Bound>> = {
  base: { base: null },
  list: { list: null },
  record: { record: null },
};

/**
 * A case of B4's NULL box: an item, and the form NULL is bound in.
 */
interface Nulled {
  readonly entry: HostedItem;
  readonly form: ValueForm;
}

/**
 * Draw a case of B4's NULL box: one of the items, bound to NULL in each of Appendix C's forms.
 *
 * @param items The items as hosted.
 * @returns The generator.
 */
const nulledOf =
  (items: readonly HostedItem[]): Gen<Nulled> =>
  (source) => ({
    entry: source.draw(itemOf(items)),
    form: source.draw(element(["list", "base", "record"])),
  });

/**
 * How many cases {@link nulledOf} draws: each of the four items bound to NULL in each of the three
 * forms.
 */
const NULLED = 4 * 3;

/**
 * B11's property contract, as the specification gives it: the most pieces of each kind a supply
 * may offer, and whether every supply offers it; rods and cubes from 1 to 19, each required, and
 * flats from 1 to 9, when flats are offered.
 */
const contract = {
  cubes: { most: 19, required: true },
  flats: { most: 9, required: false },
  rods: { most: 19, required: true },
} as const;

/**
 * The two `data-*` properties the QTI schema declares on the element, by their dataset names: the
 * delivery system's, passed over.
 */
const qtiOwn: readonly string[] = ["catalogIdref", "qtiSuppressTts"];

/**
 * Report whether a text is a count B11 admits: a whole number from 1 to the most, written in
 * decimal digits alone, so with no sign, space or point, and with no leading zero.
 *
 * @param text The text.
 * @param most The most.
 * @returns Whether it is.
 */
const isCountUpTo = (text: string, most: number): boolean =>
  Arr.every(Arr.fromIterable(text), (character) => character >= "0" && character <= "9") &&
  !text.startsWith("0") &&
  Number(text) >= 1 &&
  Number(text) <= most;

/**
 * Give the supply a set of properties offers under B11's contract: none when a property is neither
 * a kind's nor QTI's own, a required kind is missing, or a count is no count its kind admits.
 *
 * @param properties The properties, by dataset name.
 * @returns The supply.
 */
const suppliedBy = (properties: Readonly<Record<string, string>>): Option.Option<Counts> => {
  const names = new Set([...qtiOwn, ...kinds.map(nameOf)]);
  const offered = kinds.flatMap((kind) => {
    const text = properties[nameOf(kind)];

    return text === undefined ? [] : [[kind, text] as const];
  });

  return Object.keys(properties).every((name) => names.has(name)) &&
    kinds.every((kind) => !contract[kind].required || properties[nameOf(kind)] !== undefined) &&
    offered.every(([kind, text]) => isCountUpTo(text, contract[kind].most))
    ? Option.some(Object.fromEntries(offered.map(([kind, text]) => [kind, Number(text)] as const)))
    : Option.none();
};

/**
 * The texts B11's box writes a count as: every text of up to two characters of 0, 1, 2, 9, a plus
 * sign, a space and a point, so each range's ends and the counts past them (0, 1, 9, 10, 19, 20),
 * a leading zero, a sign, a space, a point, the empty text, and texts that are no number.
 */
const countTexts: Gen<string> = string(characterOf(["0", "1", "2", "9", "+", " ", "."]), {
  max: 2,
  min: 0,
});

/**
 * A part of an item's properties written otherwise: a kind's property left out or written as a
 * text, or a property beside the supply's written.
 */
type Variation =
  | { readonly kind: "count"; readonly of: Kind; readonly written: Option.Option<string> }
  | { readonly kind: "stray"; readonly name: string; readonly text: string };

/**
 * Draw a part of B11's box: each kind's property left out or written as any of {@link countTexts},
 * or one of four properties outside the contract, or one of the two QTI's schema declares on the
 * element, written.
 */
const variations: Gen<Variation> = oneOf<Variation>([
  (source) => ({ kind: "count", of: "flats", written: source.draw(option(countTexts)) }),
  (source) => ({ kind: "count", of: "rods", written: source.draw(option(countTexts)) }),
  (source) => ({ kind: "count", of: "cubes", written: source.draw(option(countTexts)) }),
  (source) => {
    const [name, text] = source.draw(
      element([
        ["target", "74"],
        ["supplyTens", "9"],
        ["supply", "9"],
        ["ssml", "<speak/>"],
        ["catalogIdref", "stem"],
        ["qtiSuppressTts", "all"],
      ]),
    );

    return { kind: "stray", name, text };
  },
]);

/**
 * A case of B11's box: an item, and a part of its properties written otherwise.
 */
interface Varied {
  readonly entry: HostedItem;
  readonly variation: Variation;
}

/**
 * Draw a case of B11's box: one of the items, and one of {@link variations}.
 *
 * @param items The items as hosted.
 * @returns The generator.
 */
const variedOf =
  (items: readonly HostedItem[]): Gen<Varied> =>
  (source) => ({ entry: source.draw(itemOf(items)), variation: source.draw(variations) });

/**
 * How many cases {@link variedOf} draws: for each of the four items, each of the three kinds'
 * properties left out or written as one of the 57 texts, and six properties beside them.
 */
const VARIED = 4 * (3 * (1 + 57) + 6);

/**
 * Give an item's properties with a part written otherwise.
 *
 * @param given The item's properties.
 * @param variation The part.
 * @returns The properties.
 */
const variedProperties = (given: Readonly<Record<string, string>>, variation: Variation) => {
  if (variation.kind === "stray") {
    return { ...given, [variation.name]: variation.text };
  }

  const name = nameOf(variation.of);

  return Option.match(variation.written, {
    onNone: () => Object.fromEntries(Object.entries(given).filter(([each]) => each !== name)),
    onSome: (text) => ({ ...given, [name]: text }),
  });
};

/**
 * Name a variation for a message.
 *
 * @param variation The variation.
 * @returns Its name.
 */
const variationName = (variation: Variation): string =>
  variation.kind === "stray"
    ? `${variation.name} written "${variation.text}"`
    : Option.match(variation.written, {
        onNone: () => `${nameOf(variation.of)} left out`,
        onSome: (text) => `${nameOf(variation.of)} written "${text}"`,
      });

/**
 * Each block of the module no case of this suite runs, reviewed, so a block newly unrun fails and
 * one a case comes to run fails until it is taken out: none was reached by a test QPIE-TESTCULL
 * (97d0637e) deleted, and no case of the suite reaches it.
 */
const reviewedUnrun: readonly string[] = [
  "(event              ) => {\n        if (event.button !== 0)  ⟨{\n          return;\n        }⟩",
  "s.pressable(event, at);\n\n        if (pressed === undefined)  ⟨{\n          return;\n        }⟩",
  "return;\n        }\n\n        if (event.buttons === 0)  ⟨{\n          abandon();\n\n          return;\n        }⟩",
  "ndlers.onCarry(under.pressed, under.newest);\n            })  ⟨?? 0⟩",
  ')         =>\n    attributes.length < 2\n       ⟨? attributes.join("")⟩',
  "ind) => [kind, 0]         ));\n\n    if (bound === undefined)  ⟨{\n      return empty;\n    }⟩",
  "ned) {\n      return empty;\n    }\n\n    if (!isRecord(bound))  ⟨{\n      return undefined;\n    }⟩",
  'onst list = Object.keys(bound).length === 1 ? bound["list"]  ⟨: undefined⟩',
  "p = measured.rods.width === 0 || measured.cubes.width === 0  ⟨? 0⟩",
  "tening = new AbortController();\n    const pressing = { end:  ⟨()       => {}⟩",
  "xtent = extents[kind];\n      const onMat = placed.get(kind)  ⟨?? 0⟩",
  "const interaction              = {\n      checkValidity:  ⟨() => true⟩",
  '{\n      checkValidity: () => true,\n      getCustomValidity:  ⟨() => ""⟩',
  'esponse(), response(), "closed");\n      },\n      setStatus:  ⟨(next) => {\n        status = next;\n        hand = { kind: "empty" };\n        pressing.end();\n        release();\n        layout();\n      }⟩',
  'by.kind === "dropped" ? by.at : (slotted.find(free)  ⟨?? slotCorner(kind, place, 0)⟩',
  "= away;\n          }\n        }\n      }\n\n      return nearest  ⟨?? within⟩",
  '}\n\n      return target.kind === "place" ? target.place  ⟨: undefined⟩',
  "=> {\n      const element = node instanceof Element ? node  ⟨: undefined⟩",
  'lace", place: place === mats.mat ? "mat" : "tray" };\n      } ⟨return { kind: "beside" };⟩',
  "pressable: (event, at) => {\n          if (!interacting())  ⟨{\n            return;\n          }⟩",
  'stening.signal,\n    );\n\n    svg.addEventListener("keydown",  ⟨(event) => {\n      if (!interacting()) {\n        return;\n      }\n\n      if (event.key === "Enter" || event.key === " ") {\n        event.preventDefault();\n        tap(targetOf(event.target));\n      } else if (event.key === "Escape") {\n        hand = { kind: "empty" };\n        layout();\n      }\n    }⟩',
];

layer(Layer.effect(Pages, blocksPages), { excludeTestServices: true })(
  "the base-ten blocks' PCI on its synthetic items",
  (it) => {
    it.effect("the fixture folder holds exactly the specification's items", () =>
      Effect.sync(() => {
        assertThat(
          blocksItems.map((item) => item.id),
          multisetOf(Object.keys(specification)),
        );
      }),
    );

    it.effect(
      "each item's supply admits its key as the one build of its number: no other build of it fits in the supply",
      () =>
        Effect.sync(() => {
          for (const [id, row] of Object.entries(specification)) {
            const supply: Counts = row.supply;
            const key: Counts = row.key;
            const upTo = (kind: Kind): readonly number[] =>
              Array.from({ length: (supply[kind] ?? 0) + 1 }, (_, count) => count);
            const builds = upTo("flats").flatMap((flats) =>
              upTo("rods").flatMap((rods) => {
                const cubes = row.number - 100 * flats - 10 * rods;

                return cubes >= 0 && cubes <= (supply.cubes ?? 0) ? [{ cubes, flats, rods }] : [];
              }),
            );

            assert.deepStrictEqual(
              builds,
              [{ cubes: key.cubes ?? 0, flats: key.flats ?? 0, rods: key.rods ?? 0 }],
              `${id}'s supply admits ${JSON.stringify(builds)}`,
            );
          }
        }),
    );

    it.effect(
      `B15: the module holds to its record of properties: every set it admits runs, and a stray or a missing property is refused naming it, ${String(propertyContract.count)} cases`,
      (ctx) =>
        Effect.gen(function* contracted() {
          const open = yield* Pages;
          const hosted = yield* Effect.orDie(
            blocksHosted(blocksItems[0] ?? assert.fail("no fixture item")),
          );

          assert.deepStrictEqual(
            propertyContract.unwritten,
            [],
            "every value of the record is one a set writes",
          );

          return yield* searched(
            ctx,
            exhaust(
              {
                box: "property sets covering, in each form, each value the record writes (each enumeration value, each integer's two least and two greatest, each text at its least and its most length, each group left out and written whole), each property outside the record beside one of them, each set less a property its form or a group it writes always holds or with one of another form's, and each set writing one property just outside its grammar (below its least, above its most, a leading zero, no enumeration value, a padded text)",
                caseHang,
                coverage: noCoverage,
                generator: propertyContract.cases,
                literal: caseName,
                oracle: {
                  kind: "specification",
                  name: "plate's record of the module's properties (buildWithBlocks.properties)",
                },
                suite: "alpha/build-with-blocks-contract",
              },
              (contractCase) =>
                Effect.scoped(
                  Effect.gen(function* refusedOrRun() {
                    const frame = yield* open(
                      { ...hosted, properties: contractCase.properties },
                      { list: null },
                    );

                    judge(
                      buildWithBlocks,
                      contractCase,
                      frame.started,
                      yield* Effect.orDie(frame.thrown),
                    );
                  }),
                ),
            ),
          );
        }),
    );

    for (const item of blocksItems) {
      /**
       * The item as hosted, and its correct response.
       */
      const hostedItem = hostedOf(item);

      it.effect(
        `${item.id}: B6, admitted, its module resolved by QTI's resolution to plate's file, which registers its type`,
        () =>
          Effect.scoped(
            Effect.gen(function* moduleNamed() {
              const { hosted } = yield* hostedItem;
              const frame = yield* opened(hosted, { list: null });
              const { id } = buildWithBlocks;

              assert.strictEqual(hosted.verdict, "accepted");
              assert.deepStrictEqual(hosted.resolution, {
                entry: Option.some(id),
                notices: [],
                routes: [
                  { fallback: Option.none(), id, primary: Option.some(buildWithBlocks.path) },
                ],
              });
              assert.deepStrictEqual(hosted.frame, {
                entry: id,
                loader: "/frame.html",
                routes: [{ id, primary: `/package/${buildWithBlocks.path}` }],
              });
              assert.deepStrictEqual(yield* frame.registered, [hosted.typeIdentifier]);
              assert.strictEqual(hosted.typeIdentifier, buildWithBlocks.typeIdentifier);
              assert.deepStrictEqual(hosted.properties, propertiesOf(rowOf(item).supply));
            }),
          ),
      );

      it.effect(
        `${item.id}: B2, cubes alone stop at the supply, and the build posts its own counts`,
        () =>
          Effect.scoped(
            Effect.gen(function* cubesAlone() {
              const { correct, hosted } = yield* hostedItem;
              const row = rowOf(item);
              const cubes = row.supply.cubes ?? 0;
              const alone = yield* opened(hosted, { list: null });

              yield* build(alone, { cubes }, "tap");
              assert.strictEqual(yield* alone.count("cubes", "tray"), 0);
              yield* alone.tapMat("tray");
              yield* alone.tapMat("mat");
              assert.strictEqual(yield* alone.count("cubes", "mat"), cubes);
              assert.ok(cubes < row.number, "the supply cannot make the number from cubes alone");
              yield* alone.relayed(posted(row.supply, { cubes }));
              assert.notDeepEqual(posted(row.supply, { cubes }), correct);
            }),
          ),
      );

      it.effect(
        `${item.id}: B3, a piece goes back tap then tap, never by one tap, and by a drag, and an empty mat is NULL`,
        () =>
          Effect.scoped(
            Effect.gen(function* back() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });

              yield* build(frame, { rods: 1 }, "drag");
              yield* frame.relayed(posted(row.supply, { rods: 1 }));
              yield* frame.tapPiece("rods", "mat");
              assert.strictEqual(yield* frame.chosen("rods", "mat"), 1);
              assert.strictEqual(yield* frame.count("rods", "mat"), 1);
              yield* frame.tapMat("tray");
              yield* frame.relayed({ list: null });
              assert.strictEqual(yield* frame.count("rods", "tray"), row.supply.rods);
              assert.strictEqual(yield* frame.chosen("rods", "tray"), 0);
              yield* frame.tapPiece("rods", "tray");
              assert.strictEqual(
                yield* frame.chosen("rods", "tray"),
                0,
                "after a tap sets a piece down on the tray, the next tap there is the gesture's second tap and does nothing",
              );
              yield* frame.tapPiece("rods", "tray");
              assert.strictEqual(
                yield* frame.chosen("rods", "tray"),
                1,
                "the tap after the gesture's second acts: it chooses a piece of the tray",
              );
              yield* frame.tapMat("mat");
              yield* frame.relayed(posted(row.supply, { rods: 1 }));
              yield* frame.tapPiece("rods", "mat");
              assert.strictEqual(
                yield* frame.chosen("rods", "mat"),
                0,
                "after a tap sets a piece down on the mat, the next tap there is the gesture's second tap and does nothing",
              );
              yield* frame.tapPiece("rods", "mat");
              assert.strictEqual(
                yield* frame.chosen("rods", "mat"),
                1,
                "the tap after the gesture's second acts: it chooses a piece of the mat",
              );
              yield* frame.tapMat("tray");
              yield* frame.relayed({ list: null });
              assert.strictEqual(yield* frame.count("rods", "tray"), row.supply.rods);
              yield* build(frame, { cubes: 1 }, "drag");
              yield* frame.relayed(posted(row.supply, { cubes: 1 }));
              yield* frame.drag("cubes", "mat");
              yield* frame.relayed({ list: null });
              assert.strictEqual(yield* frame.count("cubes", "tray"), row.supply.cubes);
              assert.deepStrictEqual(yield* frame.complete, { list: null });
            }),
          ),
      );

      it.effect(
        `${item.id}: B4, a bound response resumes, and one past the supply or all zeros fails the frame`,
        () =>
          Effect.scoped(
            Effect.gen(function* resume() {
              const { correct, hosted } = yield* hostedItem;
              const row = rowOf(item);
              const open = yield* Pages;
              const frame = yield* opened(hosted, correct);

              assert.deepStrictEqual(yield* countsIn(frame, row.supply, "mat"), row.key);
              assert.deepStrictEqual(yield* frame.relays, []);
              assert.deepStrictEqual(yield* frame.complete, correct);

              const past = yield* open(hosted, posted(row.supply, { cubes: row.number }));

              assert.strictEqual(past.started, "failed");

              const zeros = kinds.filter((kind) => row.supply[kind] !== undefined).map(() => 0);
              const empty = yield* open(hosted, { list: { integer: zeros } });

              assert.strictEqual(empty.started, "failed");

              const none = yield* opened(hosted, { list: { integer: [] } });

              assert.deepStrictEqual(
                yield* countsIn(none, row.supply, "mat"),
                Object.fromEntries(
                  kinds.filter((kind) => row.supply[kind] !== undefined).map((kind) => [kind, 0]),
                ),
              );
            }),
          ),
      );

      it.effect(
        `${item.id}: B5, nothing before the module draws, no text, pieces to scale, and the mat's pieces on it in kind groups`,
        () =>
          Effect.scoped(
            Effect.gen(function* drawing() {
              const { correct, hosted } = yield* hostedItem;
              const row = rowOf(item);

              assert.strictEqual(hosted.markup, "");

              const frame = yield* opened(hosted, { list: null });

              assert.strictEqual(yield* frame.text, "");

              const [cube] = yield* frame.boxes("cubes", "tray");
              const [rod] = yield* frame.boxes("rods", "tray");
              const [flat] =
                row.supply.flats === undefined ? [] : yield* frame.boxes("flats", "tray");

              assert.ok(cube !== undefined && rod !== undefined, "the tray holds a rod and a cube");
              assert.closeTo(rod.height / cube.height, 10, 0.01);
              assert.closeTo(rod.width / cube.width, 1, 0.01);

              if (flat !== undefined) {
                assert.closeTo(flat.height / cube.height, 10, 0.01);
                assert.closeTo(flat.width / cube.width, 10, 0.01);
              }

              yield* build(frame, row.key, "tap");
              yield* frame.relayed(correct);
              assert.strictEqual(yield* frame.text, "");

              const mat = yield* frame.mat("mat");
              const flats = yield* frame.boxes("flats", "mat");
              const rods = yield* frame.boxes("rods", "mat");
              const cubes = yield* frame.boxes("cubes", "mat");

              assert.ok(
                [...flats, ...rods, ...cubes].every((box) => inside(box, mat)),
                "every piece on the mat lies inside it",
              );
              assert.ok(rightOf(rods) < leftOf(cubes), "the rods sit left of the cubes");

              if (row.supply.flats !== undefined) {
                assert.ok(bottomOf(flats) < topOf(rods), "the flats sit above the rods");
              }
            }),
          ),
      );

      it.effect(
        `${item.id}: a drop released while its carry frame is pending puts the piece down as any drop does, and cancels that frame`,
        () =>
          Effect.scoped(
            Effect.gen(function* pendingCarry() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });

              assert.strictEqual(
                yield* frame.dragReleasedInOneTask("cubes", "tray"),
                1,
                "the release cancelled the carry frame its last move left pending",
              );
              yield* frame.relayed(posted(row.supply, { cubes: 1 }));
              assert.strictEqual(yield* frame.count("cubes", "mat"), 1);
            }),
          ),
      );

      it.effect(
        `${item.id}: B7, a double tap does what one tap does, on a tray piece, on the mat, on a mat piece and on the tray`,
        () =>
          Effect.scoped(
            Effect.gen(function* doubleTaps() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });

              yield* frame.doubleTap("cubes", "tray");
              assert.strictEqual(
                yield* frame.chosen("cubes", "tray"),
                1,
                "a double tap on a piece of the tray chooses it, as one tap does",
              );
              assert.strictEqual(yield* frame.count("cubes", "mat"), 0);

              yield* frame.tapMat("mat");
              yield* frame.relayed(posted(row.supply, { cubes: 1 }));

              /**
               * Where the chosen cube lands on the mat: it is put down there, taken back by drag,
               * chosen again and double-tapped there, so the second tap lands on it.
               */
              const [landing] = yield* frame.boxes("cubes", "mat");
              const mat = yield* frame.mat("mat");

              assert.ok(landing !== undefined, "the cube is on the mat");
              yield* frame.drag("cubes", "mat");
              yield* frame.relayed({ list: null });
              yield* frame.tapPiece("cubes", "tray");
              yield* frame.doubleTapAt(fromCorner(centreOf(landing), mat), "mat");
              yield* frame.relayed(posted(row.supply, { cubes: 1 }));
              assert.strictEqual(yield* frame.count("cubes", "mat"), 1);
              assert.strictEqual(yield* frame.chosen("cubes", "mat"), 0);

              yield* frame.tapPiece("rods", "tray");
              yield* frame.doubleTap("cubes", "mat");
              yield* frame.relayed(posted(row.supply, { cubes: 1, rods: 1 }));
              assert.strictEqual(
                yield* frame.chosen("cubes", "mat"),
                0,
                "a double tap on a piece on the mat, with a rod chosen, puts one rod down and chooses nothing under its second tap",
              );
              yield* frame.tapPiece("cubes", "tray");
              assert.strictEqual(
                yield* frame.chosen("cubes", "tray"),
                1,
                "so the next tap on the tray chooses there",
              );
              assert.strictEqual(yield* frame.count("cubes", "mat"), 1);
              yield* frame.tapMat("mat");
              yield* frame.relayed(posted(row.supply, { cubes: 2, rods: 1 }));
              yield* build(frame, { cubes: 2 }, "drag");
              yield* frame.relayed(posted(row.supply, { cubes: 4, rods: 1 }));

              const before = new Set((yield* frame.boxes("cubes", "mat")).map(cornerOf));

              yield* frame.doubleTap("cubes", "mat");
              assert.strictEqual(
                yield* frame.chosen("cubes", "mat"),
                1,
                "a double tap on a piece of the mat chooses it",
              );
              assert.strictEqual(yield* frame.count("cubes", "mat"), 4);
              yield* frame.doubleTap("rods", "tray");
              yield* frame.relayed(posted(row.supply, { cubes: 3, rods: 1 }));
              assert.strictEqual(
                yield* frame.count("cubes", "mat"),
                3,
                "a double tap on a piece of the tray then takes that one cube back",
              );
              assert.strictEqual(
                yield* frame.chosen("rods", "tray"),
                0,
                "and leaves the piece under its second tap unchosen",
              );
              assert.strictEqual(yield* frame.chosen("cubes", "tray"), 0);

              const after = (yield* frame.boxes("cubes", "mat")).map(cornerOf);

              assert.strictEqual(after.length, 3);
              assert.ok(
                after.every((corner) => before.has(corner)),
                "the cubes left on the mat stay where they were",
              );
              yield* frame.tapPiece("rods", "mat");
              assert.strictEqual(yield* frame.chosen("rods", "mat"), 1);
              assert.strictEqual(yield* frame.count("rods", "mat"), 1);
              assert.deepStrictEqual(
                yield* frame.complete,
                posted(row.supply, { cubes: 3, rods: 1 }),
              );
            }),
          ),
      );

      it.effect(
        `${item.id}: B8, a drag let go outside the frame ends there and leaves nothing drawn`,
        () =>
          Effect.scoped(
            Effect.gen(function* lostRelease() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });

              yield* build(frame, { rods: 2 }, "drag");
              yield* frame.relayed(posted(row.supply, { rods: 2 }));
              assert.strictEqual(
                (yield* frame.dragOut("rods", "mat")).lifted,
                1,
                "the rod dragged out of the frame was lifted before it was let go",
              );
              assert.deepStrictEqual(yield* frame.leftovers, { copies: 0, lifted: 0, ready: 0 });
              assert.strictEqual(yield* frame.count("rods", "mat"), 2);
              assert.strictEqual(
                (yield* frame.dragOut("cubes", "tray")).lifted,
                1,
                "the cube dragged out of the frame was lifted before it was let go",
              );
              assert.deepStrictEqual(yield* frame.leftovers, { copies: 0, lifted: 0, ready: 0 });
              assert.strictEqual(yield* frame.count("cubes", "mat"), 0);
              assert.strictEqual(yield* frame.count("cubes", "tray"), row.supply.cubes);
              yield* frame.drag("rods", "mat");
              yield* frame.relayed(posted(row.supply, { rods: 1 }));
              assert.deepStrictEqual(
                yield* frame.complete,
                posted(row.supply, { rods: 1 }),
                "the mats still answer: a drag after the lost one moves its piece",
              );
            }),
          ),
      );

      it.effect(
        `${item.id}: B8, a drag whose capture a context menu takes midway ends there, moves nothing and leaves nothing drawn`,
        () =>
          Effect.scoped(
            Effect.gen(function* unseenEnd() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });

              yield* build(frame, { rods: 2 }, "drag");
              yield* frame.relayed(posted(row.supply, { rods: 2 }));
              yield* frame.rightClickMidDrag("rods", "mat");
              assert.deepStrictEqual(
                yield* frame.leftovers,
                { copies: 0, lifted: 0, ready: 0 },
                "nothing follows the pointer once the drag ended unseen",
              );
              assert.strictEqual(yield* frame.count("rods", "mat"), 2, "the rod stays on the mat");
              yield* frame.rightClickMidDrag("cubes", "tray");
              assert.deepStrictEqual(yield* frame.leftovers, { copies: 0, lifted: 0, ready: 0 });
              assert.strictEqual(yield* frame.count("cubes", "mat"), 0, "no cube reaches the mat");
              yield* frame.drag("rods", "mat");
              yield* frame.relayed(posted(row.supply, { rods: 1 }));
              assert.deepStrictEqual(
                yield* frame.complete,
                posted(row.supply, { rods: 1 }),
                "the mats still answer: a drag after the one ended unseen moves its piece",
              );
            }),
          ),
      );

      it.effect(
        `${item.id}: B8, a piece let go under the frame over the mat's bottom edge lands on the mat, and one touching no mat goes back`,
        () =>
          Effect.scoped(
            Effect.gen(function* underFrame() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });

              yield* frame.dragBelow("rods", "tray", 8);
              yield* frame.relayed(posted(row.supply, { rods: 1 }));
              assert.strictEqual(
                yield* frame.count("rods", "mat"),
                1,
                "a rod let go under the frame, over the mat's bottom edge, lands on the mat",
              );
              yield* frame.dragBelow("cubes", "tray", 40);
              assert.deepStrictEqual(yield* frame.leftovers, { copies: 0, lifted: 0, ready: 0 });
              assert.strictEqual(
                yield* frame.count("cubes", "mat"),
                0,
                "a cube let go under the frame, touching no mat, goes back to the tray",
              );
              assert.deepStrictEqual(yield* frame.complete, posted(row.supply, { rods: 1 }));
            }),
          ),
      );

      it.effect(
        `${item.id}: B9, a finger taps, double-taps and drags pieces, and a swipe moves nothing and stays on the page`,
        () =>
          Effect.scoped(
            Effect.gen(function* finger() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });
              const address = yield* frame.address;

              yield* frame.touchTapPiece("rods", "tray");
              assert.strictEqual(yield* frame.chosen("rods", "tray"), 1);
              yield* frame.touchTapMat("mat");
              yield* frame.relayed(posted(row.supply, { rods: 1 }));
              yield* frame.touchTapPiece("cubes", "tray");
              yield* frame.touchTapMat("mat");
              yield* frame.touchTapMat("mat");
              yield* frame.relayed(posted(row.supply, { cubes: 1, rods: 1 }));
              yield* frame.touchDrag("rods", "tray");
              yield* frame.relayed(posted(row.supply, { cubes: 1, rods: 2 }));
              yield* frame.touchDrag("cubes", "mat");
              yield* frame.relayed(posted(row.supply, { rods: 2 }));

              yield* frame.touchTapPiece("cubes", "tray");
              yield* frame.touchTapMat("mat");
              yield* frame.relayed(posted(row.supply, { cubes: 1, rods: 2 }));

              /**
               * Where a chosen cube lands: it is put down there, dragged back, chosen again and
               * double-tapped there, so the second tap lands on the cube the first set down.
               */
              const [landing] = yield* frame.boxes("cubes", "mat");
              const mat = yield* frame.mat("mat");

              assert.ok(landing !== undefined, "the cube is on the mat");
              yield* frame.touchDrag("cubes", "mat");
              yield* frame.relayed(posted(row.supply, { rods: 2 }));
              yield* frame.touchTapPiece("cubes", "tray");
              yield* frame.touchDoubleTapAt(fromCorner(centreOf(landing), mat), "mat");
              yield* frame.relayed(posted(row.supply, { cubes: 1, rods: 2 }));
              assert.strictEqual(yield* frame.count("cubes", "mat"), 1);
              assert.strictEqual(yield* frame.chosen("cubes", "mat"), 0);
              assert.deepStrictEqual(yield* frame.leftovers, { copies: 0, lifted: 0, ready: 0 });
              yield* frame.touchSwipe("tray");
              assert.strictEqual(yield* frame.address, address);
              assert.strictEqual(yield* frame.count("rods", "mat"), 2);
              assert.strictEqual(yield* frame.count("cubes", "mat"), 1);
              assert.deepStrictEqual(
                yield* frame.complete,
                posted(row.supply, { cubes: 1, rods: 2 }),
              );
            }),
          ),
      );

      it.effect(
        `${item.id}: B10, a drag that starts on a mat's floor moves nothing, whatever is chosen`,
        () =>
          Effect.scoped(
            Effect.gen(function* floorDrags() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });

              yield* frame.tapPiece("cubes", "tray");
              yield* frame.dragBetween("mat", "tray");
              assert.strictEqual(yield* frame.count("cubes", "mat"), 0);
              yield* build(frame, { rods: 1 }, "drag");
              yield* frame.relayed(posted(row.supply, { rods: 1 }));
              yield* frame.tapPiece("rods", "mat");
              assert.strictEqual(yield* frame.chosen("rods", "mat"), 1);
              yield* frame.dragBetween("tray", "mat");
              assert.strictEqual(yield* frame.count("rods", "mat"), 1);
              assert.strictEqual(yield* frame.chosen("rods", "mat"), 1, "the rod is still chosen");
              assert.deepStrictEqual(
                yield* frame.leftovers,
                { copies: 0, lifted: 0, ready: 1 },
                "so the tray it can go to is still ringed, and nothing else",
              );
              assert.deepStrictEqual(yield* frame.complete, posted(row.supply, { rods: 1 }));
            }),
          ),
      );

      it.effect(
        `${item.id}: B12, one press at a time: a finger's drag during a mouse drag moves the finger's piece alone`,
        () =>
          Effect.scoped(
            Effect.gen(function* twoHands() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });

              assert.deepStrictEqual(yield* frame.twoPresses("rods", "cubes"), {
                copies: 1,
                lifted: 1,
              });
              yield* frame.relayed(posted(row.supply, { cubes: 1 }));
              assert.strictEqual(yield* frame.count("rods", "mat"), 0);
              assert.strictEqual(yield* frame.count("cubes", "mat"), 1);
              assert.deepStrictEqual(yield* frame.leftovers, { copies: 0, lifted: 0, ready: 0 });
              assert.deepStrictEqual(yield* frame.complete, posted(row.supply, { cubes: 1 }));
            }),
          ),
      );

      it.effect(`${item.id}: B13, the drawing takes every touch that starts on it`, () =>
        Effect.scoped(
          Effect.gen(function* touch() {
            const { hosted } = yield* hostedItem;
            const frame = yield* opened(hosted, { list: null });

            assert.strictEqual(yield* frame.touchAction, "none", "touch-action none");
          }),
        ),
      );

      it.effect(
        `${item.id}: B16, a flick, a slow drag and a finger each land a piece at every edge and corner`,
        () =>
          Effect.scoped(
            Effect.gen(function* everyHand() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });
              const cube = (yield* frame.boxes("rods", "tray"))[0]?.width ?? 0;
              const given: Counts = row.supply;
              const present = kinds.filter((kind) => given[kind] !== undefined);
              const counts: Partial<Record<Kind, number>> = {};
              const hands = [
                {
                  how: "a flick, let go with no move between",
                  to: (kind: Kind, from: Place, to: Place, at: Anchor) =>
                    frame.flickAt(kind, from, to, at),
                },
                {
                  how: "a slow drag of sixty moves",
                  to: (kind: Kind, from: Place, to: Place, at: Anchor) =>
                    frame.dragAt(kind, from, to, at, 60),
                },
                {
                  how: "a finger",
                  to: (kind: Kind, from: Place, to: Place, at: Anchor) =>
                    frame.touchDragAt(kind, from, to, at),
                },
              ] as const;

              assert.ok(cube > 0, "a rod is drawn in the tray");

              for (const [turn, hand] of hands.entries()) {
                for (const kind of present) {
                  const edges = edgesOf(cube).slice(0, given[kind] ?? 0);

                  for (const [index, edge] of edges.entries()) {
                    if (index % hands.length !== turn) {
                      continue;
                    }

                    yield* hand.to(kind, "tray", "mat", edge.at);
                    counts[kind] = (counts[kind] ?? 0) + 1;
                    yield* frame.relayed(posted(row.supply, counts));
                    assert.strictEqual(
                      yield* frame.count(kind, "mat"),
                      counts[kind],
                      `${hand.how} lands a ${kind} let go at the mat's ${edge.name}`,
                    );
                    yield* hand.to(kind, "mat", "tray", edge.at);
                    counts[kind] = (counts[kind] ?? 1) - 1;
                    yield* frame.relayed(posted(row.supply, counts));
                    assert.strictEqual(
                      yield* frame.count(kind, "mat"),
                      counts[kind],
                      `${hand.how} takes a ${kind} back, let go at the tray's ${edge.name}`,
                    );
                  }
                }
              }

              assert.deepStrictEqual(yield* frame.leftovers, { copies: 0, lifted: 0, ready: 0 });
              assert.deepStrictEqual(yield* frame.complete, posted(row.supply, counts));
            }),
          ),
      );

      it.effect(
        `${item.id}: B14, a piece let go anywhere over a mat, at every edge and corner, lands on that mat, where it was let go`,
        () =>
          Effect.scoped(
            Effect.gen(function* everyEdge() {
              const { hosted } = yield* hostedItem;
              const row = rowOf(item);
              const frame = yield* opened(hosted, { list: null });
              const cube = (yield* frame.boxes("rods", "tray"))[0]?.width ?? 0;
              const counts: Partial<Record<Kind, number>> = {};
              const given: Counts = row.supply;
              const present = kinds.filter((kind) => given[kind] !== undefined);

              assert.ok(cube > 0, "a rod is drawn in the tray");

              for (const kind of present) {
                const supply = given[kind] ?? 0;
                const reached = edgesOf(cube).slice(0, supply);

                for (const [index, edge] of reached.entries()) {
                  const before = yield* frame.boxes(kind, "mat");
                  const mat = yield* frame.mat("mat");

                  yield* frame.dragAt(kind, "tray", "mat", edge.at, 6);
                  counts[kind] = (counts[kind] ?? 0) + 1;
                  yield* frame.relayed(posted(row.supply, counts));
                  assert.strictEqual(
                    yield* frame.count(kind, "mat"),
                    counts[kind],
                    `a ${kind} let go at the mat's ${edge.name} lands on the mat`,
                  );

                  const landed = arrivedIn(before, yield* frame.boxes(kind, "mat"));

                  assert.ok(
                    insideOf(landed, mat),
                    `the ${kind} let go at the mat's ${edge.name} lies inside the mat`,
                  );
                  assert.ok(
                    index > 0 ||
                      awayFrom(landed, anchorIn(mat, edge.at)) <=
                        Math.min(landed.width, landed.height),
                    `the first ${kind}, let go at the empty mat's ${edge.name}, lies where it was let go, within one piece's width`,
                  );
                }

                const [along] = reached;

                if (along !== undefined && reached.length > 1) {
                  const relays = (yield* frame.relays).length;

                  yield* frame.dragAt(kind, "mat", "mat", along.at, 6);
                  assert.strictEqual(yield* frame.count(kind, "mat"), counts[kind]);
                  assert.strictEqual(
                    (yield* frame.relays).length,
                    relays,
                    "a move along a mat relays nothing",
                  );
                }

                for (const edge of reached) {
                  yield* frame.dragAt(kind, "mat", "tray", edge.at, 6);
                  counts[kind] = (counts[kind] ?? 1) - 1;
                  yield* frame.relayed(posted(row.supply, counts));
                  assert.strictEqual(
                    yield* frame.count(kind, "mat"),
                    counts[kind],
                    `a ${kind} let go at the tray's ${edge.name} lands in the tray`,
                  );
                }
              }

              assert.deepStrictEqual(yield* frame.leftovers, { copies: 0, lifted: 0, ready: 0 });
              assert.deepStrictEqual(yield* frame.complete, posted(row.supply, counts));
            }),
          ),
      );
    }

    it.effect(
      `B1: each item's key, built by taps and by drags, posts the correct response: every item each way, ${String(KEYED)}`,
      (ctx) =>
        Effect.gen(function* keys() {
          const space = keyedOf(yield* hostedItems);

          yield* boxHolds(space, KEYED);

          return yield* searched(
            ctx,
            exhaust(
              {
                box: "each of the four items, its key put on the mat by tapping each piece and then the mat, or by dragging each piece onto the mat",
                caseHang,
                coverage: noCoverage,
                generator: space,
                literal: ({ entry, how }) => `${entry.item.id} by ${how}s`,
                oracle: {
                  kind: "specification",
                  name: "B1 as the suite transcribes the form: the key is the number's standard decomposition, and built by either way it posts the count of each kind on the mat, in place order, the item's correct response",
                },
                suite: "alpha/blocks-keys",
              },
              ({ entry, how }) =>
                Effect.scoped(
                  Effect.gen(function* key() {
                    const { correct, hosted, item } = entry;
                    const row = rowOf(item);
                    const made = kinds.reduce(
                      (sum, kind, place) =>
                        sum + (row.key[kind] ?? 0) * 10 ** (kinds.length - 1 - place),
                      0,
                    );

                    assert.strictEqual(made, row.number, `${item.id}'s key makes its number`);
                    assert.deepStrictEqual(
                      posted(row.supply, row.key),
                      correct,
                      `${item.id}'s key is its correct response`,
                    );

                    const frame = yield* opened(hosted, { list: null });

                    yield* build(frame, row.key, how);
                    yield* frame.relayed(correct);
                    assert.deepStrictEqual(
                      yield* countsIn(frame, row.supply, "mat"),
                      row.key,
                      `${item.id} by ${how}s: the key is on the mat`,
                    );
                    assert.deepStrictEqual(
                      yield* frame.complete,
                      correct,
                      `${item.id} by ${how}s: the correct response`,
                    );
                  }),
                ),
            ),
          );
        }),
    );

    it.effect(
      `B2: each systematic slip of an item's key posts the build's own counts, stopped at the supply: every slip of every item, ${String(SLIPPED)}`,
      (ctx) =>
        Effect.gen(function* slips() {
          const space = slippedOf(yield* hostedItems);

          yield* boxHolds(space, SLIPPED);

          return yield* searched(
            ctx,
            exhaust(
              {
                box: "each of the four items, its key with one slip over the kinds its supply names: a kind left out, one of a kind short, or two kinds' counts swapped",
                caseHang,
                concurrency: pagesAtOnce,
                coverage: noCoverage,
                generator: space,
                literal: ({ entry, slip }) => `${entry.item.id} with ${slipName(slip)}`,
                oracle: {
                  kind: "specification",
                  name: "B2 as the suite transcribes the form: a build posts the count of each kind on the mat, its own counts, which are the correct response exactly when the build is the key; a kind wanted past its supply stops there, the tray then empty of it and a tap on the tray and then the mat moving nothing",
                },
                suite: "alpha/blocks-slips",
              },
              ({ entry, slip }) =>
                Effect.scoped(
                  Effect.gen(function* slipped() {
                    const { correct, hosted, item } = entry;
                    const row = rowOf(item);
                    const wanted = slipOf(row.key, slip);
                    const held = heldTo(row.supply, wanted);
                    const own = posted(row.supply, held);
                    const where = `${item.id} with ${slipName(slip)}`;
                    const frame = yield* opened(hosted, { list: null });

                    yield* build(frame, held, "tap");
                    yield* frame.relayed(own);
                    assert.strictEqual(
                      isDeepStrictEqual(own, correct),
                      kinds.every((kind) => (held[kind] ?? 0) === (row.key[kind] ?? 0)),
                      `${where}: the response is correct exactly when the build is the key`,
                    );

                    for (const kind of kinds.filter((each) => held[each] !== wanted[each])) {
                      assert.strictEqual(
                        yield* frame.count(kind, "tray"),
                        0,
                        `${where}: the ${kind} ran out at the supply`,
                      );
                      yield* frame.tapMat("tray");
                      yield* frame.tapMat("mat");
                      assert.strictEqual(
                        yield* frame.count(kind, "mat"),
                        row.supply[kind],
                        `${where}: no more ${kind} go onto the mat than the supply holds`,
                      );
                    }

                    assert.deepStrictEqual(
                      yield* frame.complete,
                      own,
                      `${where}: the build's own counts`,
                    );
                  }),
                ),
            ),
          );
        }),
    );

    it.effect(
      `B4: NULL bound in the ordered response's own form opens an empty mat, and in another cardinality's fails the frame: every item in each of Appendix C's forms, ${String(NULLED)}`,
      (ctx) =>
        Effect.gen(function* nulls() {
          const space = nulledOf(yield* hostedItems);

          yield* boxHolds(space, NULLED);

          return yield* searched(
            ctx,
            exhaust(
              {
                box: "each of the four items bound to NULL in each form Appendix C writes a value in: list, base and record",
                caseHang,
                coverage: noCoverage,
                generator: space,
                literal: ({ entry, form }) => `${entry.item.id} bound to NULL as ${form}`,
                oracle: {
                  kind: "specification",
                  name: "B4 as the suite transcribes the form and QTI 3.0.1's PCI Appendix C: the response is an ordered list, whose NULL is the list form's, an empty mat; NULL in the form of another cardinality (base, record), which plate refuses for an ordered response, is no value the PCI could post, and the frame fails",
                },
                suite: "alpha/blocks-nulls",
              },
              ({ entry, form }) =>
                Effect.scoped(
                  Effect.gen(function* nulled() {
                    const row = rowOf(entry.item);
                    const where = `${entry.item.id} bound to NULL as ${form}`;
                    const open = yield* Pages;
                    const frame = yield* open(entry.hosted, nullIn[form]);

                    if (form !== "list") {
                      assert.strictEqual(frame.started, "failed", `${where}: the frame fails`);

                      return;
                    }

                    assert.strictEqual(frame.started, "ready", `${where}: the PCI runs`);
                    assert.deepStrictEqual(
                      yield* countsIn(frame, row.supply, "mat"),
                      Object.fromEntries(namedIn(row.supply).map((kind) => [kind, 0])),
                      `${where}: an empty mat`,
                    );
                  }),
                ),
            ),
          );
        }),
    );

    it.effect(
      `B11: an item whose supply properties are missing, out of range or written another way, or that writes a property outside the contract, fails the frame, and one QTI's schema declares is passed over: every one-part variation of every item's properties, ${String(VARIED)}`,
      (ctx) =>
        Effect.gen(function* contracted() {
          const space = variedOf(yield* hostedItems);

          yield* boxHolds(space, VARIED);

          return yield* searched(
            ctx,
            exhaust(
              {
                box: "each of the four items with one part of its properties written otherwise: a kind's property, flats, rods or cubes, left out or written as any text of up to two of 0, 1, 2, 9, a plus sign, a space and a point; or one of four properties outside the contract, or one of the two QTI's schema declares on the element, written",
                caseHang,
                concurrency: pagesAtOnce,
                coverage: noCoverage,
                generator: space,
                literal: ({ entry, variation }) =>
                  `${entry.item.id} with ${variationName(variation)}`,
                oracle: {
                  kind: "specification",
                  name: "B11 as the suite transcribes the form: data-supply-rods and data-supply-cubes, each required, a whole number from 1 to 19, and data-supply-flats, when flats are offered, from 1 to 9, each in decimal digits with no sign, space, point or leading zero, are the module's only properties beside the two QTI 3.0.1's schema declares on the element; properties keeping the contract draw the supply they give, and any other fails the frame",
                },
                suite: "alpha/blocks-contract",
              },
              ({ entry, variation }) =>
                Effect.scoped(
                  Effect.gen(function* varied() {
                    const properties = variedProperties(
                      propertiesOf(rowOf(entry.item).supply),
                      variation,
                    );
                    const supply = suppliedBy(properties);
                    const where = `${entry.item.id} with ${variationName(variation)}`;
                    const open = yield* Pages;
                    const frame = yield* open({ ...entry.hosted, properties }, { list: null });

                    if (Option.isNone(supply)) {
                      assert.strictEqual(
                        frame.started,
                        "failed",
                        `${where}: no interaction, so the frame fails`,
                      );

                      return;
                    }

                    assert.strictEqual(frame.started, "ready", `${where}: the PCI runs`);
                    assert.deepStrictEqual(
                      yield* countsIn(frame, supply.value, "tray"),
                      supply.value,
                      `${where}: the tray holds the supply its properties give`,
                    );
                  }),
                ),
            ),
          );
        }),
    );

    it.effect("applies in every frame no CSS past the floor", () =>
      Effect.gen(function* floorStyles() {
        assert.deepStrictEqual(
          yield* Effect.orDie(chromeFrames.stylesPastFloor()),
          reviewedAppliedStyles,
        );
      }),
    );

    it.effect("runs every block of the module in one frame or another, but the reviewed ones", () =>
      Effect.gen(function* everyBlock() {
        assert.deepStrictEqual(
          yield* Effect.orDie(chromeFrames.unrunModuleBlocks(buildWithBlocks)),
          reviewedUnrun,
        );
      }),
    );
  },
);
