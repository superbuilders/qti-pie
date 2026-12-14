/**
 * Plate's UI suite over read-aloud in headless Google Chrome: plate's own items, rendered by
 * `<Item>` and hydrated as a host hydrates them (`#specimen/ui/hydrated.ts`), the synthetic items
 * of `#specimen/ui/read-aloud-items.ts`, each opened as content the database admitted, every part
 * of it said, each control playing the recording the host serves at its sentence's key, driven as
 * a child presses and a host moves between items (`#specimen/ui/read-aloud-scenes.ts`), with
 * synthetic recordings, sine tones the harness's server answers at once, holds back until a rule
 * releases them, or refuses, nearly every one a tone that never ends. Each rule logs its name as it
 * starts, runs under `<StrictMode>` and without, and also holds that no two recordings ever sounded
 * at once and that the page reported no error. Every wait ends on what is certain to come whether
 * the page is right or broken (the frames after an action and the page's next idle period, every
 * play the page asked for settled, an event of a recording the rule saw begin, the server's report
 * that it was asked for a held-back recording or began to deliver it), never on a delay; the rule
 * then reads the page and gives its faults, so a broken page fails the rule rather than leaving it
 * waiting. A rule whose next step would rest on the page being right, a seek in a recording no
 * press played or a press that would stop what had to play, ends at its first fault.
 *
 * Whether a recording sounds is read at a moment only of one that never ends ({@link soundsNow},
 * which takes no other's name, {@link Endless}): it sounds from its `playing` until the page stops
 * it, so what a rule reads is the page's doing, however long the machine took to get there. A
 * recording that ends ({@link Finite}), a prompt's or a Media's tone whose end a rule waits on, may
 * have played to its end before the rule reads the page, however soon after its press, so it is
 * read by its events alone: its press began it alone where its `playing` came after the press and
 * nothing else sounds ({@link beganAlone}), and it ended at its `ended` or its `pause`. Every read
 * of the page's account refuses an endless recording the page knows an end of, so no reading of an
 * endless recording's state rests on its length. A position a rule compares is one an event read,
 * never one read later. And every rule races Chrome's own report of a request of one recording past
 * the connections it opens to its host, so a seventh stream, whoever made it, fails the rule by
 * name rather than leave a wait on it waiting.
 *
 * The rules are the product's (one voice; each control plays its own part alone and only at its
 * own press; nothing plays by itself; a press stops whatever plays; every control has a name of its
 * own), read from the page, never from plate's code:
 *
 * - RB1, alone: a prompt's press plays it alone, and nothing plays after it ends.
 * - RB2, one at a time in an item: a press of another control stops the first; a press of the control
 *   playing stops it.
 * - RB3, one voice across items: a press in one item stops the recording another item plays.
 * - RB4, leaving the item: once the host moves to the next item, even one that serves the same
 *   recording, nothing plays.
 * - RB5, leaving while a play is pending: a control unmounted while its recording loads never sounds
 *   once its data arrives.
 * - RB6 and RB7, a press while another's play is pending: in the same item or another, the pending
 *   recording never sounds, and no notice stands.
 * - RB8, a second press of a pending control stops it: the control the session plays stops at its
 *   press, whether or not its recording has begun to sound or Chrome has asked for it, a press by
 *   the pointer as two in one task, the recording's last events a `play` and then its `pause`.
 * - RB9, a late failure belongs to no press: a recording that fails after another control was pressed
 *   leaves that one playing and tells nothing.
 * - RB10, hidden and shown again: a control hidden while it plays (an `<Activity>` a router hides)
 *   falls silent and shows itself unpressed when shown again, and its next press plays it.
 * - RB11, rapid presses across items: one voice throughout, the last press's.
 * - RB12 and RB14, two presses in one task, across items and in one item: the last one sounds.
 * - RB13, the old item hidden, the next serving the same recording: silent, and the next item's
 *   control plays alone.
 * - RB15, a Media interaction and the host's own media: a read-aloud press stops the Media and the
 *   host's media playing, and a Media's press stops read-aloud.
 * - RB16, the host's stop of every recording: the control shows itself unpressed, and its next press
 *   plays it from its start, though the host had sought far into it.
 * - RB17, one place across items: a host that keeps one place and one instance while the next item's
 *   control at the same place has another recording plays nothing of the left item, and the
 *   control's press plays the next item's file.
 * - RB18, a Gap Match's label and card: the control a Gap Match's sentence holds after its words and
 *   the control beside a card each play their own recording at their own press, one voice with
 *   another item's controls, and a press of a card and its placement in a gap neither start nor
 *   stop a recording.
 * - RB19, a Media interrupted: a Media that another Media's press or a read-aloud press stops
 *   mid-play keeps the one play it counted, and its own press resumes that play and spends none,
 *   under `max-plays` 1 and in loop mode alike; one stopped while it still loads, before it
 *   sounded, counted no play, so its next press plays and counts (reading
 *   `media-play-under-one-voice`).
 * - RB20, a refused play takes no voice: a Media's play past `max-plays`, as its native controls
 *   start it, is refused and stops nothing.
 * - RB21, the voice outlives a player's leaving: after one of two items leaves, a host's media that
 *   starts still stops the other's recording.
 * - RB22, what sounded before: a host's media playing before any player mounted is stopped by the
 *   next press; a muted looping media is no voice, never paused and never pausing.
 * - RB23, a picture graph's labels: the control each category word of a graph's table holds after the
 *   word, in its cell, plays only at its own press, one voice with the stem.
 * - RB24, a muted media heard: a muted media that plays, once unmuted or turned up as its native
 *   controls change its sound, takes the voice and stops the recording read aloud; a change that
 *   leaves it unheard, or comes while it is paused, takes nothing.
 * - RB25, a Media's own Pause while it loads: the control of a Media whose play still loads is its
 *   Pause, and its press stops that play: the media is at rest again, no play counted, it never
 *   sounds once its data arrives, and its next press plays and counts (reading
 *   `media-play-under-one-voice`).
 * - RB26, a page's own voice: two pages one copy of plate serves, the page and a frame it renders an
 *   item into, each have a voice of their own, held in each page, never in plate's module: a press
 *   in one stops nothing of the other's, and a host's media that starts in the frame stops the
 *   frame's recording and nothing of the page's. The frame's press is made as a script makes it, a
 *   click of the page's realm on the frame's button: UI SDK reads an event's kind by the page's own
 *   constructors, so a pointer's click of the frame's realm reads to it as one it does not list,
 *   which tells nothing of the voice.
 * - RB27, a Media that cannot play: a Media whose recording fails ends at rest, its control its Play
 *   again, nothing counted, nothing sounding, and the child is told beside the control
 *   (`mediaFailed`). The rule waits on the failure, which comes right page or broken, never on the
 *   play, which only a page that hears the failure settles.
 * - RB28, a host's play and a press in one task, as a host's script may make them: the press's
 *   recording sounds, and the host's media, which the press paused before its `play` event reached
 *   the page, takes nothing.
 * - RN1 and RN2, one name each: on a page of a picture graph's item and the passage it places last,
 *   every read-aloud control has an accessible name, as Chrome computes it, that no other control
 *   of the page shares (WCAG 2.4.6), the item's two said blocks and the passage's paragraph, the
 *   graph's labels and the passage's, three Choice interactions' questions, each on its prompt, and
 *   their choices among them; each is named by its part and its place among the page's controls of
 *   that part, once, in the order the page shows them (reading `read-aloud-controls`).
 * - RM1, a formula drawn once and voiced once: on each formula item, a formula in its said stem, a
 *   table's cell, a Choice's said prompt and choices and a Gap Match's gap text, hydrated and then
 *   re-rendered as a press loads a said part's recording and its control turns pressed, the page
 *   holds in each formula (`plate-math`) exactly one drawing (`plate-math-drawing`) and one `math`,
 *   no `math` outside one, each drawing hidden from assistive technology and in no `math`, no
 *   formula inside another, no element of MathJax's own (`mjx-*`, its `mjx-assistive-mml` among
 *   them), and every `math` native MathML in the accessibility tree, hidden by no ancestor's
 *   `aria-hidden`, `hidden` or `display: none`: before the press and after it. The drawing is the
 *   server's alone, so a second drawing pass or a client typesetter breaks it.
 *
 * And rules of the harness's own: its count of a recording's requests against Chrome's
 * connections to its host, held both ways, and its account of a recording's failure.
 *
 * - RC1, a restart is no seventh: six open streams of one recording, one of them restarted (its load
 *   let go and begun again), are six, and the page runs on.
 * - RC2, a seventh is refused: the same six, restarted, and a seventh asked for besides, fail at once
 *   as the page's crowding, at the seventh's request, never by a wait on it.
 * - RC3, a load let go before its first byte is no stream: six held-back streams of one host, their
 *   requests open with no answer, each given the host's endless address in one task, are six, and
 *   all six play.
 * - RC4, a load let go before it asked for anything discounts no other's request: six open streams of
 *   one recording, a seventh element of its address let go before it ever played, and a seventh
 *   stream asked for besides, fail at once as the page's crowding.
 * - RC5, a deferred load holds no connection: six open streams of one recording, a seventh element of
 *   its address put in the page unplayed, its load deferred, and one of the six restarted, are six,
 *   and the page runs on.
 * - RC6, a stream never put in the page counts: six open streams of one recording, each a script's
 *   `new Audio`, then a seventh element of its address let go unplayed, and a seventh stream asked
 *   for besides, fail at once as the page's crowding.
 * - RC7 and RC8, a let-go that asked for nothing discounts no stream begun in its task: five open
 *   streams of one recording, then, in one task, an unplayed element of its address let go and a
 *   sixth stream begun, the let-go first in RC7 and second in RC8, and a seventh stream asked for
 *   besides, fail at once as the page's crowding.
 * - RC9, two restarts in one task are no seventh: six open streams of one recording, two of them
 *   restarted in one task, are six, and the page runs on; RC10, the same and a seventh asked for
 *   besides, fail at once as the page's crowding.
 * - RC11 to RC13, a stream no document holds counts however it is made: five open streams of one
 *   recording and a sixth made in a helper frame's realm in the task that put the frame in the page
 *   (RC11), parsed into a fragment (RC12) or into a detached element (RC13), never put in the page,
 *   which the account follows; then a seventh element of its address let go unplayed, and a seventh
 *   stream asked for besides, fail at once as the page's crowding.
 * - RC18 to RC24, a stream no document holds counts by every route: as RC11 to RC13, the sixth parsed
 *   into a shadow root by `innerHTML` (RC18) or `setHTMLUnsafe` (RC19), or made in a helper frame's
 *   realm, the frame put in the page through a fragment (RC20), by `after` (RC21), by
 *   `insertAdjacentElement` (RC22) or by a range's `insertNode` (RC23), its realm reached by the
 *   window's index of its frames, or by the editor's `insertHTML` (RC24), its realm reached by the
 *   frame.
 * - RC25 to RC27, a load `play()` resumes holds no request until the next task: five open streams of
 *   one recording, a seventh element of its address deferred, played at its `suspend` and let go in
 *   that task (RC25), in a microtask of it (RC26), or in the next task, its request made (RC27), a
 *   sixth begun again, and a seventh asked for besides, fail at once as the page's crowding.
 * - RC29 to RC36, a resumed load is credited no other load's request: four or five open streams of
 *   one recording and a deferred element of its address, played at its `suspend` and let go in that
 *   task, while another load of the address asks in the same window: a second deferred element
 *   played after it and kept playing (RC29), a new stream begun before its `play()` (RC30) or after
 *   its let-go (RC31), a new stream begun before or after its `play()` (RC32, RC33), an open stream
 *   restarted beside it, then a sixth (RC34), or a detached load given its address by an attribute
 *   node and resumed by its `preload`, which Chrome fetches once that `play()` has returned and the
 *   account hears by both (RC35); or the page's words of a load in its `play()` and of its let-go,
 *   sent around a new stream's request, as a request reported out of the page's order would read
 *   (RC36), since a sandboxed PCI frame can run in another renderer (site isolation), so an
 *   out-of-order report between a frame's request and the page's binding call is a real case; then
 *   a seventh stream asked for besides, fail at once as the page's crowding.
 * - RC39, a sandboxed frame's request is credited to no load of the page: a sandboxed frame, which
 *   Chrome runs in a renderer of its own, plays 300 streams of a recording one after another while
 *   the page plays and lets go deferred elements of its address back to back; the harness credits
 *   none of the frame's requests to a load the page told of, though Chrome reports some of them
 *   while one of the page's `play()` calls runs.
 * - RC37 and RC38, two deferred loads resumed in one task are six: five open streams of one recording
 *   and two deferred elements of its address, both played in one task, the first let go in it after
 *   Chrome fetched it inside its `play()`, the second kept playing, are six, not seven, the first
 *   let-go discounting its request as the harness notes it (RC37), and a seventh stream asked for
 *   besides fails at once as the page's crowding (RC38).
 * - RC40, a deferred load resumed ahead of the account's own listener is still credited: five open
 *   streams of one recording, a deferred element of its address resumed and let go by a document's
 *   capture listener at another deferred element's `suspend`, the other then played and kept
 *   playing, are six, not seven, the let-go discounting its request as the harness notes it, as in
 *   RC41 and RC43.
 * - RC41, a load played at its `suspend` and let go in the next task is credited the request Chrome
 *   made for it after its `play()` returned: five open streams of one recording, a deferred element
 *   of its address played at its `suspend`, let go in the next task and a sixth begun in it, are
 *   six, not seven.
 * - RC42, the harness refuses a route on its context and on a page, and HTTP credentials on its
 *   context, any of which would make Playwright report a request in no order with the page's
 *   words.
 * - RC48, a page reloaded counts its new document's loads from zero: a deferred element of one
 *   recording, numbered as the first stream after the reload will be, the page reloaded, six
 *   streams of it played and the first restarted, are six, not seven.
 * - RC49, a request no told load may make fails its rule: a stream of one recording, then the page's
 *   own `fetch` of its address, which no load the account told of asks for, is refused as an untold
 *   request, naming it.
 * - RC16H and RC16P, a navigation within the document keeps its loads: as RC16, the page's
 *   `location.hash` changed (RC16H) or a `history.pushState` made (RC16P) between the six streams
 *   and the restarts, are six, not seven.
 * - RC51 (COLD's COLDU2), a `source` fallback is a told load: four open streams of one recording, a
 *   fifth element whose first `source` is refused with a 404 and whose second is the recording,
 *   which plays, a sixth stream, then the fifth restarted, its first `source` refused again, are
 *   six, not seven, and no request is untold.
 * - RC52, a failed `source` leaves its address's ledger: an element whose only `source` is one
 *   recording under a type Chrome cannot play, which fails asking for nothing, then six open
 *   streams of the recording and the first restarted, are six, not seven.
 * - RC53 (RED's RED-U-REDIRECT), a redirect's hops are one stream: five open streams of one recording
 *   and a sixth reached through a 302 to its endless address, then the sixth restarted, are six,
 *   not seven, and no request is untold.
 * - RC54 (RED's RED-ALT), a let-go is discounted from the host its own stream reached: five open
 *   streams of one recording, one address of another recording played twice, redirected first to
 *   that recording and then to the first, the first play let go, and a seventh of the first asked
 *   for are refused at once as the page's crowding.
 * - RC55 (CLEAN's), a stream redirected to another recording's host is discounted there: five open
 *   streams of one recording and a sixth of another recording's address redirected to the first's
 *   host, the sixth restarted, are six, not seven.
 * - RC56 and RC57 (CLEAN's), a load whose ledger heard chains to two hosts discounts nothing: five
 *   open streams of one recording, two elements of another's address begun in one task, their
 *   requests redirected to the first recording and to the other's held back, the held one let go,
 *   and a seventh asked for are refused at once as the page's crowding, the held one's request
 *   redirected first (RC56) or second (RC57).
 * - RC50, an endless answer that ends fails its rule: five open streams of one recording, and a sixth
 *   whose answer the server ends cleanly 50 ms in, as RED h6's END50T did, fails at that end as an
 *   ended endless recording, naming it.
 * - RC43, a load played at its `suspend` and restarted later is one stream: five open streams of one
 *   recording and a deferred element of its address played at its `suspend`, restarted once it
 *   plays, are six, not seven.
 * - RC44, a stream a service worker passes through counts once: six streams of one recording through
 *   a worker that passes every request of the page to the network, the worker's own request of each
 *   noted and not counted, are six, not twelve.
 * - RC47, two loads begun in one task are each credited their request once both have come: six open
 *   streams of one recording, two of them restarted in one task, then the same two restarted again
 *   in one task, are six, not eight.
 * - RC45 and RC46, a deferred load resumed by its `preload` and let go in that task holds no request:
 *   five open streams of one recording, a deferred element of its address whose `preload` its
 *   `suspend` sets to "auto" (RC45) or whose `preload` attribute it sets to "metadata" (RC46), then
 *   lets go, a sixth begun again, and a seventh asked for besides, fail at once as the page's
 *   crowding.
 * - RC28, a frame's window read before it navigates reaches a followed realm: as RC11, the sixth made
 *   through a window the script read before the frame navigated, at the frame's `load`.
 * - RC14 and RC15, a stream let go once is told once: six open streams of one recording, one let go
 *   by an empty `src` (RC14) or one that is no URL (RC15), whose `MediaError` comes after its
 *   `emptied`, a sixth begun again, and a seventh asked for besides, fail at once as the page's
 *   crowding.
 * - RC16, a stream restarted twice in one task is one: six open streams of one recording, one of them
 *   restarted twice in one task, are six, and the page runs on; RC17, the same and a seventh asked
 *   for besides, fail at once as the page's crowding.
 * - RA1, a recording's failure stays told: a script's recording the server refuses fires its
 *   `MediaError`, its next load clears the element's own, and the page's account still holds the
 *   code it fired.
 *
 * Kills are in this suite's commit: each rule fails on a slip planted in plate that breaks it.
 *
 * @module
 */
