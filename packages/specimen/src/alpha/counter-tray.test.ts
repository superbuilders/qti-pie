/**
 * The counter tray's suite, `urn:fdc:alpha.school:2026:count-placements` (Q-16, a Portable Custom
 * Interaction module shipped as content, `countPlacements` of `@qti-pie/plate/alpha/pci-modules`),
 * on three synthetic counter-tray items (the fixtures `fixtures/alpha/counter-tray/`: two open mats
 * and a double ten frame), each opened, resolved and rendered by plate and run in headless Google
 * Chrome through plate's own frame page and boot as a child drives it
 * (`#specimen/alpha/counter-tray.ts`), against the kindergarten forms' product requirements, never
 * plate's code: the score is the number of counters on the mat when the child submits; no count is
 * ever shown; and a double ten frame fills its cells in order. The module the pages load is its
 * file as a package holds it, the text Node's type stripping gives.
 *
 * The rules:
 *
 * - CT1, the count: on each of the three items, by mouse drag, mouse taps, finger drag, finger taps
 *   and the keyboard, counters placed on the mat one at a time up to one past the item's target and
 *   then every one taken back, the value the page holds after each move is the number of counters
 *   on the mat, a single integer in Appendix C's binding (`{ "base": { "integer": n } }`), so the
 *   page posts one under the target, the target and one over it as the child left them; an empty
 *   mat, the tray as it starts, is NULL (`{ "base": null }`), no answer, as an untouched tray is;
 *   the mat shows that many counters and the tray the rest of the supply.
 * - CT2, no count: at every step no text and no accessible name in the frame's body, what the module
 *   shows, holds a numeral or a number word, and the mat's own drawing never changes, so it cannot
 *   change at the target, which the module is never told. (The frame's title is the item's prompt,
 *   the stem that asks for the set, which plate shows and names outside the frame.)
 * - CT3, the ten frame fills in order and never has a gap: on the double ten frame (`ten-frame`) the
 *   counters on the mat stand in the first cells as the drawing shows them, frame one before frame
 *   two, each top row before bottom row, left to right, after every placing and after a counter is
 *   taken back from the middle, by taps or a drag; and a double ten frame takes a supply of twenty,
 *   every counter a cell.
 * - CT4, tap-then-tap and dragging within a zone: a drag let go over its own zone moves the counter
 *   there (R142) and changes no count, so it fires no change, a tap on the chosen counter's own
 *   zone lets it go, a tap on another counter of its zone chooses that one instead, and a tap on a
 *   counter of the other zone takes the chosen counter there.
 * - CT5, resume: a tray bound to the value a child left shows that many counters on the mat, and the
 *   next move counts on from it; a tray bound to an integer it could not have left (0, below it,
 *   past the supply, or no whole number) starts with an empty mat and tells the host so, NULL,
 *   once, so a wrong stored answer never keeps the child from the item.
 * - CT6, a malformed item is refused: a property beyond the two (a target and a colour among them), a
 *   supply that is no whole number from 1 to 20 on either mat, a mat that is neither `open` nor
 *   `double-ten-frame`, `data-ssml` (which QTI's schema does not give the element), or a bound
 *   value of another cardinality or base type than single integer (its declaration is not the
 *   tray's), and the frame says the PCI cannot run, while QTI's own `data-catalog-idref` and
 *   `data-qti-suppress-tts` are passed over; the error the module throws names what is wrong, as
 *   Chrome's devtools read it (the frame's own report carries only "Script error.": the module's
 *   script is another origin's than the frame's opaque one, loaded without CORS, so Chrome mutes
 *   its errors' messages).
 * - CT7, untouched: a tray the child never touched relays nothing, so the page posts no response.
 * - CT8, the drawn box is the drop area: a counter let go overlapping a zone's drawn box lands in
 *   that zone, wherever its middle is: one let go a quarter of a counter past the mat's bottom
 *   edge, or just beside the mat's left edge, lands on the mat, and one let go a quarter of a
 *   counter past the tray's top edge, or just below it, lands in the tray; a counter touching
 *   neither box (far beside the mat to its right, midway between the zones) goes back; and one let
 *   go on a counter of the other zone moves it there.
 * - CT9, a drifting tap is a tap, by one rule for every button: a press that travels less than half a
 *   counter from where it went down chooses its counter, even when it ends past the counter's edge,
 *   so the next tap on the mat moves it, and one that travels further is a drag; and a press on the
 *   mat's background that travels less than half a counter is a tap of the mat, which takes the
 *   chosen counter, while one that travels further moves nothing and keeps the choice.
 * - CT9 also: a press on a tray counter let go over the mat with no move between is a drag let go
 *   there, and a tap's drift is measured in CSS pixels on the screen, so on a page too narrow for
 *   the board's design size a finger drifting 18 px on the open mat, or 15 px on the ten frame,
 *   still taps.
 * - CT10, completion ends the input: once the host completes the PCI, a drag under way moves nothing
 *   and leaves no counter following the pointer, and neither taps nor the keyboard move a counter
 *   or fire a change.
 * - CT11, a counter is a picture: every counter shows the markup's one `img`, drawn at its size (48,
 *   64 and 44 CSS pixels), and an item whose markup is anything else (none, two, text, a paragraph,
 *   no `alt`, an empty `src`, no or another `data-qti-suppress-tts`, a side not square or outside
 *   44 to 64, so a counter is never under a finger's 44 pixel touch target) is refused, naming what
 *   is wrong.
 * - CT12, a resting finger: while one finger rests beside the board, a second finger's taps on a tray
 *   counter and then on the mat move the counter.
 * - CT13, a press that ends unseen: a mouse drag whose capture a right click (a context menu) takes
 *   midway, let go beside the board, or a press whose release is lost before the pointer moves, the
 *   pointer then moving with no button held across the board or straight off it, leaves nothing
 *   following the pointer and no press standing: the keyboard then moves a counter, and a click on
 *   the mat with nothing chosen moves nothing.
 * - CT14, the ring goes with its counter: a chosen counter dragged halfway leaves no ring behind.
 * - CT15, the board takes every touch: on every item the board's computed `touch-action` is `none`,
 *   so a touch that starts on it is the child's alone (CT1's finger drags and taps), never a pan of
 *   the page or the browser's swipe back.
 * - CT16, groups of ten, every counter a touch target: for every supply from 1 to 20, on the open mat
 *   and the double ten frame, the tray as it starts shows the whole supply in groups of ten, five
 *   over five, side by side, each row of a group five but its last, so a second row begins at the
 *   sixth counter and a second group at the eleventh; and the open mat holding the whole supply
 *   shows it the same way. The board, as it starts and with the open mat full, is drawn no taller
 *   than for a supply of ten, so a tray under a picture to match stays in a 1280 by 800 window
 *   wherever a supply of ten did, and it grows only in width: on the harness's page every counter
 *   is drawn at the item's own picture's size; every counter stands inside its zone, the rows
 *   centred top to bottom and full groups centred across; and in the narrowest column the tray is
 *   drawn in, 682 pixels (the player's in a 768 by 1024 window), at 44 and at 64 pixels, the board
 *   fits the column and every counter is at least 44 pixels.
 * - CT17, not interacting: a tray the host shows in review (a submitted test) or closed, bound to
 *   what the child left, shows it; its board says it is disabled, no part offers a hand or holds a
 *   tab stop, and no tap, drag or key moves a counter or fires a change. Bound to a value it could
 *   not have left, it shows an empty mat and still fires no change, so it never asks the host to
 *   change a submitted answer. In a tray interacting, as every rule starts one, every part a child
 *   could press is a tab stop, and in any status no other HTML, SVG or MathML element the frame
 *   draws has a tabIndex of 0 or more.
 * - CT19, a counter stays where it is let go (R142), on the open mat and in the tray, by mouse and by
 *   finger: let go at a point of a zone no counter covers, it stands there, its centre at the
 *   release point; let go so near a corner that it would stick out, it stands wholly inside the
 *   zone, moved in from the release point and no further than its side; let go on another counter,
 *   it stands beside it, overlapping none, no further than its side and an eighth from where it was
 *   let go, and the counters already there do not move; moved by a tap, it overlaps none; and every
 *   count is the count the child made. (A double ten frame's counters fill its first cells, CT3.)
 * - CT18, the property contract: on every property set the module's record in
 *   `@qti-pie/plate/alpha/pci-modules` (`countPlacements.properties`) admits, the tray runs; a
 *   property outside the record is refused naming it and every name the record holds; and a
 *   property left out is refused naming it; and a value just outside its property's grammar is
 *   refused (`#specimen/alpha/pci-contract.ts`).
 *
 * Every item is opened by plate's admission, its module resolved to its package's file with no
 * notice, and its frame's module registers exactly the identifier the item writes, so plate's
 * type-identifier rule finds it exactly (R7's `exact`): the module is found by QTI's module
 * resolution, the `module` attribute and the `qti-interaction-module`'s path, and the type
 * identifier only names the factory among those the loaded modules register.
 *
 * Its kills, each a slip planted in the module's file as a page loads it, which the rules catch:
 * the count read from the tray, a running count drawn on the board, the mat drawn differently once
 * it holds some counters, one tap moving a counter, a drag let go anywhere moving it, the ten frame
 * filled from its last cell, a drop read from the release point's height alone, a press that is a
 * drag as soon as it moves, a background's tap that tolerates less drift than a counter's (the
 * browser's own click, about 15 px on touch), a tap's drift measured on the board so it shrinks
 * with the board's scale, a release far from its press with no move between read as a tap, a press
 * ignored while another finger rests on the screen, a second finger's tap on a counter dropped, a
 * press left standing when its pointer loses the board's capture, the chosen ring left behind when
 * its counter is dragged, a completion that leaves the tray listening, one that leaves the drag
 * under way, the tray laid in one group three and four rows high past ten, a second group drawn
 * with no ten frame's gap from the first, a board past ten drawn smaller so as to be no wider than
 * ten's, a board that keeps its greatest width in a column narrower, a counter's picture of 32
 * pixels taken, a zone's rows centred as if a group were three and four rows high, the open mat's
 * counters laid in one group's width, a tap's travel a whole picture's side, and a tray not
 * interacting that takes input, takes it in any status but review, does not say it is disabled,
 * keeps its tab stops, offers a hand, or fires a change for a stored answer it cannot read, and a
 * tray interacting whose counters are no tab stops; and (R142) a counter let go that jumps to the
 * zone's layout, one let go near a corner left sticking out of the zone, one let go on another left
 * overlapping it, and a drag let go over its own zone that moves nothing.
 *
 * @module
 */
import { availableParallelism } from "node:os";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage, requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Context, Duration, Effect, Exit, Layer, Option } from "effect";
import { countPlacements } from "@qti-pie/plate/alpha/pci-modules";
import { counterTrays, numberWords } from "#specimen/alpha/counter-tray.ts";
import { caseName, contractOf, judge } from "#specimen/alpha/pci-contract.ts";
import type {
  Bound,
  Box,
  Gesture,
  Given,
  Hosted,
  Look,
  Point,
  Running,
  Spot,
  Started,
  TrayItem,
  Trays,
  Way,
  Zone,
} from "#specimen/alpha/counter-tray.ts";

/**
 * How long one rule may run before vitest stops it: a hang guard, never a budget. Each rule drives
 * Chrome for every move it checks, on a machine that runs many suites at once.
 */
const ruleHang = 1_200_000;

/**
 * How many trays a rule drives at once, each in a page of its own: one per core, as plate's math
 * entry suite drives its fields.
 */
const trayCount = availableParallelism();

/**
 * One item as a rule plays it: the item, what plate's island hands its frame, and what the rules
 * read of it: the tray's supply and the mat, from the item's own properties.
 */
interface Played {
  readonly hosted: Hosted;
  readonly item: TrayItem;
  readonly supply: number;
  readonly tenFrame: boolean;
}

/**
 * Play an item with a module file: host it, and read what the rules need of it.
 *
 * @param trays The trays.
 * @param item The item.
 * @param module The module file's text.
 * @returns The item as played.
 */
const playedOf = (trays: Trays, item: TrayItem, module: string): Effect.Effect<Played> =>
  Effect.map(Effect.orDie(trays.host(item, module)), (hosted): Played => ({
    hosted,
    item,
    supply: Number(hosted.properties["supply"]),
    tenFrame: hosted.properties["mat"] === "double-ten-frame",
  }));

/**
 * Every way a child moves a counter.
 */
const ways: readonly Way[] = [
  { by: "mouse", kind: "drag" },
  { by: "mouse", kind: "taps" },
  { by: "touch", kind: "drag" },
  { by: "touch", kind: "taps" },
  { by: "keyboard", kind: "taps" },
];

/**
 * A way, named for a message.
 *
 * @param way The way.
 * @returns Its name.
 */
const nameOf = (way: Way): string => `${way.by} ${way.kind}`;

/**
 * The value Appendix C binds a single integer to, which the page holds and posts.
 *
 * @param count The integer.
 * @returns Its JSON.
 */
const integer = (count: number): Bound => ({ base: { integer: count } });

/**
 * Appendix C's NULL single value: a tray bound to no response, and the response of an empty mat.
 */
const empty: Bound = { base: null };

/**
 * The module's property contract, drawn from its record, which ties no property to another.
 */
const propertyContract = contractOf(countPlacements, () => true);

/**
 * The response the page holds for a count of counters on the mat: the integer, NULL for none.
 *
 * @param count The count.
 * @returns Its JSON.
 */
const responseOf = (count: number): Bound => (count === 0 ? empty : integer(count));

/**
 * The text a numeral or a number word stands in, any of them.
 */
const countWords = new RegExp(`[0-9]|\\b(?:${numberWords.join("|")})\\b`, "iu");

/**
 * A slip planted in the module's file: the text it changes, as a pattern matching exactly once,
 * and what it writes there. The file is Node's type stripping of the module, which blanks each
 * type annotation where it stood, so a pattern spans those blanks with `\s*`.
 */
interface Kill {
  readonly at: RegExp | string;
  readonly why: string;
  readonly write: string;
}

/**
 * The kills: each a slip a change to the module could make, written into its file's text.
 */