import { isDeepStrictEqual } from "node:util";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { array, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Context, Effect, Layer, Option } from "effect";
import {
  connectionsPerHost,
  endlessName,
  finiteName,
  passThroughWorker,
  RouteRefused,
} from "#specimen/ui/hydrated.ts";
import type { Endless, Finite, Recordings } from "#specimen/ui/hydrated.ts";
import { formulas, graph, line, media, passage, said } from "#specimen/ui/read-aloud-items.ts";
import type { Synthetic } from "#specimen/ui/read-aloud-items.ts";
import { DrivingFailure, readAloudPages } from "#specimen/ui/read-aloud-scenes.ts";
import type {
  Account,
  Driven,
  RuleFailure,
  SceneSpec,
  ShowSpec,
} from "#specimen/ui/read-aloud-scenes.ts";
import { boxHolds } from "#specimen/test/box.ts";

/**
 * The recordings the rules name, each named once, by a key of its own, so a name is one kind of
 * recording throughout the file: every one never ends ({@link endlessName}), so a rule may read at
 * any moment whether it sounds, but the three whose events alone tell what they did
 * ({@link finiteName}): the prompt and the Media's tone whose ends RB1 and RB20 wait on, and the
 * recording the server refuses in RB9 and RB27.
 */
const recording = {
  a: endlessName("a"),
  a1: endlessName("a1"),
  apples: endlessName("apples"),
  b: endlessName("b"),
  broken: finiteName("broken"),
  c: endlessName("c"),
  c2: endlessName("c2"),
  card: endlessName("card"),
  choice2: endlessName("choice2"),
  deco: endlessName("deco"),
  host: endlessName("host"),
  left: endlessName("left"),
  m1: endlessName("m1"),
  m2: endlessName("m2"),
  m3: endlessName("m3"),
  media: endlessName("media"),
  next: endlessName("next"),
  p: endlessName("p"),
  pears: endlessName("pears"),
  prompt0: finiteName("prompt0"),
  same: endlessName("same"),
  sentence: endlessName("sentence"),
  short: finiteName("short"),
  stem: endlessName("stem"),
  text1: endlessName("text1"),
} as const;

/**
 * The length of a recording that ends, in milliseconds: any length serves, since a rule reads such
 * a recording by its events alone, never at a moment.
 */
const finiteLength = 1500;

/**
 * The names plate gives the said item's controls (`said` in `#specimen/ui/read-aloud-items.ts`).
 */
const named = {
  choice1: "Listen to choice 1",
  choice2: "Listen to choice 2",
  label1: "Listen to label 1",
  label2: "Listen to label 2",
  question1: "Listen to question 1",
  text1: "Listen to text 1",
} as const;

/**
 * A read-aloud control a scene holds: the show it stands in, the part of its item it reads, the
 * name plate gives it, and the recording the scene gives that part, one that never ends, so whether
 * it sounds is a fact of any moment.
 */
interface Control {
  readonly label: Endless;
  readonly name: string;
  readonly part: string;
  readonly show: string;
}

/**
 * The one voice, as the product's rules state it, written apart from plate's code: a press plays
 * its own control's recording and stops whatever else plays (RB2, RB3), and a press of the control
 * playing stops it, so nothing sounds (RB2, RB8).
 */
const oneVoice =
  "a press plays its own control's recording and stops whatever else plays, and a press of the control playing stops it, so nothing sounds";

/**
 * What sounds after each press of a sequence, by {@link oneVoice}: the press's control, or nothing
 * where the press stopped its own control's recording.
 *
 * @param presses The controls pressed, in order.
 * @returns What sounds after each press.
 */
const voicesAfter = (presses: readonly Control[]): readonly Option.Option<Control>[] =>
  Arr.drop(
    Arr.scan(presses, Option.none<Control>(), (playing, press) =>
      Option.exists(playing, (each) => each === press) ? Option.none() : Option.some(press),
    ),
    1,
  );

/**
 * The addresses a scene gives one show's parts: each of its controls' recordings, by part.
 *
 * @param controls The scene's controls.
 * @param show The show.
 * @param recordings The page's recordings.
 * @returns The addresses, by part.
 */
const givenIn = (
  controls: readonly Control[],
  show: string,
  recordings: Recordings,
): Readonly<Record<string, string>> =>
  Object.fromEntries(
    controls
      .filter((control) => control.show === show)
      .map((control) => [control.part, recordings.endless(control.label)]),
  );

/**
 * Name a sequence of presses, as a case's literal.
 *
 * @param presses The controls pressed, in order.
 * @returns The name.
 */
const pressesNamed = (presses: readonly Control[]): string =>
  presses.map((press) => `${press.name} in ${press.show}`).join(", then ");

/**
 * RB3's controls: the first choice of each of two items, `i1` and `i2`, each a recording of its
 * own.
 */
const acrossItems: Arr.NonEmptyReadonlyArray<Control> = [
  { label: recording.a1, name: named.choice1, part: "apple", show: "i1" },
  { label: recording.c2, name: named.choice1, part: "apple", show: "i2" },
];

/**
 * RB3's box: every sequence of three presses of {@link acrossItems}. Each press is checked as it is
 * heard, so every sequence of one or two is checked as the start of one of three, and three
 * presses take the voice through every step {@link oneVoice} makes: from silence, a recording or a
 * press that stopped its own, to each control's press.
 */
const acrossItemsPresses: Gen<readonly Control[]> = array(element(acrossItems), {
  max: 3,
  min: 3,
});

/**
 * How many cases {@link acrossItemsPresses} draws: every sequence of three of two controls.
 */
const ACROSS_ITEMS = 2 ** 3;

/**
 * RB11's controls: the first and the second choice of `i1` and the first choice of `i2`, each a
 * recording of its own.
 */
const rapid: Arr.NonEmptyReadonlyArray<Control> = [
  { label: recording.a, name: named.choice1, part: "apple", show: "i1" },
  { label: recording.b, name: named.choice2, part: "pear", show: "i1" },
  { label: recording.c, name: named.choice1, part: "apple", show: "i2" },
];

/**
 * RB11's box: every sequence of two or three presses of {@link rapid}, rapid presses being more
 * than one.
 */
const rapidPresses: Gen<readonly Control[]> = array(element(rapid), { max: 3, min: 2 });

/**
 * How many cases {@link rapidPresses} draws: every sequence of two or three of three controls.
 */
const RAPID = 3 ** 2 + 3 ** 3;

/**
 * RB18's controls: the label of the Gap Match `gm`'s sentence, the first of its cards, the numeral
 * 3, and the text of the said item `i1`, each a recording of its own.
 */
const gapMatchLabels: Arr.NonEmptyReadonlyArray<Control> = [
  { label: recording.sentence, name: named.label1, part: "sentence", show: "gm" },
  { label: recording.card, name: named.choice1, part: "n3", show: "gm" },
  { label: recording.stem, name: named.text1, part: "stem", show: "i1" },
];

/**
 * RB18's box: every sequence of three presses of {@link gapMatchLabels}, each checked as it is
 * heard, as {@link acrossItemsPresses} is.
 */
const gapMatchPresses: Gen<readonly Control[]> = array(element(gapMatchLabels), {
  max: 3,
  min: 3,
});

/**
 * How many cases {@link gapMatchPresses} draws: every sequence of three of three controls.
 */
const GAP_MATCH_LABELLED = 3 ** 3;

/**
 * RB23's controls: the stem of the picture graph `g` and the first and the second of its category
 * labels, each a recording of its own.
 */
const graphLabels: Arr.NonEmptyReadonlyArray<Control> = [
  { label: recording.stem, name: named.text1, part: "stem", show: "g" },
  { label: recording.apples, name: named.label1, part: "apples", show: "g" },
  { label: recording.pears, name: named.label2, part: "pears", show: "g" },
];

/**
 * RB23's box: every sequence of three presses of {@link graphLabels}, each checked as it is heard,
 * as {@link acrossItemsPresses} is.
 */
const graphPresses: Gen<readonly Control[]> = array(element(graphLabels), { max: 3, min: 3 });

/**
 * How many cases {@link graphPresses} draws: every sequence of three of three controls.
 */
const GRAPH_LABELLED = 3 ** 3;

/**
 * How long one case of a box may run before it is stopped and reported: a hang guard, never a
 * budget. A case opens its scene twice, plain and under `<StrictMode>`, and presses up to three
 * controls in each.
 */
const caseHang = "2 minutes";

/**
 * Write an item a host shows: a document, its instance, and its recordings' addresses, each part
 * the rule names its own, every other part a tone that never ends named for the instance and the
 * part.
 *
 * @param document The document.
 * @param instance Its instance.
 * @param recordings The page's recordings.
 * @param given The addresses the rule gives, by part.
 * @returns The item.
 */
const showOf = (
  document: Synthetic,
  instance: string,
  recordings: Recordings,
  given: Readonly<Record<string, string>>,
): ShowSpec => ({
  document,
  instance,
  recordings: Object.fromEntries(
    Object.keys({ ...document.cards, ...document.media }).map((part) => [
      part,
      given[part] ?? recordings.endless(endlessName(`${instance}-${part}`)),
    ]),
  ),
});

/**
 * Pages of each rule's scenes, held for the file.
 */
class Pages extends Context.Service<Pages, Effect.Success<typeof readAloudPages>>()(
  "specimen/ui/read-aloud-browser.test/Pages",
) {}

/**
 * Open {@link Pages}, closed when the file ends.
 */
const PagesLayer = Layer.effect(Pages, Effect.orDie(readAloudPages));

/**
 * Give the names of the recordings sounding now, sorted.
 *
 * @param account The page's account.
 * @returns The names.
 */
const soundingIn = (account: Account): readonly string[] =>
  account.recordings
    .filter((each) => each.sounding)
    .map((each) => each.label)
    .toSorted();

/**
 * Give the names of the recordings the page started to play, by their `play` events, in order.
 *
 * @param account The page's account.
 * @returns The names.
 */
const playsIn = (account: Account): string =>
  account.seen
    .filter((each) => each.event === "play")
    .map((each) => each.label)
    .join(" ");

/**
 * Tell whether a recording ever sounded.
 *
 * @param account The page's account.
 * @param label The recording's name.
 * @returns Whether its `playing` was seen.
 */
const sounded = (account: Account, label: string): boolean =>
  account.seen.some((each) => each.label === label && each.event === "playing");

/**
 * Give a control's pressed state and notice as the page shows them: its recording still in the
 * page.
 *
 * @param account The page's account.
 * @param label The recording's name.
 * @returns Its `aria-pressed` and notice, `gone` where it is not in the page.
 */
const shownOf = (account: Account, label: string): string => {
  const shown = account.recordings.find((each) => each.label === label && !each.detached);

  return shown === undefined ? "gone" : `pressed ${shown.pressed} notice "${shown.notice}"`;
};

/**
 * Check that exactly the recordings named sound now: each one that never ends ({@link Endless}),
 * so whether it sounds at this moment is the page's doing alone, never its own end's, as the
 * page's account, which refuses an endless recording the page knows an end of, holds. A recording
 * that ends is no recording this check takes: {@link beganAlone} and its events read it.
 *
 * @param page The page.
 * @param step The step, for the fault.
 * @param labels The recordings' names.
 * @returns The fault, none where exactly they sound.
 */
const soundsNow = (page: Driven, step: string, ...labels: readonly Endless[]) =>
  page.account.pipe(
    Effect.map((account) => {
      const now = soundingIn(account);

      return now.join(" ") === labels.toSorted().join(" ")
        ? []
        : [
            `${step}: ${now.length === 0 ? "nothing" : now.join(" and ")} sounds, not ${labels.length === 0 ? "nothing" : labels.join(" and ")}`,
          ];
    }),
  );

/**
 * Check that exactly what a voice leaves sounding sounds now ({@link soundsNow}): the recording of
 * the control it names, or nothing.
 *
 * @param page The page.
 * @param step The step, for the fault.
 * @param voice The control whose recording sounds, none for nothing.
 * @returns The fault, none where exactly that sounds.
 */
const soundsOf = (page: Driven, step: string, voice: Option.Option<Control>) =>
  Option.match(voice, {
    onNone: () => soundsNow(page, step),
    onSome: (playing) => soundsNow(page, step, playing.label),
  });

/**
 * Press each control of a sequence, one at a time, each heard before the next, and check after each
 * press that exactly what {@link oneVoice} leaves sounding sounds ({@link voicesAfter}).
 *
 * @param page The page.
 * @param presses The controls pressed, in order.
 * @returns The faults, none where each press left that sounding.
 */
const pressedInTurn = (page: Driven, presses: readonly Control[]) =>
  Effect.map(
    Effect.forEach(Arr.zip(presses, voicesAfter(presses)), ([press, voice], index) =>
      Effect.gen(function* pressedOne() {
        yield* page.press(press.show, press.name);
        yield* page.heard;

        return yield* soundsOf(
          page,
          `press ${String(index + 1)}, ${press.name} in ${press.show}`,
          voice,
        );
      }),
    ),
    Arr.flatten,
  );

/**
 * Check the recordings the page started to play ({@link playsIn}) against those a sequence of
 * presses starts: each press after which its own recording sounds is that recording's one `play`,
 * and a press that stops its own recording starts none.
 *
 * @param account The page's account.
 * @param presses The controls pressed, in order.
 * @returns The fault, none where the page played those.
 */
const playsFaults = (account: Account, presses: readonly Control[]): readonly string[] => {
  const started = Arr.getSomes(voicesAfter(presses))
    .map((control) => control.label)
    .join(" ");

  return playsIn(account) === started ? [] : [`played "${playsIn(account)}", not "${started}"`];
};

/**
 * Count the events of a recording the page saw.
 *
 * @param account The page's account.
 * @param label The recording's name.
 * @returns How many.
 */
const eventsOf = (account: Account, label: string): number =>
  account.seen.filter((each) => each.label === label).length;

/**
 * The events by which a press plays a recording from a place: its `play`, where it stood at rest;
 * its `seeked`, where the press took a recording already sounding back to a place, which fires no
 * `play`; its `playing`, where it sounded with neither.
 */
const playedAt: ReadonlySet<string> = new Set(["play", "playing", "seeked"]);

/**
 * Give the position a press played a recording from: its position as the first of its
 * {@link playedAt} events after the events of it passed over reached the page, the place the press
 * set it to play from, never one read once the recording has played on.
 *
 * @param account The page's account.
 * @param label The recording's name.
 * @param after How many of its events came before the press.
 * @returns The position, in seconds, none where the press neither played, sought nor sounded it.
 */
const playedFrom = (account: Account, label: string, after: number): number | undefined =>
  account.seen
    .filter((each) => each.label === label)
    .slice(after)
    .find((each) => playedAt.has(each.event))?.time;

/**
 * Check the position a press played a recording from ({@link playedFrom}) against the place the
 * step asks for.
 *
 * @param step The step, for the fault.
 * @param label The recording's name.
 * @param from The position, none where the press neither played, sought nor sounded it.
 * @param right Whether a position is the one the step asks for.
 * @param wrong The fault where it is not.
 * @returns The fault, none where the press played it from where the step asks.
 */
const playedFromFaults = (
  step: string,
  label: string,
  from: number | undefined,
  right: (at: number) => boolean,
  wrong: (at: number) => string,
): readonly string[] => {
  if (from === undefined) {
    return [`${step}: the press neither played, sought nor sounded ${label}`];
  }

  return right(from) ? [] : [wrong(from)];
};

/**
 * Check that a press began a recording that ends, alone: its `playing` came after the events of
 * it passed over, and nothing else sounds now. Whether it sounds itself is no fact of a moment,
 * since it may have played to its end by the time the rule reads the page, however soon after the
 * press; its end is its `ended` or its `pause`, which a rule waits on.
 *
 * @param page The page.
 * @param step The step, for the fault.
 * @param label The recording's name.
 * @param after How many of its events came before the press.
 * @returns The fault, none where the press began it alone.
 */
const beganAlone = (page: Driven, step: string, label: Finite, after: number) =>
  page.account.pipe(
    Effect.map((account) => {
      const others = soundingIn(account).filter((each) => each !== label);
      const began = account.seen
        .filter((each) => each.label === label)
        .slice(after)
        .some((each) => each.event === "playing");

      return [
        ...(began ? [] : [`${step}: ${label} did not sound`]),
        ...(others.length === 0 ? [] : [`${step}: ${others.join(" and ")} sounds beside ${label}`]),
      ];
    }),
  );

/**
 * Give a recording's `play` and `pause` events the page saw, in order, each by its name: the
 * answers the presses of its control got.
 *
 * @param account The page's account.
 * @param label The recording's name.
 * @returns The events.
 */
const answersIn = (account: Account, label: string): readonly string[] =>
  account.seen
    .filter((each) => each.label === label && (each.event === "play" || each.event === "pause"))
    .map((each) => each.event);

/**
 * Check that a press played a recording: the last of its `play` and `pause` events is a `play`,
 * which the element fires in a task of its own after the press's `play()`, before the frames and
 * the idle period the press waits on. A rule waits on the server's report that it was asked for
 * the recording only once the page asked for it.
 *
 * @param page The page.
 * @param label The recording's name.
 * @returns The fault, none where the press played it.
 */
const playedNow = (page: Driven, label: string) =>
  page.account.pipe(
    Effect.map((account) =>
      answersIn(account, label).at(-1) === "play"
        ? []
        : [
            `the press did not play ${label}: its answers were "${answersIn(account, label).join(" ")}"`,
          ],
    ),
  );

/**
 * Check that a control shows itself as given.
 *
 * @param page The page.
 * @param label The recording's name.
 * @param shown What the control shows.
 * @returns The fault, none where it shows that.
 */
const showsNow = (page: Driven, label: string, shown: string) =>
  page.account.pipe(
    Effect.map((account) =>
      shownOf(account, label) === shown ? [] : [`${label} shows ${shownOf(account, label)}`],
    ),
  );

/**
 * Run a rule on a page of a scene, under `<StrictMode>` and without, each run logged by the rule's
 * name as it starts, and gather what went wrong: the rule's own faults, a press it could not make,
 * two recordings sounding at once, the page's errors, an endless recording that ended, and a
 * request of one recording past Chrome's connections to its host, which the rule races so that its
 * every wait ends at the request held back; and with them, where anything went wrong, every event
 * the page saw and every recording it holds, so the fault can be read.
 *
 * @param rule The rule's name.
 * @param build The scene, from the page's recordings.
 * @param check The rule, which gives its faults.
 * @returns Every fault, by mode.
 */
const inEveryMode = (
  rule: string,
  build: (recordings: Recordings) => SceneSpec,
  check: (page: Driven) => Effect.Effect<readonly string[], RuleFailure>,
) =>
  Effect.gen(function* everyMode() {
    const open = yield* Pages;
    const faults = yield* Effect.forEach([false, true], (strict) =>
      Effect.scoped(
        Effect.gen(function* oneMode() {
          const mode = strict ? "strict" : "plain";

          yield* Effect.logInfo(`read-aloud in Chrome: ${rule} starts, ${mode}`);

          const page = yield* open(build, strict);

          return yield* Effect.raceFirst(
            Effect.gen(function* ruled() {
              const own = yield* check(page);
              const ended = yield* Effect.as(page.painted, []);
              const { overlaps, recordings, seen } = yield* page.account;
              const traffic = yield* page.traffic;
              const found = [
                ...own,
                ...ended,
                ...overlaps.map((each) => `two voices at once: ${each}`),
              ];

              return [
                ...found,
                ...(found.length === 0
                  ? []
                  : [
                      `seen: ${seen.map((each) => `${String(each.at)} ${each.label} ${each.event}`).join(", ")}`,
                      `holds: ${JSON.stringify(recordings)}`,
                      `traffic: ${traffic.join("; ")}`,
                    ]),
              ].map((fault) => `${mode}: ${fault}`);
            }),
            page.crowded,
          );
        }).pipe(
          Effect.catchTags({
            CrowdedRecording: (failure) =>
              Effect.succeed([`${strict ? "strict" : "plain"}: ${failure.message}`]),
            DrivingFailure: (failure) =>
              Effect.succeed([`${strict ? "strict" : "plain"}: ${failure.message}`]),
            EndedEndless: (failure) =>
              Effect.succeed([`${strict ? "strict" : "plain"}: ${failure.message}`]),
            HydrationFailure: (failure) =>
              Effect.succeed([`${strict ? "strict" : "plain"}: ${failure.message}`]),
            UntoldRequest: (failure) =>
              Effect.succeed([`${strict ? "strict" : "plain"}: ${failure.message}`]),
          }),
        ),
      ),
    );

    return faults.flat();
  });

/**
 * Check a page refuses a request of a recording past Chrome's connections to its host: in each
 * mode the rule's check, raced with the page's crowding as every rule's is, ends at the request
 * one past the cap as the crowding of the recording named, and in no other way.
 *
 * @param rule The rule's name.
 * @param build The scene, from the page's recordings.
 * @param check The rule, which gives what it saw where no crowding stopped it.
 * @param name The recording the page must refuse.
 * @returns The check.
 */
const crowds = (
  rule: string,
  build: (recordings: Recordings) => SceneSpec,
  check: (page: Driven) => Effect.Effect<readonly string[], RuleFailure>,
  name: Endless,
) =>
  Effect.gen(function* refusedInEveryMode() {
    const open = yield* Pages;
    const faults = yield* Effect.forEach([false, true], (strict) => {
      const mode = strict ? "strict" : "plain";

      return Effect.scoped(
        Effect.gen(function* oneMode() {
          yield* Effect.logInfo(`read-aloud in Chrome: ${rule} starts, ${mode}`);

          const page = yield* open(build, strict);
          const seen = yield* Effect.raceFirst(check(page), page.crowded);

          return [`${mode}: no request of ${name} was refused: ${seen.join("; ")}`];
        }).pipe(
          Effect.catchTags({
            CrowdedRecording: (failure) =>
              Effect.succeed(
                failure.name === name && failure.open === connectionsPerHost + 1
                  ? []
                  : [`${mode}: ${failure.message}`],
              ),
            DrivingFailure: (failure) => Effect.succeed([`${mode}: ${failure.message}`]),
            EndedEndless: (failure) => Effect.succeed([`${mode}: ${failure.message}`]),
            HydrationFailure: (failure) => Effect.succeed([`${mode}: ${failure.message}`]),
            UntoldRequest: (failure) => Effect.succeed([`${mode}: ${failure.message}`]),
          }),
        ),
      );
    });

    assert.deepStrictEqual(faults.flat(), []);
  });

/**
 * Check the harness fails a rule by a fault of its own wire, as given, of the recording named: an
 * untold request (`UntoldRequest`), a frame's request of an endless recording that no load the page
 * told of may make; or an ended endless answer (`EndedEndless`). In each mode the rule's check,
 * raced with the page's faults, ends at that fault, and in no other way.
 *
 * @param rule The rule's name.
 * @param build The scene, from the page's recordings.
 * @param check The rule, which gives what it saw where nothing stopped it.
 * @param name The recording the fault must name.
 * @param fault The fault.
 * @returns The check.
 */
const failsAs = (
  rule: string,
  build: (recordings: Recordings) => SceneSpec,
  check: (page: Driven) => Effect.Effect<readonly string[], RuleFailure>,
  name: Endless,
  fault: "EndedEndless" | "UntoldRequest",
) =>
  Effect.gen(function* refusedByTheWire() {
    const open = yield* Pages;
    const faults = yield* Effect.forEach([false, true], (strict) => {
      const mode = strict ? "strict" : "plain";

      return Effect.scoped(
        Effect.gen(function* oneMode() {
          yield* Effect.logInfo(`read-aloud in Chrome: ${rule} starts, ${mode}`);

          const page = yield* open(build, strict);
          const seen = yield* Effect.raceFirst(check(page), page.crowded);

          return [`${mode}: no ${fault} of ${name} failed the rule: ${seen.join("; ")}`];
        }).pipe(
          Effect.catchTags({
            CrowdedRecording: (failure) => Effect.succeed([`${mode}: ${failure.message}`]),
            DrivingFailure: (failure) => Effect.succeed([`${mode}: ${failure.message}`]),
            EndedEndless: (failure) =>
              Effect.succeed(
                fault === "EndedEndless" && failure.name === name
                  ? []
                  : [`${mode}: ${failure.message}`],
              ),
            HydrationFailure: (failure) => Effect.succeed([`${mode}: ${failure.message}`]),
            UntoldRequest: (failure) =>
              Effect.succeed(
                fault === "UntoldRequest" && failure.name === name
                  ? []
                  : [`${mode}: ${failure.message}`],
              ),
          }),
        ),
      );
    });

    assert.deepStrictEqual(faults.flat(), []);
  });

/**
 * Check a rule holds: it gives no fault in either mode.
 *
 * @param rule The rule's name.
 * @param build The scene, from the page's recordings.
 * @param check The rule.
 * @returns The check.
 */
const holds = (
  rule: string,
  build: (recordings: Recordings) => SceneSpec,
  check: (page: Driven) => Effect.Effect<readonly string[], RuleFailure>,
) =>
  Effect.map(inEveryMode(rule, build, check), (faults) => {
    assert.deepStrictEqual(faults, []);
  });

/**
 * A scene of the said item alone, as `i1`, its recordings those the rule gives.
 *
 * @param given The addresses the rule gives, by part.
 * @returns The scene.
 */
const saidAlone =
  (given: (recordings: Recordings) => Readonly<Record<string, string>>) =>
  (recordings: Recordings): SceneSpec => ({
    first: ["i1"],
    shows: { i1: showOf(said, "i1", recordings, given(recordings)) },
  });

/**
 * A scene of the media item, as `m`, its recordings those the rule gives.
 *
 * @param given The addresses the rule gives, by part.
 * @returns The scene.
 */
const mediaAlone =
  (given: (recordings: Recordings) => Readonly<Record<string, string>>) =>
  (recordings: Recordings): SceneSpec => ({
    first: ["m"],
    shows: { m: showOf(media, "m", recordings, given(recordings)) },
  });

/**
 * Check the counts a Media item posts now against those a step expects.
 *
 * @param page The page.
 * @param step The step, for the fault.
 * @param expected Each Media's count, empty for NULL.
 * @returns The fault, none where the counts are those expected.
 */
const countedNow = (page: Driven, step: string, expected: Readonly<Record<string, string>>) =>
  Effect.map(page.posted("m"), (posted) =>
    isDeepStrictEqual(posted, expected) ? [] : [`${step}: posted ${JSON.stringify(posted)}`],
  );

/**
 * Release a held-back recording and wait until the page has taken in its answer: the server's
 * delivery of its start, then the recording's event that says its data came, or failed, or that its
 * load was given up, counting only events after the release; nothing more where the page let the
 * request go before the answer reached it. A rule releases every recording a broken page may still
 * wait on before it waits for every play to settle, so no wait of the rule rests on the page being
 * right.
 *
 * @param page The page.
 * @param label The recording's name.
 * @returns The wait.
 */
const released = (page: Driven, label: string) =>
  Effect.gen(function* takenIn() {
    const before = eventsOf(yield* page.account, label);

    yield* page.recordings.release(label);

    if (yield* page.recordings.delivered(label)) {
      yield* page.saw(label, ["canplaythrough", "error", "abort", "emptied"], before);
    }
  });

/**
 * Find a recording's element in the page by its name, as a page script.
 *
 * @param label The recording's name.
 * @returns The script's expression for it.
 */
const elementNamed = (label: string): string =>
  `[...document.querySelectorAll("audio")].find((each) => (each.getAttribute("src") ?? each.querySelector("source")?.getAttribute("src") ?? "").endsWith("/${label}.wav"))`;

/**
 * Play as many muted streams of the host's recording as given, each the host's own media, and
 * wait until all of them play.
 *
 * @param page The page.
 * @param count How many.
 * @returns The plays.
 */
const hostStreams = (page: Driven, count: number) =>
  Effect.gen(function* filled() {
    yield* Effect.forEach(
      Array.from({ length: count }),
      () => page.foreign(page.recordings.endless(recording.host), true, { kind: "page" }),
      { discard: true },
    );
    yield* page.inPage(
      `Promise.all([...document.querySelectorAll("audio")].filter((each) => each.src.endsWith("/${recording.host}.wav")).map((each) => each.readyState >= 3 && !each.paused ? undefined : new Promise((resolve) => { each.addEventListener("playing", () => { resolve(undefined); }, { once: true }); })))`,
    );
  });

/**
 * Play as many muted streams of the host's recording as Chrome opens connections to its host, each
 * the host's own media, and wait until all of them play.
 *
 * @param page The page.
 * @returns The plays.
 */
const fullHost = (page: Driven) => hostStreams(page, connectionsPerHost);

/**
 * Restart one of the host's recording's streams, its load let go and begun again, and wait until
 * it plays again.
 *
 * @param page The page.
 * @returns The restart.
 */
const restartedOne = (page: Driven) =>
  page.inPage(
    `new Promise((resolve) => { const element = ${elementNamed(recording.host)}; element.addEventListener("playing", () => { resolve(undefined); }, { once: true }); element.load(); void element.play().catch(() => undefined); })`,
  );

/**
 * Play as many muted `preload="none"` streams of the host as Chrome opens connections to it, each
 * held back at an address of its own, and wait until the server has been asked for every one, so
 * each request is open with no answer; then give each, in one task, the host's endless address,
 * and wait until all of them play.
 *
 * @param page The page.
 * @returns The plays.
 */
const reAddressedUnanswered = (page: Driven) =>
  Effect.gen(function* reAddressed() {
    const names = Array.from(
      { length: connectionsPerHost },
      (_, place) => `${recording.host}-${String(place)}`,
    );
    const held = page.recordings.held(recording.host);
    const addresses = names.map((name) => held.replace(`/${recording.host}.wav`, `/${name}.wav`));

    yield* page.inPage(
      `(() => { for (const address of ${JSON.stringify(addresses)}) { const each = document.createElement("audio"); each.muted = true; each.preload = "none"; each.src = address; document.body.append(each); void each.play().catch(() => undefined); } })()`,
    );
    yield* Effect.forEach(names, (name) => page.recordings.requested(name), { discard: true });
    yield* page.inPage(
      `Promise.all([...document.querySelectorAll("audio")].filter((each) => ${JSON.stringify(addresses)}.includes(each.getAttribute("src") ?? "")).map((each) => { const playing = new Promise((resolve) => { each.addEventListener("playing", () => { resolve(undefined); }, { once: true }); }); each.src = ${JSON.stringify(page.recordings.endless(recording.host))}; void each.play().catch(() => undefined); return playing; }))`,
    );
  });

/**
 * Put one more element of the host's recording in the page, muted and `preload="none"`, never
 * played, so it asks for nothing, and wait until Chrome defers its load.
 *
 * @param page The page.
 * @returns The element's deferral.
 */
const deferredOne = (page: Driven) =>
  page.inPage(
    `new Promise((resolve) => { const unplayed = document.createElement("audio"); unplayed.id = "unplayed"; unplayed.muted = true; unplayed.preload = "none"; unplayed.addEventListener("suspend", () => { resolve(undefined); }, { once: true }); unplayed.src = ${JSON.stringify(page.recordings.endless(recording.host))}; document.body.append(unplayed); })`,
  );

/**
 * Put one more element of the host's recording in the page, muted and `preload="none"`, never
 * played, so it asks for nothing; wait until its load is deferred; then let that load go, and wait
 * until the element has emptied.
 *
 * @param page The page.
 * @returns The let-go.
 */
const letGoUnplayed = (page: Driven) =>
  Effect.andThen(
    deferredOne(page),
    page.inPage(
      `new Promise((resolve) => { const unplayed = document.querySelector("#unplayed"); unplayed.addEventListener("emptied", () => { resolve(undefined); }, { once: true }); unplayed.removeAttribute("src"); unplayed.load(); })`,
    ),
  );

/**
 * Play as many muted streams of the host's recording as Chrome opens connections to its host, each
 * a script's `new Audio` never put in the page, and wait until all of them play.
 *
 * @param page The page.
 * @returns The plays.
 */
const offPageHost = (page: Driven) =>
  page.inPage(
    `Promise.all((window.offPage = Array.from({ length: ${String(connectionsPerHost)} }, () => { const each = new Audio(${JSON.stringify(page.recordings.endless(recording.host))}); each.muted = true; void each.play().catch(() => undefined); return each; })).map((each) => new Promise((resolve) => { each.addEventListener("playing", () => { resolve(undefined); }, { once: true }); })))`,
  );

/**
 * Ask for a seventh stream of the host, at an address of its own, and wait until Chrome reports
 * its request.
 *
 * @param page The page.
 * @returns The fault, where no crowding stopped the rule first.
 */
const seventhAsked = (page: Driven) =>
  Effect.gen(function* seventh() {
    const address = page.recordings
      .endless(recording.host)
      .replace(`/${recording.host}.wav`, "/seventh.wav");
    const asked = page.page.waitForRequest(address);

    yield* page.inPage(
      `(() => { const seventh = document.createElement("audio"); seventh.muted = true; seventh.src = ${JSON.stringify(address)}; document.body.append(seventh); void seventh.play().catch(() => undefined); })()`,
    );
    yield* Effect.promise(() => asked);
    yield* page.painted;

    return ["Chrome asked for the seventh stream, and no crowding was named"];
  });

/**
 * Five streams of the host, then, in one task, the deferred element's load let go and a sixth
 * stream begun, a script's `new Audio` never put in the page, in the order given; wait until the
 * sixth plays.
 *
 * @param page The page.
 * @param letGoFirst Whether the let-go comes before the sixth stream begins.
 * @returns The plays.
 */