const kills: readonly Kill[] = [
  {
    at: /if \(want === undefined\) \{/gu,
    why: "a counter let go that jumps to the zone's layout (R142)",
    write: "if (true) {",
  },
  {
    at: /const at = \{ x: clamp\(want\.x, left, right\), y: clamp\(want\.y, top, bottom\) \};/gu,
    why: "a counter let go near a corner left sticking out of the zone (R142)",
    write: "const at = { x: want.x, y: want.y };",
  },
  {
    at: /if \(clear\(at\)\) \{/gu,
    why: "a counter let go on another left overlapping it (R142)",
    write: "if (true) {",
  },
  {
    at: /if \(over === undefined\) \{/gu,
    why: "a drag let go over its own zone that moves nothing (R142)",
    write: "if (over === undefined || over === pressed.place.zone) {",
  },
  {
    at: /\{ base: \{ integer: placed \} \}/gu,
    why: "the count read from the tray",
    write: "{ base: { integer: supply - placed } }",
  },
  {
    at: /const draw = \(\)\s*=> \{/gu,
    why: "a running count drawn on the board",
    write:
      'const draw = () => { board.querySelector("text")?.remove(); const shown = svg("text", { x: 8, y: 24 }); shown.textContent = String(placedCount()); board.append(shown);',
  },
  {
    at: /const draw = \(\)\s*=> \{/gu,
    why: "the mat drawn differently once it holds three counters",
    write:
      'const draw = () => { matZone.setAttribute("stroke", placedCount() >= 3 ? "#16a34a" : "#333");',
  },
  {
    at: /const tapCounter = \(tapped\s*\)\s*=> \{/gu,
    why: "one tap moving a counter",
    write:
      'const tapCounter = (tapped) => { move(tapped.zone, tapped.slot, tapped.zone === "mat" ? "tray" : "mat", undefined); return;',
  },
  {
    at: /const over = zoneOfRelease\(at\);/gu,
    why: "a drag let go anywhere moving its counter",
    write:
      'const over = pressed.kind === "counter" && pressed.place.zone === "mat" ? "tray" : "mat";',
  },
  {
    at: /cells\.slice\(0, count\)/gu,
    why: "the ten frame filled from its last cell",
    write: "cells.slice(tenFrameCells - count)",
  },
  {
    at: /at\.x > box\.left - reach &&\s*at\.x < box\.left \+ box\.width \+ reach &&/gu,
    why: "a drop read from the release point's height alone",
    write: "",
  },
  {
    at: "const reach = (counterSide + border) / 2;",
    why: "a drop judged by the pointer against the box, not by the counter drawn there",
    write: "const reach = border / 2;",
  },
  {
    at: "const tapTravel = face.side / 2;",
    why: "a press that is a drag as soon as it moves",
    write: "const tapTravel = 0;",
  },
  {
    at: /Math\.hypot\(event\.clientX - under\.start\.x, event\.clientY - under\.start\.y\) >=\s*handlers\.dragDistance/gu,
    why: "a background's tap that tolerates less drift than a counter's",
    write:
      'Math.hypot(event.clientX - under.start.x, event.clientY - under.start.y) >= (under.pressed.kind === "zone" ? 15 : handlers.dragDistance)',
  },
  {
    at: /Math\.hypot\(event\.clientX - under\.start\.x, event\.clientY - under\.start\.y\) >=\s*handlers\.dragDistance/gu,
    why: "a tap's drift measured on the board, shrinking with its scale",
    write:
      "Math.hypot(event.clientX - under.start.x, event.clientY - under.start.y) >= handlers.dragDistance * (board.getBoundingClientRect().width / board.viewBox.baseVal.width)",
  },
  {
    at: /const dragged = travelled\(event, under\);/gu,
    why: "a release far from its press with no move between read as a tap",
    write: "const dragged = under.dragging;",
  },
  {
    at: /if \(event\.button !== 0\) \{/gu,
    why: "a press ignored while another finger rests on the screen",
    write: "if (event.button !== 0 || !event.isPrimary) {",
  },
  {
    at: /board\.addEventListener\("lostpointercapture", endUnseen, \{ signal \}\);[\s\S]*?"contextmenu",[\s\S]*?\{ signal \},\s*\);/gu,
    why: "a press left standing when its pointer loses the board's capture",
    write: "",
  },
  {
    at: /handlers\.onTap\(under\.pressed\);/gu,
    why: "a second finger's tap on a counter dropped",
    write: "if (event.isPrimary) handlers.onTap(under.pressed);",
  },
  {
    at: /isChosen \? "inherit" : "hidden"/gu,
    why: "the chosen ring left behind when its counter is dragged",
    write: 'isChosen ? "visible" : "hidden"',
  },
  {
    at: "if (!interacting) {",
    why: "a tray that takes input in review",
    write: "if (false) {",
  },
  {
    at: 'const interacting = configuration.status === "interacting";',
    why: "a tray that takes input in any status but review",
    write: 'const interacting = configuration.status !== "review";',
  },
  {
    at: 'board.setAttribute("aria-disabled", "true");',
    why: "a tray not interacting that does not say it is disabled",
    write: "",
  },
  {
    at: 'role: "button",\n        tabindex: interacting ? 0 : -1,',
    why: "a tray not interacting whose counters keep their tab stops",
    write: 'role: "button", tabindex: 0,',
  },
  {
    at: 'role: "button",\n        tabindex: interacting ? 0 : -1,',
    why: "a tray interacting whose counters are no tab stops",
    write: 'role: "button", tabindex: -1,',
  },
  {
    at: '[data-board][aria-disabled="true"], [data-board][aria-disabled="true"] * { cursor: default; }',
    why: "a tray not interacting whose parts offer a hand",
    write: "",
  },
  {
    at: "if (interacting && bound.unreadable) {",
    why: "a tray not interacting that fires a change for a stored answer it cannot read",
    write: "if (bound.unreadable) {",
  },
  {
    at: /pressing\.end\(\);\s*listening\.abort\(\);/gu,
    why: "a completion that leaves the tray listening",
    write: "pressing.end();",
  },
  {
    at: /oncompleted: \(\) => \{\s*pressing\.end\(\);\s*listening\.abort\(\);\s*setDown\(\);/gu,
    why: "a completion that leaves the drag under way",
    write: "oncompleted: () => { listening.abort();",
  },
  {
    at: "const groupsOf = (count        , inside        )                   => {",
    why: "the tray laid in one group three and four rows high past ten",
    write: "const groupsOf = (count, inside, perGroup = count, groupRows = count) => {",
  },
  {
    at: "group * (groupWidth + frameGap)",
    why: "a second group drawn with no ten frame's gap from the first",
    write: "group * (groupWidth + gap)",
  },
  {
    at: "String((width * face.side) / counterSide)",
    why: "a board past ten drawn smaller, so as to be no wider than ten's",
    write: "String((width * face.side * Math.min(1, 744 / width)) / counterSide)",
  },
  {
    at: "width: 100%; max-width: ",
    why: "a board that keeps its greatest width in a column narrower",
    write: "width: ",
  },
  {
    at: "{ greatest: 64, least: 44 }",
    why: "a counter's picture of 32 pixels taken, under a finger's touch target",
    write: "{ greatest: 64, least: 32 }",
  },
  {
    at: "const rowsHigh = Math.min(groupRows, Math.ceil(count / perRow));",
    why: "a zone's rows centred as if a group were three and four rows high, out of the zone",
    write: "const rowsHigh = Math.ceil(count / perRow);",
  },
  {
    at: "top: matTop + inset,\n      width: groupZoneWidth - 2 * inset,",
    why: "the open mat's counters laid in one group's width, off the board past ten",
    write: "top: matTop + inset,\n      width: groupWidth,",
  },
  {
    at: "const tapTravel = face.side / 2;",
    why: "a tap's travel a whole picture's side, so a drag of most of a counter taps",
    write: "const tapTravel = face.side;",
  },
];

/**
 * Plant a kill's slip in the module's file, failing the rule when its pattern does not match
 * exactly once, so no kill is vacuous.
 *
 * @param module The module's file.
 * @param kill The kill.
 * @returns The file's text with the slip.
 */
const planted = (module: string, kill: Kill): string => {
  const matches =
    kill.at instanceof RegExp
      ? [...module.matchAll(kill.at)].length
      : module.split(kill.at).length - 1;

  assert.strictEqual(matches, 1, `${kill.why}: its pattern matches the module's file once`);

  return module.replace(kill.at, kill.write);
};

/**
 * The trays the rules drive, Chrome, the page server and the opened items held for the whole
 * file.
 */
class TraysService extends Context.Service<TraysService, Trays>()(
  "specimen/alpha/counter-tray.test/Trays",
) {}

/**
 * Open {@link TraysService}, closed when the file ends.
 */
const TraysLayer = Layer.effect(TraysService, Effect.orDie(counterTrays));

/**
 * Start a tray and give it running, failing the rule when the frame says it cannot run, and
 * holding that every part a child could press is a tab stop exactly while it is interacting, and
 * that no other HTML, SVG or MathML element the frame draws has a tabIndex of 0 or more.
 *
 * @param trays The trays.
 * @param played The item as played.
 * @param bound The value it is bound to.
 * @returns The running tray, its page closed with the scope.
 */
const running = (trays: Trays, played: Played, bound: Bound) =>
  Effect.gen(function* run() {
    const started: Started = yield* Effect.orDie(trays.start(played.hosted, bound));

    if (started.kind === "failed") {
      return assert.fail(`${played.item.id} cannot run: ${JSON.stringify(started.failure)}`);
    }

    assert.deepStrictEqual(
      started.registered,
      [played.hosted.typeIdentifier],
      `${played.item.id}: the module registers the identifier the item writes, the one factory`,
    );

    const look = yield* Effect.orDie(started.running.look);

    assert.strictEqual(
      look.tabStops,
      played.hosted.status === "interacting" ? look.mat + look.tray + 2 : 0,
      `${played.item.id} ${played.hosted.status}: every part a child could press is a tab stop exactly while it is interacting`,
    );
    assert.strictEqual(
      look.strayTabStops,
      0,
      `${played.item.id} ${played.hosted.status}: nothing else in the frame is a tab stop`,
    );

    return started.running;
  });

/**
 * Find the item a rule plays by its id, failing the rule when the fixtures hold none.
 *
 * @param trays The trays.
 * @param id The id.
 * @param module The module file's text.
 * @returns The item as played.
 */
const playing = (trays: Trays, id: string, module: string): Effect.Effect<Played> => {
  const item = trays.items.find((each) => each.id === id);

  assert.isDefined(item, `the fixtures hold ${id}`);

  return playedOf(trays, item, module);
};

/**
 * A point's key, to its tenth of a unit, to compare sets of points by.
 *
 * @param point The point.
 * @returns Its key.
 */
const pointKey = (point: Point): string => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;

/**
 * Hold a ten frame's look to CT3: the counters on the mat stand in exactly its first cells, as the
 * drawing shows the cells in reading order.
 *
 * @param look The look.
 * @param where The item, the way and the step, for the message.
 */
/**
 * Hold a zone's counters to R142's rule: each stands wholly inside the zone's drawn box, and no two
 * overlap (their squares, a counter's side of 100 board units, share no area).
 *
 * @param centres The counters' centres, in board units.
 * @param box The zone's background, in board units.
 * @param where What was done, for the message.
 */
const standingIn = (centres: readonly Point[], box: Box, where: string): void => {
  for (const [at, centre] of centres.entries()) {
    assert.isTrue(
      centre.x - 50 >= box.x - 0.5 &&
        centre.x + 50 <= box.x + box.width + 0.5 &&
        centre.y - 50 >= box.y - 0.5 &&
        centre.y + 50 <= box.y + box.height + 0.5,
      `${where}: the counter at ${pointKey(centre)} stands inside its zone`,
    );

    for (const other of centres.slice(at + 1)) {
      assert.isTrue(
        Math.abs(other.x - centre.x) >= 100 - 0.5 || Math.abs(other.y - centre.y) >= 100 - 0.5,
        `${where}: the counters at ${pointKey(centre)} and ${pointKey(other)} overlap`,
      );
    }
  }
};

/**
 * A point of a box at fractions of its width and height from its top left.
 *
 * @param box The box.
 * @param x The fraction across.
 * @param y The fraction down.
 * @returns The point.
 */
const atFraction = (box: Box, x: number, y: number): Point => ({
  x: box.x + x * box.width,
  y: box.y + y * box.height,
});

/**
 * How far apart two points stand.
 *
 * @param one A point.
 * @param other Another.
 * @returns The distance, infinite when either is none.
 */
const apart = (one: Point | undefined, other: Point | undefined): number =>
  one === undefined || other === undefined
    ? Number.POSITIVE_INFINITY
    : Math.hypot(one.x - other.x, one.y - other.y);

/**
 * A point of a zone, as fractions of its box, that no counter of a look covers and where a counter
 * let go needs no clamping or nudge: 110 board units clear of the box's edges (its inside is 50 in,
 * and half a counter more) and of every counter's square. None when the zone has no such point.
 *
 * @param look The look.
 * @param zone The zone.
 * @returns The spot.
 */
const freeIn = (look: Look, zone: Zone): Spot | undefined => {
  const box = look.zones[zone];
  const centres = zone === "mat" ? look.matCentres : look.trayCentres;
  const steps = Array.from({ length: 19 }, (_, at) => 0.05 + at * 0.05);

  for (const y of steps) {
    for (const x of steps.toReversed()) {
      const at = atFraction(box, x, y);
      const inside =
        at.x - box.x >= 110 &&
        box.x + box.width - at.x >= 110 &&
        at.y - box.y >= 110 &&
        box.y + box.height - at.y >= 110;

      if (
        inside &&
        centres.every(
          (centre) => Math.abs(centre.x - at.x) >= 110 || Math.abs(centre.y - at.y) >= 110,
        )
      ) {
        return { kind: "within", x, y, zone };
      }
    }
  }

  return undefined;
};

/**
 * One of CT19's drags: a counter of `from` let go at `to` (read from the look before), into `into`,
 * leaving `expected` counters on the mat; where it must stand (`at`: at the release point; `in`:
 * moved in from the release point near a corner; `beside`: beside the mat counter it was let go
 * on), and which of the look's centres before are the counters already standing in `into`.
 */
interface LetGo {
  readonly expected: number;
  readonly from: Zone;
  readonly into: Zone;
  readonly kept: (before: Look) => readonly Point[];
  readonly name: string;
  readonly stands: "at" | "beside" | "in";
  readonly to: (before: Look) => Spot | undefined;
}

const letGoCases: readonly LetGo[] = [
  {
    expected: 3,
    from: "tray",
    into: "mat",
    kept: (before) => before.matCentres,
    name: "a point of the mat",
    stands: "at",
    to: (before) => freeIn(before, "mat"),
  },
  {
    // Inside the mat's rounded corner, so the release is over the mat, nearer its edges than half a counter.
    expected: 3,
    from: "tray",
    into: "mat",
    kept: (before) => before.matCentres,
    name: "near the mat's corner",
    stands: "in",
    to: () => ({ kind: "within", x: 0.04, y: 0.12, zone: "mat" }),
  },
  {
    expected: 3,
    from: "tray",
    into: "mat",
    kept: (before) => before.matCentres,
    name: "a counter of the mat",
    stands: "beside",
    to: () => ({ at: 0, kind: "counter", zone: "mat" }),
  },
  {
    expected: 2,
    from: "mat",
    into: "mat",
    kept: (before) => before.matCentres.slice(1),
    name: "a point of its own mat",
    stands: "at",
    to: (before) => freeIn(before, "mat"),
  },
  {
    expected: 1,
    from: "mat",
    into: "tray",
    kept: (before) => before.trayCentres,
    name: "a point of the tray",
    stands: "at",
    to: (before) => freeIn(before, "tray"),
  },
];

/**
 * Do one of CT19's drags on a tray bound to two counters and hold it to the rule.
 *
 * @param trays The trays.
 * @param played The item as played.
 * @param by The hand.
 * @param each The drag.
 * @returns The check.
 */
const letGoOnce = (trays: Trays, played: Played, by: "mouse" | "touch", each: LetGo) =>
  Effect.gen(function* one() {
    const where = `${played.item.id}: CT19, a ${each.from} counter let go on ${each.name} by ${by}`;
    const tray = yield* running(trays, played, integer(2));
    const before = yield* Effect.orDie(tray.look);
    const to =
      each.to(before) ?? assert.fail(`${where}: the zone has no free point to let it go at`);

    yield* Effect.orDie(tray.drag({ at: 0, kind: "counter", zone: each.from }, to, by));

    const look = yield* Effect.orDie(tray.look);
    const centres = each.into === "mat" ? look.matCentres : look.trayCentres;
    const landed = centres.at(-1);
    const release =
      to.kind === "within" ? atFraction(look.zones[each.into], to.x, to.y) : undefined;

    assert.strictEqual(look.mat, each.expected, `${where}: the counters on the mat`);
    assert.strictEqual(look.fired, each.expected === 2 ? 0 : 1, `${where}: the changes fired`);
    // A moved counter is the zone's last; the counters already there keep their places.
    assert.deepStrictEqual(
      centres.slice(0, -1),
      each.kept(before),
      `${where}: the others do not move`,
    );
    standingIn(look.matCentres, look.zones.mat, `${where}, the mat`);
    standingIn(look.trayCentres, look.zones.tray, `${where}, the tray`);

    if (each.stands === "at") {
      assert.isAtMost(apart(landed, release), 3, `${where}: it stands where it was let go`);
    } else if (each.stands === "in") {
      assert.isTrue(
        landed !== undefined &&
          release !== undefined &&
          landed.x > release.x &&
          landed.y > release.y,
        `${where}: it is moved in from the release point`,
      );
      assert.isAtMost(
        apart(landed, release),
        100 * Math.SQRT2,
        `${where}: no further than its side`,
      );
    } else {
      const [onto] = before.matCentres;

      assert.isAtMost(
        apart(landed, onto),
        100 + 12.5 + 3,
        `${where}: beside the counter it was let go on`,
      );
    }
  });

/**
 * Hold a tray to CT19 (R142), on an open mat bound to two counters, with one hand: a tray counter
 * let go at a point of the mat no counter covers stands there; one let go near the mat's top left
 * corner stands wholly inside it, moved in from the release point by no more than its side; one let
 * go on a counter of the mat stands beside it, overlapping none, no further than its side and an
 * eighth, the mat's other counters where they stood; a mat counter let go at a point of its own mat
 * stands there, the count and the changes unchanged; one let go at a point of the tray stands
 * there; and a counter moved by taps overlaps none.
 *
 * @param trays The trays.
 * @param played The open mat as played.
 * @param by The hand.
 * @returns The check.
 */
const staysWhereLetGo = (trays: Trays, played: Played, by: "mouse" | "touch") =>
  Effect.gen(function* stays() {
    for (const each of letGoCases) {
      yield* Effect.scoped(letGoOnce(trays, played, by, each));
    }

    yield* Effect.scoped(
      Effect.gen(function* tapped() {
        const where = `${played.item.id}: CT19, a counter moved by taps by ${by}`;
        const tray = yield* running(trays, played, integer(2));

        yield* Effect.orDie(tray.act("move", "tray", { by, kind: "taps" }));

        const look = yield* Effect.orDie(tray.look);

        assert.strictEqual(look.mat, 3, `${where}: the counters on the mat`);
        standingIn(look.matCentres, look.zones.mat, `${where}, the mat`);
      }),
    );
  });

const firstCells = (look: Look, where: string): void => {
  assert.strictEqual(look.cells.length, 20, `${where}: CT3, the drawing shows two frames of ten`);
  assert.deepStrictEqual(
    look.matCentres.map(pointKey).toSorted(),
    look.cells.slice(0, look.mat).map(pointKey).toSorted(),
    `${where}: CT3, the counters stand in the first cells`,
  );
};

/**
 * The side of a played item's counter's picture, in CSS pixels: its markup's `width`.
 *
 * @param played The item as played.
 * @returns The side.
 */
const sideOf = (played: Played): number =>
  Number(/width="(?<side>\d+)"/u.exec(played.hosted.markup)?.groups?.["side"] ?? "0");

/**
 * A played item with its counter's picture at a side of its own.
 *
 * @param played The item as played.
 * @param side The picture's side, in CSS pixels.
 * @returns The item with its picture at that side.
 */
const pictured = (played: Played, side: number): Played => {
  const was = String(sideOf(played));
  const markup = played.hosted.markup
    .replaceAll(`width="${was}"`, `width="${String(side)}"`)
    .replaceAll(`height="${was}"`, `height="${String(side)}"`);

  return { ...played, hosted: { ...played.hosted, markup } };
};

/**
 * A played item with a supply of its own.
 *
 * @param played The item as played.
 * @param supply The counters in the tray.
 * @returns The item with that supply.
 */
const withSupply = (played: Played, supply: number): Played => ({
  ...played,
  hosted: {
    ...played.hosted,
    properties: { ...played.hosted.properties, supply: String(supply) },
  },
  supply,
});

/**
 * A finger's touch target, in CSS pixels: the least side a counter is drawn at.
 */
const touchTarget = 44;

/**
 * The narrowest column the tray is drawn in, in CSS pixels, the player's item column in a 768 by
 * 1024 window, and the page whose column it is, the frame's margin 8 pixels either side.
 */
const narrowColumn = 682;

const narrowPage = narrowColumn + 16;

/**
 * An item as CT16 draws it: its picture's side, and whether on the harness's page or in the
 * narrowest column.
 */
interface Sized {
  readonly narrow: boolean;
  readonly played: Played;
  readonly side: number;
}

/**
 * The sizes CT16 draws an item at: its own picture on the harness's page, and 44 and 64 pixels in
 * the narrowest column.
 *
 * @param played The item as played.
 * @returns The sizes.
 */
const sizesOf = (played: Played): readonly Sized[] => [
  { narrow: false, played, side: sideOf(played) },
  { narrow: true, played: pictured(played, touchTarget), side: touchTarget },
  { narrow: true, played: pictured(played, 64), side: 64 },
];

/**
 * Look at a running tray as CT16 draws it: on the harness's page, or in the narrowest column.
 *
 * @param tray The running tray.
 * @param sized The item as drawn.
 * @returns The look.
 */
const lookIn = (tray: Running, sized: Sized) =>
  sized.narrow ? Effect.andThen(tray.resize(narrowPage), tray.look) : tray.look;

/**
 * Hold a look's counters to CT16's size: on the harness's page at the picture's side; in the
 * narrowest column the board within it and every counter at least a touch target.
 *
 * @param look The look.
 * @param sized The item as drawn.
 * @param where The item, the supply and the size, for the message.
 */
const drawnAt = (look: Look, sized: Sized, where: string): void => {
  if (!sized.narrow) {
    assert.approximately(
      look.counterSide,
      sized.side,
      0.5,
      `${where}: CT16, a counter drawn at its picture's side`,
    );

    return;
  }

  assert.approximately(look.columnWidth, narrowColumn, 0.5, `${where}: the narrowest column`);
  assert.isAtMost(look.boardWidth, look.columnWidth + 0.5, `${where}: CT16, the board fits it`);
  assert.isAtLeast(
    look.counterSide,
    touchTarget - 0.05,
    `${where}: CT16, a counter at least a touch target`,
  );
};

/**
 * The step between two counters' centres, in board units, past which a row's counters stand in two
 * groups: midway between a group's own pitch, 136 (a side of 100 and a gap of 36), and the least
 * step from one group to the next, 170 (the pitch and a ten frame's gap of 70, less the gap).
 */
const groupStep = 153;

/**
 * Split a row's counters, left to right, into its groups: a step wider than {@link groupStep}
 * begins a group.
 *
 * @param across The row's centres' `x` in board units, sorted.
 * @returns How many counters each group of the row holds.
 */
const groupsAcross = (across: readonly number[]): readonly number[] => {
  const held: number[] = [];
  let before = Number.NEGATIVE_INFINITY;

  for (const x of across) {
    if (x - before > groupStep) {
      held.push(1);
    } else {
      held.splice(-1, 1, (held.at(-1) ?? 0) + 1);
    }

    before = x;
  }

  return held;
};

/**
 * Hold counters to CT16: groups of ten side by side, five over five, each row of a group five but
 * its last, the last group holding the rest.
 *
 * @param centres The counters' centres, in board units.
 * @param where The item, the zone and the supply, for the message.
 */
const groupsOfTen = (centres: readonly Point[], where: string): void => {
  const groups = Array.from({ length: Math.ceil(centres.length / 10) }, (_, group) =>
    Math.min(10, centres.length - group * 10),
  );
  const tops = [...new Set(centres.map((centre) => centre.y.toFixed(1)))].toSorted(
    (one, other) => Number(one) - Number(other),
  );

  assert.deepStrictEqual(
    tops.map((top) =>
      groupsAcross(
        centres
          .filter((centre) => centre.y.toFixed(1) === top)
          .map((centre) => centre.x)
          .toSorted((one, other) => one - other),
      ),
    ),
    [
      groups.map((held) => Math.min(5, held)),
      groups.map((held) => held - 5).filter((held) => held > 0),
    ].filter((row) => row.length > 0),
    `${where}: CT16, ${String(centres.length)} counters stand in groups of ten, five over five`,
  );
};

/**
 * Hold a zone's counters to CT16: in groups of ten ({@link groupsOfTen}), each inside the zone's
 * background, the rows centred top to bottom and, where the last group's top row is full, the
 * groups centred across.
 *
 * @param centres The counters' centres, in board units.
 * @param box The zone's background, in board units.
 * @param where The item, the zone and the supply, for the message.
 */
const heldIn = (centres: readonly Point[], box: Box, where: string): void => {
  groupsOfTen(centres, where);

  for (const centre of centres) {
    assert.isTrue(
      centre.x - 50 >= box.x &&
        centre.x + 50 <= box.x + box.width &&
        centre.y - 50 >= box.y &&
        centre.y + 50 <= box.y + box.height,
      `${where}: CT16, the counter at ${pointKey(centre)} stands inside its zone`,
    );
  }

  if (centres.length === 0) {
    return;
  }

  const across = centres.map((centre) => centre.x).toSorted((one, other) => one - other);
  const down = centres.map((centre) => centre.y).toSorted((one, other) => one - other);

  assert.approximately(
    ((down.at(0) ?? 0) + (down.at(-1) ?? 0)) / 2,
    box.y + box.height / 2,
    0.5,
    `${where}: CT16, the rows centred top to bottom`,
  );

  if (centres.length % 10 === 0 || centres.length % 10 >= 5) {
    assert.approximately(
      ((across.at(0) ?? 0) + (across.at(-1) ?? 0)) / 2,
      box.x + box.width / 2,
      0.5,
      `${where}: CT16, the groups centred across`,
    );
  }
};

/**
 * Hold a look to CT2 against the first one: no count in any text, and the mat drawn as it was.
 *
 * @param look The look.
 * @param first The tray's first look.
 * @param where The item, the way and the step, for the message.
 */
const noCount = (look: Look, first: Look, where: string): void => {
  for (const text of look.texts) {
    assert.notMatch(text, countWords, `${where}: CT2, no count in ${JSON.stringify(text)}`);
  }

  assert.strictEqual(look.matDrawing, first.matDrawing, `${where}: CT2, the mat's drawing`);
};

/**
 * Move one counter and hold the tray to CT1, CT2 and, on the ten frame, CT3: the page holds the
 * count the oracle expects, the screen shows it, no count is shown, and the counters stand in the
 * first cells.
 *
 * @param tray The running tray.
 * @param played The item as played.
 * @param way How the child moves.
 * @param from The zone the counter leaves.
 * @param expected The counters on the mat after the move.
 * @param first The tray's first look.
 * @returns The check.
 */
const movedTo = (
  tray: Running,
  played: Played,
  way: Way,
  from: Zone,
  expected: number,
  first: Look,
) =>
  Effect.gen(function* moved() {
    const where = `${played.item.id} by ${nameOf(way)}, ${from === "tray" ? "placed" : "taken back"} to ${String(expected)}`;

    yield* Effect.orDie(tray.act("move", from, way));

    const posted = yield* Effect.orDie(tray.posted);
    const look = yield* Effect.orDie(tray.look);

    assert.deepStrictEqual(
      posted,
      Option.some(responseOf(expected)),
      `${where}: CT1, the value the page holds`,
    );
    assert.strictEqual(look.mat, expected, `${where}: CT1, the counters the mat shows`);
    assert.strictEqual(
      look.tray,
      played.supply - expected,
      `${where}: CT1, the counters the tray shows`,
    );
    noCount(look, first, where);
    standingIn(look.trayCentres, look.zones.tray, `${where}: CT1, the tray`);

    if (played.tenFrame) {
      firstCells(look, where);
    } else {
      standingIn(look.matCentres, look.zones.mat, `${where}: CT1, the mat`);
    }
  });

/**
 * Hold a tray to a gesture that moves nothing: the counters it was bound to stand on the mat, the
 * module fired no change, and the page holds the bound count, or nothing new.
 *
 * @param tray The running tray.
 * @param left The counters it was bound to.
 * @param where The gesture, for the message.
 * @returns The check.
 */
const stillAt = (tray: Running, left: number, where: string) =>
  Effect.gen(function* still() {
    const look = yield* Effect.orDie(tray.look);
    const posted = yield* Effect.orDie(tray.posted);

    assert.strictEqual(look.mat, left, `${where}: the counters on the mat`);
    assert.strictEqual(look.fired, 0, `${where}: no change fired`);
    assert.deepStrictEqual(
      Option.getOrElse(posted, () => responseOf(left)),
      responseOf(left),
      `${where}: the value the page holds`,
    );
  });

/**
 * Hold a tray to CT10: complete it while a hand carries a tray counter to the mat, by mouse, then
 * tap a tray counter and the mat, and press Enter on them: nothing moves, nothing follows the
 * pointer, and no change is fired.
 *
 * @param tray The running tray, bound to two counters.
 * @param by The hand that carries the counter.
 * @returns The check.
 */
const completedStill = (tray: Running, by: "mouse" | "touch") =>
  Effect.gen(function* completed() {
    yield* Effect.orDie(
      tray.completeMidDrag(
        { at: 0, kind: "counter", zone: "tray" },
        { kind: "zone", zone: "mat" },
        by,
      ),
    );

    const look = yield* Effect.orDie(tray.look);

    assert.strictEqual(look.mat, 2, `completed mid-drag by ${by}: CT10, the counters on the mat`);
    assert.strictEqual(look.fired, 0, `completed mid-drag by ${by}: CT10, no change fired`);
    assert.isFalse(look.carried, `completed mid-drag by ${by}: CT10, nothing follows the pointer`);

    for (const input of ["mouse", "keyboard"] as const) {
      yield* Effect.orDie(tray.tap({ at: 0, kind: "counter", zone: "tray" }, input));
      yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, input));
      yield* stillAt(tray, 2, `completed, then taps by ${input}: CT10`);
    }
  });

/**
 * Hold CT17: a tray the host shows in a status but `interacting`, bound to what the child left,
 * shows it, says it is disabled, offers no hand and holds no tab stop, and moves nothing by mouse
 * taps, a mouse drag, finger taps or the keyboard, firing no change; bound to a value it could not
 * have left, it shows an empty mat and fires no change either.
 *
 * @param trays The trays.
 * @param played The item as played.
 * @param status The status the host shows it in.
 * @returns The check.
 */
const notInteracting = (trays: Trays, played: Played, status: string) =>
  Effect.forEach(
    [
      { bound: integer(2), left: 2 },
      { bound: integer(played.supply + 1), left: 0 },
    ],
    ({ bound, left }) =>
      Effect.scoped(
        Effect.gen(function* shown() {
          const where = `${played.item.id} ${status}, bound to ${JSON.stringify(bound)}`;
          const tray = yield* running(
            trays,
            { ...played, hosted: { ...played.hosted, status } },
            bound,
          );
          const look = yield* Effect.orDie(tray.look);

          assert.isTrue(look.disabled, `${where}: CT17, the board says it is disabled`);
          assert.deepStrictEqual(
            look.cursors,
            ["default"],
            `${where}: CT17, no part offers a hand`,
          );
          assert.strictEqual(look.tabStops, 0, `${where}: CT17, no part holds a tab stop`);
          yield* stillAt(tray, left, `${where}, as it opens: CT17`);

          for (const input of ["mouse", "touch", "keyboard"] as const) {
            yield* Effect.orDie(tray.tap({ at: 0, kind: "counter", zone: "tray" }, input));
            yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, input));
            yield* stillAt(tray, left, `${where}, taps by ${input}: CT17`);
          }

          yield* Effect.orDie(
            tray.drag(
              { at: 0, kind: "counter", zone: "tray" },
              { kind: "zone", zone: "mat" },
              "mouse",
            ),
          );
          yield* stillAt(tray, left, `${where}, a mouse drag: CT17`);
        }),
      ),
    { discard: true },
  );

/**
 * Hold CT12: while one finger rests on a spot, a second finger's taps on a tray counter and then on
 * the mat move the counter.
 *
 * @param trays The trays.
 * @param played The item as played.
 * @param rest Where the first finger rests.
 * @returns The check.
 */
const restingFinger = (trays: Trays, played: Played, rest: Spot) =>
  Effect.scoped(
    Effect.gen(function* rested() {
      const tray = yield* running(trays, played, empty);
      const where = `${played.item.id}, a finger resting on ${rest.kind}`;

      yield* Effect.orDie(
        tray.tapsBeside(rest, [
          { at: 0, kind: "counter", zone: "tray" },
          { kind: "zone", zone: "mat" },
        ]),
      );

      const look = yield* Effect.orDie(tray.look);

      assert.strictEqual(look.mat, 1, `${where}: CT12, the other finger's taps move a counter`);
      assert.strictEqual(look.fired, 1, `${where}: CT12, one change fired`);
    }),
  );

/**
 * Hold CT13: a mouse drag whose capture a right click takes midway, let go beside the board, leaves
 * no press standing: nothing follows the pointer, the keyboard moves a counter, and a click on the
 * mat with nothing chosen moves nothing.
 *
 * @param trays The trays.
 * @param played The item as played.
 * @returns The check.
 */
const unseenEnd = (trays: Trays, played: Played) =>
  Effect.scoped(
    Effect.gen(function* unseen() {
      const tray = yield* running(trays, played, integer(2));

      yield* Effect.orDie(
        tray.rightClickMidDrag(
          { at: 0, kind: "counter", zone: "tray" },
          { kind: "beside the mat, right" },
        ),
      );

      const after = yield* Effect.orDie(tray.look);

      assert.isFalse(after.carried, "CT13: nothing follows the pointer once the drag ended unseen");
      assert.strictEqual(after.mat, 2, "CT13: the drag moved nothing");
      yield* Effect.orDie(tray.tap({ at: 0, kind: "counter", zone: "tray" }, "keyboard"));
      yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, "keyboard"));
      assert.strictEqual(
        (yield* Effect.orDie(tray.look)).mat,
        3,
        "CT13: the keyboard moves a counter",
      );
      yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, "mouse"));
      assert.strictEqual(
        (yield* Effect.orDie(tray.look)).mat,
        3,
        "CT13: a click on the mat with nothing chosen moves nothing",
      );
    }),
  );

/**
 * Hold CT13's lost release: a mouse press on a tray counter whose release something outside the
 * page takes before the pointer moves, the pointer then moving with no button held, leaves no
 * press standing: nothing follows the pointer, the keyboard moves a counter, and a click on the mat
 * with nothing chosen moves nothing.
 *
 * @param trays The trays.
 * @param played The item as played.
 * @returns The check.
 */
const lostEnd = (trays: Trays, played: Played, moves: number) =>
  Effect.scoped(
    Effect.gen(function* lost() {
      const tray = yield* running(trays, played, integer(2));

      yield* Effect.orDie(
        tray.lostRelease(
          { at: 0, kind: "counter", zone: "tray" },
          { kind: "beside the mat, right" },
          moves,
        ),
      );

      const after = yield* Effect.orDie(tray.look);

      assert.isFalse(after.carried, "CT13: nothing follows the pointer once the release is lost");
      assert.strictEqual(after.mat, 2, "CT13: the lost press moved nothing");
      yield* Effect.orDie(tray.tap({ at: 0, kind: "counter", zone: "tray" }, "keyboard"));
      yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, "keyboard"));
      assert.strictEqual(
        (yield* Effect.orDie(tray.look)).mat,
        3,
        "CT13: the keyboard moves a counter after a lost release",
      );
      yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, "mouse"));
      assert.strictEqual(
        (yield* Effect.orDie(tray.look)).mat,
        3,
        "CT13: after a lost release, a click on the mat with nothing chosen moves nothing",
      );
    }),
  );