const sameTask = (page: Driven, letGoFirst: boolean) =>
  Effect.gen(function* inOneTask() {
    const letGo = `unplayed.removeAttribute("src"); unplayed.load();`;
    const begin = `void sixth.play().catch(() => undefined);`;

    yield* hostStreams(page, connectionsPerHost - 1);
    yield* deferredOne(page);
    yield* page.inPage(
      `new Promise((resolve) => { const unplayed = document.querySelector("#unplayed"); const sixth = new Audio(${JSON.stringify(page.recordings.endless(recording.host))}); sixth.muted = true; window.sixth = sixth; sixth.addEventListener("playing", () => { resolve(undefined); }, { once: true }); ${letGoFirst ? letGo + begin : begin + letGo} })`,
    );
  });

/**
 * Play five muted streams of the host's recording, then, in one task, two elements of one address
 * on another recording's host, whose requests the server redirects in turn to the two addresses
 * given, one the host's endless recording and one the other's held back, so the harness credits
 * the two loads together and their chains reach two hosts; and let go the element whose stream the
 * server holds back, the one that never plays, once the other plays.
 *
 * @param page The page.
 * @param first The address the first request is redirected to.
 * @param second The address the second request is redirected to.
 * @returns The scene.
 */
const twoHostsOneLetGo = (page: Driven, first: string, second: string) =>
  Effect.gen(function* twoHosts() {
    const address = page.recordings.redirected(recording.b, first, second);

    yield* hostStreams(page, connectionsPerHost - 1);
    yield* page.inPage(
      `(() => { window.pair = [new Audio(${JSON.stringify(address)}), new Audio(${JSON.stringify(address)})]; window.pairPlays = Promise.race(window.pair.map((each) => new Promise((resolve) => { each.addEventListener("playing", () => { resolve(each); }, { once: true }); }))); for (const each of window.pair) { each.muted = true; void each.play().catch(() => undefined); } })()`,
    );
    yield* page.recordings.requested(recording.b);
    yield* page.inPage(
      `window.pairPlays.then((playing) => new Promise((resolve) => { window.pair.find((each) => each !== playing).src = ""; setTimeout(() => { resolve(undefined); }, 500); }))`,
    );

    return yield* seventhAsked(page);
  });

/**
 * Restart two of the host's recording's streams in one task, each let go and begun again, and wait
 * until both play again.
 *
 * @param page The page.
 * @returns The restarts.
 */
const restartedTwo = (page: Driven) =>
  page.inPage(
    `Promise.all([...document.querySelectorAll("audio")].filter((each) => each.src.endsWith("/${recording.host}.wav")).slice(0, 2).map((each) => { const playing = new Promise((resolve) => { each.addEventListener("playing", () => { resolve(undefined); }, { once: true }); }); each.load(); void each.play().catch(() => undefined); return playing; }))`,
  );

/**
 * Make a sixth stream of the host in a helper frame's realm, the frame put in the page by the
 * script given, in the same task, its realm reached as given, played; keep it on `window.sixth` and
 * wait until it plays.
 *
 * @param address The stream's address.
 * @param placed The script that puts `helper`, an inline frame, in the page.
 * @param realm The expression that reaches the frame's realm.
 * @returns The script.
 */
const framedSixth = (address: string, placed: string, realm: string): string =>
  `new Promise((resolve) => { const helper = document.createElement("iframe"); ${placed} const sixth = new (${realm}).Audio(${JSON.stringify(address)}); sixth.muted = true; window.sixth = sixth; sixth.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void sixth.play().catch(() => undefined); })`;

/**
 * Make a sixth stream of the host by the parser, `preload="auto"`, in a tree no document holds,
 * by the script given, which leaves it as `sixth`; keep it on `window.sixth` and wait until its
 * data comes.
 *
 * @param address The stream's address.
 * @param parsed The script that parses `markup` and finds the element.
 * @returns The script.
 */
const parsedSixth = (address: string, parsed: string): string =>
  `new Promise((resolve) => { const markup = '<audio muted preload="auto" src="${address}"></audio>'; ${parsed} window.sixth = sixth; sixth.addEventListener("loadeddata", () => { resolve(undefined); }, { once: true }); })`;

/**
 * The ways a rule's script makes a sixth stream of the host that no document holds, each a script
 * that makes it, keeps it on `window.sixth` and waits until it plays or its data comes: in a helper
 * frame's realm, in the task that put the frame in the page, by every route the DOM places a node
 * and by the editor, the realm reached by the frame or by the window's index of its frames; or
 * parsed, into a fragment, a detached element or a shadow root.
 */
const unheld = {
  adjacentFrame: (address: string) =>
    framedSixth(
      address,
      `document.body.insertAdjacentElement("beforeend", helper);`,
      "window[window.length - 1]",
    ),
  afterFrame: (address: string) =>
    framedSixth(
      address,
      `document.body.lastElementChild.after(helper);`,
      "window[window.length - 1]",
    ),
  editorFrame: (address: string) =>
    framedSixth(
      address,
      `const box = document.createElement("div"); box.contentEditable = "true"; document.body.append(box); box.focus(); document.execCommand("insertHTML", false, '<iframe id="edited"></iframe>');`,
      `document.querySelector("#edited").contentWindow`,
    ),
  fragment: (address: string) =>
    parsedSixth(
      address,
      `const sixth = document.createRange().createContextualFragment(markup).firstElementChild;`,
    ),
  fragmentFrame: (address: string) =>
    framedSixth(
      address,
      `const bag = document.createDocumentFragment(); bag.appendChild(helper); document.body.appendChild(bag);`,
      "window[window.length - 1]",
    ),
  helper: (address: string) =>
    framedSixth(address, `document.body.append(helper);`, "helper.contentWindow"),
  inner: (address: string) =>
    parsedSixth(
      address,
      `const box = document.createElement("div"); box.innerHTML = markup; const sixth = box.firstElementChild;`,
    ),
  proxyFrame: (address: string) =>
    `new Promise((resolve) => { const helper = document.createElement("iframe"); document.body.append(helper); const inner = helper.contentWindow; helper.addEventListener("load", () => { const sixth = new inner.Audio(${JSON.stringify(address)}); sixth.muted = true; window.sixth = sixth; sixth.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void sixth.play().catch(() => undefined); }, { once: true }); helper.srcdoc = "<p>helper</p>"; })`,
  rangeFrame: (address: string) =>
    framedSixth(
      address,
      `const range = document.createRange(); range.selectNodeContents(document.body); range.collapse(false); range.insertNode(helper);`,
      "window[window.length - 1]",
    ),
  shadow: (address: string) =>
    parsedSixth(
      address,
      `const shadow = document.createElement("div").attachShadow({ mode: "open" }); shadow.innerHTML = markup; const sixth = shadow.querySelector("audio");`,
    ),
  shadowUnsafe: (address: string) =>
    parsedSixth(
      address,
      `const shadow = document.createElement("div").attachShadow({ mode: "open" }); shadow.setHTMLUnsafe(markup); const sixth = shadow.querySelector("audio");`,
    ),
} as const;

/**
 * Five streams of the host, a sixth made as given and never put in the page, then, where the
 * account follows all six, the deferred element let go and a seventh stream asked for.
 *
 * @param page The page.
 * @param made How the sixth is made.
 * @returns The fault, where no crowding stopped the rule first.
 */
const unheldSixth = (page: Driven, made: keyof typeof unheld) =>
  Effect.gen(function* sixthUnheld() {
    yield* hostStreams(page, connectionsPerHost - 1);
    yield* page.inPage(unheld[made](page.recordings.endless(recording.host)));

    const { recordings } = yield* page.account;
    const known = recordings.filter((each) => each.label === recording.host).length;

    if (known !== connectionsPerHost) {
      return [
        `the account follows ${String(known)} streams of ${recording.host}, not the ${String(connectionsPerHost)} the page plays, the sixth made ${made}`,
      ];
    }

    yield* letGoUnplayed(page);

    return yield* seventhAsked(page);
  });

/**
 * Let one of the host's recording's streams go by a script, and wait until its element has fired
 * the `MediaError` that letting it go that way brings.
 *
 * @param page The page.
 * @param how The script that lets it go, of `element`.
 * @returns The let-go.
 */
const releasedBy = (page: Driven, how: string) =>
  page.inPage(
    `new Promise((resolve) => { const element = ${elementNamed(recording.host)}; element.addEventListener("error", () => { resolve(undefined); }, { once: true }); ${how} })`,
  );

/**
 * Restart one of the host's recording's streams twice in one task, each time let go and begun
 * again, and wait until it plays again.
 *
 * @param page The page.
 * @returns The restarts.
 */
const restartedTwice = (page: Driven) =>
  page.inPage(
    `new Promise((resolve) => { const element = ${elementNamed(recording.host)}; element.addEventListener("playing", () => { resolve(undefined); }, { once: true }); element.load(); void element.play().catch(() => undefined); element.load(); void element.play().catch(() => undefined); })`,
  );

/**
 * How a rule's script lets go a deferred load it has just resumed with `play()`, of `unplayed`, in
 * its `suspend`'s own task: in that task, in a microtask of it, or in the next task, by a message
 * channel.
 */
const resumedLetGo = {
  microtask: `queueMicrotask(() => { unplayed.removeAttribute("src"); unplayed.load(); });`,
  nextTask: `const channel = new MessageChannel(); channel.port1.onmessage = () => { unplayed.removeAttribute("src"); unplayed.load(); }; channel.port2.postMessage(0);`,
  sameTask: `unplayed.removeAttribute("src"); unplayed.load();`,
} as const;

/**
 * Five streams of the host; then a seventh element of its address, muted and `preload="none"`,
 * whose deferred load the script resumes with `play()` at its `suspend`, while Chrome still delays
 * the document's load event for it, and lets go as given; a sixth begun once the element has
 * emptied, and a seventh stream asked for.
 *
 * @param page The page.
 * @param when When the let-go comes.
 * @returns The fault, where no crowding stopped the rule first.
 */
const resumedThenLetGo = (page: Driven, when: keyof typeof resumedLetGo) =>
  Effect.gen(function* resumedLoad() {
    yield* hostStreams(page, connectionsPerHost - 1);
    yield* page.inPage(
      `new Promise((resolve) => { const unplayed = document.createElement("audio"); unplayed.muted = true; unplayed.preload = "none"; unplayed.src = ${JSON.stringify(page.recordings.endless(recording.host))}; document.body.append(unplayed); unplayed.addEventListener("suspend", () => { unplayed.addEventListener("emptied", () => { resolve(undefined); }, { once: true }); void unplayed.play().catch(() => undefined); ${resumedLetGo[when]} }, { once: true }); })`,
    );
    yield* hostStreams(page, 1);

    return yield* seventhAsked(page);
  });

/**
 * A page script's helper that makes a deferred element of an address, muted and `preload="none"`,
 * under an id, and gives it once Chrome defers its load, as `make(id)`.
 *
 * @param address The address.
 * @returns The script.
 */
const deferredMaker = (address: string): string =>
  `const make = (id) => { const made = document.createElement("audio"); made.id = id; made.muted = true; made.preload = "none"; made.src = ${JSON.stringify(address)}; document.body.append(made); return new Promise((done) => { made.addEventListener("suspend", () => { done(made); }, { once: true }); }); };`;

/**
 * The ways another load of the host's address asks in the window around a deferred element `p`
 * resumed at its `suspend` and let go in that task, each a script that resolves once the other
 * stream plays or its data comes: COLD's (a second deferred element played after it and kept
 * playing; a new stream begun before its `play()`, or after its let-go) and RED's (a new stream
 * begun before or after its `play()`; an open stream restarted beside it); a load the account
 * hears only by its wrappers of attributes, a detached element given its address by an attribute
 * node and resumed by its `preload` once `p`'s `play()` has returned, which Chrome fetches inside
 * that setter; the page's
 * words of a load whose `play()` has not returned and of its let-go, sent by the script itself
 * around a new stream's request, as a request reported out of the page's order would read: a
 * sandboxed PCI frame can run in another renderer (site isolation), so an out-of-order report
 * between a frame's request and the page's binding call is a real case; and RED's two deferred
 * elements resumed in one task, the first let go after Chrome fetched it inside its `play()`, the
 * second kept playing.
 */
const racing = {
  afterLetGo: (address: string) =>
    `${deferredMaker(address)} make("p").then((p) => { void p.play().catch(() => undefined); p.removeAttribute("src"); p.load(); const other = new Audio(${JSON.stringify(address)}); other.muted = true; other.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void other.play().catch(() => undefined); });`,
  afterPlay: (address: string) =>
    `${deferredMaker(address)} make("p").then((p) => { void p.play().catch(() => undefined); const other = new Audio(${JSON.stringify(address)}); other.muted = true; other.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void other.play().catch(() => undefined); p.removeAttribute("src"); p.load(); });`,
  beforePlay: (address: string) =>
    `${deferredMaker(address)} make("p").then((p) => { const other = new Audio(${JSON.stringify(address)}); other.muted = true; other.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void other.play().catch(() => undefined); void p.play().catch(() => undefined); p.removeAttribute("src"); p.load(); });`,
  firstOfTwo: (address: string) =>
    `${deferredMaker(address)} void Promise.all([make("p1"), make("p2")]).then(([p1, p2]) => { p2.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void p1.play().catch(() => undefined); void p2.play().catch(() => undefined); p1.removeAttribute("src"); p1.load(); });`,
  keptPlaying: (address: string) =>
    `${deferredMaker(address)} make("kept").then((kept) => make("p").then((p) => { kept.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void p.play().catch(() => undefined); void kept.play().catch(() => undefined); p.removeAttribute("src"); p.load(); }));`,
  restarted: (address: string) =>
    `${deferredMaker(address)} make("p").then((p) => { const open = [...document.querySelectorAll("audio")].find((each) => each.src === ${JSON.stringify(address)} && !each.paused); open.addEventListener("playing", () => { resolve(undefined); }, { once: true }); open.load(); void open.play().catch(() => undefined); void p.play().catch(() => undefined); p.removeAttribute("src"); p.load(); });`,
  toldInPlay: (address: string) =>
    `void window.recordingLoad(${JSON.stringify(address)}, Number.MAX_SAFE_INTEGER, "resuming", window.account.realm); const other = new Audio(${JSON.stringify(address)}); other.muted = true; other.addEventListener("playing", () => { void window.recordingLetGo(${JSON.stringify(address)}, Number.MAX_SAFE_INTEGER, window.account.realm).then(() => { resolve(undefined); }); }, { once: true }); void other.play().catch(() => undefined);`,
  unheard: (address: string) =>
    `${deferredMaker(address)} const unheard = document.createElement("audio"); unheard.muted = true; unheard.preload = "none"; const named = document.createAttribute("src"); named.value = ${JSON.stringify(address)}; unheard.addEventListener("suspend", () => { void make("p").then((p) => { void p.play().catch(() => undefined); unheard.addEventListener("loadeddata", () => { resolve(undefined); }, { once: true }); unheard.preload = "auto"; p.removeAttribute("src"); p.load(); }); }, { once: true }); unheard.setAttributeNode(named);`,
} as const;

/**
 * A page script that puts a sandboxed frame (`sandbox="allow-scripts"`, so Chrome runs it in a
 * renderer of its own) in the page, has it play 300 streams of an address one after another, each
 * let go once its metadata comes, and meanwhile plays and lets go deferred elements of the address
 * at their `suspend`, back to back; it resolves once the frame's last stream is let go.
 *
 * @param address The address.
 * @returns The script.
 */
const framedChurn = (address: string): string => {
  const inner = `addEventListener("message", () => { let left = 300; const next = () => { if (left === 0) { parent.postMessage("done", "*"); return; } left -= 1; const stream = new Audio(${JSON.stringify(address)}); stream.muted = true; stream.addEventListener("loadedmetadata", () => { stream.removeAttribute("src"); stream.load(); next(); }, { once: true }); }; next(); }, { once: true });`;

  return `let done = false; const frame = document.createElement("iframe"); addEventListener("message", (event) => { if (event.source === frame.contentWindow && event.data === "done") { done = true; resolve(undefined); } }); frame.sandbox = "allow-scripts"; frame.srcdoc = ${JSON.stringify(`<script>${inner}</script>`)}; frame.addEventListener("load", () => { frame.contentWindow.postMessage("go", "*"); const make = () => { const played = document.createElement("audio"); played.muted = true; played.preload = "none"; played.src = ${JSON.stringify(address)}; document.body.append(played); played.addEventListener("suspend", () => { void played.play().catch(() => undefined); played.removeAttribute("src"); played.load(); played.remove(); if (!done) { make(); } }, { once: true }); }; make(); }, { once: true }); document.body.append(frame);`;
};

/**
 * Read a rule's precondition off the harness's traffic notes: exactly one let-go of the host's
 * recording discounted its request, the one load the rule let go after Chrome made its request;
 * with none, the rule held at six with nothing to credit.
 *
 * @param traffic The page's traffic notes.
 * @returns The fault, where the precondition failed.
 */
const discountedOnce = (traffic: readonly string[]): readonly string[] => {
  const discounted = traffic.filter(
    (each) =>
      each.startsWith(`page: ${recording.host} (`) && each.endsWith("its request discounted"),
  );

  return discounted.length === 1
    ? []
    : [
        `the precondition failed: ${String(discounted.length)} let-go of ${recording.host} discounted its request, not the one load's the rule let go after its request, so Chrome made it at another time or the harness credited it none`,
      ];
};

/**
 * A page script for COLD's capture: a deferred element of an address, `p2`, then at its `suspend`
 * a second, `p1`, whose `suspend` a document's capture listener hears ahead of the account's own
 * listener on `p1`, `suspend` not bubbling; the listener resumes and lets go `p2`, then plays
 * `p1`, and the script resolves once `p1` plays.
 *
 * @param address The address.
 * @returns The script.
 */
const capturedResume = (address: string): string =>
  `const make = () => { const made = document.createElement("audio"); made.muted = true; made.preload = "none"; made.src = ${JSON.stringify(address)}; return made; }; const p2 = make(); p2.addEventListener("suspend", () => { const p1 = make(); const heard = (event) => { if (event.target !== p1) { return; } document.removeEventListener("suspend", heard, true); void p2.play().catch(() => undefined); p2.removeAttribute("src"); p2.load(); p1.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void p1.play().catch(() => undefined); }; document.addEventListener("suspend", heard, true); document.body.append(p1); }, { once: true }); document.body.append(p2);`;

/**
 * A page script for COLD's next task: a deferred element of an address played at its `suspend`,
 * let go in the next task, by a message channel, and a sixth stream begun in that task; it
 * resolves once the sixth plays.
 *
 * @param address The address.
 * @returns The script.
 */
const nextTaskLetGo = (address: string): string =>
  `const played = document.createElement("audio"); played.muted = true; played.preload = "none"; played.src = ${JSON.stringify(address)}; document.body.append(played); played.addEventListener("suspend", () => { void played.play().catch(() => undefined); const channel = new MessageChannel(); channel.port1.onmessage = () => { played.removeAttribute("src"); played.load(); const sixth = new Audio(${JSON.stringify(address)}); sixth.muted = true; sixth.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void sixth.play().catch(() => undefined); }; channel.port2.postMessage(0); }, { once: true });`;

/**
 * A page script for RED's restart: a deferred element of an address played at its `suspend`, and
 * restarted, `load()` and `play()`, once it plays; it resolves once it plays again.
 *
 * @param address The address.
 * @returns The script.
 */
const playedThenRestarted = (address: string): string =>
  `const played = document.createElement("audio"); played.muted = true; played.preload = "none"; played.src = ${JSON.stringify(address)}; document.body.append(played); played.addEventListener("suspend", () => { played.addEventListener("playing", () => { played.addEventListener("playing", () => { resolve(undefined); }, { once: true }); played.load(); void played.play().catch(() => undefined); }, { once: true }); void played.play().catch(() => undefined); }, { once: true });`;

/**
 * A page script for RED's B4: a deferred element of an address whose `suspend` resumes it by its
 * `preload`, as given, and lets it go in that task; it resolves at its `emptied`.
 *
 * @param address The address.
 * @param resume How the `suspend` resumes it.
 * @returns The script.
 */
const resumedByPreload = (address: string, resume: string): string =>
  `const resumed = document.createElement("audio"); resumed.muted = true; resumed.preload = "none"; resumed.src = ${JSON.stringify(address)}; document.body.append(resumed); resumed.addEventListener("suspend", () => { resumed.addEventListener("emptied", () => { resolve(undefined); }, { once: true }); ${resume} resumed.removeAttribute("src"); resumed.load(); }, { once: true });`;

/**
 * Five open streams of the host; a deferred element resumed by its `preload` in its `suspend` task
 * and let go in it ({@link resumedByPreload}); a sixth begun again, and a seventh asked for.
 *
 * @param page The page.
 * @param resume How the `suspend` resumes the element.
 * @returns The fault, where no crowding stopped the rule first.
 */
const preloadThenLetGo = (page: Driven, resume: string) =>
  Effect.gen(function* resumedByItsPreload() {
    yield* hostStreams(page, connectionsPerHost - 1);
    yield* page.inPage(
      `new Promise((resolve) => { ${resumedByPreload(page.recordings.endless(recording.host), resume)} })`,
    );
    yield* hostStreams(page, 1);

    return yield* seventhAsked(page);
  });

/**
 * Read a rule's precondition off the harness's traffic notes: the pass-through worker asked for
 * each of the host's streams, as many as given, so the page's own requests went through it.
 *
 * @param traffic The page's traffic notes.
 * @param streams How many streams went through it.
 * @returns The fault, where the precondition failed.
 */
const passedThrough = (traffic: readonly string[], streams: number): readonly string[] => {
  const asked = traffic.filter(
    (each) =>
      each.startsWith(`worker: ${recording.host} (`) &&
      each.endsWith("asked by a service worker, not counted"),
  ).length;

  return asked >= streams
    ? []
    : [
        `the precondition failed: the worker asked for ${String(asked)} streams of ${recording.host}, not the ${String(streams)} the page played through it`,
      ];
};

/**
 * Tell whether a route the rule tried was refused as the harness refuses one.
 *
 * @param outcome The try's outcome.
 * @returns Whether it was refused so.
 */
const refusedRoute = (outcome: PromiseSettledResult<string> | undefined): boolean =>
  outcome?.status === "rejected" && outcome.reason instanceof RouteRefused;

/**
 * Open streams of the host, as many as given; then a load resumed and let go while another load
 * of the address asks, as given; a sixth begun again where asked; and a seventh stream asked for.
 *
 * @param page The page.
 * @param open How many streams the host plays first.
 * @param how How the other load asks.
 * @param sixth Whether a sixth stream begins before the seventh is asked for.
 * @returns The fault, where no crowding stopped the rule first.
 */
const raced = (page: Driven, open: number, how: keyof typeof racing, sixth: boolean) =>
  Effect.gen(function* resumedBesideAnother() {
    yield* hostStreams(page, open);
    yield* page.inPage(
      `new Promise((resolve) => { ${racing[how](page.recordings.endless(recording.host))} })`,
    );

    if (sixth) {
      yield* hostStreams(page, 1);
    }

    return yield* seventhAsked(page);
  });

/**
 * The code of the `MediaError` an element fires for a resource it cannot use, as a refused answer
 * is.
 *
 * @formatConstant
 * @see https://html.spec.whatwg.org/multipage/media.html#dom-mediaerror-media_err_src_not_supported
 */
const sourceNotSupported = 4;

/**
 * Read the page's formulas, as RM1 holds them: one drawing per `math`, each hidden from assistive
 * technology and in no `math` or other formula, no element of MathJax's own, and each `math`
 * native MathML that no ancestor hides.
 *
 * @param page The page.
 * @param step The step, for each fault.
 * @returns The faults.
 */
const formulasHeld = (page: Driven, step: string) =>
  Effect.tryPromise({
    catch: (cause) => new DrivingFailure({ step: `${step}: read the formulas: ${String(cause)}` }),
    try: () =>
      page.page.evaluate(() => {
        const drawn = [...document.querySelectorAll('[data-slot="plate-math"]')];
        const maths = [...document.querySelectorAll("math")];
        const mathJax = [...document.querySelectorAll("*")].filter((each) =>
          each.localName.startsWith("mjx-"),
        );

        return [
          ...drawn.flatMap((formula, at) => {
            const drawings = formula.querySelectorAll('[data-slot="plate-math-drawing"]');
            const own = formula.querySelectorAll("math");

            return [
              ...(drawings.length === 1 && own.length === 1
                ? []
                : [
                    `formula ${String(at)} holds ${String(drawings.length)} drawings and ${String(own.length)} maths`,
                  ]),
              ...[...drawings].flatMap((drawing) => [
                ...(drawing.getAttribute("aria-hidden") === "true" ? [] : ["a drawing is voiced"]),
                ...(drawing.closest("math") === null ? [] : ["a drawing stands in a math"]),
              ]),
              ...(formula.parentElement?.closest('[data-slot="plate-math"]') === null
                ? []
                : ["a formula stands in another formula"]),
            ];
          }),
          ...(maths.length === drawn.length
            ? []
            : [`${String(maths.length)} maths of ${String(drawn.length)} formulas`]),
          ...(mathJax.length === 0
            ? []
            : [`MathJax's own ${mathJax.map((each) => each.localName).join(" ")}`]),
          ...maths.flatMap((math) => [
            ...(math.namespaceURI === "http://www.w3.org/1998/Math/MathML"
              ? []
              : ["a math not MathML"]),
            ...(math.closest('[aria-hidden="true"], [hidden]') === null && math.checkVisibility()
              ? []
              : ["a math hidden"]),
          ]),
        ];
      }),
  }).pipe(Effect.map((faults) => faults.map((fault) => `${step}: ${fault}`)));

/**
 * The names plate gives a formula item's said parts.
 */
const formulaNamed = {
  choice: "Listen to choice 1",
  stem: "Listen to text 1",
} as const;