/**
 * Hold CT9's release rule: a press on a tray counter let go over the mat with no move between is a
 * drag let go there, which moves it.
 *
 * @param trays The trays.
 * @param played The item as played.
 * @returns The check.
 */
const jumped = (trays: Trays, played: Played) =>
  Effect.scoped(
    Effect.gen(function* jump() {
      const tray = yield* running(trays, played, empty);

      yield* Effect.orDie(
        tray.jump({ at: 0, kind: "counter", zone: "tray" }, { kind: "zone", zone: "mat" }),
      );
      assert.strictEqual(
        (yield* Effect.orDie(tray.look)).mat,
        1,
        "CT9: a release over the mat with no move between moves the counter",
      );
    }),
  );

/**
 * Hold CT9's screen rule: on a page `width` CSS pixels wide, where the board is drawn smaller, a
 * finger that drifts `drift` CSS pixels on a tray counter still chooses it.
 *
 * @param trays The trays.
 * @param played The item as played.
 * @param width The page's width.
 * @param drift The finger's drift.
 * @returns The check.
 */
const narrowDrift = (trays: Trays, played: Played, width: number, drift: number) =>
  Effect.scoped(
    Effect.gen(function* narrow() {
      const tray = yield* running(trays, played, empty);

      yield* Effect.orDie(tray.resize(width));
      yield* Effect.orDie(tray.drift({ at: 0, kind: "counter", zone: "tray" }, 0, drift, "touch"));
      yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, "touch"));
      assert.strictEqual(
        (yield* Effect.orDie(tray.look)).mat,
        1,
        `${played.item.id} ${String(width)} px wide: CT9, a finger drifting ${String(drift)} px taps`,
      );
    }),
  );

/**
 * Hold CT14: the chosen counter's ring goes with it when it is dragged, so midway no ring shows.
 *
 * @param trays The trays.
 * @param played The item as played.
 * @returns The check.
 */
const ringGoes = (trays: Trays, played: Played) =>
  Effect.scoped(
    Effect.gen(function* ring() {
      const tray = yield* running(trays, played, empty);

      yield* Effect.orDie(tray.tap({ at: 0, kind: "counter", zone: "tray" }, "mouse"));
      assert.strictEqual(
        (yield* Effect.orDie(tray.look)).rings,
        1,
        "CT14: the chosen counter's ring",
      );

      const midway = yield* Effect.orDie(
        tray.lookMidDrag(
          { at: 0, kind: "counter", zone: "tray" },
          { kind: "zone", zone: "mat" },
          "mouse",
        ),
      );

      assert.isTrue(midway.carried, "CT14: a counter follows the pointer midway");
      assert.strictEqual(midway.rings, 0, "CT14: no ring stays behind midway");
      assert.strictEqual(
        (yield* Effect.orDie(tray.look)).mat,
        1,
        "CT14: the drag moved the counter",
      );
    }),
  );

/**
 * The rules' checks a kill is held to, on one module file: CT1 and CT2 on `open-mat` by mouse taps
 * to three counters and back to two; CT1 and CT3 on the double ten frame (`ten-frame`) to three and
 * a counter taken back from the middle, each tray's supply in groups of ten, and the double ten
 * frame's tray of more than ten in groups of ten inside its zone, and the open mat full of 13 so,
 * drawn no taller than for ten, at its picture's
 * side and, at 64 px in the narrowest column, within it at least a touch target (CT16), and a 43 px
 * picture refused (CT11), and a finger drifting 30 px on a 48 px counter a drag (CT9);
 * CT4's drag let go over its own zone and choice let go, CT8's drops beside the mat and over its
 * bottom edge, CT9's drifting
 * taps on a counter and on the mat's background, and CT10's completion mid-drag, by mouse, on
 * `open-mat`; and CT12 to CT14 on `open-mat`.
 *
 * @param trays The trays.
 * @param module The module file's text.
 * @returns The checks, dying at the first that fails.
 */
const battery = (trays: Trays, module: string) =>
  Effect.gen(function* checks() {
    const taps: Way = { by: "mouse", kind: "taps" };
    const drag: Way = { by: "mouse", kind: "drag" };
    const openMat = yield* playing(trays, "open-mat", module);
    const tenFrame = yield* playing(trays, "ten-frame", module);

    for (const played of [openMat, tenFrame]) {
      yield* Effect.scoped(
        Effect.gen(function* counted() {
          const tray = yield* running(trays, played, empty);
          const firstLook = yield* Effect.orDie(tray.look);

          heldIn(
            firstLook.trayCentres,
            firstLook.zones.tray,
            `${played.item.id}'s tray at the start`,
          );

          for (const placed of [1, 2, 3]) {
            yield* movedTo(tray, played, taps, "tray", placed, firstLook);
          }

          yield* Effect.orDie(
            tray.tap(
              played.tenFrame ? { at: 1, kind: "cell" } : { at: 1, kind: "counter", zone: "mat" },
              "mouse",
            ),
          );
          yield* Effect.orDie(tray.tap({ kind: "zone", zone: "tray" }, "mouse"));

          const look = yield* Effect.orDie(tray.look);

          assert.strictEqual(look.mat, 2, `${played.item.id}: one taken back from the middle`);

          if (played.tenFrame) {
            firstCells(look, `${played.item.id}, one taken back from the middle`);
          }
        }),
      );
    }

    const startLook = (sized: Sized) =>
      Effect.scoped(
        Effect.gen(function* started() {
          return yield* Effect.orDie(lookIn(yield* running(trays, sized.played, empty), sized));
        }),
      );

    for (const sized of [
      { narrow: false, played: tenFrame, side: sideOf(tenFrame) },
      { narrow: true, played: pictured(tenFrame, 64), side: 64 },
    ]) {
      const where = `${tenFrame.item.id} at ${String(sized.side)} px${sized.narrow ? " in the narrowest column" : ""}`;
      const look = yield* startLook(sized);
      const ofTen = yield* startLook({ ...sized, played: withSupply(sized.played, 10) });

      drawnAt(look, sized, where);
      heldIn(look.trayCentres, look.zones.tray, `${where}, the tray`);
      assert.isAtMost(
        look.boardHeight,
        ofTen.boardHeight + 0.5,
        `${where}: CT16, a tray of ${String(tenFrame.supply)} drawn no taller than one of ten`,
      );
    }

    yield* Effect.scoped(
      Effect.gen(function* fullMat() {
        const look = yield* Effect.orDie(
          (yield* running(trays, withSupply(openMat, 13), integer(13))).look,
        );

        heldIn(look.matCentres, look.zones.mat, `${openMat.item.id}'s mat of 13, full`);
      }),
    );
    yield* staysWhereLetGo(trays, openMat, "mouse");
    yield* Effect.scoped(
      Effect.gen(function* farDrift() {
        const tray = yield* running(trays, openMat, empty);
        const drift = sideOf(openMat) * 0.625;

        yield* Effect.orDie(
          tray.drift({ at: 0, kind: "counter", zone: "tray" }, 0, drift, "touch"),
        );
        yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, "touch"));
        assert.strictEqual(
          (yield* Effect.orDie(tray.look)).mat,
          0,
          `${openMat.item.id}: CT9, a finger drifting ${String(drift)} px, past half the picture's side, drags`,
        );
      }),
    );
    yield* Effect.scoped(
      Effect.gen(function* underTarget() {
        const started = yield* Effect.orDie(
          trays.start(pictured(openMat, touchTarget - 1).hosted, empty),
        );

        assert.strictEqual(
          started.kind,
          "failed",
          `${openMat.item.id}: CT11, a picture under a touch target is refused`,
        );
      }),
    );

    for (const [gesture, way] of [
      ["back", drag],
      ["release", taps],
    ] as const) {
      yield* Effect.scoped(
        Effect.gen(function* still() {
          const tray = yield* running(trays, openMat, integer(2));

          yield* Effect.orDie(tray.act(gesture, "tray", way));
          yield* stillAt(tray, 2, gesture);
        }),
      );
    }

    yield* Effect.scoped(
      Effect.gen(function* beside() {
        const tray = yield* running(trays, openMat, integer(2));

        yield* Effect.orDie(
          tray.drag(
            { at: 0, kind: "counter", zone: "tray" },
            { kind: "beside the mat, right" },
            "mouse",
          ),
        );
        yield* stillAt(tray, 2, "dropped beside the mat");
      }),
    );

    yield* Effect.scoped(
      Effect.gen(function* edge() {
        const tray = yield* running(trays, openMat, integer(2));

        yield* Effect.orDie(
          tray.drag(
            { at: 0, kind: "counter", zone: "tray" },
            { kind: "on the mat's bottom edge" },
            "mouse",
          ),
        );
        assert.strictEqual(
          (yield* Effect.orDie(tray.look)).mat,
          3,
          "a counter let go over the mat's bottom edge lands on the mat",
        );
      }),
    );

    yield* Effect.scoped(
      Effect.gen(function* drifted() {
        const tray = yield* running(trays, openMat, empty);

        yield* Effect.orDie(tray.drift({ at: 0, kind: "counter", zone: "tray" }, 17, 21, "mouse"));
        yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, "mouse"));
        assert.strictEqual((yield* Effect.orDie(tray.look)).mat, 1, "a drifting tap chooses");
        yield* Effect.orDie(tray.tap({ at: 0, kind: "counter", zone: "tray" }, "mouse"));
        yield* Effect.orDie(tray.drift({ kind: "zone", zone: "mat" }, 0, 18, "mouse"));
        assert.strictEqual(
          (yield* Effect.orDie(tray.look)).mat,
          2,
          "a drifting tap on the mat's background takes the chosen counter",
        );
      }),
    );

    yield* Effect.scoped(
      Effect.gen(function* completed() {
        const tray = yield* running(trays, openMat, integer(2));

        yield* completedStill(tray, "mouse");
      }),
    );

    yield* restingFinger(trays, openMat, { kind: "beside the mat, right" });
    yield* notInteracting(trays, openMat, "closed");
    yield* unseenEnd(trays, openMat);
    yield* lostEnd(trays, openMat, 1);
    yield* jumped(trays, openMat);
    yield* narrowDrift(trays, openMat, 200, 18);
    yield* ringGoes(trays, openMat);
  });