layer(PagesLayer, { excludeTestServices: true })("read-aloud in Chrome", (it) => {
  it.effect("RB1: a prompt's press plays it alone, and nothing plays after it ends", () =>
    holds(
      "RB1",
      saidAlone((at) => ({
        apple: at.endless(recording.choice2),
        prompt: at.tone(recording.prompt0, finiteLength),
        stem: at.endless(recording.text1),
      })),
      (page) =>
        Effect.gen(function* alone() {
          const before = eventsOf(yield* page.account, recording.prompt0);

          yield* page.press("i1", named.question1);
          yield* page.heard;

          const begun = yield* beganAlone(page, "the press", recording.prompt0, before);

          if (begun.length > 0) {
            return begun;
          }

          yield* page.saw(recording.prompt0, ["ended", "pause"], before);
          yield* page.heard;

          const account = yield* page.account;

          return [
            ...(playsIn(account) === "prompt0" ? [] : [`played ${playsIn(account)}`]),
            ...(yield* soundsNow(page, "after its end")),
          ];
        }),
    ),
  );

  it.effect(
    "RB2: a press of another control stops the first, and a press of the control playing stops it",
    () =>
      holds(
        "RB2",
        saidAlone((at) => ({
          apple: at.endless(recording.choice2),
          stem: at.endless(recording.text1),
        })),
        (page) =>
          Effect.gen(function* oneAtATime() {
            yield* page.press("i1", named.text1);
            yield* page.heard;

            const first = yield* soundsNow(page, "text1 pressed", recording.text1);

            yield* page.press("i1", named.choice1);
            yield* page.heard;

            const second = yield* soundsNow(page, "choice2 pressed", recording.choice2);

            yield* page.press("i1", named.choice1);
            yield* page.heard;

            return [
              ...first,
              ...second,
              ...(yield* soundsNow(page, "choice2 pressed again")),
              ...(yield* showsNow(page, recording.choice2, `pressed false notice ""`)),
            ];
          }),
      ),
  );

  it.effect(
    `RB3: a press in one item stops the recording another item plays: every sequence of three presses of two items' controls, ${String(ACROSS_ITEMS)}`,
    (ctx) =>
      Effect.gen(function* acrossItemsRule() {
        yield* boxHolds(acrossItemsPresses, ACROSS_ITEMS);

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every sequence of three presses, each of the first choice of i1 or of i2, each choice a recording of its own, each press heard before the next",
              caseHang,
              coverage: noCoverage,
              generator: acrossItemsPresses,
              literal: pressesNamed,
              oracle: {
                kind: "specification",
                name: `RB3 with RB2, ${oneVoice}`,
              },
              suite: "ui/read-aloud-across-items",
            },
            (presses) =>
              holds(
                "RB3",
                (at) => ({
                  first: ["i1", "i2"],
                  shows: {
                    i1: showOf(said, "i1", at, givenIn(acrossItems, "i1", at)),
                    i2: showOf(said, "i2", at, givenIn(acrossItems, "i2", at)),
                  },
                }),
                (page) => pressedInTurn(page, presses),
              ),
          ),
        );
      }),
  );

  it.effect(
    "RB4: once the host moves to the next item, one serving the same recording included, nothing plays",
    () =>
      holds(
        "RB4",
        (at) => ({
          first: ["i1"],
          shows: {
            i1: showOf(said, "i1", at, { apple: at.endless(recording.same) }),
            i2: showOf(said, "i2", at, { apple: at.endless(recording.same) }),
          },
        }),
        (page) =>
          Effect.gen(function* leaving() {
            yield* page.press("i1", named.choice1);
            yield* page.heard;

            const begun = yield* soundsNow(page, "the press", recording.same);

            yield* page.scene([{ key: "i2" }]);
            yield* page.heard;

            const account = yield* page.account;

            return [
              ...begun,
              ...(playsIn(account) === "same" ? [] : [`played ${playsIn(account)}`]),
              ...(yield* soundsNow(page, "after the move")),
            ];
          }),
      ),
  );

  it.effect(
    "RB5: a control unmounted while its recording loads never sounds once its data arrives",
    () =>
      holds(
        "RB5",
        saidAlone((at) => ({ apple: at.held(recording.p) })),
        (page) =>
          Effect.gen(function* leavingPending() {
            yield* page.press("i1", named.choice1);

            const asked = yield* playedNow(page, recording.p);

            if (asked.length > 0) {
              return asked;
            }

            yield* page.recordings.requested(recording.p);
            yield* page.scene([]);
            yield* released(page, recording.p);
            yield* page.heard;

            return sounded(yield* page.account, recording.p)
              ? ["p sounded after its control left"]
              : [];
          }),
      ),
  );

  it.effect(
    "RB6 and RB7: a press while another's play is pending, in its item or another, leaves the pending recording silent and tells nothing",
    () =>
      Effect.forEach(
        [
          (at: Recordings): SceneSpec => ({
            first: ["i1"],
            shows: {
              i1: showOf(said, "i1", at, {
                apple: at.held(recording.a),
                pear: at.endless(recording.b),
              }),
            },
          }),
          (at: Recordings): SceneSpec => ({
            first: ["i1", "i2"],
            shows: {
              i1: showOf(said, "i1", at, { apple: at.held(recording.a) }),
              i2: showOf(said, "i2", at, { pear: at.endless(recording.b) }),
            },
          }),
        ],
        (scene, index) =>
          holds(index === 0 ? "RB6" : "RB7", scene, (page) =>
            Effect.gen(function* overtaken() {
              yield* page.press("i1", named.choice1);

              const asked = yield* playedNow(page, recording.a);

              if (asked.length > 0) {
                return asked;
              }

              yield* page.recordings.requested(recording.a);
              yield* page.press(index === 0 ? "i1" : "i2", named.choice2);
              yield* released(page, recording.a);
              yield* page.heard;

              const account = yield* page.account;

              return [
                ...(sounded(account, recording.a) ? ["a sounded"] : []),
                ...(yield* soundsNow(page, "a's data arrived", recording.b)),
                ...(yield* showsNow(page, recording.a, `pressed false notice ""`)),
                ...(yield* showsNow(page, recording.b, `pressed true notice ""`)),
              ];
            }),
          ),
        { discard: true },
      ),
  );

  it.effect(
    "RB8: a second press of a control whose recording is still loading stops it, by the pointer and in the press's own task",
    () =>
      Effect.forEach(
        [
          (page: Driven) =>
            Effect.andThen(page.press("i1", named.choice1), page.press("i1", named.choice1)),
          (page: Driven) =>
            page.pressTogether([
              ["i1", named.choice1],
              ["i1", named.choice1],
            ]),
        ],
        (twice, index) =>
          holds(
            index === 0 ? "RB8, by the pointer" : "RB8, in one task",
            saidAlone((at) => ({ apple: at.held(recording.a) })),
            (page) =>
              Effect.gen(function* stoppedPending() {
                yield* twice(page);
                yield* page.recordings.release(recording.a);
                yield* page.heard;

                const account = yield* page.account;
                const answers = answersIn(account, recording.a).join(" ");

                return [
                  ...(answers.endsWith("play pause")
                    ? []
                    : [`the presses' answers were "${answers}", not a play and then its stop`]),
                  ...(sounded(account, recording.a) ? ["a sounded after its second press"] : []),
                  ...(yield* showsNow(page, recording.a, `pressed false notice ""`)),
                ];
              }),
          ),
        { discard: true },
      ),
  );

  it.effect(
    "RB9: a recording that fails after another control was pressed leaves that one playing and tells nothing",
    () =>
      holds(
        "RB9",
        saidAlone((at) => ({ apple: at.refused(recording.broken), pear: at.endless(recording.b) })),
        (page) =>
          Effect.gen(function* lateFailure() {
            yield* page.press("i1", named.choice1);

            const asked = yield* playedNow(page, recording.broken);

            if (asked.length > 0) {
              return asked;
            }

            yield* page.recordings.requested(recording.broken);
            yield* page.press("i1", named.choice2);
            yield* released(page, recording.broken);
            yield* page.heard;

            const account = yield* page.account;

            return [
              ...(yield* soundsNow(page, "broken failed", recording.b)),
              ...account.recordings
                .filter((each) => each.notice !== "")
                .map((each) => `${each.label} tells ${each.notice}`),
            ];
          }),
      ),
  );

  it.effect(
    "RB10: a control hidden while it plays falls silent, shows itself unpressed when shown again, and its next press plays it",
    () =>
      holds(
        "RB10",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* hidden() {
            yield* page.press("i1", named.choice1);
            yield* page.heard;

            const pressed = yield* soundsNow(page, "a pressed", recording.a);

            yield* page.scene([{ hidden: true, key: "i1" }]);

            const hid = yield* soundsNow(page, "hidden");

            yield* page.scene([{ key: "i1" }]);

            const shown = [
              ...(yield* soundsNow(page, "shown again")),
              ...(yield* showsNow(page, recording.a, `pressed false notice ""`)),
            ];

            yield* page.press("i1", named.choice1);
            yield* page.heard;

            return [
              ...pressed,
              ...hid,
              ...shown,
              ...(yield* soundsNow(page, "pressed again", recording.a)),
            ];
          }),
      ),
  );

  it.effect(
    `RB11: rapid presses across items keep one voice, the last press's: every sequence of two or three presses of three controls in two items, none waiting to be heard, ${String(RAPID)}`,
    (ctx) =>
      Effect.gen(function* rapidRule() {
        yield* boxHolds(rapidPresses, RAPID);

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every sequence of two or three presses, each of the first or the second choice of i1 or the first choice of i2, each choice a recording of its own, pressed one after another with no wait to hear any, then heard",
              caseHang,
              coverage: noCoverage,
              generator: rapidPresses,
              literal: pressesNamed,
              oracle: {
                kind: "specification",
                name: `RB11 with RB2 and RB8, ${oneVoice}, whether or not the recording a press stops has begun to sound: after the last press, the voice the sequence leaves sounds alone`,
              },
              suite: "ui/read-aloud-rapid",
            },
            (presses) =>
              holds(
                "RB11",
                (at) => ({
                  first: ["i1", "i2"],
                  shows: {
                    i1: showOf(said, "i1", at, givenIn(rapid, "i1", at)),
                    i2: showOf(said, "i2", at, givenIn(rapid, "i2", at)),
                  },
                }),
                (page) =>
                  Effect.gen(function* pressedRapidly() {
                    yield* Effect.forEach(presses, (press) => page.press(press.show, press.name), {
                      discard: true,
                    });
                    yield* page.heard;

                    return yield* soundsOf(
                      page,
                      "the last press",
                      Option.flatten(Arr.last(voicesAfter(presses))),
                    );
                  }),
              ),
          ),
        );
      }),
  );

  it.effect(
    "RB12 and RB14: two presses in one task, across items and in one item, leave the last one sounding",
    () =>
      Effect.forEach(
        [
          {
            rule: "RB12",
            scene: (at: Recordings): SceneSpec => ({
              first: ["i1", "i2"],
              shows: {
                i1: showOf(said, "i1", at, { apple: at.endless(recording.a) }),
                i2: showOf(said, "i2", at, { apple: at.endless(recording.b) }),
              },
            }),
            targets: [
              ["i1", named.choice1],
              ["i2", named.choice1],
            ] as const,
          },
          {
            rule: "RB14",
            scene: saidAlone((at) => ({
              apple: at.endless(recording.a),
              pear: at.endless(recording.b),
            })),
            targets: [
              ["i1", named.choice1],
              ["i1", named.choice2],
            ] as const,
          },
        ],
        ({ rule, scene, targets }) =>
          holds(rule, scene, (page) =>
            Effect.gen(function* together() {
              yield* page.pressTogether(targets);
              yield* page.heard;

              return yield* soundsNow(page, "two presses in one task", recording.b);
            }),
          ),
        { discard: true },
      ),
  );

  it.effect(
    "RB13: the old item hidden while the next serves the same recording is silent, and the next item's control plays alone",
    () =>
      holds(
        "RB13",
        (at) => ({
          first: ["i1"],
          shows: {
            i1: showOf(said, "i1", at, { apple: at.endless(recording.same) }),
            i2: showOf(said, "i2", at, { apple: at.endless(recording.same) }),
          },
        }),
        (page) =>
          Effect.gen(function* hiddenBehind() {
            yield* page.press("i1", named.choice1);
            yield* page.heard;

            const pressed = yield* soundsNow(page, "i1 pressed", recording.same);

            yield* page.scene([{ hidden: true, key: "i1" }, { key: "i2" }]);

            const moved = yield* soundsNow(page, "moved on");

            yield* page.press("i2", named.choice1);
            yield* page.heard;

            return [
              ...pressed,
              ...moved,
              ...(yield* soundsNow(page, "i2 pressed", recording.same)),
            ];
          }),
      ),
  );

  it.effect(
    "RB15: a read-aloud press stops a Media and the host's media playing, and a Media's press stops read-aloud",
    () =>
      holds(
        "RB15",
        mediaAlone((at) => ({ m1: at.endless(recording.media), stem: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* withMedia() {
            const faults: (readonly string[])[] = [];

            yield* page.pressMedia("m", 0);
            yield* page.heard;
            faults.push(yield* soundsNow(page, "the Media pressed", recording.media));
            yield* page.press("m", named.text1);
            yield* page.heard;
            faults.push(yield* soundsNow(page, "read-aloud pressed", recording.a));
            yield* page.pressMedia("m", 0);
            yield* page.heard;
            faults.push(
              yield* soundsNow(page, "the Media pressed again", recording.media),
              yield* showsNow(page, recording.a, `pressed false notice ""`),
            );
            yield* page.foreign(page.recordings.endless(recording.host), false, { kind: "page" });
            faults.push(yield* soundsNow(page, "the host's media", recording.host));
            yield* page.press("m", named.text1);
            yield* page.heard;
            faults.push(yield* soundsNow(page, "read-aloud pressed again", recording.a));

            return faults.flat();
          }),
      ),
  );

  it.effect(
    "RB16: after the host stops every recording, the control shows itself unpressed and its next press plays it from its start",
    () =>
      holds(
        "RB16",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* stopAll() {
            yield* page.press("i1", named.choice1);
            yield* page.heard;

            const pressed = yield* soundsNow(page, "a pressed", recording.a);

            if (pressed.length > 0) {
              return pressed;
            }

            const sought = 10;

            yield* page.inPage(
              `new Promise((resolve) => { const element = ${elementNamed(recording.a)}; element.addEventListener("seeked", () => { resolve(undefined); }, { once: true }); element.currentTime = ${String(sought)}; })`,
            );
            yield* page.inPage(
              `for (const each of document.querySelectorAll("audio")) each.pause();`,
            );

            const stopped = [
              ...(yield* soundsNow(page, "the host stopped every recording")),
              ...(yield* showsNow(page, recording.a, `pressed false notice ""`)),
            ];
            const before = eventsOf(yield* page.account, recording.a);

            yield* page.press("i1", named.choice1);
            yield* page.heard;

            const again = playedFrom(yield* page.account, recording.a, before);

            return [
              ...stopped,
              ...(yield* soundsNow(page, "a pressed again", recording.a)),
              ...playedFromFaults(
                "a pressed again",
                recording.a,
                again,
                (at) => at < sought,
                (at) =>
                  `a did not start again from its start: it played from ${String(at)}, the host having sought ${String(sought)}`,
              ),
            ];
          }),
      ),
  );

  it.effect(
    "RB17: a host that keeps one place across items plays nothing of the left item, and the next control's press plays its own file",
    () =>
      holds(
        "RB17",
        (at) => ({
          first: ["left"],
          shows: {
            left: showOf(said, "kept", at, { apple: at.endless(recording.left) }),
            next: showOf(said, "kept", at, { apple: at.endless(recording.next) }),
          },
        }),
        (page) =>
          Effect.gen(function* keptPlace() {
            yield* page.press("left", named.choice1);
            yield* page.heard;

            const pressed = yield* soundsNow(page, "left pressed", recording.left);

            yield* page.scene([{ key: "next", slot: "left" }]);

            const moved = yield* soundsNow(page, "moved on");

            yield* page.press("next", named.choice1);
            yield* page.heard;

            return [
              ...pressed,
              ...moved,
              ...(yield* soundsNow(page, "next pressed", recording.next)),
            ];
          }),
      ),
  );

  it.effect(
    `RB18: a Gap Match's label control and a card's control play their own recordings at their own press, one voice with another item's control, and a card's press and placement start and stop nothing: every sequence of three presses of the label, the card's control and the other item's text, ${String(GAP_MATCH_LABELLED)}`,
    (ctx) =>
      Effect.gen(function* gapMatchLabelRule() {
        yield* boxHolds(gapMatchPresses, GAP_MATCH_LABELLED);

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every sequence of three presses, each of the sentence's label or the card 3's control of the Gap Match gm or the text of i1, each a recording of its own, each press heard before the next, then the card 3 pressed and placed in gm's gap",
              caseHang,
              coverage: noCoverage,
              generator: gapMatchPresses,
              literal: pressesNamed,
              oracle: {
                kind: "specification",
                name: `RB18 with RB2 and RB3, ${oneVoice}; each press that leaves its own recording sounding is that recording's one play; a card's press and its placement in a gap start and stop nothing, and the gap holds the card`,
              },
              suite: "ui/read-aloud-gap-match-labels",
            },
            (presses) =>
              holds(
                "RB18",
                (at) => ({
                  first: ["gm", "i1"],
                  shows: {
                    gm: showOf(line, "gm", at, givenIn(gapMatchLabels, "gm", at)),
                    i1: showOf(said, "i1", at, givenIn(gapMatchLabels, "i1", at)),
                  },
                }),
                (page) =>
                  Effect.gen(function* gapMatchLabel() {
                    const faults = yield* pressedInTurn(page, presses);

                    yield* page.inPage(
                      `[...document.querySelectorAll('section[data-show="gm"] [data-slot=plate-placement-bank] button')].find((each) => each.textContent?.includes("3"))?.click()`,
                    );
                    yield* page.inPage(
                      `document.querySelector('section[data-show="gm"] [data-slot=plate-gap] [data-slot=plate-placement-target]')?.click()`,
                    );
                    yield* page.heard;

                    const placed = yield* page.textOf("gm", "[data-slot=plate-gap]");
                    const account = yield* page.account;

                    return [
                      ...faults,
                      ...(yield* soundsOf(
                        page,
                        "a card placed",
                        Option.flatten(Arr.last(voicesAfter(presses))),
                      )),
                      ...(placed.includes("3")
                        ? []
                        : [`the gap holds "${placed}", not the card 3`]),
                      ...playsFaults(account, presses),
                    ];
                  }),
              ),
          ),
        );
      }),
  );

  it.effect(
    "RB19: a Media interaction another Media or a read-aloud press stops mid-play keeps its one counted play, and its press resumes that play, spending none, under max-plays 1 and in loop mode alike; one stopped before it sounded counted no play",
    () =>
      holds(
        "RB19",
        mediaAlone((at) => ({
          m1: at.endless(recording.m1),
          m2: at.endless(recording.m2),
          m3: at.held(recording.m3),
          stem: at.endless(recording.a),
        })),
        (page) =>
          Effect.gen(function* interrupted() {
            const faults: (readonly string[])[] = [];

            yield* page.pressMedia("m", 0);
            yield* page.heard;
            faults.push(
              yield* soundsNow(page, "M1 pressed", recording.m1),
              yield* countedNow(page, "M1 plays", { M1: "1", M2: "", M3: "" }),
            );
            yield* page.pressMedia("m", 1);
            yield* page.heard;
            faults.push(
              yield* soundsNow(page, "M2 pressed", recording.m2),
              yield* countedNow(page, "M2 stops M1 mid-play", { M1: "1", M2: "1", M3: "" }),
            );

            const paused = yield* page.account;
            const stopped = paused.recordings.find((each) => each.label === recording.m1);
            const beforeResume = eventsOf(paused, recording.m1);

            yield* page.pressMedia("m", 0);
            yield* page.heard;
            faults.push(
              yield* soundsNow(page, "M1 pressed again", recording.m1),
              yield* countedNow(page, "M1 resumed under max-plays 1", {
                M1: "1",
                M2: "1",
                M3: "",
              }),
            );

            const resumed = playedFrom(yield* page.account, recording.m1, beforeResume);

            yield* page.press("m", named.text1);
            yield* page.heard;
            faults.push(
              yield* soundsNow(page, "read-aloud pressed", recording.a),
              yield* countedNow(page, "a read-aloud press stops M1", {
                M1: "1",
                M2: "1",
                M3: "",
              }),
            );
            yield* page.pressMedia("m", 1);
            yield* page.heard;
            faults.push(
              yield* soundsNow(page, "M2 pressed again", recording.m2),
              yield* countedNow(page, "M2 resumed in loop mode", { M1: "1", M2: "1", M3: "" }),
            );
            yield* page.pressMedia("m", 2);

            const asked = yield* playedNow(page, recording.m3);

            if (asked.length > 0) {
              return [...faults.flat(), ...asked];
            }

            yield* page.recordings.requested(recording.m3);
            yield* page.press("m", named.text1);
            yield* released(page, recording.m3);
            yield* page.heard;
            faults.push(
              yield* soundsNow(page, "read-aloud pressed over M3", recording.a),
              yield* countedNow(page, "M3 paused before it sounded", {
                M1: "1",
                M2: "1",
                M3: "",
              }),
            );
            yield* page.pressMedia("m", 2);
            yield* page.heard;
            faults.push(
              yield* soundsNow(page, "M3 pressed again", recording.m3),
              yield* countedNow(page, "M3 plays and counts", { M1: "1", M2: "1", M3: "1" }),
            );

            return [
              ...faults.flat(),
              ...(stopped !== undefined && stopped.paused && !stopped.ended && stopped.time > 0
                ? []
                : [`M1 was not paused mid-play by M2: ${JSON.stringify(stopped)}`]),
              ...playedFromFaults(
                "M1 pressed again",
                recording.m1,
                resumed,
                (at) => stopped !== undefined && at >= stopped.time,
                (at) => `M1 did not resume where it stopped: ${JSON.stringify([stopped, at])}`,
              ),
            ];
          }),
      ),
  );

  it.effect(
    "RB20: a Media's play refused past max-plays takes no voice: the recording read aloud plays on",
    () =>
      holds(
        "RB20",
        mediaAlone((at) => ({
          m1: at.tone(recording.short, finiteLength),
          stem: at.endless(recording.a),
        })),
        (page) =>
          Effect.gen(function* refusedPlay() {
            const before = eventsOf(yield* page.account, recording.short);

            yield* page.pressMedia("m", 0);
            yield* page.heard;

            const begun = yield* beganAlone(page, "M1 pressed", recording.short, before);

            if (begun.length > 0) {
              return begun;
            }

            yield* page.saw(recording.short, ["ended", "pause"], before);
            yield* page.press("m", named.text1);
            yield* page.heard;

            const pressed = yield* soundsNow(page, "read-aloud pressed", recording.a);

            yield* page.inPage(`${elementNamed(recording.short)}?.play().catch(() => undefined)`);
            yield* page.heard;

            return [
              ...pressed,
              ...(yield* soundsNow(page, "the refusal", recording.a)),
              ...(yield* countedNow(page, "the refusal", { M1: "1", M2: "", M3: "" })),
            ];
          }),
      ),
  );

  it.effect(
    "RB21: after one of two items leaves, a host's media that starts still stops the other's recording",
    () =>
      holds(
        "RB21",
        (at) => ({
          first: ["i1", "i2"],
          shows: {
            i1: showOf(said, "i1", at, { apple: at.endless(recording.a) }),
            i2: showOf(said, "i2", at, { apple: at.endless(recording.b) }),
          },
        }),
        (page) =>
          Effect.gen(function* oneLeft() {
            yield* page.scene([{ key: "i1" }]);
            yield* page.press("i1", named.choice1);
            yield* page.heard;

            const pressed = yield* soundsNow(page, "a pressed", recording.a);

            yield* page.foreign(page.recordings.endless(recording.host), false, { kind: "page" });

            return [...pressed, ...(yield* soundsNow(page, "the host's media", recording.host))];
          }),
      ),
  );

  it.effect(
    "RB22: a host's media already playing before any player mounted is stopped by the next press, and a muted looping media neither takes the voice nor loses it",
    () =>
      holds(
        "RB22",
        (at) => ({
          first: [],
          shows: { i1: showOf(said, "i1", at, { apple: at.endless(recording.a) }) },
        }),
        (page) =>
          Effect.gen(function* alreadyPlaying() {
            yield* page.foreign(page.recordings.endless(recording.host), false, { kind: "page" });
            yield* page.foreign(page.recordings.endless(recording.deco), true, { kind: "page" });

            const before = yield* soundsNow(page, "before any player", recording.host);

            yield* page.scene([{ key: "i1" }]);
            yield* page.press("i1", named.choice1);
            yield* page.heard;

            const muted = (yield* page.account).recordings.find(
              (each) => each.label === recording.deco,
            );

            return [
              ...before,
              ...(yield* soundsNow(page, "a pressed", recording.a)),
              ...(muted !== undefined && !muted.paused
                ? []
                : [`the muted media was paused: ${JSON.stringify(muted)}`]),
            ];
          }),
      ),
  );

  it.effect(
    `RB23: a picture graph's two category labels, each holding its control after its word in its cell, each play only at their own press, one voice with the stem: every sequence of three presses of the stem and the two labels, ${String(GRAPH_LABELLED)}`,
    (ctx) =>
      Effect.gen(function* graphLabelsRule() {
        yield* boxHolds(graphPresses, GRAPH_LABELLED);

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every sequence of three presses, each of the picture graph g's stem or its first or second category label, each a recording of its own, each press heard before the next, the graph's passage placed last",
              caseHang,
              coverage: noCoverage,
              generator: graphPresses,
              literal: pressesNamed,
              oracle: {
                kind: "specification",
                name: `RB23 with RB2, ${oneVoice}; each press that leaves its own recording sounding is that recording's one play, and nothing plays but at a press`,
              },
              suite: "ui/read-aloud-graph-labels",
            },
            (presses) =>
              holds(
                "RB23",
                (at) => ({
                  first: ["g"],
                  shows: {
                    g: {
                      ...showOf(graph, "g", at, givenIn(graphLabels, "g", at)),
                      stimuli: [
                        { document: passage, recordings: showOf(passage, "p", at, {}).recordings },
                      ],
                    },
                  },
                }),
                (page) =>
                  Effect.gen(function* graphLabelled() {
                    const faults = yield* pressedInTurn(page, presses);
                    const account = yield* page.account;

                    return [...faults, ...playsFaults(account, presses)];
                  }),
              ),
          ),
        );
      }),
  );

  it.effect(
    "RB24: a muted media that plays takes the voice once it is heard, unmuted or turned up, and stops the recording read aloud; a change that leaves it unheard, or comes while it is paused, takes nothing",
    () =>
      holds(
        "RB24",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* turnedUp() {
            const faults: (readonly string[])[] = [];
            const change = (script: string) =>
              page.inPage(
                `new Promise((resolve) => { const deco = ${elementNamed(recording.deco)}; deco.addEventListener("volumechange", () => { setTimeout(resolve, 0); }, { once: true }); ${script} })`,
              );
            const holdsPaused = (step: string, label: string, paused: boolean) =>
              page.account.pipe(
                Effect.map(({ recordings }) => {
                  const found = recordings.find((each) => each.label === label)?.paused;

                  return found === paused ? [] : [`${step}: ${label} paused ${String(found)}`];
                }),
              );

            yield* page.press("i1", named.choice1);
            yield* page.heard;
            faults.push(yield* soundsNow(page, "a pressed", recording.a));
            yield* page.foreign(page.recordings.endless(recording.deco), true, { kind: "page" });
            yield* change("deco.volume = 0;");
            yield* change("deco.muted = false;");
            faults.push(yield* holdsPaused("unmuted at volume 0", "a", false));
            yield* change("deco.volume = 1;");
            faults.push(
              yield* holdsPaused("turned up", "a", true),
              yield* holdsPaused("turned up", "deco", false),
            );

            if (faults.flat().length > 0) {
              return faults.flat();
            }

            yield* page.press("i1", named.choice1);
            yield* page.heard;
            faults.push(yield* soundsNow(page, "a pressed again", recording.a));
            yield* change("deco.volume = 0.5;");
            faults.push(yield* holdsPaused("turned while paused", "a", false));
            yield* change("deco.muted = true;");
            yield* page.inPage(`${elementNamed(recording.deco)}.play()`);
            faults.push(yield* holdsPaused("played muted", "a", false));
            yield* change("deco.muted = false;");
            faults.push(yield* holdsPaused("unmuted", "a", true));

            return faults.flat();
          }),
      ),
  );

  it.effect(
    "RB25: a Media's own Pause stops a play that still loads: the media is at rest again, no play counted, it never sounds once its data arrives, and its next press plays and counts",
    () =>
      holds(
        "RB25",
        mediaAlone((at) => ({ m3: at.held(recording.m3) })),
        (page) =>
          Effect.gen(function* pausedLoading() {
            yield* page.pressMedia("m", 2);

            const asked = yield* playedNow(page, recording.m3);

            if (asked.length > 0) {
              return asked;
            }

            yield* page.recordings.requested(recording.m3);

            const loading = yield* page.mediaControlText("m", 2);

            yield* page.pressMedia("m", 2);

            const paused = (yield* page.account).recordings.find(
              (each) => each.label === recording.m3,
            );

            yield* released(page, recording.m3);
            yield* page.heard;

            const account = yield* page.account;
            const counted = yield* countedNow(page, "paused while it loaded", {
              M1: "",
              M2: "",
              M3: "",
            });

            yield* page.pressMedia("m", 2);
            yield* page.heard;

            return [
              ...(loading.startsWith("Pause")
                ? []
                : [`the control showed "${loading}" while the play loaded`]),
              ...(paused?.paused === true
                ? []
                : [`the Pause left m3 playing: ${JSON.stringify(paused)}`]),
              ...(sounded(account, recording.m3) ? ["m3 sounded once its data arrived"] : []),
              ...counted,
              ...(yield* soundsNow(page, "pressed again", recording.m3)),
              ...(yield* countedNow(page, "pressed again", { M1: "", M2: "", M3: "1" })),
            ];
          }),
      ),
  );

  it.effect(
    "RB26: two pages one copy of plate serves, the page and a frame it renders an item into, each have a voice of their own: a press in one stops nothing of the other's, and a host's media that starts in the frame stops the frame's recording alone",
    () =>
      holds(
        "RB26",
        (at) => ({
          first: ["i1"],
          shows: {
            i1: showOf(said, "i1", at, { apple: at.endless(recording.a) }),
            i2: showOf(said, "i2", at, { apple: at.endless(recording.b) }),
          },
        }),
        (page) =>
          Effect.gen(function* twoPages() {
            yield* page.scene([{ key: "i1" }, { frame: true, key: "i2" }]);
            yield* page.press("i1", named.choice1);
            yield* page.heard;

            const inPage = yield* soundsNow(page, "a pressed in the page", recording.a);

            yield* page.inPage(
              `[...(document.querySelector('iframe[data-frame="i2"]')?.contentDocument?.querySelectorAll('section[data-show="i2"] button') ?? [])].find((each) => each.textContent === ${JSON.stringify(named.choice1)})?.dispatchEvent(new PointerEvent("click", { bubbles: true, cancelable: true, composed: true }))`,
            );
            yield* page.heard;

            const inFrame = yield* soundsNow(
              page,
              "b pressed in the frame",
              recording.a,
              recording.b,
            );

            yield* page.foreign(page.recordings.endless(recording.host), false, {
              kind: "frame",
              show: "i2",
            });

            return [
              ...inPage,
              ...inFrame,
              ...(yield* soundsNow(
                page,
                "the host's media in the frame",
                recording.a,
                recording.host,
              )),
            ];
          }),
      ),
  );

  it.effect(
    "RB27: a Media whose recording cannot play ends at rest, its control its Play again, nothing counted or sounding, and the child is told beside the control",
    () =>
      holds(
        "RB27",
        mediaAlone((at) => ({ m1: at.refused(recording.broken) })),
        (page) =>
          Effect.gen(function* failedMedia() {
            yield* page.pressMedia("m", 0);

            const asked = yield* playedNow(page, recording.broken);

            if (asked.length > 0) {
              return asked;
            }

            yield* page.recordings.requested(recording.broken);
            yield* released(page, recording.broken);
            yield* page.painted;

            const control = yield* page.mediaControlText("m", 0);
            const told = yield* page.textOf("m", "[data-slot=plate-media-failed]");

            return [
              ...(control.startsWith("Play")
                ? []
                : [`the control shows "${control}" once the media failed`]),
              ...(told.startsWith("This media is unavailable")
                ? []
                : [`the child was told "${told}" once the media failed`]),
              ...(yield* soundsNow(page, "the media failed")),
              ...(yield* countedNow(page, "the media failed", { M1: "", M2: "", M3: "" })),
            ];
          }),
      ),
  );

  it.effect(
    "RB28: a host's play() and a read-aloud press in one task leave the press's recording sounding, and the host's media, paused by the press before its play event reached the page, takes nothing",
    () =>
      holds(
        "RB28",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* playAndPress() {
            yield* page.inPage(
              `(() => { const host = document.createElement("audio"); host.src = ${JSON.stringify(page.recordings.endless(recording.host))}; document.body.append(host); void host.play().catch(() => undefined); [...document.querySelectorAll('section[data-show="i1"] button')].find((each) => each.textContent === ${JSON.stringify(named.choice1)})?.click(); })()`,
            );
            yield* page.heard;

            const host = (yield* page.account).recordings.find(
              (each) => each.label === recording.host,
            );

            return [
              ...(yield* soundsNow(page, "the press after the host's play", recording.a)),
              ...(host?.paused === true
                ? []
                : [`the host's media was not paused: ${JSON.stringify(host)}`]),
            ];
          }),
      ),
  );

  it.effect(
    "RC1: six open streams of one recording, one of them restarted, are six, not seven",
    () =>
      holds(
        "RC1",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* restartAtSix() {
            yield* fullHost(page);
            yield* restartedOne(page);

            return [];
          }),
      ),
  );

  it.effect(
    "RC2: the same six, one restarted, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC2",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* seventh() {
            yield* fullHost(page);
            yield* restartedOne(page);

            return yield* seventhAsked(page);
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC3: six held-back streams of one host, each given a new address in one task before its first byte came, are six, not twelve",
    () =>
      holds(
        "RC3",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* unanswered() {
            yield* reAddressedUnanswered(page);

            return [];
          }),
      ),
  );

  it.effect(
    "RC4: six open streams of one recording, a seventh element of its address let go unplayed, and a seventh stream asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC4",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* unplayed() {
            yield* fullHost(page);
            yield* letGoUnplayed(page);

            return yield* seventhAsked(page);
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC5: six open streams of one recording, a seventh element of its address deferred unplayed, and one of the six restarted, are six, not seven",
    () =>
      holds(
        "RC5",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* deferredBeside() {
            yield* fullHost(page);
            yield* deferredOne(page);
            yield* restartedOne(page);

            return [];
          }),
      ),
  );

  it.effect(
    "RC6: six open streams of one recording never put in the page, a seventh element of its address let go unplayed, and a seventh stream asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC6",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* offPage() {
            yield* offPageHost(page);
            yield* letGoUnplayed(page);

            return yield* seventhAsked(page);
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC7: five open streams of one recording, then in one task an unplayed element of its address let go and a sixth begun, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC7",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* letGoFirst() {
            yield* sameTask(page, true);

            return yield* seventhAsked(page);
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC8: five open streams of one recording, then in one task a sixth begun and an unplayed element of its address let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC8",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* beginFirst() {
            yield* sameTask(page, false);

            return yield* seventhAsked(page);
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC9: six open streams of one recording, two of them restarted in one task, are six, not eight",
    () =>
      holds(
        "RC9",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* twoRestarts() {
            yield* fullHost(page);
            yield* restartedTwo(page);

            return [];
          }),
      ),
  );

  it.effect(
    "RC10: six open streams of one recording, two of them restarted in one task, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC10",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* twoRestartsAndASeventh() {
            yield* fullHost(page);
            yield* restartedTwo(page);

            return yield* seventhAsked(page);
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC11: five open streams of one recording and a sixth made in a helper frame's realm in the task that put the frame in the page, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC11",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "helper"),
        recording.host,
      ),
  );

  it.effect(
    "RC12: five open streams of one recording and a sixth parsed into a fragment, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC12",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "fragment"),
        recording.host,
      ),
  );

  it.effect(
    "RC13: five open streams of one recording and a sixth parsed into a detached element, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC13",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "inner"),
        recording.host,
      ),
  );

  it.effect(
    "RC14: six open streams of one recording, one let go by an empty src, a sixth begun again, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC14",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* emptySource() {
            yield* fullHost(page);
            yield* releasedBy(page, `element.src = "";`);
            yield* hostStreams(page, 1);

            return yield* seventhAsked(page);
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC15: six open streams of one recording, one let go by a src that is no URL, a sixth begun again, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC15",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* noAddress() {
            yield* fullHost(page);
            yield* releasedBy(page, `element.src = "http://[";`);
            yield* hostStreams(page, 1);

            return yield* seventhAsked(page);
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC16: six open streams of one recording, one of them restarted twice in one task, are six, not seven",
    () =>
      holds(
        "RC16",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* twiceInATask() {
            yield* fullHost(page);
            yield* restartedTwice(page);

            return [];
          }),
      ),
  );

  it.effect(
    "RC17: six open streams of one recording, one of them restarted twice in one task, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC17",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* twiceAndASeventh() {
            yield* fullHost(page);
            yield* restartedTwice(page);

            return yield* seventhAsked(page);
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC18: five open streams of one recording and a sixth parsed into a shadow root by innerHTML, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC18",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "shadow"),
        recording.host,
      ),
  );

  it.effect(
    "RC19: five open streams of one recording and a sixth parsed into a shadow root by setHTMLUnsafe, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC19",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "shadowUnsafe"),
        recording.host,
      ),
  );

  it.effect(
    "RC20: five open streams of one recording and a sixth made in a helper frame's realm, the frame put in the page through a fragment, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC20",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "fragmentFrame"),
        recording.host,
      ),
  );

  it.effect(
    "RC21: five open streams of one recording and a sixth made in a helper frame's realm, the frame put in the page by after, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC21",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "afterFrame"),
        recording.host,
      ),
  );

  it.effect(
    "RC22: five open streams of one recording and a sixth made in a helper frame's realm, the frame put in the page by insertAdjacentElement, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC22",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "adjacentFrame"),
        recording.host,
      ),
  );

  it.effect(
    "RC23: five open streams of one recording and a sixth made in a helper frame's realm, the frame put in the page by a range's insertNode, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC23",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "rangeFrame"),
        recording.host,
      ),
  );

  it.effect(
    "RC24: five open streams of one recording and a sixth made in a helper frame's realm, the frame put in the page by the editor's insertHTML, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC24",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "editorFrame"),
        recording.host,
      ),
  );

  it.effect(
    "RC25: five open streams of one recording, a seventh element of its address played at its suspend and let go in that task, a sixth begun again, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC25",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => resumedThenLetGo(page, "sameTask"),
        recording.host,
      ),
  );

  it.effect(
    "RC26: five open streams of one recording, a seventh element of its address played at its suspend and let go in a microtask of it, a sixth begun again, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC26",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => resumedThenLetGo(page, "microtask"),
        recording.host,
      ),
  );

  it.effect(
    "RC27: five open streams of one recording, a seventh element of its address played at its suspend and let go in the next task, a sixth begun again, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC27",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => resumedThenLetGo(page, "nextTask"),
        recording.host,
      ),
  );

  it.effect(
    "RC28: five open streams of one recording and a sixth made through a frame's window read before the frame navigated, an unplayed element let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC28",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => unheldSixth(page, "proxyFrame"),
        recording.host,
      ),
  );

  it.effect(
    "RC29: four open streams of one recording, a deferred element of its address played at its suspend and let go in that task beside a second deferred element played after it and kept playing, a sixth begun, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC29",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => raced(page, connectionsPerHost - 2, "keptPlaying", true),
        recording.host,
      ),
  );

  it.effect(
    "RC30: four open streams of one recording, a new stream of its address begun in the task a deferred element is played at its suspend and let go, before its play(), a sixth begun, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC30",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => raced(page, connectionsPerHost - 2, "beforePlay", true),
        recording.host,
      ),
  );

  it.effect(
    "RC31: four open streams of one recording, a new stream of its address begun in the task a deferred element is played at its suspend and let go, after its let-go, a sixth begun, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC31",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => raced(page, connectionsPerHost - 2, "afterLetGo", true),
        recording.host,
      ),
  );

  it.effect(
    "RC32: five open streams of one recording, a new stream of its address begun before a deferred element's play() at its suspend and its let-go in that task, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC32",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => raced(page, connectionsPerHost - 1, "beforePlay", false),
        recording.host,
      ),
  );

  it.effect(
    "RC33: five open streams of one recording, a new stream of its address begun after a deferred element's play() at its suspend and before its let-go in that task, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC33",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => raced(page, connectionsPerHost - 1, "afterPlay", false),
        recording.host,
      ),
  );

  it.effect(
    "RC34: five open streams of one recording, one restarted beside a deferred element of its address played at its suspend and let go in that task, a sixth begun, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC34",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => raced(page, connectionsPerHost - 1, "restarted", true),
        recording.host,
      ),
  );

  it.effect(
    "RC35: five open streams of one recording, a detached load of its address given its address by an attribute node and resumed by its preload, fetched after a deferred element's play() at its suspend returns and before its let-go in that task, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC35",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => raced(page, connectionsPerHost - 1, "unheard", false),
        recording.host,
      ),
  );

  it.effect(
    "RC36: five open streams of one recording, the page's words of a load of its address in its play() and of its let-go around a new stream's request, as a sandboxed frame's request in another renderer can be reported, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC36",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* toldInPlay() {
            yield* hostStreams(page, connectionsPerHost - 1);
            yield* page.inPage(
              `new Promise((resolve) => { ${racing.toldInPlay(page.recordings.endless(recording.host))} })`,
            );

            const forged = (yield* page.traffic).some(
              (each) =>
                each.startsWith(`page: ${recording.host} (`) &&
                each.includes(`#${String(Number.MAX_SAFE_INTEGER)},`),
            );

            return forged
              ? yield* seventhAsked(page)
              : [
                  "the precondition failed: the harness heard no let-go of the load the script told of",
                ];
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC37: five open streams of one recording and two deferred elements of its address played in one task, the first let go in it after Chrome fetched it inside its play(), the second kept playing, are six, not seven",
    () =>
      holds(
        "RC37",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* twoResumed() {
            yield* hostStreams(page, connectionsPerHost - 1);
            yield* page.inPage(
              `new Promise((resolve) => { ${racing.firstOfTwo(page.recordings.endless(recording.host))} })`,
            );

            return discountedOnce(yield* page.traffic);
          }),
      ),
  );

  it.effect(
    "RC38: five open streams of one recording and two deferred elements of its address played in one task, the first let go in it after Chrome fetched it inside its play(), the second kept playing, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC38",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => raced(page, connectionsPerHost - 1, "firstOfTwo", false),
        recording.host,
      ),
  );

  it.effect(
    "RC39: a sandboxed frame's streams of a recording, each let go once its metadata comes, beside deferred elements of its address the page plays and lets go back to back, are credited to no load the page told of",
    () =>
      holds(
        "RC39",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* framedBeside() {
            yield* page.inPage(
              `new Promise((resolve) => { ${framedChurn(page.recordings.endless(recording.host))} })`,
            );

            const traffic = yield* page.traffic;

            return traffic.filter((each) => each.includes("told from another frame"));
          }),
      ),
  );

  it.effect(
    "RC40: five open streams of one recording, a deferred element of its address resumed and let go by a document's capture listener at another deferred element's suspend, the other then played and kept playing, are six, not seven",
    () =>
      holds(
        "RC40",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* captured() {
            yield* hostStreams(page, connectionsPerHost - 1);
            yield* page.inPage(
              `new Promise((resolve) => { ${capturedResume(page.recordings.endless(recording.host))} })`,
            );

            return discountedOnce(yield* page.traffic);
          }),
      ),
  );

  it.effect(
    "RC41: five open streams of one recording, a deferred element of its address played at its suspend, let go in the next task and a sixth begun in it, are six, not seven",
    () =>
      holds(
        "RC41",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* nextTask() {
            yield* hostStreams(page, connectionsPerHost - 1);
            yield* page.inPage(
              `new Promise((resolve) => { ${nextTaskLetGo(page.recordings.endless(recording.host))} })`,
            );

            return discountedOnce(yield* page.traffic);
          }),
      ),
  );

  it.effect(
    "RC42: the harness refuses a route on its context and on a page, and HTTP credentials on its context, any of which would make Playwright report a request in no order with the page's words",
    () =>
      holds(
        "RC42",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* routed() {
            const [onPage, onContext, credentials] = yield* Effect.promise(() =>
              Promise.allSettled([
                page.page.route("**/never-asked", (route) => route.continue()).then(() => "taken"),
                page.page
                  .context()
                  .route("**/never-asked", (route) => route.continue())
                  .then(() => "taken"),
                page.page
                  .context()
                  .setHTTPCredentials({ password: "never", username: "never" })
                  .then(() => "taken"),
              ]),
            );

            return [
              ...(refusedRoute(onPage) ? [] : ["the page took a route"]),
              ...(refusedRoute(onContext) ? [] : ["the context took a route"]),
              ...(refusedRoute(credentials) ? [] : ["the context took HTTP credentials"]),
            ];
          }),
      ),
  );

  it.effect(
    "RC43: five open streams of one recording and a deferred element of its address played at its suspend, restarted once it plays, are six, not seven",
    () =>
      holds(
        "RC43",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* restartedLater() {
            yield* hostStreams(page, connectionsPerHost - 1);
            yield* page.inPage(
              `new Promise((resolve) => { ${playedThenRestarted(page.recordings.endless(recording.host))} })`,
            );

            return discountedOnce(yield* page.traffic);
          }),
      ),
  );

  it.effect(
    "RC44: six streams of one recording through a service worker that passes every request of the page to the network are six, not twelve",
    () =>
      holds(
        "RC44",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* throughWorker() {
            yield* page.inPage(
              `navigator.serviceWorker.register(${JSON.stringify(passThroughWorker)}, { scope: location.pathname }).then((registration) => { window.passing = registration; return navigator.serviceWorker.controller === null ? new Promise((resolve) => { navigator.serviceWorker.addEventListener("controllerchange", () => { resolve(undefined); }, { once: true }); }) : undefined; })`,
            );
            yield* fullHost(page);

            const traffic = yield* page.traffic;

            yield* page.inPage("window.passing.unregister()");

            return passedThrough(traffic, connectionsPerHost);
          }),
      ),
  );

  it.effect(
    "RC45: five open streams of one recording, a deferred element of its address whose suspend sets its preload to auto and lets it go, a sixth begun again, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC45",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => preloadThenLetGo(page, `resumed.preload = "auto";`),
        recording.host,
      ),
  );

  it.effect(
    "RC46: five open streams of one recording, a deferred element of its address whose suspend sets its preload attribute to metadata and lets it go, a sixth begun again, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC46",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) => preloadThenLetGo(page, `resumed.setAttribute("preload", "metadata");`),
        recording.host,
      ),
  );

  it.effect(
    "RC47: six open streams of one recording, two of them restarted in one task, then the same two restarted again in one task, are six, not eight",
    () =>
      holds(
        "RC47",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* twoRestartsTwice() {
            yield* fullHost(page);
            yield* restartedTwo(page);
            yield* restartedTwo(page);

            return [];
          }),
      ),
  );

  it.effect(
    "RC48: a deferred element of one recording, the page reloaded, six streams of it played and the first restarted, are six, not seven",
    () =>
      holds(
        "RC48",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* reloaded() {
            yield* deferredOne(page);
            yield* Effect.promise(() => page.page.reload());
            yield* Effect.promise(() => page.page.waitForFunction("window.account !== undefined"));
            yield* fullHost(page);
            yield* restartedOne(page);

            return [];
          }),
      ),
  );

  it.effect(
    "RC49: a stream of one recording, then the page's own fetch of its address, which no load the account told of asks for, is refused as an untold request",
    () =>
      failsAs(
        "RC49",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* fetched() {
            yield* hostStreams(page, 1);
            yield* page.inPage(
              `fetch(${JSON.stringify(page.recordings.endless(recording.host))}, { mode: "no-cors" }).then((answer) => answer.body?.cancel()).catch(() => undefined)`,
            );
            yield* page.painted;

            return ["the page's own request was taken"];
          }),
        recording.host,
        "UntoldRequest",
      ),
  );

  it.effect(
    "RC50: five open streams of one recording and a sixth whose answer the server ends cleanly 50 ms in fail at that end as an ended endless recording",
    () =>
      failsAs(
        "RC50",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* endedAnswer() {
            yield* hostStreams(page, connectionsPerHost - 1);
            yield* page.inPage(
              `new Promise((resolve) => { const broken = new Audio(${JSON.stringify(page.recordings.ending(recording.host))}); broken.muted = true; broken.addEventListener("loadeddata", () => { resolve(undefined); }, { once: true }); void broken.play().catch(() => undefined); })`,
            );

            return yield* seventhAsked(page);
          }),
        recording.host,
        "EndedEndless",
      ),
  );

  it.effect(
    "RC16H: six open streams of one recording, its location's hash changed, then one of them restarted twice in one task, are six, not seven",
    () =>
      holds(
        "RC16H",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* withinTheDocument() {
            yield* fullHost(page);
            yield* page.inPage(
              `new Promise((resolve) => { addEventListener("hashchange", () => { resolve(undefined); }, { once: true }); location.hash = "moved"; })`,
            );
            yield* restartedTwice(page);

            return [];
          }),
      ),
  );

  it.effect(
    "RC16P: six open streams of one recording, a history entry pushed, then one of them restarted twice in one task, are six, not seven",
    () =>
      holds(
        "RC16P",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* withinTheDocument() {
            yield* fullHost(page);
            yield* page.inPage(
              'history.pushState({ moved: true }, "", location.pathname + "?moved")',
            );
            yield* restartedTwice(page);

            return [];
          }),
      ),
  );

  it.effect(
    "RC51: four open streams of one recording, a fifth element whose first source is refused and whose second is the recording, a sixth stream, then the fifth restarted, are six, not seven",
    () =>
      holds(
        "RC51",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* fellBack() {
            const refused = page.recordings.refused(recording.broken);
            const endless = page.recordings.endless(recording.host);
            const playing = `new Promise((resolve) => { window.fallback.addEventListener("playing", () => { resolve(undefined); }, { once: true }); })`;

            yield* hostStreams(page, connectionsPerHost - 2);
            yield* page.inPage(
              `(() => { const element = document.createElement("audio"); element.muted = true; for (const address of [${JSON.stringify(refused)}, ${JSON.stringify(endless)}]) { const source = document.createElement("source"); source.src = address; element.append(source); } document.body.append(element); window.fallback = element; window.fellBack = ${playing}; void element.play().catch(() => undefined); })()`,
            );
            yield* page.recordings.requested(recording.broken);
            yield* page.recordings.release(recording.broken);
            yield* Effect.promise(() => page.page.evaluate("window.fellBack"));
            yield* hostStreams(page, 1);
            yield* page.inPage(
              `(() => { const restarted = ${playing}; window.fallback.load(); void window.fallback.play().catch(() => undefined); return restarted; })()`,
            );

            return [];
          }),
      ),
  );

  it.effect(
    "RC52: an element whose only source is a recording under a type Chrome cannot play, then six open streams of it and the first restarted, are six, not seven",
    () =>
      holds(
        "RC52",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* failedSource() {
            yield* page.inPage(
              `new Promise((resolve) => { const element = document.createElement("audio"); const source = document.createElement("source"); element.muted = true; source.type = "audio/x-unplayable"; source.src = ${JSON.stringify(page.recordings.endless(recording.host))}; source.addEventListener("error", () => { element.remove(); resolve(undefined); }, { once: true }); element.append(source); document.body.append(element); void element.play().catch(() => undefined); })`,
            );
            yield* fullHost(page);
            yield* restartedOne(page);

            return [];
          }),
      ),
  );

  it.effect(
    "RC53: five open streams of one recording and a sixth reached through a redirect to its endless address, then the sixth restarted, are six, not seven",
    () =>
      holds(
        "RC53",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* redirected() {
            yield* hostStreams(page, connectionsPerHost - 1);
            yield* page.inPage(
              `new Promise((resolve) => { const element = new Audio(${JSON.stringify(page.recordings.redirected(recording.host))}); element.muted = true; window.redirected = element; element.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void element.play().catch(() => undefined); })`,
            );
            yield* page.inPage(
              `new Promise((resolve) => { const element = window.redirected; element.addEventListener("playing", () => { resolve(undefined); }, { once: true }); element.load(); void element.play().catch(() => undefined); })`,
            );

            return [];
          }),
      ),
  );

  it.effect(
    "RC54: five open streams of one recording, an address of another played twice, redirected first to the other and then to the first, the first play let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC54",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* alternating() {
            const address = page.recordings.redirected(
              recording.b,
              page.recordings.endless(recording.b),
              page.recordings.endless(recording.host),
            );

            yield* hostStreams(page, connectionsPerHost - 1);
            yield* Effect.forEach(
              ["away", "home"],
              (played) =>
                page.inPage(
                  `new Promise((resolve) => { const element = new Audio(${JSON.stringify(address)}); element.muted = true; window.${played} = element; element.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void element.play().catch(() => undefined); })`,
                ),
              { discard: true },
            );
            yield* page.inPage(
              `new Promise((resolve) => { window.away.src = ""; setTimeout(() => { resolve(undefined); }, 500); })`,
            );

            return yield* seventhAsked(page);
          }),
        recording.host,
      ),
  );

  it.effect(
    "RC55: five open streams of one recording and a sixth of another's address redirected to the first's host, then the sixth restarted, are six, not seven",
    () =>
      holds(
        "RC55",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* redirectedAway() {
            const home = page.recordings.endless(recording.host);
            const address = page.recordings.redirected(recording.b, home, home);

            yield* hostStreams(page, connectionsPerHost - 1);
            yield* page.inPage(
              `new Promise((resolve) => { const element = new Audio(${JSON.stringify(address)}); element.muted = true; window.away = element; element.addEventListener("playing", () => { resolve(undefined); }, { once: true }); void element.play().catch(() => undefined); })`,
            );
            yield* page.inPage(
              `new Promise((resolve) => { const element = window.away; element.addEventListener("playing", () => { resolve(undefined); }, { once: true }); element.load(); void element.play().catch(() => undefined); })`,
            );

            return [];
          }),
      ),
  );

  it.effect(
    "RC56: five open streams of one recording, two elements of another's address begun in one task, redirected to the other's held-back recording and then to the first, the held one let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC56",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          twoHostsOneLetGo(
            page,
            page.recordings.held(recording.b),
            page.recordings.endless(recording.host),
          ),
        recording.host,
      ),
  );

  it.effect(
    "RC57: five open streams of one recording, two elements of another's address begun in one task, redirected to the first and then to the other's held-back recording, the held one let go, and a seventh asked for are refused at once as the page's crowding",
    () =>
      crowds(
        "RC57",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          twoHostsOneLetGo(
            page,
            page.recordings.endless(recording.host),
            page.recordings.held(recording.b),
          ),
        recording.host,
      ),
  );

  it.effect(
    "RA1: the account keeps the MediaError a recording fired, though the element's next load clears its own",
    () =>
      holds(
        "RA1",
        saidAlone((at) => ({ apple: at.endless(recording.a) })),
        (page) =>
          Effect.gen(function* keptError() {
            const refused = page.recordings.refused(recording.broken);
            const held = page.recordings.held(recording.c);

            yield* page.inPage(
              `(() => { const element = new Audio(${JSON.stringify(refused)}); element.muted = true; window.erred = new Promise((resolve) => { element.addEventListener("error", () => { element.src = ${JSON.stringify(held)}; resolve(element.error === null); }, { once: true }); }); void element.play().catch(() => undefined); })()`,
            );
            yield* page.recordings.requested(recording.broken);
            yield* page.recordings.release(recording.broken);

            const cleared = yield* Effect.promise(() => page.page.evaluate("window.erred"));
            const { recordings } = yield* page.account;
            const kept = recordings.find((each) => each.label === recording.broken)?.error ?? null;

            return [
              ...(cleared === true
                ? []
                : ["the element's next load left its own MediaError in place"]),
              ...(kept?.code === sourceNotSupported
                ? []
                : [
                    `the account holds ${JSON.stringify(kept)} for ${recording.broken}, not the MediaError ${String(sourceNotSupported)} it fired`,
                  ]),
            ];
          }),
      ),
  );

  it.effect(
    "RN1 and RN2: every read-aloud control of a picture graph's page has a name of its own, by its part and its place among the page's controls of that part, in the order the page shows them",
    () =>
      holds(
        "RN1 and RN2",
        (at) => ({
          first: ["g"],
          shows: {
            g: {
              ...showOf(graph, "g", at, {}),
              stimuli: [{ document: passage, recordings: showOf(passage, "p", at, {}).recordings }],
            },
          },
        }),
        (page) =>
          Effect.gen(function* oneNameEach() {
            const tree = yield* page.ariaTree;
            const names = tree.split("\n").flatMap((node) => {
              const [, name] = node.trim().split('"');

              return node.trim().startsWith('- button "Listen') && name !== undefined ? [name] : [];
            });
            const expected = [
              "Listen to text 1",
              "Listen to text 2",
              "Listen to label 1",
              "Listen to label 2",
              "Listen to label 3",
              "Listen to label 4",
              "Listen to question 1",
              "Listen to choice 1",
              "Listen to choice 2",
              "Listen to question 2",
              "Listen to choice 3",
              "Listen to choice 4",
              "Listen to question 3",
              "Listen to choice 5",
              "Listen to choice 6",
              "Listen to text 3",
              "Listen to label 5",
              "Listen to label 6",
            ];
            const shared = names.filter((name, index) => names.indexOf(name) !== index);

            return [
              ...(shared.length === 0 ? [] : [`RN1: shared names ${shared.join(", ")}`]),
              ...(names.join(" | ") === expected.join(" | ")
                ? []
                : [`RN2: the controls are named ${names.join(" | ")}`]),
            ];
          }),
      ),
  );
  for (const [index, document] of formulas.entries()) {
    it.effect(
      `RM1: formula item ${String(index)}: one drawing per formula, hidden, never MathJax's own, each formula native and voiced, hydrated and after a press re-renders it`,
      () =>
        holds(
          "RM1",
          (at) => ({
            first: ["f"],
            shows: {
              f: showOf(document, "f", at, {
                first: at.endless(recording.c),
                stem: at.endless(recording.stem),
              }),
            },
          }),
          (page) =>
            Effect.gen(function* drawnOnce() {
              const hydrated = yield* formulasHeld(page, "hydrated");

              yield* page.press("f", formulaNamed.stem);
              yield* page.heard;
              yield* page.press("f", formulaNamed.choice);
              yield* page.heard;

              return [...hydrated, ...(yield* formulasHeld(page, "after the presses"))];
            }),
        ),
    );
  }
});