layer(TraysLayer, { timeout: Duration.millis(ruleHang) })("the counter tray", (it) => {
  it.effect(
    "CT1, CT2 and CT3: the page holds the counters on the mat after each move, and no count is ever shown",
    (ctx) =>
      Effect.gen(function* countRule() {
        const trays = yield* TraysService;
        const played = yield* Effect.all(
          trays.items.map((item) => playedOf(trays, item, trays.module)),
        );
        const [first, ...rest] = played.flatMap((each) =>
          ways.map((way) => ({ played: each, way })),
        );

        assert.strictEqual(played.length, 3, "the fixtures hold the three counter-tray items");
        assert.isDefined(first, "the three items have ways to move");

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "each of the three items by mouse drag, mouse taps, finger drag, finger taps and the keyboard",
              caseHang: Duration.minutes(5),
              concurrency: trayCount,
              coverage: requiredInSpace<"over" | "emptied">(["over", "emptied"]),
              generator: element([first, ...rest]),
              literal: ({ played: each, way }) => `${each.item.id} by ${nameOf(way)}`,
              oracle: {
                kind: "specification",
                name: "the kindergarten forms' counting item: the response is the number of counters on the mat at submit, as an integer; no running count; the mat does not change at the target",
              },
              suite: "alpha/counter-tray-count",
            },
            ({ played: each, way }, c) =>
              Effect.scoped(
                Effect.gen(function* counted() {
                  const tray = yield* running(trays, each, empty);
                  const firstLook = yield* Effect.orDie(tray.look);

                  assert.strictEqual(firstLook.mat, 0, `${each.item.id}: the mat starts empty`);
                  assert.strictEqual(
                    firstLook.tray,
                    each.supply,
                    `${each.item.id}: the tray starts full`,
                  );
                  noCount(firstLook, firstLook, `${each.item.id} at the start`);

                  for (let placed = 1; placed <= each.item.target + 1; placed += 1) {
                    yield* movedTo(tray, each, way, "tray", placed, firstLook);
                  }

                  c.note("over");

                  for (let left = each.item.target; left >= 0; left -= 1) {
                    yield* movedTo(tray, each, way, "mat", left, firstLook);
                  }

                  c.note("emptied");
                }),
              ),
          ),
        );
      }),
    ruleHang,
  );

  it.effect(
    "CT3: the double ten frame fills its first cells, after a counter is taken back from the middle too, and takes a supply of twenty",
    () =>
      Effect.gen(function* frameOrder() {
        const trays = yield* TraysService;
        const played = yield* playing(trays, "ten-frame", trays.module);
        const twenty: Played = {
          ...played,
          hosted: {
            ...played.hosted,
            properties: { ...played.hosted.properties, supply: "20" },
          },
          supply: 20,
        };

        assert.isTrue(played.tenFrame, "ten-frame draws the double ten frame");

        yield* Effect.forEach(
          [
            { by: "taps", taken: { at: 2, kind: "cell" } },
            { by: "drag", taken: { at: 2, kind: "cell" } },
            { by: "drag", taken: { at: 9, kind: "cell" } },
          ] as const,
          ({ by, taken }) =>
            Effect.scoped(
              Effect.gen(function* takenBack() {
                const where = `${played.item.id}, the counter in cell ${String(taken.at)} taken back by ${by}`;
                const tray = yield* running(trays, played, integer(13));

                firstCells(yield* Effect.orDie(tray.look), `${played.item.id} bound to 13`);

                if (by === "taps") {
                  yield* Effect.orDie(tray.tap(taken, "mouse"));
                  yield* Effect.orDie(tray.tap({ kind: "zone", zone: "tray" }, "mouse"));
                } else {
                  yield* Effect.orDie(tray.drag(taken, { kind: "zone", zone: "tray" }, "mouse"));
                }

                const look = yield* Effect.orDie(tray.look);

                assert.strictEqual(look.mat, 12, `${where}: the counters on the mat`);
                assert.deepStrictEqual(
                  yield* Effect.orDie(tray.posted),
                  Option.some(integer(12)),
                  `${where}: the value the page holds`,
                );
                firstCells(look, where);
              }),
            ),
          { concurrency: trayCount, discard: true },
        );

        yield* Effect.scoped(
          Effect.gen(function* filled() {
            const tray = yield* running(trays, twenty, empty);
            const firstLook = yield* Effect.orDie(tray.look);

            for (let placed = 1; placed <= 20; placed += 1) {
              yield* movedTo(
                tray,
                twenty,
                { by: "mouse", kind: "taps" },
                "tray",
                placed,
                firstLook,
              );
            }
          }),
        );
      }),
    ruleHang,
  );

  it.effect(
    "CT4: dragging back, letting a choice go, choosing again, and tapping onto a counter of the other zone",
    () =>
      Effect.gen(function* tapsRule() {
        const trays = yield* TraysService;
        const played = yield* playing(trays, "open-mat", trays.module);
        const cases: readonly {
          readonly expected: number;
          readonly from: Zone;
          readonly gesture: Gesture;
          readonly way: Way;
        }[] = [
          ...(["mouse", "touch"] as const).flatMap((by) =>
            (["tray", "mat"] as const).map((from) => ({
              expected: 2,
              from,
              gesture: "back" as const,
              way: { by, kind: "drag" } as const,
            })),
          ),
          ...(["mouse", "touch", "keyboard"] as const).flatMap((by) => [
            {
              expected: 2,
              from: "tray" as const,
              gesture: "release" as const,
              way: { by, kind: "taps" } as const,
            },
            {
              expected: 2,
              from: "mat" as const,
              gesture: "release" as const,
              way: { by, kind: "taps" } as const,
            },
            {
              expected: 3,
              from: "tray" as const,
              gesture: "switch" as const,
              way: { by, kind: "taps" } as const,
            },
            {
              expected: 1,
              from: "mat" as const,
              gesture: "switch" as const,
              way: { by, kind: "taps" } as const,
            },
            {
              expected: 3,
              from: "tray" as const,
              gesture: "onto" as const,
              way: { by, kind: "taps" } as const,
            },
            {
              expected: 1,
              from: "mat" as const,
              gesture: "onto" as const,
              way: { by, kind: "taps" } as const,
            },
          ]),
        ];

        yield* Effect.forEach(
          cases,
          ({ expected, from, gesture, way }) =>
            Effect.scoped(
              Effect.gen(function* tapped() {
                const where = `${gesture} from the ${from} by ${nameOf(way)}`;
                const tray = yield* running(trays, played, integer(2));

                yield* Effect.orDie(tray.act(gesture, from, way));

                const posted = yield* Effect.orDie(tray.posted);
                const look = yield* Effect.orDie(tray.look);

                assert.strictEqual(look.mat, expected, `${where}: the counters on the mat`);
                assert.strictEqual(look.tray, played.supply - expected, `${where}: the tray`);

                // Nothing moved leaves the count it was bound to: the frame relays the response after
                // any input event, so the page holds that count again, or nothing new.
                assert.deepStrictEqual(
                  Option.getOrElse(posted, () => integer(2)),
                  integer(expected),
                  `${where}: the value the page holds`,
                );
              }),
            ),
          { concurrency: trayCount, discard: true },
        );
      }),
    ruleHang,
  );

  it.effect(
    "CT5: a tray bound to what the child left shows it, the next move counts on from it, and one bound to what it could not have left starts empty",
    () =>
      Effect.gen(function* resumeRule() {
        const trays = yield* TraysService;
        const played = yield* Effect.all(
          trays.items.map((item) => playedOf(trays, item, trays.module)),
        );

        yield* Effect.forEach(
          played.flatMap((each) =>
            [0, 1, each.item.target - 1, each.item.target].map((left) => ({ each, left })),
          ),
          ({ each, left }) =>
            Effect.scoped(
              Effect.gen(function* resumed() {
                const where = `${each.item.id} bound to ${String(left)}`;
                // The child who left an empty mat left NULL, the only value an empty mat reports.
                const tray = yield* running(trays, each, left === 0 ? empty : integer(left));
                const look = yield* Effect.orDie(tray.look);

                assert.strictEqual(look.mat, left, `${where}: the counters on the mat`);
                assert.strictEqual(look.tray, each.supply - left, `${where}: the tray`);

                yield* Effect.orDie(tray.act("move", "tray", { by: "mouse", kind: "taps" }));
                assert.deepStrictEqual(
                  yield* Effect.orDie(tray.posted),
                  Option.some(integer(left + 1)),
                  where,
                );
              }),
            ),
          { concurrency: trayCount, discard: true },
        );

        const openMat = yield* playing(trays, "open-mat", trays.module);
        const unreadable: readonly Given[] = [
          integer(0),
          integer(-1),
          integer(openMat.supply + 1),
          { base: { integer: "3" } },
          { base: { integer: true } },
          { base: { integer: 3.5 } },
        ];

        yield* Effect.forEach(
          unreadable,
          (bound) =>
            Effect.scoped(
              Effect.gen(function* emptied() {
                const where = `open-mat bound to ${JSON.stringify(bound)}`;
                const started = yield* Effect.orDie(trays.start(openMat.hosted, bound));

                assert.strictEqual(started.kind, "running", `${where}: the tray still starts`);

                if (started.kind !== "running") {
                  return;
                }

                const look = yield* Effect.orDie(started.running.look);

                assert.strictEqual(look.mat, 0, `${where}: with an empty mat`);
                assert.strictEqual(look.tray, openMat.supply, `${where}: and a full tray`);
                assert.deepStrictEqual(
                  yield* Effect.orDie(started.running.posted),
                  Option.some(empty),
                  `${where}: telling the host its empty mat, NULL, once`,
                );
                assert.strictEqual(look.fired, 1, `${where}: one change`);
              }),
            ),
          { concurrency: trayCount, discard: true },
        );
      }),
    ruleHang,
  );

  it.effect(
    "CT6: a malformed item is refused, naming what is wrong",
    () =>
      Effect.gen(function* refusedRule() {
        const trays = yield* TraysService;
        const openMat = yield* playing(trays, "open-mat", trays.module);
        const tenFrame = yield* playing(trays, "ten-frame", trays.module);
        const good = openMat.hosted.properties;
        const withoutKey = (key: string): Readonly<Record<string, string>> =>
          Object.fromEntries(Object.entries(good).filter(([name]) => name !== key));
        const cases: readonly {
          readonly bound: Given;
          readonly names: readonly string[];
          readonly played: Played;
          readonly properties: Readonly<Record<string, string>>;
        }[] = [
          {
            bound: empty,
            names: ["data-target", "data-colour", "data-counter"],
            played: openMat,
            properties: { ...good, colour: "#f6c344", counter: "round", target: "7" },
          },
          ...["0", "07", "ten", "21", "1e1", " 5", "100000000000000000000000"].map((supply) => ({
            bound: empty,
            names: [`data-supply is "${supply}"`],
            played: openMat,
            properties: { ...good, supply },
          })),
          {
            bound: empty,
            names: ['data-supply is ""'],
            played: openMat,
            properties: withoutKey("supply"),
          },
          {
            bound: empty,
            names: ['data-supply is "21"'],
            played: tenFrame,
            properties: { ...tenFrame.hosted.properties, supply: "21" },
          },
          ...(
            [
              [{ base: { float: 4, integer: 3 } }, "no integer"],
              [{ base: { float: 3 } }, "no integer"],
              [{ base: { integer: 3 }, list: { integer: [1] } }, "no single value"],
              [{ list: { integer: [3] } }, "no single value"],
              [{ record: null }, "no single value"],
              [null, "no single value"],
            ] as const
          ).map(([bound, name]) => ({ bound, names: [name], played: openMat, properties: good })),
          {
            bound: empty,
            names: ["data-ssml"],
            played: openMat,
            properties: { ...good, ssml: "<speak>x</speak>" },
          },
          ...["rows", "ten-frame", "double ten frame", "Open"].map((mat) => ({
            bound: empty,
            names: [`data-mat is "${mat}"`],
            played: openMat,
            properties: { ...good, mat },
          })),
          {
            bound: empty,
            names: ['data-mat is ""'],
            played: openMat,
            properties: withoutKey("mat"),
          },
        ];

        yield* Effect.forEach(
          cases,
          ({ bound, names, played, properties }) =>
            Effect.scoped(
              Effect.gen(function* refused() {
                const started = yield* Effect.orDie(
                  trays.start({ ...played.hosted, properties }, bound),
                );

                assert.strictEqual(
                  started.kind,
                  "failed",
                  `${JSON.stringify(properties)} is refused`,
                );
                for (const name of names) {
                  assert.include(
                    started.kind === "failed" ? started.thrown.join(" ") : "",
                    name,
                    `${JSON.stringify(properties)}, bound to ${JSON.stringify(bound)}: the error names ${name}`,
                  );
                }
              }),
            ),
          { concurrency: trayCount, discard: true },
        );

        yield* Effect.scoped(
          Effect.gen(function* qtiOwn() {
            const properties = {
              ...good,
              catalogIdref: "audio-1",
              qtiSuppressTts: "computer-read-aloud",
            };
            const started = yield* Effect.orDie(
              trays.start({ ...openMat.hosted, properties }, empty),
            );

            assert.strictEqual(
              started.kind,
              "running",
              "QTI's own data-catalog-idref and data-qti-suppress-tts are passed over",
            );
          }),
        );
      }),
    ruleHang,
  );

  it.effect(
    "CT7: a tray the child never touched relays nothing",
    () =>
      Effect.gen(function* untouchedRule() {
        const trays = yield* TraysService;
        const played = yield* Effect.all(
          trays.items.map((item) => playedOf(trays, item, trays.module)),
        );

        yield* Effect.forEach(
          played,
          (each) =>
            Effect.scoped(
              Effect.gen(function* untouched() {
                const tray = yield* running(trays, each, empty);
                const look = yield* Effect.orDie(tray.look);

                assert.isTrue(
                  Option.isNone(yield* Effect.orDie(tray.posted)),
                  `${each.item.id}: nothing relayed`,
                );
                assert.strictEqual(look.fired, 0, `${each.item.id}: no change fired`);
                assert.strictEqual(look.mat, 0, `${each.item.id}: the mat is empty`);
                assert.strictEqual(look.tray, each.supply, `${each.item.id}: the tray is full`);
              }),
            ),
          { concurrency: trayCount, discard: true },
        );
      }),
    ruleHang,
  );

  it.effect(
    "CT8: a counter let go overlapping a zone's drawn box lands in it, one touching neither box goes back, and one let go on a counter of the other zone moves it",
    () =>
      Effect.gen(function* dropRule() {
        const trays = yield* TraysService;
        const played = yield* Effect.all(
          ["open-mat", "ten-frame", "open-mat-rows"].map((id) => playing(trays, id, trays.module)),
        );
        /**
         * Each spot, and the zone a counter let go there lands in by the drawn boxes: the zone
         * whose box it overlaps, none when it touches neither.
         */
        const spots: readonly { readonly over: Zone | undefined; readonly to: Spot }[] = [
          { over: "mat", to: { kind: "on the mat's bottom edge" } },
          { over: "mat", to: { kind: "beside the mat, left" } },
          { over: undefined, to: { kind: "beside the mat, right" } },
          { over: undefined, to: { kind: "between the zones" } },
          { over: "tray", to: { kind: "on the tray's top edge" } },
          { over: "tray", to: { kind: "below the tray" } },
        ];
        /**
         * What a counter moved out of each zone does to the count on the mat, from the two there.
         */
        const leaving: Readonly<Record<Zone, number>> = { mat: -1, tray: 1 };
        const cases: readonly {
          readonly by: "mouse" | "touch";
          readonly each: Played;
          readonly expected: number;
          readonly from: Zone;
          readonly to: Spot;
        }[] = played.flatMap((each) =>
          (["mouse", "touch"] as const).flatMap((by) => [
            ...(["tray", "mat"] as const).flatMap((from) =>
              spots.map(({ over, to }) => ({
                by,
                each,
                expected: over === undefined || over === from ? 2 : 2 + leaving[from],
                from,
                to,
              })),
            ),
            {
              by,
              each,
              expected: 3,
              from: "tray" as const,
              to: { at: 0, kind: "counter" as const, zone: "mat" as const },
            },
            {
              by,
              each,
              expected: 1,
              from: "mat" as const,
              to: { at: 0, kind: "counter" as const, zone: "tray" as const },
            },
          ]),
        );

        yield* Effect.forEach(
          cases,
          ({ by, each, expected, from, to }) =>
            Effect.scoped(
              Effect.gen(function* dropped() {
                const where = `${each.item.id}: a counter of the ${from} dropped on ${JSON.stringify(to)} by ${by}`;
                const tray = yield* running(trays, each, integer(2));

                yield* Effect.orDie(tray.drag({ at: 0, kind: "counter", zone: from }, to, by));

                const look = yield* Effect.orDie(tray.look);

                assert.strictEqual(look.mat, expected, `${where}: the counters on the mat`);
                assert.strictEqual(look.tray, each.supply - expected, `${where}: the tray`);
                assert.strictEqual(
                  look.fired,
                  expected === 2 ? 0 : 1,
                  `${where}: the changes fired`,
                );
                standingIn(look.trayCentres, look.zones.tray, `${where}: the tray`);

                if (!each.tenFrame) {
                  standingIn(look.matCentres, look.zones.mat, `${where}: the mat`);
                }

                assert.isFalse(look.carried, `${where}: nothing follows the pointer`);
              }),
            ),
          { concurrency: trayCount, discard: true },
        );
      }),
    ruleHang,
  );

  it.effect(
    "CT9: a press on a counter or on the mat's background that travels less than half a counter is a tap, even past the counter's edge, and one that travels further is a drag, or nothing",
    () =>
      Effect.gen(function* driftRule() {
        const trays = yield* TraysService;
        const played = yield* playing(trays, "open-mat", trays.module);
        const cases = (["mouse", "touch"] as const).flatMap((by) =>
          [
            { chooses: true, lift: 21, press: 17 },
            { chooses: true, lift: 18, press: 12 },
            { chooses: true, lift: 19, press: 0 },
            { chooses: false, lift: 25, press: 0 },
          ].map((drift) => ({ ...drift, by })),
        );
        const onMat = (["mouse", "touch"] as const).flatMap((by) =>
          [
            { lift: 18, takes: true },
            { lift: 19, takes: true },
            { lift: 25, takes: false },
          ].map((drift) => ({ ...drift, by })),
        );

        yield* Effect.forEach(
          cases,
          ({ by, chooses, lift, press }) =>
            Effect.scoped(
              Effect.gen(function* drifted() {
                const where = `pressed ${String(press)} px and lifted ${String(lift)} px right of a tray counter's centre by ${by}, then the mat tapped`;
                const tray = yield* running(trays, played, empty);

                yield* Effect.orDie(
                  tray.drift({ at: 0, kind: "counter", zone: "tray" }, press, lift, by),
                );
                yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, by));

                const look = yield* Effect.orDie(tray.look);

                assert.strictEqual(look.mat, chooses ? 1 : 0, `${where}: the counters on the mat`);
                assert.strictEqual(look.fired, chooses ? 1 : 0, `${where}: the changes fired`);
              }),
            ),
          { concurrency: trayCount, discard: true },
        );

        yield* Effect.forEach(
          onMat,
          ({ by, lift, takes }) =>
            Effect.scoped(
              Effect.gen(function* driftedOnMat() {
                const where = `a tray counter tapped, then the mat's background pressed and lifted ${String(lift)} px right by ${by}`;
                const tray = yield* running(trays, played, empty);

                yield* Effect.orDie(tray.tap({ at: 0, kind: "counter", zone: "tray" }, by));
                yield* Effect.orDie(tray.drift({ kind: "zone", zone: "mat" }, 0, lift, by));

                const look = yield* Effect.orDie(tray.look);

                assert.strictEqual(look.mat, takes ? 1 : 0, `${where}: the counters on the mat`);
                assert.strictEqual(look.fired, takes ? 1 : 0, `${where}: the changes fired`);

                if (!takes) {
                  yield* Effect.orDie(tray.tap({ kind: "zone", zone: "mat" }, by));
                  assert.strictEqual(
                    (yield* Effect.orDie(tray.look)).mat,
                    1,
                    `${where}: the slide kept the choice, so the next tap on the mat takes it`,
                  );
                }
              }),
            ),
          { concurrency: trayCount, discard: true },
        );
      }),
    ruleHang,
  );

  it.effect(
    "CT10: once the host completes the PCI, a drag under way moves nothing, and no input moves a counter",
    () =>
      Effect.gen(function* completionRule() {
        const trays = yield* TraysService;
        const played = yield* playing(trays, "open-mat", trays.module);

        yield* Effect.forEach(
          ["mouse", "touch"] as const,
          (by) =>
            Effect.scoped(
              Effect.gen(function* completed() {
                const tray = yield* running(trays, played, integer(2));

                yield* completedStill(tray, by);
              }),
            ),
          { concurrency: trayCount, discard: true },
        );
      }),
    ruleHang,
  );

  it.effect(
    "CT11: every counter is the markup's one picture, at its size, and any other markup is refused, naming it",
    () =>
      Effect.gen(function* faceRule() {
        const trays = yield* TraysService;
        const openMat = yield* playing(trays, "open-mat", trays.module);
        const face = /<img [^>]*>/u.exec(openMat.hosted.markup)?.[0] ?? "";
        const src = /src="(?<src>[^"]*)"/u.exec(face)?.groups?.["src"] ?? "";
        const sized = (side: string): string =>
          face.replace(/width="\d+" height="\d+"/u, `width="${side}" height="${side}"`);

        assert.isNotEmpty(src, "the fixture's markup is the counter's picture");

        yield* Effect.forEach(
          [
            { markup: openMat.hosted.markup, side: 48 },
            { markup: sized("64"), side: 64 },
            { markup: sized("44"), side: 44 },
          ],
          ({ markup, side }) =>
            Effect.scoped(
              Effect.gen(function* faced() {
                const tray = yield* running(
                  trays,
                  { ...openMat, hosted: { ...openMat.hosted, markup } },
                  integer(2),
                );
                const look = yield* Effect.orDie(tray.look);

                assert.deepStrictEqual(
                  look.faces,
                  [src],
                  `${String(side)}: every counter shows the picture`,
                );
                assert.approximately(
                  look.counterSide,
                  side,
                  0.5,
                  `${String(side)}: a counter is drawn at the picture's size`,
                );
              }),
            ),
          { concurrency: trayCount, discard: true },
        );

        yield* Effect.forEach(
          [
            { markup: "", names: ["not exactly one img"] },
            { markup: `${face}${face}`, names: ["not exactly one img"] },
            { markup: "<p>A counter.</p>", names: ["not exactly one img"] },
            { markup: `${face} A counter.`, names: ["not exactly one img"] },
            { markup: face.replace(/ alt="[^"]*"/u, ""), names: ["no alt"] },
            { markup: face.replace(/ src="[^"]*"/u, ' src=""'), names: ["an empty src"] },
            {
              markup: face.replace(/ data-qti-suppress-tts="[^"]*"/u, ""),
              names: ["no data-qti-suppress-tts"],
            },
            {
              markup: face.replace(
                'data-qti-suppress-tts="computer-read-aloud"',
                'data-qti-suppress-tts="all"',
              ),
              names: ['data-qti-suppress-tts is "all"'],
            },
            {
              markup: face.replace(/width="\d+" height="\d+"/u, 'width="40" height="48"'),
              names: ["40 by 48"],
            },
            { markup: sized("43"), names: ["43 by 43"] },
            { markup: sized("65"), names: ["65 by 65"] },
            { markup: sized("4e1"), names: ["4e1 by 4e1"] },
          ],
          ({ markup, names }) =>
            Effect.scoped(
              Effect.gen(function* refused() {
                const started = yield* Effect.orDie(
                  trays.start({ ...openMat.hosted, markup }, empty),
                );

                assert.strictEqual(
                  started.kind,
                  "failed",
                  `${markup}: the frame says it cannot run`,
                );
                for (const name of names) {
                  assert.include(
                    started.kind === "failed" ? started.thrown.join(" | ") : "",
                    name,
                    `${markup}: the error names ${name}`,
                  );
                }
              }),
            ),
          { concurrency: trayCount, discard: true },
        );
      }),
    ruleHang,
  );

  it.effect(
    "CT12: a finger resting beside the board takes no part, so another finger's taps move counters",
    () =>
      Effect.gen(function* restRule() {
        const trays = yield* TraysService;

        yield* restingFinger(trays, yield* playing(trays, "open-mat", trays.module), {
          kind: "beside the mat, right",
        });
        yield* restingFinger(trays, yield* playing(trays, "ten-frame", trays.module), {
          kind: "below the tray",
        });
      }),
    ruleHang,
  );

  it.effect(
    "CT13: a drag whose capture a context menu takes ends with no gesture and leaves no press standing",
    () =>
      Effect.gen(function* unseenRule() {
        const trays = yield* TraysService;

        yield* unseenEnd(trays, yield* playing(trays, "open-mat", trays.module));
        yield* unseenEnd(trays, yield* playing(trays, "ten-frame", trays.module));
        yield* lostEnd(trays, yield* playing(trays, "open-mat", trays.module), 4);
        yield* lostEnd(trays, yield* playing(trays, "ten-frame", trays.module), 1);
      }),
    ruleHang,
  );

  it.effect(
    "CT9, the release and the screen: a release far from its press with no move between is a drag, and a tap's drift is measured on the screen at any scale",
    () =>
      Effect.gen(function* releaseRule() {
        const trays = yield* TraysService;
        const openMat = yield* playing(trays, "open-mat", trays.module);
        const tenFrame = yield* playing(trays, "ten-frame", trays.module);

        yield* jumped(trays, openMat);
        yield* jumped(trays, tenFrame);
        yield* narrowDrift(trays, openMat, 200, 18);
        yield* narrowDrift(trays, tenFrame, 400, 15);
      }),
    ruleHang,
  );

  it.effect(
    "CT14: the chosen counter's ring goes with it when it is dragged",
    () =>
      Effect.gen(function* ringRule() {
        const trays = yield* TraysService;

        yield* ringGoes(trays, yield* playing(trays, "open-mat", trays.module));
        yield* ringGoes(trays, yield* playing(trays, "ten-frame", trays.module));
      }),
    ruleHang,
  );

  it.effect(
    "CT16: every supply from 1 to 20 stands in groups of ten, no taller than ten, every counter a touch target",
    () =>
      Effect.gen(function* groupsRule() {
        const trays = yield* TraysService;
        const items = [
          yield* playing(trays, "open-mat", trays.module),
          yield* playing(trays, "ten-frame", trays.module),
        ];
        const cases = items.flatMap((played) =>
          sizesOf(played).flatMap((sized) =>
            Array.from({ length: 20 }, (_, at): Sized => ({
              ...sized,
              played: withSupply(sized.played, at + 1),
            })),
          ),
        );

        const heights = yield* Effect.forEach(
          cases,
          (sized) =>
            Effect.scoped(
              Effect.gen(function* laid() {
                const { played } = sized;
                const where = `${played.item.id} with a supply of ${String(played.supply)} at ${String(sized.side)} px${sized.narrow ? " in the narrowest column" : ""}`;
                const atStart = yield* Effect.orDie(
                  lookIn(yield* running(trays, played, empty), sized),
                );

                assert.strictEqual(atStart.tray, played.supply, `${where}: the tray starts full`);
                drawnAt(atStart, sized, `${where}, as it starts`);
                heldIn(atStart.trayCentres, atStart.zones.tray, `${where}, the tray`);

                if (played.tenFrame) {
                  return { full: atStart.boardHeight, sized, start: atStart.boardHeight, where };
                }

                const full = yield* Effect.orDie(
                  lookIn(yield* running(trays, played, integer(played.supply)), sized),
                );

                assert.strictEqual(full.mat, played.supply, `${where}: the mat holds them all`);
                drawnAt(full, sized, `${where}, the mat full`);
                heldIn(full.matCentres, full.zones.mat, `${where}, the mat`);

                return { full: full.boardHeight, sized, start: atStart.boardHeight, where };
              }),
            ),
          { concurrency: trayCount },
        );

        for (const { full, sized, start, where } of heights) {
          const ten = heights.find(
            (each) =>
              each.sized.played.item.id === sized.played.item.id &&
              each.sized.side === sized.side &&
              each.sized.narrow === sized.narrow &&
              each.sized.played.supply === 10,
          );

          assert.isAtMost(
            start,
            (ten?.start ?? 0) + 0.5,
            `${where}: CT16, no taller as it starts than ten`,
          );
          assert.isAtMost(
            full,
            (ten?.full ?? 0) + 0.5,
            `${where}: CT16, no taller with the mat full than ten`,
          );
        }
      }),
  );

  it.effect(
    "CT17: a tray in review or closed shows what the child left, offers nothing to press, and fires no change",
    () =>
      Effect.gen(function* reviewRule() {
        const trays = yield* TraysService;

        const openMat = yield* playing(trays, "open-mat", trays.module);
        const tenFrame = yield* playing(trays, "ten-frame", trays.module);

        yield* notInteracting(trays, openMat, "review");
        yield* notInteracting(trays, openMat, "closed");
        yield* notInteracting(trays, tenFrame, "review");
        yield* notInteracting(trays, tenFrame, "closed");
      }),
  );

  it.effect(
    "CT19: a counter stays where it is let go on the open mat and in the tray, clamped inside its zone and nudged only off another counter, the count unchanged",
    () =>
      Effect.gen(function* staysRule() {
        const trays = yield* TraysService;
        const played = yield* Effect.all(
          ["open-mat", "open-mat-rows"].map((id) => playing(trays, id, trays.module)),
        );

        yield* Effect.forEach(
          played.flatMap((each) => (["mouse", "touch"] as const).map((by) => ({ by, each }))),
          ({ by, each }) => staysWhereLetGo(trays, each, by),
          { concurrency: trayCount, discard: true },
        );
      }),
    ruleHang,
  );

  it.effect(
    "its kills: each slip planted in the module's file is caught",
    () =>
      Effect.gen(function* killsRule() {
        const trays = yield* TraysService;

        yield* battery(trays, trays.module);

        const survivors = yield* Effect.forEach(
          kills,
          (kill) =>
            Effect.map(Effect.exit(battery(trays, planted(trays.module, kill))), (exit) =>
              Exit.isFailure(exit) ? [] : [kill.why],
            ),
          { concurrency: trayCount },
        );

        assert.deepStrictEqual(survivors.flat(), [], "every slip is caught");
      }),
    ruleHang,
  );
  it.effect(
    "CT15: on every item the board takes every touch that starts on it: touch-action none",
    () =>
      Effect.gen(function* touchRule() {
        const trays = yield* TraysService;
        const played = yield* Effect.all(
          trays.items.map((item) => playedOf(trays, item, trays.module)),
        );

        yield* Effect.forEach(
          played,
          (each) =>
            Effect.scoped(
              Effect.gen(function* touched() {
                const tray = yield* running(trays, each, empty);

                assert.strictEqual(
                  (yield* Effect.orDie(tray.look)).boardTouchAction,
                  "none",
                  `${each.item.id}: the board takes every touch`,
                );
              }),
            ),
          { concurrency: trayCount, discard: true },
        );
      }),
    ruleHang,
  );

  it.effect(
    `CT18: the module holds to its record of properties: every set it admits runs, and a stray or a missing property is refused naming it, ${String(propertyContract.count)} cases`,
    (ctx) =>
      Effect.gen(function* contracted() {
        const trays = yield* TraysService;
        const openMat = yield* playing(trays, "open-mat", trays.module);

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
              caseHang: Duration.minutes(5),
              coverage: noCoverage,
              generator: propertyContract.cases,
              literal: caseName,
              oracle: {
                kind: "specification",
                name: "plate's record of the module's properties (countPlacements.properties)",
              },
              suite: "alpha/counter-tray-contract",
            },
            (contractCase) =>
              Effect.scoped(
                Effect.gen(function* refusedOrRun() {
                  const started = yield* Effect.orDie(
                    trays.start({ ...openMat.hosted, properties: contractCase.properties }, empty),
                  );

                  judge(
                    countPlacements,
                    contractCase,
                    started.kind === "running" ? "ready" : "failed",
                    started.kind === "failed" ? started.thrown : [],
                  );
                }),
              ),
          ),
        );
      }),
  );
});
