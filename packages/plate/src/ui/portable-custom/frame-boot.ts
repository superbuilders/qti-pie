/// <reference lib="dom" />
/**
 * The frame side of a Portable Custom Interaction's (Q-16) host: the one script the frame page
 * runs (`#plate/ui/portable-custom/frame-page.ts`), as one function, {@link bootFrame}, whose
 * source text the page writes as its inline script.
 *
 * Before any module loads, it provides a small AMD loader (`define` with `define.amd`, anonymous
 * and named defines, dependencies in order, `require`, and `exports` and `module` as the
 * CommonJS-style names) and the `qtiCustomInteractionContext` bridge, both as an AMD module id and
 * as a `window` global, as the PCI contract asks. Then it speaks the protocol of
 * `#plate/ui/portable-custom/protocol.ts` with the island in the page:
 *
 * 1. It reads its nonce from its own URL's fragment and says it has booted.
 * 2. On the island's `load` it builds the element the PCI is handed as its `dom` from the markup, each
 *    `template` written inert at its end, takes the language, direction and title, and loads the
 *    routes: the entry first when the PCI names one, each route's primary location, then its
 *    fallback after the primary's fatal error or once the wait the fallback holds runs out; a
 *    location with nothing after it waits for its script's load or error, never for a clock. An
 *    anonymous `define` is the module of the route whose script is running it, and is taken only
 *    while that location's load is undecided. It runs the modules and tells the island the type
 *    identifiers they registered. With no clock, a lone location whose script never answers,
 *    neither loading nor failing, leaves the frame loading, and nothing in the frame names it: the
 *    island hears neither `registered` nor `failed`, and in the suites the gate's progress watch
 *    judges the hang.
 * 3. On the island's choice it calls `factory.getInstance(dom, configuration, state)` through the
 *    bridge, the configuration the island's with the bridge's own `onready` and `ondone`.
 * 4. It relays `onready`, `ondone`, each `qti-interaction-changed` fired at the `dom`, and, after each
 *    input event the frame sees, the PCI's `getResponse()` whenever it differs from the last one
 *    relayed: a PCI that never fires the event still has its response reach the page, which cannot
 *    ask for it when the child submits.
 * 5. It completes the PCI once, `getResponse()`, then `getState()`, then `oncompleted()` when the PCI
 *    has one, as the PCI contract asks before its markup goes: when the island asks, or when the
 *    frame's document is unloaded (a `pagehide` that does not keep it in the back/forward cache),
 *    as it is when the page navigates away or the island's frame is removed with no time left to
 *    ask. A document the cache keeps may come back, so its PCI stays as it was.
 *
 * The child's input inside the frame counts as the child's presence: on each event of a device's
 * own input at the frame's window (a pointer, a key, a touch, a wheel), it posts `touched`, at most
 * once per beacon period, which the island hands the beacon, whose own listeners are on the page's
 * window alone. No event that the frame's own layout fires, a `scroll` as it settles its height
 * above all, is on that roster, so the frame never marks an idle child present.
 *
 * Its height follows its content: before any PCI code runs, the boot takes the body out of the
 * root's flow, positioned absolutely at the top of the initial containing block, and puts in it a
 * wrapper `div` of its own, a flow root, which the PCI's `dom` goes inside. A `ResizeObserver` on
 * the body's border box and the wrapper's posts the whole pixels from the document's top to the
 * body's bottom and its bottom margin, or to the wrapper's bottom where a PCI's script holds the
 * body shorter (the content's extent), which the island writes as the frame's `height` attribute.
 * The boot's declarations on the wrapper, the body and the root, each listed at `wrapper` with the
 * page that fails without it, hold the body to its content's height and its content shown, so no
 * layout of the root's places what the frame measures and a post resizes no box it observes; no
 * write of the boot's starts a transition. Where a PCI's script writes the `style` attribute of an
 * element the boot declares on, or puts a body of its own in the page's place, the boot sets its
 * declarations again in the microtask after, once an animation frame (`reasserted`), and observes
 * the new body as it did the page's. The boot declares no `pointer-events`, so each element of the
 * content takes its own; a press beside what the PCI drew but within the wrapper targets the
 * wrapper, where with no wrapper it targeted the body or the root, and bubbles to them as before
 * (`wrapper`). At the animation frame after each observation the boot holds the root's box at the
 * content's extent (`holdRoot`), so a host's page that reads the frame's document from its root
 * reads it as tall as its frame; content that keeps changing while the viewport stands is held at
 * the most it reached until it rests (`banded`); and a mutation that moves the body and resizes no
 * box the frame observes, a late rule of the body's top margin, or an animation's end that so moves
 * it, is read in a task after its rendering (`moveChecked`). The specimen frame suite
 * (`#specimen/ui/frame-parent.test.ts`, and the catalogue's shards,
 * `#specimen/ui/frame-catalogue-shard.ts`) holds it to this, and no more: on each of its seed
 * pages, and on every page of the catalogue its Chrome derives (`#specimen/ui/frame-catalogue.ts`),
 * each value of each longhand it lays out declared on the root, the body and the body's `div`, and
 * on pages drawn from it, the frame presents the PCI and posts no failure, its posts stop, the
 * frame and its last post are at least as tall as the content's bottom, the root's box ends within
 * a pixel of the frame's bottom, the frame's own hit test reaches the content's top, middle,
 * bottom, left and right, at none of them a transparent box, and where the content then grows or
 * shrinks once, the frame follows it with at most a pixel more room below it than before. What the
 * boot does not hold is not refused, and the catalogue names it, each group with its reason: the
 * longhands it does not lay out (`unmeasured`), the declarations on which, each laid out alone, the
 * frame clips, hides or moves the content (`unheld`), and those on which it does so beside a
 * partner the catalogue names with them, none of which a drawn page declares (`heldAlone`). Beyond
 * the catalogue: content sized from the viewport's own height, which no height fits, stops at its
 * second post, once a probe below it has gone back to it, and scrolls the rest, as does a root
 * whose top margin reaches the viewport's height and whose box ends below it
 * (`html{margin-top:100vh;padding-bottom:20px}`: at 472 in a frame of 452);
 * what a transform or an out-of-flow position inside the body moves below its box, or a negative
 * margin lets out of it, is not measured, nor is what a PCI's script puts in the root outside the
 * body (a 1200 px block appended to the root under 200 px of content: 252 for 1200); a change that
 * resizes no box the observer watches and comes with no mutation and no animation's end, a rule
 * changed through the CSSOM that moves the body alone, or one a media query applies at the height
 * the frame's own post brings (`@media (min-height:600px){body{margin-top:200px}}` over 700 px of
 * content: 752 for 936), is posted only with the next change that does; a PCI's script that writes
 * the boot's declarations away again at each setting holds its own for the rest of that animation
 * frame; and a shadow root's important `:host` rule on the body outranks the body's own
 * (`wrapper`).
 *
 * Failure travels as a `failed` message by a closed cause (`FrameFailure` in
 * `#plate/pci/frame-protocol.ts`), never a sentence. The island's `load` is answered once, by
 * `registered` or `failed`, and only by the answer: a route that exhausts its locations, a module
 * that names a dependency no route defines, the frame's own error as it loads (`rejected`), or,
 * before the answer, an anonymous `define` no module script of the frame's runs or an uncaught
 * error or rejection in the frame, the first of them, with its message, file and line where the
 * browser gives them, and named masked where it does not. An uncaught error a module script throws
 * as it runs is its location's failure, set aside once that location's load is decided. Once the
 * load is answered, an error answers nothing again, as one after `getInstance` has given the PCI
 * is the PCI's own and leaves it running. The island's `instantiate` is answered by the PCI's
 * `ready`, or by a `failed`: no interaction from the factory, or the factory's own error. A `load`
 * for another frame page is refused as `stale`, and not taken.
 *
 * It names the DOM's lib itself (`/// <reference lib="dom" />`), so a program that reaches it
 * through `framePage` on a server, whose own libs hold no DOM, types it as the browser code it is.
 *
 * **Why one function.** The page writes `bootFrame`'s source text, `Function.prototype.toString`'s,
 * as its inline script, so the text is the code whatever compiled this module: Node's type
 * stripping, or the host's bundler. That holds while the function reaches nothing outside itself
 * but the frame's globals, so this module declares no other value and imports none: every helper
 * is inside the function, and every import is a type. A value added beside it would be undefined
 * in the frame.
 *
 * **Why the floor.** The text runs as written, in the learner's browser, with no polyfill and no
 * bundler between: so it uses only what the hosts' browser floor (`#plate/browser-floor.ts`) fully
 * supports, in MDN's browser compatibility data. `#plate/ui/portable-custom/frame-boot.test.ts`
 * runs every block of the boot in a realm without the members the floor lacks, and refuses in its
 * source each global, static member and syntax the floor lacks.
 *
 * @module
 * @see https://github.com/amdjs/amdjs-api/blob/master/AMD.md
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import type {
  FrameFailure,
  FrameToPage,
  PciFrameRoute,
  RouteFailure,
  ScriptUrl,
  ThrewFailure,
} from "#plate/pci/frame-protocol.ts";
import type { BoundConfiguration, PageMessage } from "#plate/ui/portable-custom/protocol.ts";
import type { presenceBeaconPeriodMillis } from "#plate/ui/presence/beacon.ts";

/**
 * Any function a PCI's code hands the loader or the bridge: an AMD factory, a `require` callback,
 * a PCI object's method.
 */
type Callable = (...parameters: unknown[]) => unknown;

/**
 * A PCI object, as `getInstance` returns it: the two readers the host calls, and the optional
 * `oncompleted` the host calls before the PCI's markup goes.
 */
interface PciInstance {
  readonly getResponse: () => unknown;
  readonly getState: () => unknown;
  readonly oncompleted?: () => void;
}

/**
 * What a PCI hands `ondone`, as the PCI contract lets it: the interaction, its response and its
 * state, and its status where it gives one.
 */
type DoneArguments =
  | readonly [interaction: PciInstance, response: unknown, state: unknown]
  | readonly [interaction: PciInstance, response: unknown, state: unknown, status: string];

/**
 * The configuration the bridge hands `getInstance`: the island's, with the bridge's own `onready`
 * and `ondone`.
 */
interface GivenConfiguration extends BoundConfiguration {
  readonly ondone: (...given: DoneArguments) => void;
  readonly onready: (interaction: PciInstance, state: unknown) => void;
}

/**
 * A factory a PCI module registers with the bridge: its `typeIdentifier` and the `getInstance`
 * that renders one PCI into a `dom`.
 */
interface PciFactory {
  readonly getInstance: (
    dom: HTMLElement,
    configuration: GivenConfiguration,
    state: unknown,
  ) => unknown;
  readonly typeIdentifier: string;
}

/**
 * The `qtiCustomInteractionContext` bridge: `register`, which a PCI module calls once per type in
 * this frame, and `getInstance`, which renders the chosen factory's PCI.
 */
interface Bridge {
  readonly getInstance: (
    typeIdentifier: string,
    dom: HTMLElement,
    configuration: GivenConfiguration,
    state: unknown,
  ) => unknown;
  readonly register: (factory: unknown) => void;
}

/**
 * What a module hands the AMD `define`, as it wrote it: `(factory)`, `(dependencies, factory)`,
 * `(id, factory)` or `(id, dependencies, factory)`, which the loader decodes once into a
 * {@link Definition}.
 */
type DefineArguments =
  | readonly [factory: unknown]
  | readonly [first: unknown, factory: unknown]
  | readonly [id: unknown, dependencies: unknown, factory: unknown];

/**
 * A `define` decoded: named by its id, or anonymous, which belongs to the route of the script
 * running it; its dependencies, none where it lists none; and its factory, as the module gave it.
 */
type Definition = Readonly<
  | { kind: "named"; id: string; dependencies: readonly string[]; factory: unknown }
  | { kind: "anonymous"; dependencies: readonly string[]; factory: unknown }
>;

/**
 * What a module hands the AMD `require`, as it wrote it: `(id)` for one module's value, or
 * `(ids, callback)` to run the callback with theirs.
 */
type RequireArguments = readonly [ids: unknown] | readonly [ids: unknown, onResolved: unknown];

/**
 * The AMD `define`, with `define.amd` present so a module knows an AMD loader is here.
 */
interface AmdDefine {
  (...given: DefineArguments): void;
  readonly amd: Readonly<Record<string, never>>;
}

/**
 * The `module` a factory may ask for, whose `exports` it may fill or replace.
 */
interface ModuleRecord {
  exports: unknown;
}

/**
 * One defined module, not yet run: its dependency ids, and its factory, or the value it defines
 * when the factory is not a function.
 */
interface AmdDefinition {
  readonly dependencies: readonly string[];
  readonly factory: unknown;
}

/**
 * What loading one location, or one route, came to: loaded, or failed by its closed cause.
 */
type Outcome =
  | { readonly kind: "loaded" }
  | { readonly kind: "failed"; readonly failure: RouteFailure };

/**
 * The frame's answer to the island's `load`: the type identifiers its modules registered, or the
 * closed cause that says why they cannot run.
 */
type LoadAnswer =
  | { readonly failure: FrameFailure; readonly kind: "failed" }
  | { readonly kind: "registered"; readonly typeIdentifiers: readonly string[] };

/**
 * How the loader runs a module's factory: the function, and what it returned alone in a list, or
 * an empty list where it threw and its throw was reported.
 */
type Runner = (call: () => unknown) => readonly unknown[];

/**
 * What resolving a module id came to: its exported value; the first dependency no route defines,
 * with the module that asked for it, none for the module asked for first; or a factory that threw,
 * whose error the frame has reported.
 */
type Resolution =
  | { readonly kind: "missing"; readonly from: string | undefined; readonly id: string }
  | { readonly kind: "resolved"; readonly value: unknown }
  | { readonly kind: "threw" };

/**
 * One location's script, as the loader made it: its route's module id, which an anonymous `define`
 * the script runs takes; its URL; how its load settles, an uncaught error the script throws as it
 * runs among the ways; and whether its load is still undecided.
 */
interface ScriptLoad {
  readonly id: string;
  readonly url: string;
  loading: boolean;
  readonly settle: (outcome: Outcome) => void;
}

/**
 * An echo the frame posted for: the viewport's height it was observed at, the height posted
 * before it, and that height as measured there, which a zoom puts within half a host pixel of the
 * post (`measured`); and the content's extent it observed there, unrounded (`content`).
 */
interface Echoed {
  readonly at: number;
  readonly content: number;
  readonly viewport: number;
}

/**
 * What the frame's looks since a post's settle found: the viewport and the content's extent the
 * last look found; how many looks in a row before it found the viewport standing there and the
 * extent changed, and the least and the most extent the looks found since the viewport last
 * moved; the side of the post the first look found the viewport on, -1 below, 1 above, 0 at it,
 * and how far from it; and how far past the post, from that side, the first passage past it took
 * the viewport, 0 before it, and the distance the first look found once that passage has stopped
 * rising, so no look rises again.
 */
interface Looked {
  readonly at: number;
  readonly block: number;
  readonly changes: number;
  readonly least: number;
  readonly most: number;
  readonly peak: number;
  readonly reach: number;
  readonly side: number;
}

/**
 * Where the frame stands in fitting a line to its echoes since the last post that was no echo's: it
 * has posted for the first, and samples it; it has posted the fixed point of the line through two,
 * and samples the second; it has posted the fixed point of the line through that and the estimate's
 * own echo, and samples the estimate's; it has followed a change by the slope its content measured,
 * posting the viewport plus a change at a fixed viewport or a dropped echo a signal posted, and
 * samples the change; it has posted a reach below its stop, to see whether the kept slope still
 * holds after a change at a fixed viewport, or whether a chain's slope of 1 or more holds where
 * the chain stands (`chain`), and samples the change or the stop; it has gone back from that
 * probe to its stop, and samples the stop again; it has posted the fixed point of a line through
 * two whose content shrinks as the viewport grows, and keeps that line's slope and the higher of
 * the two posts to go back to; it has posted the most that content which kept changing reached,
 * which samples no line but keeps that echo, whose most and the next one's tell content that grows
 * at least as fast as the viewport (`heldAt`); or it has stopped, at a height that fits or at its
 * content's own (`postHeight`).
 */
type Fit =
  | { readonly sample: Echoed; readonly stage: "estimated" }
  | { readonly sample: Echoed; readonly stage: "held" }
  | {
      readonly back: number;
      readonly sample: Echoed;
      readonly slope: number;
      readonly stage: "ventured";
    }
  | { readonly sample: Echoed; readonly slope: number; readonly stage: "followed" }
  | {
      readonly chain: boolean;
      readonly reach: number;
      readonly sample: Echoed;
      readonly slope: number;
      readonly stage: "probed";
    }
  | { readonly sample: Echoed; readonly stage: "refitted" }
  | { readonly sample: Echoed; readonly slope: number; readonly stage: "returned" }
  | { readonly sample: Echoed; readonly stage: "sampled" }
  | { readonly stage: "stopped" };

/**
 * Where the frame holds content that kept changing at a standing viewport (`banded`): the viewport,
 * as measured, its echo was judged at; the most of its extent the looks before that judgment found;
 * how many observations had come when the frame last began to wait for a rendering with none
 * (`rested`); and whether that wait is on.
 */
interface Band {
  readonly at: number;
  checking: boolean;
  readonly content: number;
  observations: number;
}

/**
 * What the frame keeps of the heights it posts: the viewport's height, as measured, the frame last
 * read the content at, at an observation or its own `resize`, and the content's extent there; the
 * last, none before its first; whether the viewport stood at it when the frame last looked; where
 * it holds content that keeps changing (`Band`), none where it holds none; the content's extent,
 * unrounded, and the body's inline size at the last observation; the stage of the line it fits to
 * its echoes since the last post that was no echo's (`Fit`), none before the first; the height of
 * an echo it dropped, for the next content signal to post, none where there is none to post;
 * whether a content signal has come since the last post; the slope of its content in the viewport's
 * height that its last line measured, kept until the frame's width changes or its content is found
 * off it, none before; whether the chain started because a post's echo was off that slope; whether
 * a signal has posted a dropped echo since the last post that was no echo's; the viewport's height,
 * as measured (`measured`), where the frame last judged it; the frame element's height before the
 * last post as the island's acknowledgment gave it, none before it comes, whether the island has
 * said the last post settled (`PageSettled`), and whether the element's height it settled at is
 * another, the viewport and the content's extent the last look since it settled found, and the side
 * of the post the first look found the viewport on, and the island's device pixel ratio, as its
 * last acknowledgment gave it; the frame's resolution and the island's ratio at the last
 * observation, which a line holds for; whether a change was seen while a post was on its way, and
 * whether one was seen with the viewport still where it stood, since the last post; and, where the
 * last post's echo was judged with the viewport a step or more off that post and posted nothing,
 * what that judgment was made from (`Judged`), none otherwise; and each viewport, as measured, an
 * observation stood at since the last post, with the content's extent there (`fixedAt`); and each
 * viewport the frame's own `resize` read the content's extent at since the last post, with that
 * extent, each pair read together (`resized`), and the last such viewport it read again to find the
 * extent a step or more off, with what it read there first, none before. And how many posts the
 * frame has made; how many of them the episode under way holds (`episodePosts`); where the frame
 * refused a post, whether it waits for the content's rest, holds the episode that rest granted, or
 * refused one in that episode too, none before a refusal or since a change from outside
 * (`stilled`); whether an echo's judgment is under way (`judgment`); and the stop a probe last
 * went back to, with the content's extent there, the line a stop's later echoes are checked
 * against (`probedAt`, `pursued`), none before or once a fresh chain or a fresh line begins.
 */
interface Followed {
  anchor: { readonly at: number; readonly content: number };
  atPosted: boolean;
  band: Band | undefined;
  block: number;
  crossed: boolean;
  deferred: Box | undefined;
  dropped: Echoed | undefined;
  early: boolean;
  endured: boolean;
  episode: number;
  fit: Fit | undefined;
  from: number | undefined;
  inline: number | undefined;
  judging: boolean;
  line: { readonly at: number; readonly content: number } | undefined;
  looked: Looked | undefined;
  looking: boolean;
  moved: boolean;
  mutated: boolean;
  posted: number | undefined;
  posts: number;
  ratio: number;
  read: Map<number, number>;
  rechained: boolean;
  refusal: "final" | "granted" | "waiting" | undefined;
  reread: readonly [number, number] | undefined;
  scale: string | undefined;
  seen: Map<number, number>;
  settled: boolean;
  short: Judged | undefined;
  signalled: boolean;
  slope: number | undefined;
  spent: boolean;
  stood: number;
  unseen: boolean;
}

/**
 * What judging a post's echo reads and may change, short of a post: the fit, the dropped echo,
 * whether the chain started off the kept slope, the kept slope, and whether a signal spent the
 * drop; and the viewport it was judged at, and whether a change has been held for the rest since.
 * Kept from an echo judged where the viewport stood off the post, so the viewport's later rest at
 * the post can be judged as that echo from where the first judgment started (`rejudged`), a change
 * in a host's tween's pause held for it once (`fixedAt`).
 */
interface Judged {
  readonly at: number;
  readonly deferred: boolean;
  readonly dropped: Echoed | undefined;
  readonly fit: Fit | undefined;
  readonly rechained: boolean;
  readonly slope: number | undefined;
  readonly spent: boolean;
}

/**
 * What an observation of the body or the wrapper gives, in CSS pixels: as its block size, the
 * extent the PCI's content takes in the document (`extent`), and the body's inline size, or the
 * wrapper's where the wrapper alone resized.
 */
interface Box {
  readonly blockSize: number;
  readonly inlineSize: number;
}

/**
 * The declarations the boot sets on one of its elements, each by its property's name and its
 * value, in the order it sets them (`wrapper`).
 */
type Pins = readonly (readonly [name: string, value: string])[];

/**
 * An object whose keys are read one by one at this boundary: what a message or a PCI's event
 * detail is before a predicate has read it.
 */
interface Fields {
  readonly [key: string]: unknown;
}

/**
 * The name of each event of a device's own input the frame relays as the child's presence
 * ({@link bootFrame}'s `relayedEvents`): a closed union, so no event a document fires of itself,
 * `scroll`, `scrollend`, `pointerover`, `focus`, `transitionend` and the like, can be written into
 * the roster.
 */
type DeviceInput =
  | "beforeinput"
  | "click"
  | "keydown"
  | "keyup"
  | "pointerdown"
  | "pointermove"
  | "pointerup"
  | "touchend"
  | "touchstart"
  | "wheel";

/**
 * Run a Portable Custom Interaction's frame: install the AMD loader and the bridge, then load,
 * instantiate, relay and complete the PCI as the island asks (the module doc). It does nothing in
 * a frame whose URL names no nonce, since no message of its could be trusted. It takes only a
 * `load` that carries its page's digest: one with another, or none, it refuses by the closed cause
 * `stale` and loads nothing, so an island built with another frame page, a tab opened before a
 * deploy, fails by name.
 *
 * It reaches nothing but the frame's globals, so its source text runs as it stands: see the
 * module doc.
 *
 * @param own The digest of the page the boot is written into (`FrameDigest` in
 *   `#plate/ui/portable-custom/protocol.ts`), which `framePage` writes as its argument.
 */
export const bootFrame = (own: string): void => {
  const nonce = decodeURIComponent(location.hash.slice(1));

  if (nonce === "") {
    return;
  }

  /**
   * The island, the parent window the frame booted under, read once, before any script of the
   * PCI's runs: the frame posts to it alone and takes messages from it alone.
   *
   * @constraint `parent` is a replaceable global: a script's `window.parent = …`, or a classic
   *   script's top-level `var parent = …`, puts its own value in place of the parent for every
   *   later read in the frame. Read at each post and each check, a PCI that does so would take
   *   every response the frame relays, and no message of the island's would be heard, with no
   *   error anywhere.
   * @source HTML's `Window` interface: `[Replaceable] readonly attribute WindowProxy? parent`;
   *   Web IDL's `[Replaceable]`, whose setter defines an own property in place of the attribute.
   * @see https://html.spec.whatwg.org/multipage/nav-history-apis.html#dom-parent
   * @see https://webidl.spec.whatwg.org/#Replaceable
   */
  const host = window.parent;

  /**
   * The DOM's `Element` and `PointerEvent`, read once, before any script of the PCI's runs: a
   * release the island hands on goes to an element by these, never by what a PCI's script put in
   * their place.
   *
   * @constraint A classic script's top-level `var PointerEvent = …`, or `window.Element = …`, puts
   *   its own value in place of the interface for every later read in the frame; read when a
   *   release comes, the release could go to a PCI's stand-in rather than the element holding the
   *   pointer.
   */
  const elementInterface = Element;
  const pointerEventInterface = PointerEvent;

  const bridgeId = "qtiCustomInteractionContext";
  const commonJsNames = ["require", "exports", "module"] as const;
  /**
   * The window events the frame relays as `touched`, each one the browser fires, trusted, only for
   * the child's own action: a pointer's, a key's, a touch's and a wheel's; `click`, which a screen
   * reader's double tap and switch access send with no pointer event; and `beforeinput`, which
   * dictation, voice control, an IME's committed text and autofill send with no key event, and
   * which a script's `execCommand` never fires. Nothing a document fires of itself is on it: no
   * `scroll` or `resize`, which the frame's layout fires as trusted whatever moved it, the frame
   * settling its own height among them (FN-RUN, 2026-11-30: an idle child was marked present so),
   * and no `input`, which `execCommand` fires trusted with no `beforeinput` (RED, 2026-11-30).
   *
   * @see https://www.w3.org/TR/pointerevents3/#pointer-event-types
   * @see https://www.w3.org/TR/uievents/#events-keyboard-types
   * @see https://www.w3.org/TR/touch-events/#list-of-touchevent-types
   * @see https://www.w3.org/TR/uievents/#events-wheelevents
   * @see https://w3c.github.io/input-events/#event-type-beforeinput
   */
  const relayedEvents: readonly DeviceInput[] = [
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
  ];
  /**
   * The beacon's period (`presenceBeaconPeriodMillis` in `#plate/ui/presence/beacon.ts`), the
   * least time between two `touched` posts: the beacon reads the child's last input at each tick,
   * so one post a period is all it can hear. Its type is the beacon's constant's own.
   */
  const touchPeriodMs: typeof presenceBeaconPeriodMillis = 1000;
  const inputEvents = ["change", "click", "drop", "input", "keyup", "pointerup"] as const;
  /**
   * The events by which an element's own content changes without a mutation of the document: a
   * picture or a medium that loaded or failed to, a transition or an animation that ended.
   */
  const contentEvents = ["animationend", "error", "load", "transitionend"] as const;
  /**
   * The longest delay a browser's timer holds, in milliseconds: `setTimeout` takes it as a WebIDL
   * `long`, a 32-bit signed integer.
   */
  const longestTimerMs = 2_147_483_647;
  /**
   * Chrome's layout unit, 1/64 CSS px, the finest length its layout and its media queries tell
   * apart (`LayoutUnit` in Blink).
   */
  const layoutUnit = 1 / 64;
  /**
   * Chrome's largest layout length, 33,554,432 px, which a frame that grew without end reached.
   */
  const layoutLimit = 33_554_432;
  /**
   * The properties whose transition moves no box: by their specifications they affect neither
   * layout nor scrollable overflow, so a box observed while only such transitions run is judged at
   * once (`transitions`). Opacity and every colour property paint only; box and text shadows "do
   * not affect layout" and "do not trigger scrolling or increase the size of the scrollable area";
   * an outline takes up no space and is ink overflow, never scrollable overflow. `filter` and
   * `backdrop-filter` are not among them: a value other than `none` makes the element a containing
   * block for its absolutely and fixed positioned descendants, which moves them; nor is
   * `visibility`, whose `collapse` removes table rows and columns and flex items from layout; nor
   * `transform`, `translate`, `rotate` and `scale`, which change scrollable overflow; nor `all`, a
   * custom property, or one unknown.
   *
   * @see https://drafts.csswg.org/css-color-4/#transparency
   * @see https://drafts.csswg.org/css-backgrounds-3/#box-shadow
   * @see https://drafts.csswg.org/css-text-decor-3/#text-shadow-property
   * @see https://drafts.csswg.org/css-ui-4/#outline-props
   * @see https://drafts.csswg.org/css-overflow-3/#ink
   * @see https://drafts.fxtf.org/filter-effects-1/#FilterProperty
   * @see https://drafts.csswg.org/css-display-3/#visibility
   * @see https://drafts.csswg.org/css-overflow-3/#scrollable
   */
  const paintOnly: ReadonlySet<string> = new Set([
    "accent-color",
    "background-color",
    "border-block-end-color",
    "border-block-start-color",
    "border-bottom-color",
    "border-inline-end-color",
    "border-inline-start-color",
    "border-left-color",
    "border-right-color",
    "border-top-color",
    "box-shadow",
    "caret-color",
    "color",
    "column-rule-color",
    "fill",
    "flood-color",
    "lighting-color",
    "opacity",
    "outline-color",
    "outline-offset",
    "outline-style",
    "outline-width",
    "stop-color",
    "stroke",
    "text-decoration-color",
    "text-emphasis-color",
    "text-shadow",
  ]);
  /**
   * Set the boot's declarations on one of its elements (`wrapper`), each the element's own and
   * important, in order.
   *
   * @param element The element.
   * @param pins Its declarations.
   */
  const pinned = (element: HTMLElement, pins: Pins): void => {
    for (const [name, value] of pins) {
      element.style.setProperty(name, value, "important");
    }
  };
  /**
   * The wrapper the PCI's `dom` goes in, the body's last child as the boot runs, before any PCI
   * code, and the body around it, which the frame measures (`extent`) and observes (`postHeight`):
   * the body is taken out of the root's flow, positioned absolutely, and is as tall as what is in
   * it, the wrapper and whatever a PCI appends to it; the root, which then holds nothing that lays
   * out, the boot holds at the content's extent (`holdRoot`), and holds it no containing block for
   * the body, so the body stands at the top of the initial containing block and no declaration of
   * the root's places it. The boot sets each declaration below on the element itself, so it holds
   * on every page that runs it, a host's own page with no stylesheet among them, and no other: with
   * any one taken out, a seed page of the specimen frame suite named beside it fails
   * (`#specimen/ui/frame-parent.test.ts`, `seeds`, or the swipe for the root's overscroll), and
   * the suite's catalogue (`#specimen/ui/frame-catalogue.ts`) names, each group with its reason,
   * the longhands it does not lay out, the declarations, each laid out alone, the boot does not
   * hold the content against, and those it holds it against alone but not beside a partner.
   *
   * @constraint Each of the wrapper's by name, never `all`: `all` sets every property the browser
   *   knows, many past the hosts' browser floor (`#plate/browser-floor.ts`), so a page's rule may
   *   set any of the wrapper's properties but these, none of which moves or hides what it holds.
   * @constraint `transition-property: none` first on the wrapper, the body and the root, so no
   *   write of the boot's starts a transition: a change of a property's computed value starts one
   *   only where the element's after-change style transitions that property, and every write of the
   *   boot's, its first setting of an element's declarations, each setting again (`repinned`) and
   *   the root's `min-height` it holds (`holdRoot`), is made on an element whose own important
   *   `transition-property` is `none`; the wrapper's first is made before it is in the document,
   *   where no transition starts at all. So a page's transition on the wrapper, the body or the
   *   root runs no more, of a property the boot does not declare too. Without it on the body,
   *   `body{position:relative;top:-100px;transition:top 1000s}` styled before the boot, as a
   *   stylesheet the body still waits for leaves it, ran the boot's `inset` as a transition of
   *   1000 s and posted no height (none for 350 px); on the wrapper, its style attribute taken away
   *   under `body>div{opacity:0}` and its opacity then put in a transition that steps at its end,
   *   the boot's setting again left the content transparent at its top, middle, bottom, left and
   *   right; on the root, `html{transition:min-height 3s}` and `*{transition:all 1s}` each ran the
   *   boot's hold as a transition, which the frame waits out (`transitions`), and the frame stood
   *   at 66 px for 448 of content, no height posted after the PCI's `ready`.
   * @constraint `display: flow-root` on the wrapper: `body>div{display:none}` hid the content's
   *   top, middle, bottom, left and right (`wrapperDisplayNone`); a block lets the PCI's last float
   *   out of it under a body a PCI's shadow root holds at 200 px by its `:host` rule (216 px for
   *   462, "a shadow root's :host rule under a trailing float"), a flow root holds it.
   * @constraint `position: static` on the wrapper: a positioned wrapper left the body's flow
   *   (`body>div{position:fixed;bottom:0;left:0;right:0}` hid the content's top, middle, left and
   *   right, `body>div{position:absolute;top:-100px}` its top).
   * @constraint `height: auto` on the wrapper: `body>div{height:100px}` clipped 644 px of content
   *   at 116 (`wrapperH100`).
   * @constraint `min-height: auto` on the wrapper: `body>div{min-height:100vh}` held the frame at
   *   785 px as the content shrank to 144, the root ending at 801.
   * @constraint `max-height: none` on the wrapper: `body>div{max-height:150px}` clipped 644 px of
   *   content at 166 (`wrapperMax`).
   * @constraint `aspect-ratio: auto` on the wrapper: a ratio, its overflow hidden, held it to a
   *   quarter of its width (`body>div{aspect-ratio:4/1;overflow:hidden}` posted no height).
   * @constraint `contain: none` on the wrapper: size containment folded it to nothing
   *   (`body>div{contain:size}` and `body>div{contain:strict}`: 16 px for 644).
   * @constraint `content-visibility: visible` on the wrapper: `body>div{content-visibility:hidden}`
   *   folded it to nothing (16 px for 644).
   * @constraint `container-type: normal` on the wrapper: a size container is size contained too
   *   (`body>div{container-type:size}` posted no height).
   * @constraint `writing-mode: horizontal-tb` on the wrapper: a vertical wrapper that scrolls what
   *   it holds, under the body's zoom of a half, clipped 144 px of content at 132
   *   (`body{zoom:0.5}body>div{writing-mode:vertical-rl;overflow:scroll}`).
   * @constraint `columns: auto` on the wrapper and on the body: a multi-column box sets its columns
   *   side by side across its width, so a gap as wide as the box sets the second past the frame's
   *   right edge (`body>div{column-count:2;column-gap:100%}` and
   *   `body{column-count:2;column-gap:100%}` each hid the content's middle, bottom and right).
   * @constraint `transform`, `translate`, `rotate` and `scale`, each `none`, on the wrapper: each
   *   moved or scaled the content off the frame or past its measure (`body>div{transform:scale(0)}`
   *   hid its top, middle, bottom, left and right, `translate: 0 -100px` its top, `scale: 0` all
   *   five, and `rotate: 90deg` clipped 560 px of it at 520).
   * @constraint `offset-path: none` on the wrapper and on the root: a motion path moves a box along
   *   it as a transform of its own (`body>div{offset-path:ray(0deg);offset-distance:200px}` hid the
   *   content's top, middle and left, and its right met the body;
   *   `html{offset-path:ray(0deg);offset-distance:200px}` clipped 207 px of it at 175), and on the
   *   root makes it a containing block for the body (`html{offset-path:path("M 0 0 L 1 0");
   *   margin-top:-100px}` hid all five points).
   * @constraint `clip-path: none` on the wrapper: `body>div{clip-path:inset(0 0 50% 0)}` hid the
   *   content's middle, bottom, left and right (`wrapperClipPath`).
   * @constraint `opacity: 1` on the wrapper: `body>div{opacity:0}` left the content's top, middle,
   *   bottom, left and right transparent (`wrapperOpacity0`). No `filter`: one that hides,
   *   `body>div{filter:opacity(0)}`, hides the content as it did with no wrapper, where the body's
   *   `div` was the PCI's `dom`; the catalogue's filter, a blur, hides nothing.
   * @constraint `visibility: visible` on the wrapper: `body>div{visibility:hidden}` hid the
   *   content's top, middle, bottom, left and right (`wrapperVisHidden`); a hidden visibility on
   *   the body or the root, which the wrapper would inherit, stops at it too.
   * @constraint `content: normal` on the wrapper: an image as an element's `content` replaces what
   *   it holds, the PCI's `dom` with it (`body>div{content:url(#x)}` posted no height).
   * @constraint No `pointer-events` on the wrapper: its `none` would leave each element of the
   *   content that declares none of its own taking no pointer input, and its `auto` would keep from
   *   the content a `none` a rule gives the body, so each element takes its own, as with no
   *   wrapper. A press beside what the PCI drew but within the wrapper, which holds the content's
   *   collapsed margins and its floats, targets the wrapper, where with no wrapper it targeted the
   *   body or the root, and bubbles to them as before.
   * @constraint `interactivity: auto` on the wrapper: `body>div{interactivity:inert}` made the
   *   content inert, which the hit test passes over, and its top, middle, bottom, left and right
   *   met the body.
   * @constraint `display: block` on the body: a grid body sized the wrapper to its one row
   *   (`body{display:grid;grid-template-rows:200px}`: 216 px for 644), and `none` posted no height.
   * @constraint `position: absolute` on the body: in the root's flow the root's padding, border and
   *   margins moved it (`html{height:100%;padding:20px 0;border:4px solid;margin:16px 0 30px}`: the
   *   root ended at 550 px in a frame of 496; `html{filter:blur(0);margin-top:-100px}` hid the
   *   content's top), and under a body a PCI's script put in the page's place the frame stopped
   *   short of what grew in it ("a body of its own that takes the PCI's dom alone, then grown":
   *   892 px for 1074).
   * @constraint `inset: 0 0 auto` on the body: a page's insets moved it up or down the frame
   *   (`body{position:relative;top:-100px}` hid the content's top, `bottom:0` its top, middle, left
   *   and right).
   * @constraint `height: auto` on the body: the viewport's height held the frame as the content
   *   shrank (`body{display:grid;height:100vh;margin:0}`: 736 px for 136).
   * @constraint `min-height: auto` on the body: `min-height: 100vh` held the frame as the content
   *   shrank (a Vite starter's body, `viteDefaultShrink`: 736 px for 136).
   * @constraint `max-height: none` on the body: `max-height: 150px`, its overflow hidden, hid the
   *   content's middle, bottom, left and right
   *   (`html{overflow:auto}body{max-height:150px;overflow:hidden}`).
   * @constraint `aspect-ratio: auto` on the body: a ratio, its overflow hidden, held it to a
   *   quarter of its width (`html{overflow:auto}body{aspect-ratio:4/1;overflow:hidden}` hid the
   *   content's middle and bottom).
   * @constraint `contain: none` on the body: strict containment folded it to nothing and clipped
   *   the content there (`body{contain:strict}`: top, middle, bottom, left and right hidden).
   * @constraint `container-type: normal` on the body: a size container is size contained too
   *   (`body{container-type:size;overflow:auto}` hid the content's top, middle, bottom, left and
   *   right).
   * @constraint `content-visibility: visible` on the body: `body{content-visibility:hidden}` posted
   *   no height.
   * @constraint `clip: auto` on the body: a clip applies to an absolutely positioned box
   *   (`clip:rect(0 9999px 100px 0)` hid the content's middle, bottom, left and right).
   * @constraint `position-visibility: always` on the body: a page's `no-overflow` hides an
   *   absolutely positioned box that overflows its containing block, as the body did under a zoom
   *   above 1, the root's or its own (`html{zoom:2}body{position-visibility:no-overflow}` hid the
   *   content's top, middle, bottom, left and right).
   * @constraint `position-area: none` on the body: a page's area sets an absolutely positioned box
   *   in a cell of the grid its anchor's box draws, so the insets the boot holds place it in that
   *   cell, and the body stood below a root it took as its anchor
   *   (`html{anchor-name:--r}body{position-anchor:--r;position-area:bottom}`: clipped at 654 for
   *   1558). The root's `anchor-name` is held too, so no length of the body's reads the root.
   * @constraint `writing-mode: horizontal-tb` on the body: a vertical body, its own or a vertical
   *   root's, hid the content from the frame's own hit test (`html{writing-mode:vertical-rl}` and
   *   `body{writing-mode:vertical-rl;direction:rtl;height:100px}`: top, middle, bottom, left and
   *   right hidden).
   * @constraint `display: block` on the root: `html{display:none}` posted no height.
   * @constraint `position: static` on the root: a positioned root contains the body, and moves it
   *   (`html{position:relative;top:-100px}` hid the content's top).
   * @constraint `box-sizing: border-box` on the root: the `min-height` the boot holds it at sizes
   *   its border box, its padding and border inside it; in a content box they add to it, and the
   *   root ended below the frame (`html{contain:paint;border-bottom:40px solid}`: at 496 px in a
   *   frame of 456).
   * @constraint `height: auto` on the root: a height of its own outgrew the `min-height` the boot
   *   holds it at (`html{height:100%;padding:20px 0;border:4px solid;margin:16px 0 30px}`: the
   *   root ended at 502 px in a frame of 456).
   * @constraint `aspect-ratio: auto` on the root: a ratio sized it from its width past the content
   *   (`html{aspect-ratio:1/4}`: the root ended at 2400 px in a frame of 456).
   * @constraint `transform`, `translate`, `rotate` and `scale`, each `none`, on the root: each
   *   moved or scaled the content off the frame or past its measure (`html{transform:scale(0)}` hid
   *   its top, middle, bottom, left and right, `translate: 0 -100px` its top, `rotate: 90deg`
   *   clipped 595 px of it at 525, and `scale: 0` 47 at 14).
   * @constraint `perspective: none`, `transform-style: flat`, `will-change: auto` and
   *   `offset-position: normal` on the root, beside its `position`, its transforms, its motion path
   *   and its `contain`: any other value of the first three, and a position as the last, makes the
   *   root a containing block for the body, which the root's negative top margin then moves up
   *   (`html{perspective:100px;margin-top:-100px}`,
   *   `html{transform-style:preserve-3d;margin-top:-100px}` and
   *   `html{will-change:transform;margin-top:-100px}` each hid the content's top, 356 px for 348)
   *   and the root's width then sizes (`html{width:fit-content;offset-position:100%}`, a root as
   *   wide as nothing in its flow, hid the content's middle, 456 px for 448).
   *   A filter and a backdrop filter make the root none, as their specification exempts it, so the
   *   boot declares neither (`html{filter:blur(0);margin-top:-100px}` and
   *   `html{backdrop-filter:blur(0);margin-top:-100px}` fit).
   * @constraint `contain: none` on the root: paint containment clipped the content at the root's
   *   box (`html{contain:paint;border-bottom:40px solid}` hid its bottom).
   * @constraint `content-visibility: visible` on the root: `html{content-visibility:hidden}` posted
   *   no height.
   * @constraint `overscroll-behavior-x: none` on the root: Chrome chained a sideways swipe on a
   *   PCI's `touch-action: manipulation` part out of the frame, scrolling the host's page (the
   *   swipe moved it from 1000 px to 1485).
   * @constraint `anchor-name: none` on the root: a body that takes the root as its anchor reads the
   *   root's box, which the boot holds at the content, so a margin of the body's set from the
   *   anchor's height moved the body by the root's height: a quarter of it posted 682 for content
   *   ending at 715, the root past the frame
   *   (`html{anchor-name:--r}body{position-anchor:--r;margin-top:calc(anchor-size(height)*0.25)}`),
   *   and all of it, which grows with the content it moves, 561 for 1642
   *   (`margin-top:anchor-size(--r height)`; two of the adversarial review's pages, Chrome 158).
   *   With no anchor of that name, `anchor-size()` takes its fallback, or makes its declaration
   *   invalid, and the body's margin is its own.
   * @constraint Each is the element's own declaration, `!important`, written through the CSSOM: an
   *   element's own important declaration outranks every stylesheet's, whatever its layer, and a
   *   CSSOM write is no inline style a page's `style-src` refuses. A PCI's script can still write
   *   the element's `style` attribute, one property of it or the whole of it, and so take any of
   *   them away; the boot observes each element's `style` attribute, the body's that a PCI's script
   *   puts in the page's place among them, and sets its declarations again in the microtask after
   *   the write, before it lays out (`reasserted`), once an animation frame: a script that answers
   *   each setting by writing the attribute again holds it for the rest of that frame. A shadow
   *   root's important `:host` rule outranks them on the body, its context the shadow tree's
   *   (`postHeight`).
   * @see https://drafts.csswg.org/css-cascade-5/#cascade-sort
   * @see https://drafts.csswg.org/css-transitions-1/#starting
   * @see https://drafts.csswg.org/css-position-3/#position-property
   * @see https://drafts.csswg.org/css-position-3/#abspos-insets
   * @see https://drafts.csswg.org/css-display-3/#the-display-properties
   * @see https://drafts.csswg.org/css-display-3/#visibility
   * @see https://drafts.csswg.org/css-sizing-3/#box-sizing
   * @see https://drafts.csswg.org/css-sizing-4/#aspect-ratio
   * @see https://drafts.csswg.org/css-contain-2/#contain-property
   * @see https://drafts.csswg.org/css-contain-2/#content-visibility
   * @see https://drafts.csswg.org/css-conditional-5/#container-type
   * @see https://drafts.csswg.org/css-writing-modes-4/#block-flow
   * @see https://drafts.csswg.org/css-multicol-1/#columns
   * @see https://drafts.csswg.org/css-masking-1/#clip-property
   * @see https://drafts.csswg.org/css-anchor-position-1/#position-visibility
   * @see https://drafts.csswg.org/css-anchor-position-1/#position-area
   * @see https://drafts.csswg.org/css-anchor-position-1/#name
   * @see https://drafts.csswg.org/css-anchor-position-1/#anchor-size-fn
   * @see https://drafts.csswg.org/css-masking-1/#the-clip-path
   * @see https://drafts.csswg.org/css-color-4/#transparency
   * @see https://drafts.csswg.org/css-transforms-2/#individual-transforms
   * @see https://drafts.csswg.org/css-transforms-2/#perspective-property
   * @see https://drafts.csswg.org/css-transforms-2/#transform-style-property
   * @see https://drafts.csswg.org/css-will-change-1/#will-change
   * @see https://drafts.fxtf.org/motion-1/#offset-path-property
   * @see https://drafts.fxtf.org/motion-1/#offset-position-property
   * @see https://drafts.fxtf.org/filter-effects-1/#FilterProperty
   * @see https://drafts.fxtf.org/filter-effects-2/#BackdropFilterProperty
   * @see https://drafts.csswg.org/css-content-3/#content-property
   * @see https://drafts.csswg.org/css-ui-4/#inertness
   * @see https://dom.spec.whatwg.org/#mutation-observers
   * @see https://drafts.csswg.org/css-overscroll-1/#overscroll-behavior-properties
   * @see https://w3c.github.io/webappsec-csp/#directive-style-src-attr
   */
  const wrapper = document.createElement("div");
  const wrapperPins: Pins = [
    ["transition-property", "none"],
    ["display", "flow-root"],
    ["position", "static"],
    ["height", "auto"],
    ["min-height", "auto"],
    ["max-height", "none"],
    ["aspect-ratio", "auto"],
    ["contain", "none"],
    ["content-visibility", "visible"],
    ["container-type", "normal"],
    ["writing-mode", "horizontal-tb"],
    ["columns", "auto"],
    ["transform", "none"],
    ["translate", "none"],
    ["rotate", "none"],
    ["scale", "none"],
    ["offset-path", "none"],
    ["clip-path", "none"],
    ["opacity", "1"],
    ["visibility", "visible"],
    ["content", "normal"],
    ["interactivity", "auto"],
  ];
  const bodyPins: Pins = [
    ["transition-property", "none"],
    ["display", "block"],
    ["position", "absolute"],
    ["inset", "0 0 auto"],
    ["height", "auto"],
    ["min-height", "auto"],
    ["max-height", "none"],
    ["aspect-ratio", "auto"],
    ["contain", "none"],
    ["container-type", "normal"],
    ["content-visibility", "visible"],
    ["clip", "auto"],
    ["position-visibility", "always"],
    ["position-area", "none"],
    ["writing-mode", "horizontal-tb"],
    ["columns", "auto"],
  ];
  const rootPins: Pins = [
    ["transition-property", "none"],
    ["display", "block"],
    ["position", "static"],
    ["box-sizing", "border-box"],
    ["height", "auto"],
    ["aspect-ratio", "auto"],
    ["transform", "none"],
    ["translate", "none"],
    ["rotate", "none"],
    ["scale", "none"],
    ["offset-path", "none"],
    ["offset-position", "normal"],
    ["perspective", "none"],
    ["transform-style", "flat"],
    ["will-change", "auto"],
    ["contain", "none"],
    ["content-visibility", "visible"],
    ["overscroll-behavior-x", "none"],
    ["anchor-name", "none"],
  ];

  pinned(wrapper, wrapperPins);
  pinned(document.body, bodyPins);
  pinned(document.documentElement, rootPins);
  document.body.append(wrapper);

  /**
   * Measure the extent the PCI's content takes in the document, in CSS pixels, unrounded: from the
   * document's top to the body's bottom and its bottom margin below it, read after a leading 0, so
   * a negative one reads as none (read as itself, the body's `margin-bottom: -60px` cut a block a
   * PCI's script appended to the body 60 px short, 284 px for 344), or to the wrapper's bottom
   * where that is lower, as it is only where a PCI's script holds the body's height (`postHeight`);
   * the viewport's scroll offset added back (the root's in a standards-mode document, the body's in
   * a quirks-mode one, where the body, held to its content's height, scrolls nothing of its own;
   * without it, content scrolled to its last input posted 74 px for 765).
   *
   * @returns The extent.
   * @constraint The body's rectangle holds the wrapper and whatever a PCI appends to the body, and
   *   the wrapper's, a block formatting context of its own, the PCI's floats and its last child's
   *   bottom margin, but neither holds what a transform or an out-of-flow position inside it moves
   *   below it, nor what a negative margin inside it lets out of it.
   * @see https://drafts.csswg.org/cssom-view/#dom-element-getboundingclientrect
   * @see https://drafts.csswg.org/cssom-view/#dom-element-scrolltop
   */
  const extent = (): number =>
    Math.max(
      document.body.getBoundingClientRect().bottom +
        Number.parseFloat(`0${getComputedStyle(document.body).getPropertyValue("margin-bottom")}`),
      wrapper.getBoundingClientRect().bottom,
    ) +
    document.documentElement.scrollTop +
    document.body.scrollTop;

  const definitions = new Map<string, AmdDefinition>();
  const exported = new Map<string, unknown>();
  const builtins = new Map<string, unknown>();
  const factories: PciFactory[] = [];
  /**
   * Each script the loader made, by its element, with the location it loads (`ScriptLoad`).
   */
  const scriptLoads = new Map<Element, ScriptLoad>();
  let dom: HTMLElement | undefined;
  /**
   * The island's device pixel ratio as its `load` gave it, for the frame's first posts.
   */
  let placed = 1;
  let instance: PciInstance | undefined;
  let responseIdentifier = "";
  let relayed: string | undefined;
  let completed = false;

  /**
   * Report whether a value is an object, so its keys can be read.
   *
   * @param node The value.
   * @returns Whether it is.
   */
  const isObject = (node: unknown): node is Fields => typeof node === "object" && node !== null;

  /**
   * Report whether a value is a string.
   *
   * @param node The value.
   * @returns Whether it is.
   */
  const isString = (node: unknown): node is string => typeof node === "string";

  /**
   * Report whether a value is a finite number.
   *
   * @param node The value.
   * @returns Whether it is.
   */
  const isNumber = (node: unknown): node is number =>
    typeof node === "number" && Number.isFinite(node);

  /**
   * Report whether a value is a boolean.
   *
   * @param node The value.
   * @returns Whether it is.
   */
  const isBoolean = (node: unknown): node is boolean => typeof node === "boolean";

  /**
   * Report whether a value is a function.
   *
   * @param node The value.
   * @returns Whether it is.
   */
  const isCallable = (node: unknown): node is Callable => typeof node === "function";

  /**
   * Report whether a value is a list of strings.
   *
   * @param node The value.
   * @returns Whether it is.
   */
  const isStringList = (node: unknown): node is readonly string[] =>
    Array.isArray(node) && node.every((item) => isString(item));

  /**
   * Report whether a message of the kind `release` carries the fields the frame reads of one.
   *
   * @param node The message.
   * @returns Whether it does.
   */
  const isRelease = (node: Fields): boolean =>
    (node["type"] === "pointerup" || node["type"] === "pointercancel") &&
    isNumber(node["pointerId"]) &&
    isString(node["pointerType"]) &&
    isBoolean(node["isPrimary"]) &&
    isNumber(node["x"]) &&
    isNumber(node["y"]);

  /**
   * Report whether an object that carries this frame's nonce is a message the island sends it, by
   * its kind and the fields the frame reads.
   *
   * @param node The object.
   * @returns Whether it is.
   */
  const isPageMessage = (node: Fields): node is Fields & PageMessage => {
    switch (node["kind"]) {
      case "complete": {
        return true;
      }
      case "instantiate": {
        return isString(node["typeIdentifier"]) && isObject(node["configuration"]);
      }
      case "load": {
        return (
          isString(node["markup"]) &&
          isStringList(node["templates"]) &&
          Array.isArray(node["routes"]) &&
          isString(node["lang"]) &&
          isString(node["dir"]) &&
          isString(node["title"]) &&
          isNumber(node["ratio"])
        );
      }
      case "landed": {
        return (
          isNumber(node["pixels"]) &&
          isNumber(node["from"]) &&
          isNumber(node["height"]) &&
          isNumber(node["ratio"])
        );
      }
      case "settled": {
        return isNumber(node["pixels"]) && isNumber(node["height"]);
      }
      case "release": {
        return isRelease(node);
      }
      default: {
        return false;
      }
    }
  };

  /**
   * Report whether a value a module registered is a factory the bridge can serve.
   *
   * @param node The value.
   * @returns Whether it is.
   */
  const isFactory = (node: unknown): node is PciFactory =>
    isObject(node) && isString(node["typeIdentifier"]) && isCallable(node["getInstance"]);

  /**
   * Report whether a value a factory returned is a PCI object the host can complete.
   *
   * @param node The value.
   * @returns Whether it is.
   */
  const isInstance = (node: unknown): node is PciInstance =>
    isObject(node) && isCallable(node["getResponse"]) && isCallable(node["getState"]);

  /**
   * Write a value as JSON text, as `JSON.stringify` does, typed as it behaves: it gives undefined,
   * no text, for undefined, a function or a symbol, which the lib's `string` hides.
   *
   * @param value The value.
   * @returns Its JSON text, or undefined where it has none.
   */
  const jsonOf = (value: unknown): string | undefined => JSON.stringify(value);

  /**
   * Post a message to the island, the parent window the frame booted under (`host`). The target
   * origin is `"*"`: an opaque frame cannot name the page's origin, and the island accepts only by
   * source and nonce.
   *
   * @param message The message, carrying the nonce.
   */
  const post = (message: FrameToPage): void => {
    host.postMessage(message, "*");
  };

  /**
   * The load's answer, once posted, and each error the frame met outside a loading script before
   * it: a window's error or unhandled rejection, or an anonymous `define` outside every module
   * script. The answer is the only `registered` or `failed` the frame posts for its load
   * ({@link answer}); an error before it is the `failed` it answers, the first one's cause, and an
   * error after it answers nothing again, as one after the PCI runs does. While the bridge calls a
   * factory's `getInstance` (`instantiating`), an uncaught error is that call's own, and the
   * `failed` that answers the island's `instantiate` (`refusals` counts them).
   */
  const answering = {
    answered: false,
    instantiating: false,
    refusals: 0,
    strays: new Array<FrameFailure>(),
  };

  /**
   * Note an error the frame met outside a loading script, which fails the load not yet answered,
   * and nothing once it is.
   *
   * @param failure The error's closed cause, and what it names.
   */
  const strayed = (failure: FrameFailure): void => {
    if (!answering.answered) {
      answering.strays.push(failure);
    }
  };

  /**
   * Give the load of the script that is running now, `document.currentScript`, when the loader
   * made it: the location an anonymous `define` it runs belongs to, and an uncaught error it throws
   * fails. None while no script of the loader's runs: in a timer, an event, an animation frame, a
   * script's `load`, or a script a PCI made itself.
   *
   * @returns The load, none where none is running.
   * @constraint A script is the running script through its whole run: its top level, every
   *   microtask that run queued (a promise's `then`, `queueMicrotask`, an `await` chain fifty deep,
   *   a mutation observer's callback), and the `error` event of a throw there or of its own syntax
   *   error, all before its `load`; and only then. HTML sets `currentScript` while it executes a
   *   script element and runs the microtask checkpoint of that run inside it, before it sets it
   *   back. Measured in Chrome 158 through a sandboxed frame, for scripts of the frame's page's
   *   origin and of another (`car-i8/probe/current-script.mjs` in the lane's directory), where a
   *   timer, an animation frame and the `load` listener saw none. A microtask the run sets off for
   *   another script's code (its observer's callback, or a promise it awaits that this run
   *   settles) runs inside this run too, and is taken as this script's.
   * @see https://html.spec.whatwg.org/multipage/scripting.html#execute-the-script-element
   * @see https://html.spec.whatwg.org/multipage/webappapis.html#clean-up-after-running-script
   */
  const runningLoad = (): ScriptLoad | undefined => {
    const running = document.currentScript;

    return running === null ? undefined : scriptLoads.get(running);
  };

  /**
   * Run a function as a listener of an event of the frame's own, which the browser runs inside its
   * own dispatch: what it returns, or nothing where it threw, its error reported at the window as
   * an uncaught one, with its message, file and line, and the dispatch going on.
   *
   * @param run The function.
   * @returns What it returned, alone in the list; an empty list where it threw.
   * @constraint A factory runs after every script loaded, in the boot's own task, where an error
   *   it throws would reject the load's promise and reach the frame as a rejection with no file or
   *   line. DOM's dispatch "reports the exception" a listener throws and goes on, which fires the
   *   window's `error` with the error's own location, unmasked for a module fetched with CORS.
   * @see https://dom.spec.whatwg.org/#concept-event-listener-inner-invoke
   * @see https://html.spec.whatwg.org/multipage/webappapis.html#report-an-exception
   */
  const runReporting = (run: () => unknown): readonly unknown[] => {
    const returned: unknown[] = [];
    const runner = new EventTarget();

    runner.addEventListener("run", () => {
      returned.push(run());
    });
    runner.dispatchEvent(new Event("run"));

    return returned;
  };

  /**
   * Run a function as any call runs it: what it returns, alone in the list, its throw going to
   * the caller.
   *
   * @param call The function.
   * @returns What it returned, alone in the list.
   */
  const runDirect = (call: () => unknown): readonly unknown[] => [call()];

  /**
   * Run a module and every dependency it names, once, and give its exported value.
   * `qtiCustomInteractionContext` and `require` are the loader's own; `exports` and `module` are
   * fresh per module, and a factory that returns nothing exports its `exports`. A dependency cycle
   * resolves to `undefined`, as AMD has it. Each factory, the module's and its dependencies', runs
   * as `run` runs it.
   *
   * @param id The module id.
   * @param chain The ids being resolved above this one, outermost first.
   * @param run How a factory runs: `runReporting` where the boot itself resolves the PCI's modules,
   *   so a throw is reported as uncaught and named by the frame's `error` listener; `runDirect`
   *   where the PCI's own `require` resolves one, so a throw reaches the PCI's code that called it,
   *   which may catch it, as it would with any AMD loader. A factory that returns a promise which
   *   later rejects is no throw: its rejection reaches the frame as `rejected`, with no file.
   * @returns The module's value, the first dependency no route defined, or a factory's throw.
   */
  const resolveModule = (id: string, chain: readonly string[], run: Runner): Resolution => {
    if (builtins.has(id)) {
      return { kind: "resolved", value: builtins.get(id) };
    }

    if (exported.has(id)) {
      return { kind: "resolved", value: exported.get(id) };
    }

    if (chain.includes(id)) {
      return { kind: "resolved", value: undefined };
    }

    const definition = definitions.get(id);

    if (definition === undefined) {
      return { from: chain.at(-1), id, kind: "missing" };
    }

    const next = [...chain, id];
    const moduleRecord: ModuleRecord = { exports: {} };
    const values: unknown[] = [];

    for (const dependency of definition.dependencies) {
      if (dependency === "exports") {
        values.push(moduleRecord.exports);
      } else if (dependency === "module") {
        values.push(moduleRecord);
      } else {
        const resolved = resolveModule(dependency, next, run);

        if (resolved.kind !== "resolved") {
          return resolved;
        }

        values.push(resolved.value);
      }
    }

    const { factory } = definition;
    const ran = isCallable(factory) ? run(() => factory(...values)) : [factory];

    if (ran.length === 0) {
      return { kind: "threw" };
    }

    const [returned] = ran;
    const value = returned === undefined ? moduleRecord.exports : returned;

    exported.set(id, value);

    return { kind: "resolved", value };
  };

  /**
   * The loader's `require`: one id gives its module's value at once; a list of ids runs the
   * callback with their values. Every module has loaded by the time a factory runs, so both are
   * synchronous.
   *
   * @param ids One id or a list of ids.
   * @param onResolved The function a list of ids is given to.
   * @returns The one module's value, or `undefined` for a list or a module no route defined.
   */
  const requireModule = (...[ids, onResolved]: RequireArguments): unknown => {
    const valueOf = (id: string): unknown => {
      const resolved = resolveModule(id, [], runDirect);

      return resolved.kind === "resolved" ? resolved.value : undefined;
    };

    if (isString(ids)) {
      return valueOf(ids);
    }

    if (isStringList(ids) && isCallable(onResolved)) {
      onResolved(...ids.map((id) => valueOf(id)));
    }

    return undefined;
  };

  /**
   * Decode what a module handed `define`, once: an id first names it; a list of strings after the
   * id, or first, lists its dependencies; and the argument after them is its factory. A factory
   * with parameters and no dependency list gets `require`, `exports` and `module`.
   *
   * @param given The arguments, as the module wrote them: the first, the second and the third, each
   *   where it gave one.
   * @returns The definition.
   */
  const definitionOf = ([first, second, third]: DefineArguments): Definition => {
    const named = isString(first);
    const afterId = named ? second : first;
    const last = named ? third : second;
    const listed = isStringList(afterId);
    const factory = listed ? last : afterId;
    const wrapped = isCallable(factory) && factory.length > 0;
    const written = listed ? afterId : [];
    const dependencies = written.length === 0 && wrapped ? commonJsNames : written;

    return named
      ? { dependencies, factory, id: first, kind: "named" }
      : { dependencies, factory, kind: "anonymous" };
  };

  /**
   * The AMD `define` of this frame. A define is taken from the script running it
   * (`runningLoad`): an anonymous one is the module of that script's route, and a named one the
   * module it names. One whose script's load is decided, its wait run out or its own uncaught
   * error reported, is set aside, so a late script changes no module after its route has gone on.
   * An anonymous define that no script of the loader's runs names no module and is refused by name.
   *
   * @constraint An anonymous define's module is the route of the script running it, never the
   *   route loading when it runs: a primary that answers after its wait ran out still runs, while
   *   the next route loads, and its module taken for that route would load it though its own
   *   script defined nothing (RED i4, follow-up 1). RequireJS names an anonymous define by the
   *   script running it where a script's `load` does not follow its run at once, the script in its
   *   `interactive` state, and refuses one it cannot tie to a script it loads, "Mismatched
   *   anonymous define() module".
   * @source RequireJS 2.3.7, `require.js`: `define` (lines 2062–2127) takes the name of an
   *   anonymous define from `getInteractiveScript()` (lines 1994–2005), the script whose
   *   `readyState` is `interactive`, its `data-requiremodule`; `intakeDefines` (lines 1245–1264)
   *   fails an anonymous define met outside a script's `completeLoad` with the `mismatch` error.
   * @see https://github.com/requirejs/requirejs/blob/2.3.7/require.js
   */
  const define: AmdDefine = Object.assign(
    (...given: DefineArguments): void => {
      const definition = definitionOf(given);
      const running = runningLoad();
      const id = definition.kind === "named" ? definition.id : running?.id;

      if (id === undefined) {
        strayed({ cause: "anonymous-define" });
      } else if (running?.loading !== false) {
        definitions.set(id, {
          dependencies: definition.dependencies,
          factory: definition.factory,
        });
      }
    },
    { amd: {} },
  );

  /**
   * The `qtiCustomInteractionContext` bridge of this frame.
   */
  const bridge: Bridge = {
    getInstance: (typeIdentifier, element, configuration, state) =>
      factories
        .find((factory) => factory.typeIdentifier === typeIdentifier)
        ?.getInstance(element, configuration, state),
    register: (factory) => {
      if (isFactory(factory)) {
        factories.push(factory);
      }
    },
  };

  /**
   * Load one script and wait for its `load` or `error`: loaded when the module is defined by the
   * time the script ran; failed when the script does not load, when it loads defining no such
   * module (an empty script defines nothing), when it throws an uncaught error as it runs, or
   * when a wait is given and runs out first. Only a primary with a fallback after it is given a
   * wait, since a timeout means nothing but "load the fallback" (R3 of `#plate/pci/resolve.ts`,
   * reading `pci-wait-before-fallback`): any other location waits for its script however long it
   * takes. A wait of 0 is no limit, and so is a wait longer than a timer holds: HTML's `setTimeout`
   * takes its delay as a WebIDL `long`, milliseconds in a 32-bit signed integer, and a longer delay
   * wraps, so it fires early, at once just past the bound, which would cut short a wait a
   * configuration stated as longer than any session (reading `pci-configuration-waits`: a stated
   * wait is never dropped). That is the cost of no clock: a lone location whose script never
   * answers, neither loading nor failing, leaves the frame loading, named by no failure of the
   * frame's; the island hears neither `registered` nor `failed`, and in the suites the gate's
   * progress watch judges the hang.
   *
   * @param id The route's module id, which an anonymous define its script runs takes.
   * @param url The script's absolute URL.
   * @param waitSeconds How long to wait before the fallback loads instead, 0 for no limit, as for
   *   every location but a primary with a fallback.
   * @returns How the load came out.
   * @constraint Every module script is fetched in CORS mode, `crossOrigin = "anonymous"`: the frame's
   *   origin is opaque, so every module is of another origin, and a classic script of another origin
   *   fetched without CORS has every error it throws masked as `Script error.` with no file and no
   *   line ("muted errors"), which no host can report. A host must serve its modules with
   *   `Access-Control-Allow-Origin` (`*`, as the frame's requests carry `Origin: null` and no
   *   credentials); one that does not has the script fail to load, which the frame names as the
   *   location's `load` failure.
   * @constraint A module is defined while its script runs, or not at all: the load is decided at
   *   the script's `load`, so a module whose script defines it only in a later task, a timer's, or a
   *   promise's that settles in a later task (after a fetch, say), is refused by name, "defined no
   *   module", or its fallback loads where it has one. A promise that settles while the script runs
   *   defines it in a microtask, before the `load`, and it loads. No clock waits on a script that
   *   has run (reading `pci-wait-before-fallback`).
   * @source RequireJS 2.3.7, `require.js`: `onScriptLoad` runs `completeLoad` at the script's
   *   `load`, which takes the `define` calls made by then and, under `enforceDefine`, fails a module
   *   that made none, "No define call for" it, or loads its path fallback.
   * @see https://html.spec.whatwg.org/multipage/webappapis.html#muted-errors
   * @see https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#timers
   * @see https://github.com/requirejs/requirejs/blob/2.3.7/require.js
   */
  const loadLocation = (id: string, url: string, waitSeconds: number): Promise<Outcome> => {
    const { promise, resolve } = Promise.withResolvers<Outcome>();
    const script = document.createElement("script");
    let timer: ReturnType<typeof setTimeout> | undefined;
    const scriptLoad: ScriptLoad = {
      id,
      loading: true,
      settle: (outcome) => {
        if (!scriptLoad.loading) {
          return;
        }

        scriptLoad.loading = false;
        clearTimeout(timer);
        resolve(outcome);
      },
      url,
    };
    const { settle } = scriptLoad;

    scriptLoads.set(script, scriptLoad);
    script.addEventListener("error", () => {
      settle({ failure: { cause: "load", module: id, url }, kind: "failed" });
    });
    script.addEventListener("load", () => {
      settle(
        definitions.has(id)
          ? { kind: "loaded" }
          : { failure: { cause: "undefined-module", module: id, url }, kind: "failed" },
      );
    });

    if (waitSeconds > 0 && waitSeconds * 1000 <= longestTimerMs) {
      timer = setTimeout(() => {
        settle({
          failure: { cause: "timeout", module: id, url, waitSeconds },
          kind: "failed",
        });
      }, waitSeconds * 1000);
    }

    script.crossOrigin = "anonymous";
    script.src = url;
    document.head.append(script);

    return promise;
  };

  /**
   * Load one route: its primary location, waited for as long as its fallback says, then its
   * fallback when the primary fails, waited for however long it takes. A route with no location
   * loads nothing and is no failure; a route with no fallback has no second chance, so its
   * primary is waited for however long it takes too. A route whose fallback fails as well fails
   * with the fallback's cause and the primary's beside it, so an author reads why the primary was
   * left (its wait run out, its script not loaded, no module defined, or a throw) beside why the
   * fallback failed.
   *
   * @param route The route.
   * @returns How the route came out.
   */
  const loadRoute = async ({ fallback, id, primary }: PciFrameRoute): Promise<Outcome> => {
    const first =
      primary === undefined
        ? undefined
        : await loadLocation(id, primary, fallback?.primaryWaitSeconds ?? 0);

    if (first?.kind === "loaded" || fallback === undefined) {
      return first ?? { kind: "loaded" };
    }

    const second = await loadLocation(id, fallback.location, 0);

    return first === undefined || second.kind === "loaded"
      ? second
      : { failure: { ...second.failure, primary: first.failure }, kind: "failed" };
  };

  /**
   * Load routes in order, one at a time, stopping at the first that fails, so no route after a
   * failure loads.
   *
   * @param routes The routes.
   * @returns Loaded, or the first failure.
   */
  const loadRoutes = async (routes: readonly PciFrameRoute[]): Promise<Outcome> => {
    const [first, ...rest] = routes;

    if (first === undefined) {
      return { kind: "loaded" };
    }

    const outcome = await loadRoute(first);

    return outcome.kind === "failed" ? outcome : await loadRoutes(rest);
  };

  /**
   * Relay the PCI's response when it differs from the last one relayed, by its JSON text.
   *
   * @param value The response, in the Appendix C JSON binding, or `undefined` for none.
   * @param valid What the PCI said of its validity, `undefined` when it said nothing.
   * @param identifier The response identifier it names.
   */
  const relay = (value: unknown, valid: boolean | undefined, identifier: string): void => {
    const text = jsonOf(value) ?? "undefined";

    if (text !== relayed) {
      relayed = text;
      post({ kind: "changed", nonce, responseIdentifier: identifier, valid, value });
    }
  };

  /**
   * Relay `qti-interaction-changed`: the event's `detail.value` when it carries one, else the
   * PCI's `getResponse()`; `valid` when the detail carries it.
   *
   * @param event The event, fired at the `dom`.
   */
  const onChanged = (event: Event): void => {
    const detail: unknown = event instanceof CustomEvent ? event.detail : undefined;
    const fields = isObject(detail) ? detail : {};
    const given = fields["interaction"];
    const interaction = isInstance(given) ? given : instance;

    if (interaction === undefined || completed) {
      return;
    }

    const { valid } = fields;
    const named = fields["responseIdentifier"];

    relay(
      "value" in fields ? fields["value"] : interaction.getResponse(),
      isBoolean(valid) ? valid : undefined,
      isString(named) ? named : responseIdentifier,
    );
  };

  /**
   * Read the PCI's response after an input event the frame saw, once the PCI's own handlers have
   * run, and relay it when it changed.
   */
  const onInput = (): void => {
    setTimeout(() => {
      if (instance !== undefined && !completed) {
        relay(instance.getResponse(), undefined, responseIdentifier);
      }
    }, 0);
  };

  /**
   * Complete the PCI, once: `getResponse()`, then `getState()`, then `oncompleted()` when it has
   * one, and tell the island the two values.
   */
  const complete = (): void => {
    if (completed) {
      return;
    }

    completed = true;

    const response = instance?.getResponse();
    const state = instance?.getState();

    instance?.oncompleted?.();
    post({ kind: "completed", nonce, response, state });
  };

  /**
   * Give a rejection's closed cause: `rejected`, with the reason's message where it has one.
   *
   * @param reason The reason the promise was rejected with.
   * @returns The cause.
   */
  const rejectedOf = (reason: unknown): FrameFailure =>
    isObject(reason) && isString(reason["message"])
      ? { cause: "rejected", message: reason["message"] }
      : { cause: "rejected" };

  /**
   * Load the routes and run the modules, and give the answer to the island's `load`: what the
   * modules registered, or why they cannot run. It posts nothing itself: {@link answer} posts what
   * it gives, so no path of it can leave a load unanswered or answer it twice.
   *
   * @param routes The routes, absolute.
   * @param entry The entry module's id, when the PCI names one.
   * @returns The answer.
   */
  const answerOf = async (
    routes: readonly PciFrameRoute[],
    entry: string | undefined,
  ): Promise<LoadAnswer> => {
    const entryFirst = [
      ...routes.filter((route) => route.id === entry),
      ...routes.filter((route) => route.id !== entry),
    ];
    const outcome = await loadRoutes(entryFirst);

    if (outcome.kind === "failed") {
      return outcome;
    }

    const ids =
      entry === undefined
        ? routes.map((route) => route.id).filter((id) => definitions.has(id))
        : [entry];
    const unresolved = ids
      .map((id) => resolveModule(id, [], runReporting))
      .find((resolution) => resolution.kind !== "resolved");

    if (unresolved?.kind === "missing") {
      return {
        failure:
          unresolved.from === undefined
            ? { cause: "undefined-entry", module: unresolved.id }
            : { cause: "dependency", from: unresolved.from, module: unresolved.id },
        kind: "failed",
      };
    }

    const [stray] = answering.strays;

    if (stray !== undefined) {
      return { failure: stray, kind: "failed" };
    }

    return {
      kind: "registered",
      typeIdentifiers: factories.map((factory) => factory.typeIdentifier),
    };
  };

  /**
   * Answer the island's `load`, once, whatever its loading came to: what the modules registered,
   * or why they cannot run, the frame's own error among the causes, a `rejected`, so a load the
   * frame took is never left without its `registered` or its `failed` (a boot that threw while it
   * loaded posted nothing, and the island waited for ever, 2026-11-28).
   *
   * @param routes The routes, absolute.
   * @param entry The entry module's id, when the PCI names one.
   * @returns Once the island has been told.
   */
  const answer = async (
    routes: readonly PciFrameRoute[],
    entry: string | undefined,
  ): Promise<void> => {
    const [settled] = await Promise.allSettled([answerOf(routes, entry)]);
    const given: LoadAnswer =
      settled.status === "fulfilled"
        ? settled.value
        : { failure: rejectedOf(settled.reason), kind: "failed" };

    answering.answered = true;
    post(
      given.kind === "failed"
        ? { failure: given.failure, kind: "failed", nonce }
        : { kind: "registered", nonce, typeIdentifiers: given.typeIdentifiers },
    );
  };

  /**
   * Take the island's content: the `dom` with the markup and each template at its end, the
   * document's language, direction and title; then start loading.
   *
   * @param message The island's `load`.
   */
  const load = (message: Extract<PageMessage, { readonly kind: "load" }>): void => {
    if (dom !== undefined) {
      return;
    }

    const made = document.createElement("div");

    made.dataset["pciDom"] = "";
    made.innerHTML = message.markup;

    for (const content of message.templates) {
      const template = document.createElement("template");

      template.innerHTML = content;
      made.append(template);
    }

    dom = made;
    placed = message.ratio;
    document.documentElement.lang = message.lang;
    document.documentElement.dir = message.dir;
    document.title = message.title;
    wrapper.append(made);
    made.addEventListener("qti-interaction-changed", onChanged);
    void answer(message.routes, message.entry);
  };

  /**
   * Render the PCI the island chose: the bridge calls the factory's `getInstance` with the
   * island's configuration, the bridge's `onready` and `ondone`, and the island's state.
   *
   * @param message The island's choice.
   */
  const instantiate = (message: Extract<PageMessage, { readonly kind: "instantiate" }>): void => {
    if (dom === undefined || instance !== undefined) {
      return;
    }

    const configuration: GivenConfiguration = {
      ...message.configuration,
      ondone: (...[, response, state, status]) => {
        post({ kind: "done", nonce, response, state, status });
      },
      onready: (_interaction, state) => {
        post({ kind: "ready", nonce, state });
      },
    };

    ({ responseIdentifier } = message.configuration);

    const before = answering.refusals;

    answering.instantiating = true;

    const made = bridge.getInstance(message.typeIdentifier, dom, configuration, message.state);
    const refused = answering.refusals !== before;

    answering.instantiating = false;

    if (isInstance(made)) {
      instance = made;
    } else if (!refused) {
      post({
        failure: { cause: "no-instance", typeIdentifier: message.typeIdentifier },
        kind: "failed",
        nonce,
      });
    }
  };

  builtins.set(bridgeId, bridge);
  builtins.set("require", requireModule);
  Object.assign(window, { define, qtiCustomInteractionContext: bridge });

  /**
   * Report whether a value is the file an unmasked error was thrown in: an absolute URL, its
   * scheme before a colon.
   *
   * @param node The value.
   * @returns Whether it is.
   */
  const isScriptUrl = (node: unknown): node is ScriptUrl => isString(node) && node.includes(":");

  /**
   * Read an `error` event at the window as the throw it reports: its message, and the file, line
   * and column it was thrown at, where the event carries them all, as the browser's `ErrorEvent`
   * for an unmasked error does; none for a masked error, whose file is empty, or for any event a
   * script dispatched itself, a plain `Event` that carries none. The one maker of a `threw`, so the
   * frame never posts one the island refuses.
   *
   * @param event The event.
   * @returns The throw, none where the event names no file.
   */
  const thrownOf = (event: Event): ThrewFailure | undefined => {
    const fields: unknown = event;

    return isObject(fields) &&
      isScriptUrl(fields["filename"]) &&
      isNumber(fields["lineno"]) &&
      isNumber(fields["colno"]) &&
      isString(fields["message"])
      ? {
          cause: "threw",
          column: fields["colno"],
          line: fields["lineno"],
          message: fields["message"],
          url: fields["filename"],
        }
      : undefined;
  };

  /**
   * Fail the PCI, or the location whose script is running, for a script's uncaught error at the
   * window: the window's own `error` alone, as {@link thrownOf} reads it. A picture's, a medium's or
   * a script element's failure to load fires an `error` that does not bubble but that a capturing
   * listener at the window hears on its way to the element, and that is the PCI's content, never
   * the frame's failure. Listened for in capture, before any PCI code runs, so no PCI's listener at
   * the window can stop it first.
   *
   * @param event The `error` event.
   * @see https://html.spec.whatwg.org/multipage/webappapis.html#report-an-exception
   */
  const onError = (event: Event): void => {
    if (event.target !== event.currentTarget) {
      return;
    }

    const running = runningLoad();
    const thrown = thrownOf(event);

    const uncaught: FrameFailure = thrown ?? { cause: "masked" };

    if (running === undefined && answering.instantiating) {
      answering.instantiating = false;
      answering.refusals += 1;
      post({ failure: uncaught, kind: "failed", nonce });
    } else if (running === undefined) {
      strayed(uncaught);
    } else {
      running.settle({
        failure:
          thrown === undefined
            ? { cause: "masked", module: running.id, url: running.url }
            : { ...thrown, module: running.id },
        kind: "failed",
      });
    }
  };

  /**
   * Fail the PCI for a promise rejected with no handler.
   *
   * @param event The `unhandledrejection` event.
   */
  const onRejection = (event: PromiseRejectionEvent): void => {
    strayed(rejectedOf(event.reason));
  };

  /**
   * Complete the PCI as the frame's page goes for good, none where it goes into the back/forward
   * cache.
   *
   * @param event The `pagehide` event.
   */
  const onPageHide = (event: PageTransitionEvent): void => {
    if (!event.persisted) {
      complete();
    }
  };

  /**
   * The calls that add the boot's listeners to the window and the document (`listen`).
   */
  const listenings: (() => void)[] = [];

  /**
   * Add listeners to the window or the document, and keep the call, to make again where a PCI's
   * script replaces the root (`mutations`).
   *
   * @param add The call, which adds each listener as a function of the boot's own, never one it
   *   makes: a listener added again with its type, callback and capture is the one already there,
   *   so the call made again where the document still has them adds none.
   * @constraint Made again where the root is replaced: `document.open()` erases every listener of
   *   the document's, of each node's in it and of its window's, and a PCI's script that wrote its
   *   document anew so left the frame deaf to the island, the echo of a post made before it never
   *   heard, so no post after it (the adversarial review's `docWriteNow` and `docWriteLater`: the
   *   frame stood at 16 or 35 px for 644 of content in 15 of 32 runs).
   * @see https://html.spec.whatwg.org/multipage/dynamic-markup-insertion.html#document-open-steps
   * @see https://dom.spec.whatwg.org/#add-an-event-listener
   */
  const listen = (add: () => void): void => {
    add();
    listenings.push(add);
  };

  listen(() => {
    window.addEventListener("error", onError, { capture: true });
    window.addEventListener("unhandledrejection", onRejection);
    window.addEventListener("pagehide", onPageHide);

    for (const name of inputEvents) {
      document.addEventListener(name, onInput, { capture: true });
    }
  });

  /**
   * Measure the frame's resolution, its zoom times its device's pixel ratio, by halving the range
   * of `min-resolution` queries it matches, from nothing to 64 dppx, down to 1/64 dppx.
   *
   * @returns The resolution, in dots per CSS pixel, to within 1/64.
   */
  const resolution = (): number => {
    let low = 0;
    let high = 64;

    while (high - low > layoutUnit) {
      const middle = (low + high) / 2;

      if (matchMedia(`(min-resolution: ${String(middle)}dppx)`).matches) {
        low = middle;
      } else {
        high = middle;
      }
    }

    return Math.max(low, layoutUnit);
  };

  /**
   * The scale of the unit a measurement resolves, each box and each viewport to the layout unit of
   * a device pixel: 1 where the resolution, the zoom times the device's pixel ratio, is 1 or more,
   * so that unit is 1/64 of a CSS pixel or less; below 1, `1 / resolution` rounded up, the CSS
   * pixels one device pixel takes.
   *
   * @returns The scale.
   * @see https://drafts.csswg.org/mediaqueries-4/#resolution
   */
  const resolved = (): number =>
    matchMedia("(min-resolution: 1dppx)").matches ? 1 : Math.ceil(1 / resolution());

  /**
   * Measure the viewport's height, by halving the range of `min-height` queries it matches, from
   * nothing to Chrome's layout limit, 33,554,432 px, down to its layout unit, 1/64 px, the finest
   * length a media query tells apart: the greatest height it matches, less that unit, since a range
   * query matches a viewport within 1/64 px on the near side of it.
   *
   * @returns The height, in CSS pixels, to within 1/64 px below it.
   * @source Chrome 158, measured through a frame (`car-i7/probe/mq-epsilon.mjs` in the lane's
   *   directory): a viewport of 300 px matches `(min-height: 300.015625px)` and `(max-height:
   *   299.984375px)`, and `(height: Xpx)` within 1/64 px either side, on device ratios of 1, 1.25
   *   and 2.
   * @see https://drafts.csswg.org/mediaqueries-4/#height
   */
  const measured = (): number => {
    let low = 0;
    let high = layoutLimit;

    while (high - low > layoutUnit) {
      const middle = (low + high) / 2;

      if (matchMedia(`(min-height: ${String(middle)}px)`).matches) {
        low = middle;
      } else {
        high = middle;
      }
    }

    return low - layoutUnit;
  };
  /**
   * The height the frame last posted, none before its first; whether the viewport stood at that
   * height when the frame last looked, at its last observation or in a timer after its last
   * `resize`; the body's inline size at the last observation; and the echoes since the last post
   * that was no echo's (`Followed`).
   */
  const height: Followed = {
    anchor: { at: measured(), content: 0 },
    atPosted: false,
    band: undefined,
    block: 0,
    crossed: false,
    deferred: undefined,
    dropped: undefined,
    early: false,
    endured: false,
    episode: 0,
    fit: undefined,
    from: undefined,
    inline: undefined,
    judging: false,
    line: undefined,
    looked: undefined,
    looking: false,
    moved: false,
    mutated: false,
    posted: undefined,
    posts: 0,
    ratio: 1,
    read: new Map(),
    rechained: false,
    refusal: undefined,
    reread: undefined,
    scale: undefined,
    seen: new Map(),
    settled: false,
    short: undefined,
    signalled: false,
    slope: undefined,
    spent: false,
    stood: measured(),
    unseen: false,
  };

  /**
   * The least change of a post the island's pixels can show, from the island's device pixel ratio
   * `D′` (the device's ratio times any browser zoom) and the frame's resolution `r`, the zoom of
   * the frame's element times `D′`: the island lays the element out in its own pixels, the zoom `z
   * = r / D′` of them to a frame pixel, so a post that moves the element by `ceil(1 / D′)` host
   * pixels moves it by a device pixel at least; that is `ceil(ceil(1 / D′) / z)` frame pixels. It
   * does not always move the viewport, which Chrome rounds in more than one stage (COLD i7″: 1.5
   * host pixels at 1.25 × 0.75 left it where it stood), so a probe it does not move goes twice as
   * far (`probedAt`), and no echo waits for a move (`settledAt`). The frame cannot see `z` without
   * `D′`: its own `devicePixelRatio` and `resolution` carry only their product, and a step of one
   * pixel left the viewport where it stood at 23, 21, 59 and 29 of 117 stops at zooms 0.8, 0.9, 0.5
   * and 0.75 on ratios 1.25, 1.25, 2 and 1.5, and none with this step, at those and ten more pairs
   * (`car-i7/residue-a/visible.mjs`, Chrome 158 on its own device scale factor).
   *
   * @returns The step, in CSS pixels.
   */
  const step = (): number => {
    const { ratio } = height;

    return Math.ceil((Math.ceil(1 / ratio) * ratio) / resolution() - layoutUnit);
  };

  /**
   * How many posts an episode holds at most (`Followed`'s `episode`): the posts the frame makes
   * from one post it makes at rest, its last post's echo judged and no judgment under way, to the
   * next. Such a post answers something no post of the frame's made: a change of the content at a
   * standing viewport (`fixedAt`), a host's own move (`answered`), a content event (`signal`), the
   * content's rest after a band (`rested`), a move no observation reported (`moveChecked`), or the
   * boot's first observation. A change of the frame's width, its resolution or the island's ratio
   * begins an episode too, even while a post is on its way, since the line and the step it brings
   * are new (`rescaled`). Every other post is made in the judgment of an echo (`judged`,
   * `rejudged`), or while a post is on its way, and belongs to the episode under way. A chain fits
   * at most two lines through its echoes, the second only once the first's follow found the
   * content off it (`matched`, `rechained`); each line takes at most three posts, an estimate, a
   * probe or a venture, then a refit or a return, then the content's own height; its first post
   * and that post's echo come before them; and where the judgment of its last echo finds the post
   * off the content, two posts follow it (`pursued`): 2 + 3 + 3 + 2. A post past the bound is
   * refused, and the frame waits for the content's rest, which grants one episode more, judged from
   * the content at rest (`stilled`); a refusal in that episode is final.
   *
   * Ten is that sum, no count a page was fitted to. Content on one line ends within three posts,
   * its first, its echo's and the line's fixed point, as a contracting PCI does in every seed page
   * (held by a test in Chrome); only content that changes within its chain takes more. The tests
   * hold ten from both sides. Content that answers every height the frame takes is refused an
   * eleventh post and, once the content rests, a twenty-first, twenty heights in all. A block grown
   * a pixel a frame beside a heading over `100vh` takes each of its 116 posts within a pixel of its
   * stop, where a bound of nine lets them fall 13 px below it and one of seven 16 px; content grown
   * by mutations at an estimate's echo and at its refit's takes all ten, the tenth its own height,
   * 1632, which a bound of nine posts only in the episode the content's rest grants. That grant
   * makes up an episode cut short wherever the content comes to rest with the viewport at the post:
   * under a bound of four each of the 972 cases of content grown twice in its chain fits (held by a
   * test), but `50vh` over 300 px with steps from viewports of 500, 900 and 1000, under a host that
   * sets the frame a pixel past each post, stands at 652 for 702.
   *
   * The rule the frame's posts keep, and why it holds:
   *
   * - Termination: between two changes from outside, the frame posts at most twice this many times.
   *   Every post is made in `postPixels`, which counts the episode's posts and refuses one past the
   *   bound. An episode begins only at a post made at rest, or at a change of width or scale, each
   *   of which answers a change from outside wherever every answer the content gives to the frame's
   *   own move lands before that move's echo is judged: a page's `resize` listener, its
   *   `ResizeObserver`, a timer it sets at the move and an animation frame's write all land in the
   *   renderings the island waits through before it settles a post, and the two the frame looks
   *   through after (`look`), so each is part of the echo it answers, never a change after it. The
   *   content's rest after a refusal grants one episode more (`stilled`), and a refusal in that
   *   episode is final until a post made at rest, a change of width or scale, or a change seen
   *   while a post was on its way with the viewport still where it stood, which answers no move of
   *   the frame's (`waited`). Content that answers every height the frame takes, a feedback no line
   *   ends, stands where that final refusal leaves it, short of the content by the last answer.
   * - Liveness: where a judgment posts nothing and the viewport stands within a step of the post, the
   *   frame posts again while the content stands a step or more past the post, or a step or more
   *   below it, unless the content's own extents show that no height fits it (`pursued`); and where
   *   the bound refuses a post, the content's rest judges the post again, so content that has come
   *   to rest is followed in the episode that rest grants (`stilled`). A change of the content's
   *   own that lands after a post has moved the viewport and before that post's echo is judged is
   *   taken as the move's answer; content that changes so through both episodes stands where the
   *   final refusal leaves it.
   * - Feedback is read from observed extents alone: two echoes at two viewports give the content's
   *   slope in the viewport's height (`slopeOf`); a slope of 1 or more is content no height fits
   *   only once a probe a quantum below the stop has gone back to the stop, noting the stop and its
   *   content as the line, and a later echo lies on that line (`probedAt`, `pursued`), since a
   *   slope read through a change of its own is no line; a slope of −1 or less is a query that
   *   flips at the post, unless a change the frame marked came between its echoes (`fitted`); and
   *   content below the frame whose slope is below 0, or that grows at least as fast as the
   *   viewport, is cut off or followed down by any lower post.
   *
   * @constraint What is left: an answer that lands after the echo is judged, a `resize`
   *   listener's write debounced past the island's settle and the frame's looks, or an animation
   *   on a viewport length that ends later, is a change from outside to this rule, so content that
   *   answers so begins an episode at each of its answers; and a scroll bar that comes and goes
   *   with the frame's own height changes the body's width, which this rule takes as a change from
   *   outside too. In 16 runs each, at zooms of 0.5, 1, 1.35 and 2 on device ratios of 1 and 1.25,
   *   in the island's page and a host's own (the adversarial review's pages, Chrome 158): a block a
   *   `resize` listener sets to the viewport plus 50 px, at most 1500 px, 600 ms after the last
   *   move fits in 1 of 32 runs of two such pages, since its answers read a slope of 1 and the frame
   *   stops at content no height fits, unable to tell a cap the viewport has not reached from none;
   *   80 px added in an animation frame at each of the first 12 moves fits in 13 of 16, its answers
   *   landing in the echoes they answer; 60 px added 30 ms after each of the first 20 fits in 1 of
   *   16, since a probe of a pixel or two reads a slope of 60 and its return spends a post too, and
   *   12 of the other 15 end near 413 for 884 to 1545; and a block at 0.97 times the viewport, in
   *   media queries 30 px apart, fits in 10 of 16.
   * @constraint Ended by a count of follows that each change a mutation marked renewed, a chain
   *   beside a `resize` listener that sets a block to 1.5 times the viewport, or to the viewport
   *   plus 50 px in an animation frame, took the listener's write at each post for such a change
   *   and followed the content again, 5 to 46 posts in 32 runs, up to 3039 px for 4604 (the
   *   adversarial review's `owedVhTimes15` and `owedVhPlus50Raf`, Chrome 158). Under this bound,
   *   in 256 runs at zooms of 0.5, 1, 1.35 and 2 on device ratios of 1 and 1.25, its first post,
   *   its echo's, a probe and the return end 244, and the other 12, each at a zoom of 1 on a ratio
   *   of 1.25, take 5 to 14 posts, the block at the viewport plus 50 px up to 446 px for 541 and
   *   the block at 1.5 times the viewport up to 9736 px for 14649.
   */
  const episodePosts = 10;

  /**
   * Post a height, and note it as the last posted, its settling to come and no signal, change or
   * band since (`Band`): a height less than the step from the last post (`step`) is no post the
   * island's pixels can be sure to show, so a rise is posted as the step, which the content fits,
   * and a fall as the last post again, whose frame the content still fits; and no post is above the
   * content last observed plus the viewport as measured now. Every post of the frame's is made
   * here, so no branch posts above that bound, and none past an episode's (`episodePosts`): a post
   * made at rest begins an episode, and a post past its bound is refused, which stops the fit.
   *
   * @param pixels The height, in CSS pixels.
   * @constraint A bound taken only where an estimate was posted let other posts past it: a host
   *   that tweened the frame's height by script saw posts 9015 px above the content plus the
   *   viewport, and one with a CSS transition on it 117 px (RED i7″).
   */
  const postPixels = (pixels: number): void => {
    const { block, posted } = height;

    if (!height.judging && (posted === undefined || height.atPosted)) {
      height.episode = 0;
      height.refusal = undefined;
    }

    if (height.episode >= episodePosts) {
      height.fit = { stage: "stopped" };

      if (height.refusal === undefined) {
        height.refusal = "waiting";
        stilled();
      } else if (height.refusal === "granted") {
        height.refusal = "final";
      }

      return;
    }

    height.episode += 1;

    const least = step();
    const sure =
      posted === undefined || Math.abs(pixels - posted) >= least
        ? pixels
        : posted + (pixels > posted ? least : 0);
    const clamped = Math.min(sure, Math.ceil(block + measured()));

    height.posted = clamped;
    height.posts += 1;
    height.band = undefined;
    height.signalled = false;
    height.crossed = false;
    height.atPosted = false;
    height.early = false;
    height.endured = false;
    height.from = undefined;
    height.looked = undefined;
    height.moved = false;
    height.mutated = false;
    height.settled = false;
    height.short = undefined;
    height.read.clear();
    height.reread = undefined;
    height.seen.clear();
    post({ kind: "height", nonce, pixels: clamped });
  };

  /**
   * The CSS transitions running in the document that can move a box, their property not one that
   * only paints (`paintOnly`): their frames change the body's box each frame, and one on a
   * viewport length restarts at each post, since a post moves the viewport. An animation that is
   * no transition is not among them: an infinite one would never end to be judged at.
   *
   * @returns The transitions.
   */
  const transitions = (): readonly Animation[] =>
    document
      .getAnimations()
      .filter(
        (animation) =>
          "transitionProperty" in animation &&
          animation.playState === "running" &&
          !paintOnly.has(String(animation.transitionProperty)),
      );

  /**
   * Note whether a mutation of the document, or a content event (`eventMoved`), moved the content
   * at the viewport the frame last read it at (`anchor`): the content's extent as the last
   * observation found it, or as the frame's own `resize` listener read it, which runs before any
   * listener of the page's, so the content each viewport the host moves the frame to brings is read
   * before any script answers the move. The extent a step or more off there is a change the
   * mutation made, which a host's move landing with it cannot hide (`fixedAt`). A mutation at any
   * other viewport marks nothing: the frame has not read the content there. A mutation that moves
   * no layout, a digit that ticks, marks nothing; nor does one made while a transition runs, which
   * moves the content itself from what the frame read, and whose end is observed. A change it
   * marks begins a move's check (`moveChecked`), and tells a host's move that lands with it from
   * the host's alone (`fixedAt`); it decides no echo.
   *
   * @returns Whether this mutation or event moved the content so.
   * @constraint Marked at every mutation, a resize listener writing an attribute beside RED's
   *   staircase under a host tweening in steps took each pause's move for a change, and the
   *   staircase settled at 616 for 814 in 3 runs of 3, a ticking digit at 634 for 832 in 2 of 3,
   *   where af8d4d08 and I6 fit (RED i10r6's B13, M1 and M4).
   * @constraint Judged against the kept line where the viewport stands at the mutation, a digit
   *   ticking as the step tween carried the viewport across the staircase's 600 px threshold read
   *   the content off that line, the host's move and no change: the staircase stood at 634 for 832
   *   in 2 runs of 9, and under a host adding 0 to 2 px every 250 ms in 3 of 8 (RED i10r7's B13
   *   remainder; 0 of 9 and 1 of 9 judged at the observation's viewport, Chrome 158).
   * @constraint Read only at observations, the content a host's move brings stood unread until the
   *   next one, so 300 px added in the move's `resize` task or its animation frame marked nothing,
   *   the move took it as its own, and 400 px stood at about 430 for 716 under a host drifting the
   *   frame, in 11 runs of 11, and in about half under the 250 ms ticker (RED i10r8's B14, X1 and
   *   X2; I6 fits them).
   */
  const markedChange = (): boolean => {
    const { anchor } = height;
    const moved =
      transitions().length === 0 &&
      measured() === anchor.at &&
      Math.abs(extent() - anchor.content) >= step();

    height.mutated ||= moved;

    return moved;
  };

  /**
   * Note a mutation of the document, a content signal that comes before the observation of the
   * layout it changes, in the microtask after the script that mutated: it posts no dropped echo,
   * since the change it signals is observed itself, after it; it only marks that a signal came
   * since the last post, so a drop that observation makes is posted at once (`held`). A mutation
   * that posted a dropped echo posted a stale one: under a change made every 400 ms beside two
   * full-height panels, each toggle's mutation posted the panels' overflow, the frame doubling at
   * each, to Chrome's 33,554,432 px limit in 9 s (COLD i6).
   */
  const noted = (): void => {
    height.signalled = true;
  };

  /**
   * Take a content event, an element's `load` or `error`, a transition's or an animation's end, or
   * a font face loaded, each of which comes after the observation of the layout it reports, and
   * note it: where the frame dropped an echo that may hold a change of its own, post that echo's
   * height, once until the next post that is no echo's, its echo checked against the kept slope
   * where one is kept and the chain did not start off it (`postHeight`). A signal decides no echo:
   * a PCI that writes the document every frame would leave none.
   */
  const signal = (): void => {
    noted();

    const { dropped, rechained, slope } = height;

    if (dropped === undefined) {
      return;
    }

    height.dropped = undefined;
    height.spent = true;
    height.fit =
      slope === undefined || rechained
        ? { stage: "stopped" }
        : { sample: dropped, slope, stage: "followed" };
    postPixels(Math.ceil(dropped.content));
  };

  /**
   * Take a content event that can bring content of its own, a picture's or a medium's load or
   * failure, an animation's end or a font face loaded, as a signal (`signal`); and check, in a task
   * after its rendering, for a move of the content that no observation reports (`eventMoved`); and
   * count it, so the rest a refused post waits for comes a rendering after it at the soonest
   * (`stilled`). A transition's end brings none: the frame waits for the transitions running before
   * it judges a box (`transitions`), so its end is a motion's rest, no change between two echoes.
   */
  const brought = (): void => {
    moves.events += 1;
    signal();
    eventMoved();
  };

  /**
   * The document's font faces the frame has taken a signal from, each once.
   */
  const watchedFaces = new WeakSet<FontFace>();

  /**
   * Signal once a font face's load has settled, loaded or failed.
   *
   * @param face The face.
   */
  const loadOf = async (face: FontFace): Promise<void> => {
    await Promise.allSettled([face.loaded]);
    brought();
  };

  /**
   * Take each font face of the document's as a content event at its load, once: its `loaded`
   * promise settling, loaded or failed, signals (`signal`); a face loaded before the frame saw it
   * signals at once, which costs at most the post of a drop the frame holds. Looked for at each
   * observation of the body's box, the first at the boot: a face that joins and loads between
   * two observations joined with a mutation of the document, which marks the next drop held
   * (`held`) unless a post comes between.
   *
   * @constraint A face's swap is a reflow the body's `ResizeObserver` observes, but it can land in
   *   the very rendering the frame takes as a post's echo, which is dropped like a picture's, and
   *   only a content signal posts a dropped echo (`signal`). Safari fires no `FontFaceSet` event,
   *   neither `loading` nor `loadingdone`, before 26.2 (WebKit bug 304091; compat data marks them
   *   partial), so a frame that signalled at `loadingdone` kept a stale height beside a late web font
   *   there. A face's `loaded` settles in both engines of the floor, Chrome 131 and Safari 18.1,
   *   before the swap's observation or after it alike: one before marks the drop that observation
   *   makes as held (`held`), one after posts it.
   * @see https://drafts.csswg.org/css-font-loading/#dom-fontface-loaded
   * @see https://bugs.webkit.org/show_bug.cgi?id=304091
   */
  const watchFaces = (): void => {
    for (const face of document.fonts) {
      if (!watchedFaces.has(face)) {
        watchedFaces.add(face);
        void loadOf(face);
      }
    }
  };

  /**
   * The slope of the line through two echoes: how much the content grows for each pixel of the
   * viewport's height, the viewports as measured; exactly 1 where the content grew as much as the
   * viewport moved to within what the four measurements resolve, each box and each viewport to its
   * unit, the layout unit of a device pixel, 1/64 of a CSS pixel or less where the resolution is 1
   * or more and 1/64 of the quantum or less below it (`quantum`).
   *
   * @param from The earlier echo.
   * @param to The later echo.
   * @returns The slope.
   * @constraint Content that grows as fast as the viewport, `V + c`, has a slope of 1, no fixed
   *   point; one a hair below 1 has a fixed point beyond any height, which the bound posts, content
   *   plus viewport, and each such post's chain posts it again. At a zoom the posts' viewports lie
   *   up to half a host pixel off the posts, and the viewports measured to 1/64 px: a heading over
   *   a 100vh block from a viewport of 120 at a zoom of 1.25 read 0.998 from the posts, and 0.9998
   *   from the viewports measured, and grew to 16,653,994 px in 10 s of a toggle every 400 ms
   *   (`car-i7/probe/` in the lane's directory). A slope is 1 or not to within what it resolves.
   */
  const slopeOf = (from: Echoed, to: Echoed): number => {
    const grown = to.content - from.content;
    const moved = to.at - from.at;

    return Math.abs(grown - moved) <= 4 * layoutUnit * resolved() ? 1 : grown / moved;
  };

  /**
   * The fixed point of the line of a slope through an echo, `c / (1 − a)`, where the slope `a`
   * lies between 0 and 1 and the point is above 0; none otherwise.
   *
   * @param slope The line's slope.
   * @param through An echo the line passes through.
   * @returns The fixed point, in CSS pixels, unrounded.
   */
  const fixedPoint = (slope: number, through: Echoed): number | undefined => {
    const fixed = (through.content - slope * through.at) / (1 - slope);

    return slope > 0 && slope < 1 && fixed > 0 ? fixed : undefined;
  };

  /**
   * Post a dropped echo at once where a content signal has come since the last post: a PCI's own
   * drawing signals before the observation it lands in, and raises none after (`postHeight`).
   */
  const held = (): void => {
    if (height.signalled) {
      signal();
    }
  };

  /**
   * Post a height that starts a chain of echoes: no fit yet, no drop, no signal spent, no line a
   * probe found (`probedAt`).
   *
   * @param pixels The height, in CSS pixels.
   * @param off Whether the chain starts because a post's echo was off the kept slope; such a
   *   chain's signalled drop is not checked against a slope again, so a content no line describes
   *   starts at most one chain more for each change.
   */
  const chained = (pixels: number, off: boolean): void => {
    height.dropped = undefined;
    height.fit = undefined;
    height.line = undefined;
    height.rechained = off;
    height.spent = false;
    postPixels(pixels);
  };

  /**
   * At the echo of the first echo's post, fit the line through the two, and keep its slope: post
   * its fixed point where the content contracts, or, with the content a step or more off the
   * viewport, shrinks as the viewport grows more slowly than the viewport does, a slope between −1
   * and 0, whose line meets the viewport's once, unless a change came while the post was on its
   * way; where the slope is 1 or more and the content still overflows, probe one step below the
   * stop (`probedAt`), since two echoes far apart are no line where a step of the content lies
   * between them; or drop the echo, kept for a signal, unless its content stands at its post. A
   * slope read through a change of the document's between the two echoes is fitted all the same:
   * where it is 1 or more the probe's echo and the stop's give the content's own line; where it is
   * −1 or less and the change moved the content while the post was on its way (`markedChange`), no
   * flip's, the frame keeps no such slope, which no later echo would check, and starts a chain from
   * the content there, as a probe's echo off its line does (`probedAt`); and otherwise the
   * estimate's echo checks it (`checked`).
   *
   * @param first The first echo.
   * @param sample This echo.
   * @constraint With no fixed point for a slope below 0, content that shrinks as the frame grows,
   *   `calc(900px − 50vh)` and 20 px, stopped at the chain's second post, 506 for 683, the child
   *   scrolling inside the PCI, on main, I6 and I10 alike (COLD i10's RT0n). A slope of −1 or less
   *   is a step's, as a query that flips at the posted height reads (877 and 477), whose line
   *   meets no height the content keeps: estimated, the flip stopped 400 px short where it had
   *   stood 400 px tall, so it is dropped as before.
   * @constraint Two echoes that straddle a step of the content read its rise as the viewport's:
   *   50vh over 300 px with 60 px more from a viewport of 500 read 391 and 512 as a slope of
   *   exactly 1 where the host set the frame a pixel off each post, and the frame stood at 512 for
   *   632 for good, content no height fits as it read it (RED's F19 under rafjitter, Chrome 158: 5
   *   runs of 28 on I10L, 2 of 25 on I10R; I6 fits it). A probe one step below the stop reads the
   *   content's growth there, half the viewport's, and the chain goes on to 952.
   * @constraint Dropped, an echo at its post was posted again at the next signal, which content
   *   toggling there through more looks than the frame waits (`look`) gave, and the toggle's rest
   *   landed in that post's echo, judged at the same viewport, a stop: the frame stood at 752 for
   *   144 (`heldAt`).
   * @constraint Two echoes with a change of the document's between them that moved the content
   *   (`markedChange`) are no line: a block grown from 300 to 470 px at the frame's first `resize`
   *   and to 800 a few renderings on, the second growth landing while the frame looked at the
   *   chain's second post, read a slope of 1.94 (the adversarial review's `bandK3Dr`, Chrome 158).
   *   Its probe's echo reads the content off that line, so the frame keeps no such slope and
   *   starts a chain from the content there (`probedAt`).
   * @constraint Dropped as a flip's, a slope of −1 or less read through a block appended while a
   *   post down was on its way left the content's echo to a check that ends at such a slope
   *   (`pursued`): six blocks of 37 to 89 px appended 90 ms apart beside a `50vh` block read
   *   (809, 800.5) and (801, 836.5) as a slope of −4.5 and stood at 837 for 847 for good, or at
   *   840 for 848, in 3 runs of 204 (Chrome 158). Chained from the content, they fit in 160 runs of
   *   160 (held by a test).
   */
  const fitted = (first: Echoed, sample: Echoed): void => {
    if (Math.abs(sample.at - first.at) <= 2 * layoutUnit * resolved()) {
      height.fit = { stage: "stopped" };

      return;
    }

    const slope = slopeOf(first, sample);
    const fixed = fixedPoint(slope, sample);

    height.slope = slope;

    if (fixed !== undefined) {
      height.fit = { sample, stage: "estimated" };
      postPixels(Math.ceil(fixed));

      return;
    }

    if (
      slope > -1 &&
      slope < 0 &&
      Math.abs(sample.content - sample.at) >= step() &&
      !height.signalled
    ) {
      height.fit = {
        back: Math.max(first.viewport, sample.viewport),
        sample,
        slope,
        stage: "ventured",
      };
      postPixels(Math.ceil((sample.content - slope * sample.at) / (1 - slope)));

      return;
    }

    if (slope >= 1 && sample.content > sample.at + layoutUnit) {
      height.fit = { chain: true, reach: step(), sample, slope, stage: "probed" };
      postPixels(sample.viewport - step());

      return;
    }

    if (Math.ceil(sample.content) === sample.viewport) {
      return;
    }

    if (slope <= -1 && height.mutated) {
      height.slope = undefined;
      chained(Math.ceil(sample.content), false);

      return;
    }

    height.dropped = sample;
    held();
  };

  /**
   * At the echo of the fixed point of a line along which the content shrinks as the viewport
   * grows, check that the content lies on that line there: then stop, the fixed point fitting.
   * Where it does not, the content changed, or the two echoes were no line, a step's, as a query
   * that flips at the posted height gives: where the line through the estimate's sample and this
   * echo contracts to a fixed point above the higher of the two posts, post that, a refit its echo
   * checks (`checked`); otherwise go back to the higher of the two posts, where the content stood
   * shown, and stop.
   *
   * @param fit The fixed point posted, the line's slope and the post to go back to.
   * @param sample This echo.
   * @constraint Estimated and refitted as a line, a flip read through two echoes that a host's own
   *   tenth spread apart, a slope between −1 and 0, stopped 351 px short where it had stood 489 px
   *   tall (RED's flip animated by script under a host adding a tenth, 536 for 887).
   */
  const venturedAt = (
    fit: { readonly back: number; readonly sample: Echoed; readonly slope: number },
    sample: Echoed,
  ): void => {
    const along = fit.sample.content + fit.slope * (sample.at - fit.sample.at);

    if (Math.abs(sample.content - along) <= 1) {
      height.fit = { stage: "stopped" };

      return;
    }

    const refit = fixedPoint(slopeOf(fit.sample, sample), sample);

    if (refit !== undefined && Math.ceil(refit) > fit.back) {
      height.fit = { sample, stage: "refitted" };
      postPixels(Math.ceil(refit));

      return;
    }

    height.fit = { stage: "stopped" };
    postPixels(fit.back);
  };

  /**
   * At the echo of an estimate, check it: where the content's own height is the one posted, so no
   * post shows it better, or the viewport did not move from the estimate's sample, a host holding
   * the frame, stop; where not, refit once, through the echo the estimate came from and this one,
   * keeping that slope, and post that fixed point, or the content's own height where the line has
   * none or the refit did not fit either; that post's echo is checked against the kept slope as a
   * followed change's is, so a change that came with this echo is fitted from its own two samples.
   *
   * @param fit The fit, an estimate or a refit posted.
   * @param sample This echo.
   * @param pixels This echo's content, rounded up.
   */
  const checked = (
    fit: { readonly sample: Echoed; readonly stage: "estimated" | "refitted" },
    sample: Echoed,
    pixels: number,
  ): void => {
    if (
      pixels === sample.viewport ||
      Math.abs(sample.at - fit.sample.at) <= 2 * layoutUnit * resolved()
    ) {
      height.fit = { stage: "stopped" };

      return;
    }

    const slope = fit.stage === "estimated" ? slopeOf(fit.sample, sample) : undefined;
    const fixed = slope === undefined ? undefined : fixedPoint(slope, sample);
    const kept = slope ?? height.slope;

    height.slope = kept;

    if (fixed !== undefined) {
      height.fit = { sample, stage: "refitted" };
      postPixels(Math.ceil(fixed));

      return;
    }

    height.fit =
      kept === undefined || height.rechained
        ? { stage: "stopped" }
        : { sample, slope: kept, stage: "followed" };
    postPixels(pixels);
  };

  /**
   * At the echo of a post that followed a change by the kept slope, a change at a fixed viewport
   * or a dropped echo a signal posted, check that the content grew with the viewport as the slope
   * says, to within the pixel a post rounds to: then stop; or, where it did not, its content is no
   * longer that line, and the change's sample and this echo, both past the change, give the line it
   * is: fit it, once for the change, as the first two echoes are fitted (RED i6: a picture laid out
   * between the two echoes of `50vh` content skews the slope, and its `load` posted a height whose
   * echo was dropped, the frame left 34 to 50 px short in 13 trials of 24).
   *
   * @param fit The fit, the change followed.
   * @param sample This echo.
   */
  const matched = (
    fit: { readonly sample: Echoed; readonly slope: number },
    sample: Echoed,
  ): void => {
    const expected = fit.sample.content + fit.slope * (sample.at - fit.sample.at);

    if (Math.abs(sample.content - expected) < 1) {
      height.fit = { stage: "stopped" };

      return;
    }

    height.fit = { stage: "stopped" };
    height.rechained = true;
    height.spent = false;
    fitted(fit.sample, sample);
  };

  /**
   * Follow a change of the content at a fixed viewport, the frame's width as it was, by the slope
   * its last line measured, starting no chain: where the content contracts, post the fixed point
   * of the line of that slope through the content now, which its echo checks as an estimate's;
   * where it grows at least as fast as the viewport and still overflows the frame, post one
   * quantum below the stop, whose echo tells whether that slope still holds (`probed`); where the
   * last post was the content's own height, post that post plus the change, which its echo checks
   * against the slope. Otherwise, where that height is none, the post was not the content's, or
   * content that grew with the viewport now fits within it, the content is no longer that line:
   * forget the slope and start a chain.
   *
   * @param slope The kept slope.
   * @param sample The content now, at the viewport it stands in.
   * @param before The content at the last observation, unrounded.
   * @param pixels The content now, rounded up.
   * @constraint A following step starts only from a post that was the content's own height, since
   *   it adds the change to the post: after the flip the frame stands short, 477 for 877, its kept
   *   slope −1, and a change followed from there landed below content that no longer depends on
   *   the viewport, for good (RED i7: the flip's `.x` removed and its block set to 385 px gave a
   *   1 px frame for 401). The viewport the frame stands in does not tell it: a host's
   *   `min-height: 700px` beside `calc(900px − 50vh)` holds the frame above its post, 533, so a
   *   frame judged to fit by its viewport followed each 20 px from that post, 553 for 586, posting
   *   below its content at every change.
   * @constraint One viewport cannot tell content of slope 1 or more beside a change, which no
   *   height fits, from content whose slope the change itself changed: a full-height splash
   *   replaced by 1500 px of the task stayed at 182 for 1516, for good (COLD i7's SC2). So the
   *   frame takes a second sample one quantum below its stop, the least height whose viewport is
   *   another: a whole pixel, or, where a zoom below 1 lets two posts share a viewport, the pixels
   *   one host pixel takes (`quantum`). Where its echo shows the kept line, the frame goes back to
   *   its stop, two posts and a move of one quantum; where not, a chain starts there, under the
   *   chain's own bound.
   */
  const changed = (slope: number, sample: Echoed, before: number, pixels: number): void => {
    const fixed = fixedPoint(slope, sample);
    const followed = Math.ceil(sample.viewport + sample.content - before);
    const fit = Math.ceil(before) === sample.viewport;

    height.dropped = undefined;
    height.rechained = false;
    height.spent = false;

    if (fixed !== undefined) {
      height.fit = { sample, stage: "estimated" };
      postPixels(Math.ceil(fixed));

      return;
    }

    if (slope >= 1 && sample.content > sample.at + layoutUnit) {
      height.fit = { chain: false, reach: step(), sample, slope, stage: "probed" };
      postPixels(sample.viewport - step());

      return;
    }

    if (slope > -1 && slope < 0 && fit && followed > 0) {
      height.fit = { back: followed, sample, slope, stage: "ventured" };
      postPixels(Math.ceil((sample.content - slope * sample.at) / (1 - slope)));

      return;
    }

    if (slope < 1 && fit && followed > 0) {
      height.fit = { sample, slope, stage: "followed" };
      postPixels(followed);

      return;
    }

    height.slope = undefined;
    chained(pixels, false);
  };

  /**
   * At the echo of a probe one quantum below the stop, take the line of the content through the
   * stop and the probe, both past the change, the viewports measured: where it still grows at least
   * as fast as the viewport, the kept slope holding or a new one the change set, and the content
   * still overflows the probe, no height fits it, as a chain's own stop rule finds, so go back to
   * the stop, keeping that slope; otherwise the change made content some height fits, so forget the
   * slope and start a chain from the content there, under a chain's own bound. Each is judged to
   * within what the four measurements resolve, each box and each viewport to its unit, the layout
   * unit of a device pixel, which is 1/64 of a CSS pixel or less where the resolution is 1 or more,
   * and 1/64 of `resolved` or less below it. The two samples are no line where a change came
   * between the probe's post and its echo, a mutation or a content event (`signalled`) or an
   * observation that waited for the echo (`crossed`): then the frame goes back to its stop, keeping
   * the slope. Where the viewport did not move, the pipeline from the island's pixels to the
   * frame's swallowed the probe, or a host holds the frame: the frame probes again twice as far
   * below its stop, until the probe would reach the top of the frame, and then goes back. Where the
   * island settled the probe with its element not yet moved (`settledAt`'s `moved`), a host's tween
   * has still to take it there: nothing is judged, and the tween's rest at the probe judges it
   * (`rejudged`); only a probe that moved the element and left the viewport where it stood was
   * swallowed. Where it moved up, against the probe, a host's own move landed in the probe's echo,
   * and the two samples are no line either: the frame goes back to its stop, keeping the slope (RED
   * i7‴'s step-tween host: a line read through a viewport its tween carried 4 px up started a chain
   * from content of slope 1, and P1 ran to 3112 px).
   *
   * A chain's probe (`fitted`) that a signal spoiled, its content off the chain's line by a step
   * or more, goes back to its stop and judges the line through the probe and the stop afresh
   * (`fitted`), where one that stays on the line goes back to the stop and stops there. A probe
   * that goes back to its stop notes the stop and its content as the line its later echoes are
   * checked against (`Followed`'s `line`), whether its echo read that line or a change spoiled it:
   * an echo that lies on it confirms that no height fits the content (`pursued`).
   *
   * @param fit The probe.
   * @param sample This echo.
   * @param pixels This echo's content, rounded up.
   * @constraint A chain's probe keeps the slope its chain measured: kept at 1, two full-height
   *   panels under a host tweening each post in steps read their own `2V` off that line at each
   *   return and probed again, 31 posts. And a transition's end in the probe's flight left the
   *   echo spoiled where the content's step had made the chain's slope: gone back to its stop with
   *   that slope, 50vh over 300 px with 200 px a min-height of 500 brings in by a transition stood
   *   at 512 for 832 (TR3), where judged afresh from the probe and the stop it reaches 1032.
   * @constraint A chain started at every change whose probe found the kept slope gone re-added the
   *   overflow of content whose slope the change itself sets: COLD i6's P6, two panels whose
   *   height is `2V` or `2.5V` in turn, grew from 1248 to 491,536,476 px in ten changes, three posts
   *   a change, and P2 and P11 alike. A line of slope 1 or more through the stop and the probe has
   *   no height that fits, so the frame goes back to its stop, two posts a change.
   * @constraint No move of the frame element is sure to move its viewport: at a device ratio of 1.25
   *   and a zoom of 0.75 a probe moved the element by 1.5 host pixels and the viewport stayed at
   *   184.536, Chrome rounding in more than one stage, and a frame that waited for the move stood
   *   at 184 for 1517 for good (COLD i7″, SC2). The doubling ends: it stops at the frame's top.
   * @constraint A change landing in the probe's own echo made the two samples read a slope below 1,
   *   and the chain started from the overflowing content's own height re-added the overflow at
   *   each: two panels with 20 px toggled every frame reached 172,344 px in 2 s, and a block
   *   growing a pixel a frame beside a heading over `100vh` 7928 for 8136 (COLD i7′, RT3 and RT1).
   */
  const probedAt = (
    fit: {
      readonly chain: boolean;
      readonly reach: number;
      readonly sample: Echoed;
      readonly slope: number;
    },
    sample: Echoed,
    pixels: number,
  ): void => {
    const unit = layoutUnit * resolved();
    const moved = fit.sample.at - sample.at;
    const grown = fit.sample.content - sample.content;
    const clean = !height.crossed && !height.signalled;
    const line = clean && moved > 2 * unit;
    const deeper = 2 * fit.reach;

    if (clean && Math.abs(moved) <= 2 * unit && !height.moved) {
      return;
    }

    if (clean && Math.abs(moved) <= 2 * unit && deeper < fit.sample.viewport) {
      height.fit = { ...fit, reach: deeper, stage: "probed" };
      postPixels(fit.sample.viewport - deeper);

      return;
    }

    const along = fit.sample.content + fit.slope * (sample.at - fit.sample.at);

    if (fit.chain && !line && Math.abs(sample.content - along) >= step()) {
      height.fit = { sample, stage: "sampled" };
      postPixels(fit.sample.viewport);

      return;
    }

    if (
      !line ||
      (grown / moved >= 1 - (4 * unit) / moved && sample.content > sample.at + layoutUnit)
    ) {
      const kept = line ? Math.max(grown / moved, 1) : fit.slope;

      height.slope = kept;
      height.line = { at: fit.sample.at, content: fit.sample.content };
      height.fit = { sample: fit.sample, slope: kept, stage: "returned" };
      postPixels(fit.sample.viewport);

      return;
    }

    height.slope = undefined;
    chained(pixels, false);
  };

  /**
   * At the echo of the stop a probe went back to, check the content against the line kept through
   * the stop: where it lies on it, stop, the line the probe noted (`probedAt`) confirmed
   * (`pursued`); where it does not, the content changed while the probe was on its way or since,
   * and that change, seen only now, is followed as a change at a fixed viewport is (`changed`).
   *
   * @param fit The stop gone back to, its sample and the kept slope.
   * @param sample This echo.
   * @param pixels This echo's content, rounded up.
   * @constraint A stop gone back to whose echo was spent took no change: `50vh` over 300 px beside
   *   a block growing a pixel every frame for 2 s ended 110 px short once the growth stopped, the
   *   last frames' growth landing in a probe's echo and the stop's after it (COLD i7″, RT5).
   */
  const returnedAt = (
    fit: { readonly sample: Echoed; readonly slope: number },
    sample: Echoed,
    pixels: number,
  ): void => {
    const along = fit.sample.content + fit.slope * (sample.at - fit.sample.at);

    height.fit = { stage: "stopped" };

    if (Math.abs(sample.content - along) >= 1) {
      changed(fit.slope, sample, along, pixels);
    }
  };

  /**
   * Take an echo the looks that took it found still changing where the chain has no line yet, its
   * first echo or its second (`echoOf`), or the echo of the most they found, posted for it: stop
   * where the content, at rest or still changing, stands within a step below the post (`step`),
   * the frame holding content still changing there (`banded`); otherwise post the most again where
   * it still changes, or the content's own height where it rests, an echo sampled as a chain's
   * first is (`echoOf`). The most is no sample of a line: content that never rested there gives a
   * line through it no slope it keeps. Two mosts in a row, the content changing at both, tell one
   * thing all the same: where the second grew at least as fast as the viewport from the first and
   * still overflows, no height fits it, as a chain's second echo of slope 1 or more tells
   * (`fitted`), so the frame posts nothing, keeps that slope and holds the content at the most
   * (`banded`); its rest, below that or at it, is a change at a fixed viewport (`rested`), followed
   * by the slope (`changed`), and the looks at that change's echo take it only once the content
   * rests (`look`).
   *
   * @param sample This echo.
   * @param pixels This echo's content, rounded up: where the looks that took it found the content
   *   still changing, the most they found.
   * @param last The echo whose most the frame last posted, none where its last post was no most.
   * @param restless Whether the looks did (`look`).
   * @constraint Taken as a chain's first echo, the most of content toggling between 144 and 752 px
   *   was the first sample of a line, and the toggle's rest at 144 was lost: judged after the
   *   toggle came to rest, the line through the two read the step as a slope near −1 and dropped
   *   the echo for a signal that did not come, or, with no observation after the post, took
   *   nothing; judged while it still toggled, a slope of 0 dropped an echo at its post, whose post
   *   again at a later signal let the rest land in an echo judged at the same viewport, a stop. The
   *   frame stood at 752 for 144 for good (the adversarial review's `rafToggleEndSmall`, 8 runs of
   *   8, and `cssAnimHeight`, 5 of 8, Chrome 158).
   * @constraint Taken as a chain's second echo, the most of content toggling between 144 and 744 px
   *   every frame, whose toggle began before the chain's second post settled, read with the first a
   *   slope of 4.35, and the frame probed and went back to its stop, 154 for 745 (the adversarial
   *   review's `rafToggleEndBig` at a zoom of 1.35, 8 runs of 10, Chrome 158).
   * @constraint Posted again at each echo, the most of two full-height panels beside 600 px shown
   *   and hidden every frame from their first rendering for 2 s doubled at each post, to 23,296 px,
   *   where a frame that follows every settled height stood at 1851 at most (Chrome 158).
   */
  const heldAt = (
    sample: Echoed,
    pixels: number,
    last: Echoed | undefined,
    restless: boolean,
  ): void => {
    const { viewport } = sample;

    if (pixels <= viewport && viewport - pixels < step()) {
      height.fit = { stage: "stopped" };

      return;
    }

    const slope =
      restless && last !== undefined && Math.abs(sample.at - last.at) > 2 * layoutUnit * resolved()
        ? slopeOf(last, sample)
        : 0;

    if (slope >= 1 && sample.content > sample.at + layoutUnit) {
      height.slope = slope;
      height.fit = { stage: "stopped" };

      return;
    }

    height.fit = restless ? { sample, stage: "held" } : { sample, stage: "sampled" };
    postPixels(pixels);
  };

  /**
   * Take an echo that checks a post: an estimate's or a refit's (`checked`), a followed change's
   * (`matched`), a probe's (`probedAt`), the stop's a probe went back to (`returnedAt`), or the
   * most of content that kept changing (`heldAt`).
   *
   * @param fit The fit, a post to check.
   * @param sample This echo.
   * @param pixels This echo's content, rounded up.
   * @param restless Whether the looks that took this echo found the content still changing, its
   *   content the most they found (`look`).
   */
  const verified = (
    fit: Exclude<Fit, { readonly stage: "sampled" | "stopped" }>,
    sample: Echoed,
    pixels: number,
    restless: boolean,
  ): void => {
    if (fit.stage === "held") {
      heldAt(sample, pixels, fit.sample, restless);

      return;
    }

    if (fit.stage === "followed") {
      matched(fit, sample);

      return;
    }

    if (fit.stage === "probed") {
      probedAt(fit, sample, pixels);

      return;
    }

    if (fit.stage === "returned") {
      returnedAt(fit, sample, pixels);

      return;
    }

    if (fit.stage === "ventured") {
      venturedAt(fit, sample);

      return;
    }

    checked(fit, sample, pixels);
  };

  /**
   * Tell two of the viewport's heights, as measured, apart: by more than the 1/64 px a range query
   * matches beyond its value (`measured`), so a viewport the host did not move reads as where it
   * stood. The one tolerance of every comparison of measured viewports (`fixedAt`).
   *
   * @param one A height measured.
   * @param other Another.
   * @returns Whether they are apart.
   */
  const apart = (one: number, other: number): boolean => Math.abs(one - other) > 2 * layoutUnit;

  /**
   * Tell whether the viewport still stands where the frame last judged it, or at another height
   * measured before, as measured, past the 1/64 px a range query matches beyond its value
   * (`measured`).
   *
   * @param stood The height: the viewport where the frame last judged it, or another measured
   *   before.
   * @returns Whether it does.
   */
  const stands = (stood: number): boolean =>
    matchMedia(
      `(min-height: ${String(stood - 2 * layoutUnit)}px) and (max-height: ${String(stood + 2 * layoutUnit)}px)`,
    ).matches;

  /**
   * Note an observation made while a post is on its way, to be judged at that post's echo; and,
   * where the viewport still stands where it stood, that a change came before the post landed,
   * which leaves a probe's two samples no line (`probedAt`), and which, once a rest has granted an
   * episode (`stilled`), is a change from outside: the post had moved nothing yet, so the change
   * answers no move of the frame's, and a later refusal waits for the content's rest again. The
   * post's own echo may be observed before its acknowledgment comes, its viewport moved.
   */
  const waited = (): void => {
    const crossed = stands(height.stood);

    height.unseen = true;
    height.crossed ||= crossed;

    if (crossed && height.refusal !== "waiting") {
      height.refusal = undefined;
    }
  };

  /**
   * Take the observation that is the last post's echo: the first echo of a chain is posted once
   * more, and the second fits the chain's line (`fitted`), unless the looks that took it found its
   * content still changing (`heldAt`); one a signal's post spent is dropped; a post to check is
   * checked (`verified`); and once stopped, an echo past its post whose content still overflows
   * the viewport it stands in is a change, followed along the kept slope (`changed`), since no
   * height at or below it fits; any other drop, an echo that may still fit, is kept for the next
   * signal, or posted at once where one came (`held`).
   *
   * @param sample This echo.
   * @param pixels The content, rounded up.
   * @param restless Whether the looks that took this echo found the content still changing, its
   *   content the most they found (`look`).
   * @constraint Held for a signal as an echo that may still fit, the staircase's third step landing
   *   in an echo observed 9 px past its post was posted at the content's own height, 1044, and that
   *   post's echo, past it again with 1070.5 of content, waited on a signal its post had spent: the
   *   frame stood 17 to 25 px short for good under a host 5 and 9 px past each post, 3 runs of 29,
   *   where current main fits (RED i10r8's M2 under `twovp`, Chrome 158).
   */
  const echoOf = (sample: Echoed, pixels: number, restless: boolean): void => {
    const { fit } = height;

    if (fit === undefined && restless) {
      heldAt(sample, pixels, undefined, restless);

      return;
    }

    if (fit === undefined) {
      height.fit = { sample, stage: "sampled" };
      postPixels(pixels);

      return;
    }

    height.dropped = undefined;

    if (fit.stage === "sampled" && restless) {
      heldAt(sample, pixels, undefined, restless);

      return;
    }

    if (fit.stage === "sampled") {
      fitted(fit.sample, sample);

      return;
    }

    if (fit.stage !== "stopped") {
      verified(fit, sample, pixels, restless);

      return;
    }

    const { slope } = height;

    if (
      slope !== undefined &&
      sample.at - sample.viewport >= step() &&
      sample.content > sample.at + layoutUnit
    ) {
      changed(slope, sample, sample.content, pixels);

      return;
    }

    if (!height.spent && pixels !== sample.viewport) {
      height.dropped = sample;
      held();
    }
  };

  /**
   * Tell whether the content at a viewport lies on the line a probe noted through the stop it went
   * back to (`probedAt`), along the kept slope, to within a step: that line confirms that no height
   * fits content of a slope of 1 or more that overflows (`pursued`, `rested`).
   *
   * @param at The viewport's height, as measured.
   * @param content The content's extent there.
   * @returns Whether it does; not where no line or no slope is kept.
   */
  const onLine = (at: number, content: number): boolean => {
    const { line, slope } = height;

    return (
      line !== undefined &&
      slope !== undefined &&
      Math.abs(content - line.content - slope * (at - line.at)) < step()
    );
  };

  /**
   * End a chain only where its last post fits the content, or where no height does: once the
   * judgment of an echo at the post, the viewport within a step of it, posts nothing (`judged`,
   * `rejudged`), content a step or more past the post that overflows the viewport, or a step or
   * more below both, is followed as a change at a fixed viewport is (`changed`), or starts a chain
   * where no slope is kept. No height fits content of a slope of 1 or more that overflows
   * (`fitted`) once a probe below the stop has gone back to the stop, noting the line through it,
   * and this echo lies on that line (`probedAt`); a slope of 1 or more read otherwise, through two
   * echoes a change may have come between, is no line yet, so the post is followed as a change at
   * a fixed viewport of that slope is, by a probe below the stop whose return notes the content's
   * line. Nor does one fit content of a slope of −1 or less, a query that flips at the posted
   * height; and content below the frame whose slope is below 0, or 1 or more, is cut off or
   * followed down by any lower post: those end where they are. An echo judged with the viewport a
   * step or more off the post is judged again at its rest there (`rejudged`), and content the looks
   * found still changing is held where its judgment left it (`banded`).
   *
   * This keeps the frame live: while its post is off the content, a judgment that posts nothing
   * posts here, unless the content's own extents show that no height fits it. Each such post
   * belongs to the episode under way, whose bound ends it (`episodePosts`); once the content rests
   * after a refusal, one episode more judges the post again (`stilled`).
   *
   * @param sample The echo judged.
   * @param restless Whether the looks that took it found the content still changing (`look`).
   * @constraint Ended wherever a judgment posted nothing, a chain whose last echo took a change
   *   stood short of the content for good: `95vh` over 300 px with a late step at 25,169 for
   *   25,188, a picture laid out in a refit's echo at 852 for 902, and content grown while its
   *   first echo's post was on its way, the element unmoved, at 300 for 340. The rule does not ask
   *   why the judgment stopped: every echo a chain ends at is checked against its post.
   * @constraint Taken for content no height fits, a slope of 2.44 read through an estimate's echo
   *   that 330 px of growth came in left `50vh` over 316 px at 1302 for 1467, in 27 of 972 cases of
   *   content grown twice in its chain, by a mutation or a picture's layout, at each round and
   *   moment of its echoes; the probe's echo reads a slope of 0.5, and the chain reaches 1632.
   * @constraint Probed again wherever no probe's echo had read the line, two full-height panels
   *   and a heading over `100vh` whose probes a host's tween, a jittering host or a transition
   *   spoiled posted four times more: a spoiled probe goes back to its stop and notes the line
   *   there too, and an echo that lies on it confirms it.
   * @constraint Confirmed only where the viewport came back to within a step of the stop, the
   *   line beside a host that sets the frame to each post plus 13 px, or a tenth more, which keeps
   *   the viewport off every stop, was probed again at each change: a heading over `100vh` and two
   *   full-height panels took four posts a change where a probe and the stop end it (held by a
   *   test).
   */
  const pursued = (sample: Echoed, restless: boolean): void => {
    const { posted, slope } = height;
    const least = step();

    if (posted === undefined || restless || Math.abs(sample.at - posted) >= least) {
      return;
    }

    const short = sample.content - sample.at >= least && sample.content - posted >= least;
    const tall = sample.at - sample.content >= least && posted - sample.content >= least;

    if (!short && !tall) {
      return;
    }

    if (slope === undefined) {
      chained(Math.ceil(sample.content), false);

      return;
    }

    const confirmed = onLine(sample.at, sample.content);

    if (slope <= -1 || (tall && slope < 0) || (slope >= 1 && (tall || confirmed))) {
      return;
    }

    changed(slope, sample, posted, Math.ceil(sample.content));
  };

  /**
   * Run an echo's judgment as one: every post the judgment makes belongs to the episode under way
   * (`episodePosts`), and where it posts nothing, the post is checked against the content
   * (`pursued`).
   *
   * @param sample The echo.
   * @param judge The judgment, which returns whether the looks that took the echo found the
   *   content still changing (`look`).
   */
  const judgment = (sample: Echoed, judge: () => boolean): void => {
    const { judging: under, posts } = height;

    height.judging = true;

    try {
      const restless = judge();

      if (height.posts === posts) {
        pursued(sample, restless);
      }
    } finally {
      height.judging = under;
    }
  };

  /**
   * Judge a post's echo, sampled where the viewport stands, and keep what the judgment starts
   * from, unless it posts, so the viewport's later rest at the post, where this one was a step or
   * more off it (`step`), a host's tween resting between its steps, a host holding the frame, or a
   * host's own resize that came before the island settled, can be judged as the echo
   * (`rejudged`). An echo within a step of the post keeps it too: the rest at the post is then the
   * same judgment over again, made once, and no rule tells the two apart (CLEAN i10r4's
   * `r2-short-always`, which no case of either suite told from the rule it cut). A judgment that
   * posts nothing ends the chain only where the post fits the content, or where no height does
   * (`pursued`). Each post the judgment makes belongs to the episode under way (`episodePosts`).
   *
   * @param sample The echo.
   * @param restless Whether the looks that took it found the content still changing (`look`).
   * @param judge The judgment.
   */
  const judged = (sample: Echoed, restless: boolean, judge: () => void): void => {
    const { dropped, fit, rechained, slope, spent } = height;

    height.short = { at: sample.at, deferred: false, dropped, fit, rechained, slope, spent };
    judgment(sample, () => {
      judge();

      return restless;
    });
  };

  /**
   * Stop waiting for the viewport's rest at the last post, where that post's echo was judged short
   * of it (`judged`), once the viewport stands farther from the post than it did at that judgment:
   * a host's tween comes nearer its rest at each step, or pauses, and one that moves the viewport
   * away from the post brings no rest there, so the wait would never end. A change that waited for
   * that rest is then taken where the viewport stands, as any change at a fixed viewport is.
   *
   * @param sample The content now, at the viewport it stands in.
   * @constraint Under a host that grows the frame 0.025 px a frame for ever, the echo of
   *   `calc(900px − 50vh)`'s fixed point, 624, was judged at 625, short of the post; the viewport
   *   never came back to 624, so a 300 px block added two seconds on waited for that rest for good,
   *   and the frame stood at 638 for 917 of content, where I6 fits it (I10R's SH9 under RED's drift,
   *   Chrome 158).
   */
  const receded = (sample: Echoed): void => {
    const { short } = height;

    if (
      short !== undefined &&
      Math.abs(sample.at - sample.viewport) > Math.abs(short.at - sample.viewport)
    ) {
      height.short = undefined;
    }
  };

  /**
   * Take a host's own move of the frame that brings the viewport to within a step of the last post,
   * where that post's echo was judged short of it and posted nothing (`judged`), and no change at
   * a fixed viewport came since: the host's tween has reached the post, so this is the post's echo,
   * judged once more from where the first judgment started (`echoOf`). Any other move of the
   * host's posts nothing.
   *
   * @param sample The content now, at the viewport the host set.
   * @param pixels The content now, rounded up.
   * @constraint A host that tweens the frame's height in steps 100 ms apart lets the island's
   *   element read the same in two of its animation frames between two steps, so the island
   *   settles each post at the tween's first step, and only the post itself tells the tween's end
   *   from its pause: no clock tells them apart. Each post judged where the tween's first step left the viewport, and the tween's later steps answered with posts as the host's own resizes, a heading over `100vh` beside a block growing 20 px every 400 ms ran to 29,406 px, and beside 20 px toggled to 3010 (RED i7‴'s step-tween host, P13 and P1).
   */
  const rejudged = (sample: Echoed, pixels: number): void => {
    const { short } = height;

    if (short === undefined || Math.abs(sample.at - sample.viewport) >= step()) {
      return;
    }

    height.short = undefined;
    height.dropped = short.dropped;
    height.fit = short.fit;
    height.rechained = short.rechained;
    height.slope = short.slope;
    height.spent = short.spent;
    judgment(sample, () => {
      echoOf(sample, pixels, false);

      return false;
    });
  };

  /**
   * Take a host's own move of the frame as a sample of the content's line, where no slope is kept:
   * the viewport moved and nothing else did, as at the frame's own probe, so the content where the
   * frame last judged it and where the move left it give the slope, kept with no post, for the
   * changes that follow (`changed`), and for the echo judged short that a later rest of the
   * viewport at the post judges again (`rejudged`).
   *
   * @param before The content where the frame last judged it, at the viewport it stood in.
   * @param after The content now, at the viewport the host set.
   * @constraint A chain keeps its slope only at its second echo, and under a host that tweens each
   *   post in 100 ms steps over 600 ms each echo comes at the tween's rest, so a change every
   *   1200 ms came before any slope was kept and started a chain from the content there, which
   *   re-added the overflow of two full-height panels at each change, to 275,456 px in 9 s (RED
   *   i7‴'s step-tween host, P5, Chrome 158).
   */
  const sampled = (before: Echoed, after: Echoed): void => {
    const { short, slope } = height;

    if (slope !== undefined) {
      return;
    }

    const kept = slopeOf(before, after);

    height.slope = kept;
    height.short = short === undefined ? undefined : { ...short, slope: kept };
  };

  /**
   * Answer a host's own move of the frame that leaves the content a step or more above the
   * viewport, where the slope kept is below 1, and so the content's line has a fixed point: post
   * that fixed point once, an estimate its echo checks (`checked`), unless a post is on its way, a
   * tween's rest at the last post is still to come (`rejudged`), or the last post is it. A host's
   * move to the fixed point or past it leaves the content below the viewport, so it is answered
   * with nothing, and no host's answer to a post is answered again.
   *
   * @param sample The content now, at the viewport the host set.
   * @constraint A host's move is no echo and no change, so content whose height falls as the
   *   viewport grows (`calc(900px − 50vh)` and 20 px), moved along its line by a host's move, stood
   *   where the first estimate left it, 87 to 177 px short, the child scrolling inside the PCI, under
   *   every host that moves the frame after a post (COLD i10: 506 for 683 under a CSS transition on
   *   the frame, 512 for 680 under 13 px added, 3 runs of 3 each); I6 fits it there.
   */
  const answered = (sample: Echoed): void => {
    const { atPosted, posted, short, slope } = height;

    if (
      !atPosted ||
      short !== undefined ||
      slope === undefined ||
      slope >= 1 ||
      sample.content < sample.at + step()
    ) {
      return;
    }

    const target = Math.ceil((sample.content - slope * sample.at) / (1 - slope));

    if (target === posted) {
      return;
    }

    height.fit = { sample, stage: "estimated" };
    postPixels(target);
  };

  /**
   * The content the frame read at a viewport since the last post, with that viewport: where an
   * observation stood there (`seen`), or, where none did, where the frame's `resize` found it
   * changed since it read it there first (`reread`); none otherwise.
   *
   * @param at The viewport's height, as measured.
   * @returns The viewport read and the content there, none where none was read.
   */
  const readAt = (at: number): readonly [number, number] | undefined => {
    const { reread, seen } = height;

    return (
      [...seen].find(([stood]) => !apart(stood, at)) ??
      (reread !== undefined && !apart(reread[0], at) ? reread : undefined)
    );
  };

  /**
   * Take an observation made where the frame's last post had already been echoed: a change of the
   * content at a fixed viewport, followed by the kept slope (`changed`), or a chain where no slope
   * is kept; or, where the viewport moved since, as measured, a host's own move of the frame, which
   * is no echo and no change: it posts nothing, the frame's line now standing where the content
   * stands (`observed`), and, where no slope is kept, it gives one (`sampled`), unless it brings
   * the viewport to a post whose echo was judged short of it (`rejudged`). So no answer of a host's
   * to a post is answered again, and each change costs the posts its own chain makes, whatever the
   * host does with them. A change at a fixed viewport while the last post's echo stands judged
   * short of it and the host has moved the viewport since, a tween's pause, seen where the frame
   * stands and not at a viewport the host brought it to or back to, beside a kept slope
   * below 1, is judged at the tween's rest at the post (`rejudged`), once for each post: the
   * estimate a contracting slope gives needs the content at the post's viewport, and the change may
   * have moved the slope. A move back to a viewport an observation stood at since the post is no
   * host's move: where the content stands there as it stood, nothing; where not, the content
   * changed, a change at that viewport, taken as one, so a host that moves the frame back and forth
   * for ever cannot hide a change as its own move. A move to a viewport not seen since the post,
   * where the frame's `resize` found the content changed since it read it there before (`reread`)
   * is a move back as well, its change judged as one. A move to a viewport not seen since the post,
   * after a mutation of the document since it that moved the content a step or more at a
   * viewport the frame had read it at (`markedChange`), is a change made with the host's move,
   * where the content stands off the kept line, or a step or more off the content last observed
   * where no slope is kept, and is followed as one, a chain where no slope is kept; with no such
   * mutation, the content's move off the line is the viewport's, a query's step the move crossed,
   * and posts nothing.
   *
   * @param sample The content now, at the viewport it stands in.
   * @param before The content at the last observation, unrounded.
   * @param stood The viewport's height, as measured, where the frame last judged it.
   * @param pixels The content now, rounded up.
   * @constraint A host that sets the frame to each post plus 13 px, or a tenth more, 30 ms after it
   *   applied it, as a host adding a border of its own would, met a post at each resize: a
   *   transition of an `@property` length beside a heading over `100vh` reached 333,033 px in 9 s
   *   (RED i7′). Following the content's move off the kept line at each such resize still ran that
   *   transition, toggled between `20vh` and `60vh` every 1200 ms, to 304,140 px in 9 s under the
   *   tenth and 263,623 px in 30 s under the 13 px (RED i7‴): each post the frame made answered the
   *   host's answer to the last. A change that lands in the observation of a host's move is not posted until the content next changes at a fixed viewport.
   * @constraint Under a host that sets the frame to its post and a pixel past it in alternate frames
   *   for ever, every observation was a host's move, and a change of the content, a 100vh splash
   *   replaced by 1500 px, landed in one and was never followed: the frame stood at 182 for 1516 in
   *   10 runs of 10, and STR at 326 for 1516 in 7, where landed I10L fits both (COLD i10r4's SC2
   *   and STR under rafjitter, Chrome 158).
   * @constraint A host that sets the frame a pixel past each post and then a pixel or two more in
   *   alternate frames moved the viewport at the observation a 300 px block landed in, so the block
   *   was the host's move, the wait for the post's rest blocking the answer, and the flip stood at
   *   479 for 1177 in 3 runs of 3, where landed I10L fits it (RED i10r5's B11, SH10 under
   *   pastjitter). Taking every content signal for a change instead looped a staircase under a host
   *   tweening in steps, its transitions' ends signalling at each pause.
   * @constraint Taken as the host's move where the frame's `resize` had just found the content
   *   there changed since it read it, a change landing at a viewport read since the post gave a
   *   line through the content before and after it: 434 px with 300 px added under a host 5 and 9
   *   px past each post read a slope of 75, and the move back judged the change by it, probing
   *   below its stop for good, 439 for 734 in 2 runs of 9 (RED i10r8's X5 under `twovp`).
   * @constraint Held for the host's rest at its post wherever it was seen, a change found when a host
   *   that stands a pixel or two past its post moved the frame back to a viewport read since the post
   *   waited for a rest that never came: the flip with 300 px added stood at 479 for 1177 in 3 runs
   *   of 16 under `pastjitter` (RED i10r8's SH10, Chrome 158).
   * @constraint Followed only where a slope was kept, a change in a host's move beside content that
   *   fit its first post, no slope kept yet, was the host's: 400 px with 300 px added in the
   *   rendering of a drifting host's move stood at 430 for 716 in 11 runs of 11 (RED i10r8's X1).
   * @constraint A tween's pause is no viewport the frame stands at: the 25vh block of RED's P4 (50vh over 300 px), removed while a host's tween rested at 1214 on the way to the estimate 1264, made a slope of 0.5 where 0.75 was kept, and the kept slope through the content there put the fixed point at 50: the frame collapsed to it, 37 for 335 at the end of 9 s (Chrome 158). Content that grows at least as fast is probed and goes back to its stop, which re-adds nothing, so its change is followed at once.
   */
  const fixedAt = (sample: Echoed, before: number, stood: number, pixels: number): void => {
    const { seen, slope } = height;
    const back = readAt(sample.at);

    if (!seen.has(stood)) {
      seen.set(stood, before);
    }

    receded(sample);

    if (apart(sample.at, stood) && back === undefined) {
      seen.set(sample.at, sample.content);

      const along = before + (slope ?? 0) * (sample.at - stood);

      if (height.mutated && Math.abs(sample.content - along) >= step()) {
        height.short = undefined;

        if (slope === undefined) {
          chained(pixels, false);
        } else {
          changed(slope, sample, along, pixels);
        }

        return;
      }

      sampled({ at: stood, content: before, viewport: sample.viewport }, sample);
      rejudged(sample, pixels);
      answered(sample);

      return;
    }

    const [, was = before] = back ?? [];

    if (apart(sample.at, stood) && !apart(sample.content, was)) {
      return;
    }

    const { short } = height;

    if (
      short !== undefined &&
      !short.deferred &&
      !apart(sample.at, stood) &&
      slope !== undefined &&
      slope < 1 &&
      apart(sample.at, short.at)
    ) {
      height.short = { ...short, deferred: true };

      return;
    }

    height.short = undefined;

    if (slope === undefined) {
      chained(pixels, false);

      return;
    }

    changed(slope, sample, before, pixels);
  };

  /**
   * Start a fresh line where the frame's width, its resolution or the island's device pixel ratio
   * changed, whose line and step belong to the old ones: where the frame fit its content before the
   * change and the slope kept was below 1, the fixed point of that slope through the content now is
   * posted, an estimate its echo checks (`checked`), since a viewport length's slope is the frame's
   * own, which a zoom leaves as it was; where the content overflows the frame and the slope kept
   * before the change was 1 or more, its second sample is a probe one step below the stop
   * (`probedAt`), which goes back to the stop where the content still grows at least as fast as the
   * viewport, and starts a chain from the content there where it does not; otherwise a chain starts
   * from the content. The slope kept before the change is held until the probe's echo replaces it,
   * so a second change before that echo, as a zoom's own layout can bring, probes too, from the
   * same stop, and posts nothing where that is the post already on its way. The line a probe found
   * before the change (`probedAt`) is the old width's and the old scale's, and is forgotten; and
   * the change begins an episode (`episodePosts`), even while a post is on its way, since the posts
   * it brings answer the change, not that post, and ends any refusal (`stilled`).
   *
   * @param sample The content now, at the viewport it stands in.
   * @param slope The slope kept before the change, none where none was.
   * @param pixels The content now, rounded up.
   * @constraint A chain's first post is the content's own height, which beside content that grows
   *   faster than the viewport re-adds its overflow, and its echo, posted once more, re-adds it
   *   again: two full-height panels, unchanged, under a zoom on the frame's element shifted from 1
   *   to 1.25, 0.8 and 1.5, doubled twice at each shift, to 50,892 px (RED i7‴'s repeated zoom
   *   shift, RT0p; main reached 57.9 million). A probe moves the frame one step, and its echo and the stop give the content's line at the new width and scale. Beside contracting content, a chain at each zoom posted the content, its echo once more, an estimate and its check, four to eight posts a change of RED's shift (P4, P12, TC1); the kept slope's estimate is one, and the zoom's second observation, which re-posted the same probe, none. A zoom's first layout came at another width, 320 px, then at 600 (Chrome 158), and a second change that found no slope kept chained, so RT0p still reached 2934 px; the slope held, it ends at its stop.
   */
  const rescaled = (
    sample: Echoed,
    slope: number | undefined,
    before: number,
    pixels: number,
  ): void => {
    height.episode = 0;
    height.refusal = undefined;

    const fixed =
      slope === undefined || Math.ceil(before) !== sample.viewport
        ? undefined
        : fixedPoint(slope, sample);
    const overflows = slope !== undefined && slope >= 1 && sample.content > sample.at + layoutUnit;

    if (fixed === undefined && !overflows) {
      chained(pixels, false);

      return;
    }

    const { fit } = height;
    const stop = fit?.stage === "probed" ? fit.sample.viewport : sample.viewport;
    const target = fixed === undefined ? stop - step() : Math.ceil(fixed);

    height.dropped = undefined;
    height.line = undefined;
    height.rechained = false;
    height.slope = slope;
    height.spent = false;
    height.fit =
      fixed === undefined
        ? {
            chain: false,
            reach: step(),
            sample: { ...sample, viewport: stop },
            slope: 1,
            stage: "probed",
          }
        : { sample, stage: "estimated" };

    if (height.atPosted || target !== height.posted) {
      postPixels(target);
    }
  };

  /**
   * Take an observation of the body's box (`postHeight`): a change while a post is on its way,
   * its acknowledgment or its viewport still to come, waits for that post's echo (`waited`); one at
   * or below the most that content which kept changing reached, the viewport where its echo was
   * judged and the width as it was, is no change while the frame holds it there (`banded`); a
   * chain starts where no post was made yet; a fresh line where the width, the frame's resolution
   * or the island's device pixel ratio changed, whose line and step belong to the old ones
   * (`rescaled`); an observation once the post was echoed is a change at a fixed viewport or from
   * outside (`fixedAt`); and an echo goes on with its chain (`echoOf`).
   *
   * @param box The content's extent and the body's inline size (`Box`).
   * @param echo Whether a look takes it as the last post's echo (`look`).
   * @param restless Whether the looks that took it found the content still changing, its extent
   *   the most they found (`echoOf`).
   * @constraint A line kept across a change of the zoom on the frame's element took the content at
   *   the new resolution for the old line: `99vh` over 300 px, its element zoomed to 1.25 at 2 s,
   *   climbed to 20,244 px where it stopped at 4300 at one zoom (RED i7″'s zoom shift).
   */
  const observed = (box: Box, echo: boolean, restless: boolean): void => {
    const { atPosted, block, posted, slope, stood } = height;
    const now = posted !== undefined && (atPosted || echo);
    const scale = `${String(resolution())} ${String(posted === undefined ? placed : height.ratio)}`;
    const wide = box.inlineSize === height.inline && scale === height.scale;
    const pixels = Math.ceil(box.blockSize);
    const late = atPosted && height.early && !stands(height.stood);
    const at = measured();

    height.block = box.blockSize;
    height.anchor = { at, content: box.blockSize };
    height.inline = box.inlineSize;
    height.scale = scale;
    height.slope = wide ? slope : undefined;

    if (posted !== undefined && !now && wide) {
      waited();

      return;
    }

    const { band } = height;

    if (band !== undefined && wide && !apart(at, band.at) && box.blockSize <= band.content) {
      rested(band);

      return;
    }

    height.band = undefined;
    height.atPosted = now;
    height.early = false;
    height.ratio = posted === undefined ? placed : height.ratio;
    height.stood = at;
    height.unseen = false;

    if (posted === undefined) {
      chained(pixels, false);

      return;
    }

    const sample = { at, content: box.blockSize, viewport: posted };

    if (!wide) {
      rescaled(sample, slope, block, pixels);

      return;
    }

    if (atPosted && !late) {
      fixedAt(sample, block, stood, pixels);

      return;
    }

    judged(sample, restless, () => {
      echoOf(sample, pixels, restless);
    });
  };

  /**
   * Look in a task after the frame's next rendering, unless a look is due already (`look`).
   *
   * @param then The look.
   */
  const soon = (then: () => void): void => {
    if (height.looking) {
      return;
    }

    height.looking = true;
    requestAnimationFrame(() => {
      setTimeout(() => {
        height.looking = false;
        then();
      }, 0);
    });
  };

  /**
   * Look once the transitions running now have ended, each finished or cancelled (`soon`), and
   * judge then whatever runs: a stream of transitions, each begun before the last ends, holds no
   * echo back for good (RED's TS1 and TT2 stood at their first post while they ran); unless the
   * viewport moved meanwhile, and transitions run again, which a transition on a viewport length
   * starts anew at each move: then wait for those.
   *
   * @param running The transitions.
   * @param then The look.
   * @param from The viewport's height, as measured, where the wait began.
   * @returns Once the look is due.
   * @constraint A host's own move of the frame cancels the transitions the look waited for and starts them anew toward its viewport, so their `finished` settles while the box still moves: judged then, from a box observed mid-transition, two full-height panels whose height transitions over 300 ms read a slope of 2.87 and grew without end under a host adding 13 px after each post, to 2,330,851 px in 30 s, and a toggled `@property` length to 661,616 (RED i7‴, Chrome 158). A stream of transitions the PCI begins moves no viewport, and holds the look one wait at most.
   */
  const afterAll = async (
    running: readonly Animation[],
    then: () => void,
    from: number,
  ): Promise<void> => {
    await Promise.allSettled(running.map(({ finished }) => finished));

    const restarted = transitions();

    if (restarted.length > 0 && !stands(from)) {
      void afterAll(restarted, then, measured());

      return;
    }

    height.endured = true;
    soon(then);
  };

  /**
   * Give how far past the post the first passage has taken the viewport, after a look: as far as
   * this look found it where it went farther; once the passage stops rising, the distance the
   * first look found, so no later look rises past the post again; 0 before any passage.
   *
   * @param looked The looks before.
   * @param farther Whether this look went farther past the post (`fartherPast`).
   * @param off How far from the post this look found the viewport.
   * @returns The peak.
   * @constraint A rise allowed at every passage past the post let a host rocking the frame ever
   *   wider past it hold the echo quadratically long in its distance (RED i10l's `pastgrow`); the
   *   first passage alone rises, so the wait is `3n + 1` looks for `n` steps of distance.
   */
  const risen = (looked: Looked, farther: boolean, off: number): number => {
    if (farther) {
      return off;
    }

    return looked.peak > 0 ? looked.reach : 0;
  };

  /**
   * Tell whether a look finds the viewport nearer the post than the look before did.
   *
   * @param looked The looks before.
   * @param at The viewport now, as measured.
   * @param posted The post.
   * @returns Whether it does.
   */
  const nearer = (looked: Looked, at: number, posted: number): boolean =>
    Math.abs(at - posted) < Math.abs(looked.at - posted);

  /**
   * Tell whether a look finds the viewport past the post, from the side the first look found it
   * on, in the first passage past it, farther than the look before did, and less far than the
   * first look found it.
   *
   * @param looked The looks before.
   * @param at The viewport now, as measured.
   * @param posted The post.
   * @returns Whether it does.
   */
  const fartherPast = (looked: Looked, at: number, posted: number): boolean => {
    const off = Math.abs(at - posted);

    return (
      looked.side !== 0 &&
      Math.sign(at - posted) === -looked.side &&
      off > looked.peak &&
      off < looked.reach
    );
  };

  /**
   * How many looks in a row may find the viewport standing and the box changed before the frame
   * takes the echo all the same, at the highest box those looks found, where its content is not
   * known to grow as fast as the viewport (`look`); or at once, where a look finds the box back
   * within the least and the most the looks before it found, a box that recurs: content that goes
   * back and forth has no rest to wait for, below a frame too tall for it as over one too short.
   */
  const restlessLooks = 30;

  /**
   * Wait for a rendering with no observation in it, from the moment the frame holds the content
   * (`banded`), then let go of the band (`Band`): the content has rested, and where it rests a step
   * or more below the most the frame held it at, that is a change at a fixed viewport from that
   * most, taken as one (`observed`); so is a rest within a step of the most, the content still
   * overflowing the viewport, beside a slope of 1 or more that no probe's line confirms (`onLine`):
   * two mosts read that slope through content that was still changing (`heldAt`), and the probe one
   * step below the stop that follows it tells whether it holds (`changed`). The root's hold goes
   * back to the content (`holdRoot`). Each observation the band takes meanwhile waits a rendering
   * more. The wait is in a task after the next rendering, whose observations come before it.
   *
   * @param band The band.
   * @constraint Waited for only from an observation the band took, the rest of a block grown by the
   *   clock from 300 to 900 px over 3 s, a few pixels a frame, at the most of the second of two
   *   judgments, whose looks took its last frames and read a slope of 3.5 through the two mosts,
   *   was never seen: the frame stood at 579 for 953 for good (one of the adversarial review's
   *   pages, under a host's own page, Chrome 158). Let go at that rest with nothing more, it stands
   *   there still (held by a test).
   */
  const rested = (band: Band): void => {
    if (band.checking) {
      return;
    }

    band.checking = true;
    band.observations = moves.observations;
    requestAnimationFrame(() => {
      setTimeout(() => {
        band.checking = false;

        if (height.band !== band) {
          return;
        }

        if (moves.observations !== band.observations) {
          rested(band);

          return;
        }

        const { block, inline, slope } = height;
        const below = band.content - block >= step();
        const unlined =
          slope !== undefined &&
          slope >= 1 &&
          block > band.at + layoutUnit &&
          !onLine(band.at, block);

        height.band = undefined;
        requestAnimationFrame(holdRoot);

        if (inline === undefined || (!below && !unlined)) {
          return;
        }

        height.block = band.content;
        observed({ blockSize: block, inlineSize: inline }, false, false);
      }, 0);
    });
  };

  /**
   * Wait, from a refused post (`episodePosts`), for the content's rest: a rendering with no
   * observation in it and no content event that can bring content of its own (`brought`); then
   * grant one episode more, judged where the viewport stands from the content last observed, as an
   * echo is, so a post off the content is followed from content that has stood still (`pursued`).
   * Each observation or such event meanwhile waits a rendering more; a post made at rest, or a
   * change of width or scale, ends the wait, since each begins an episode of its own
   * (`postPixels`, `rescaled`). A mutation holds no rest back, nor does a transition's end: a
   * spinner that writes the document every frame would hold it for good, and a mutation that
   * moves the content is observed. The wait is in a task after the next rendering, whose
   * observations come before it.
   *
   * @constraint Ended at a refusal, six blocks of 37 to 89 px appended 90 ms apart beside a `50vh`
   *   block, each landing while a post was on its way, so each waited for that post's echo and none
   *   began an episode, spent the episode before the last of them landed, and stood at 739 for 798
   *   in 4 runs of 8; eight pictures served 60 ms apart beside such a block, each laid out while a
   *   post was on its way, stood at 99 for 560 or 567 for 794 in each of 8 (Chrome 158). Their
   *   rest grants an episode on content that no longer changes, and they fit (held by a test).
   */
  const stilled = (): void => {
    const { events, observations } = moves;

    requestAnimationFrame(() => {
      setTimeout(() => {
        if (height.refusal !== "waiting") {
          return;
        }

        if (moves.observations !== observations || moves.events !== events) {
          stilled();

          return;
        }

        const { block, posted } = height;

        height.refusal = "granted";
        height.episode = 0;

        if (posted !== undefined) {
          judgment({ at: measured(), content: block, viewport: posted }, () => false);
        }
      }, 0);
    });
  };

  /**
   * Hold content that kept changing at a standing viewport, its echo judged at the most its looks
   * found (`look`), once the judgment posted nothing: at that most, or at the post where the frame
   * stands short of it, unless the slope kept is 1 or more, content no height fits (`heldAt`): so
   * long as the viewport stands there and the width is as it was, an observation at or below it is
   * no change (`observed`), the root is held there (`holdRoot`), and the frame posts nothing until
   * the content rests, grows past it or the viewport moves (`rested`); a change past it is followed
   * as any is.
   *
   * @param at The viewport's height, as measured, at the judgment.
   * @param most The most the looks found.
   * @constraint Followed at each change, a PCI whose own `ResizeObserver` on its `dom` sets a
   *   child's height to 300 px or 340 in turn at each callback, as chart libraries that size to
   *   their container can, posted a height every half second for as long as it ran, and stood 40 px
   *   short of its content whenever the last post was the shorter's; a frame that follows every
   *   settled height fit it in 18 runs of 24 (the adversarial review's `roLoopBig`, Chrome 158).
   *   Held at the most, the frame stops posting within two judgments and fits it in every phase.
   */
  const banded = (at: number, most: number): void => {
    const { atPosted, posted, slope } = height;

    if (!atPosted || posted === undefined) {
      return;
    }

    const band = {
      at,
      checking: false,
      content: slope !== undefined && slope >= 1 ? most : Math.min(most, posted),
      observations: moves.observations,
    };

    height.band = band;
    rested(band);
  };

  /**
   * Take the last post's echo once the island has said it settled (`settledAt`): in a task after
   * each of the frame's renderings, measure the viewport, and once a look finds it and the body's
   * box last observed where the look before did, the frame is at rest too, or finds the viewport
   * moved since that look but no nearer the post, and not past it from the side the first look
   * found it on, the host's own motion, and the box last observed is the echo, judged at that
   * viewport (`observed`, or, where none came after the post, `verified`). Once more looks in a row
   * than the frame waits find the viewport standing and the box changed, content not known to grow
   * as fast as the viewport (`restlessLooks`), the echo is the most of the boxes those looks found
   * (`heldAt`), at which the frame holds the content where its judgment posts nothing (`banded`);
   * and so at once where a look there finds the box back within the least and the most the looks
   * before it found, as content that goes back and forth at each rendering does at its third look,
   * over a frame too short for it or below one too tall. Content that grows or shrinks
   * to a rest never comes back within what it was, and content that springs past its rest is taken
   * at the most it reached, then followed to the rest it stops at.
   * Each observation meanwhile, and each transition that can move a box, holds the echo a rendering
   * more. Where the post moved the element and the viewport still stands where it stood, a step or
   * more off the post (`step`), its move has not reached the frame, or the pipeline swallowed it:
   * the echo is taken, so nothing waits, but judged at the first observation with the viewport
   * moved, and a change before that is one at a fixed viewport; a probe is judged at once, and
   * probes again if its move was swallowed (`probedAt`). A viewport that already stands within a
   * step of the post, as at the stop a swallowed probe goes back to, which it never left, has no
   * move to wait for: the echo is judged at once, and the content checked against the post
   * (`pursued`).
   *
   * @constraint Two looks at rest are the least that tell the frame's own layout at rest from one
   *   still catching up: the island settles once its element is at rest, and the frame's viewport
   *   and layout follow it across processes, so an observation the frame delivered after that word
   *   could still be of a step before; judged at once, a box observed mid-tween against the
   *   viewport the tween ended at read `V + c` as a slope of 0.81 and ran it to 1599 px (RED i7″'s
   *   script-animated host, P1, `car-i7/accept/diag-red.mjs`). An echo judged where the viewport
   *   had not yet moved made each echo of `V + c` a chain at the viewport's later move, 88 px more
   *   each time (`frame-boot.test.ts`, the settled word after the frame looked).
   * @constraint Every echo is taken, whatever moves the frame: the wait lasts only while each look
   *   finds the viewport nearer the post, or finds it where the look before did with the box
   *   observed since. The viewport is measured on a finite grid (`measured`'s search, in steps of
   *   the layout unit), so each look that comes nearer comes nearer by a step at least, and a
   *   host's motion holds the echo for at most as many looks as there are steps between the
   *   viewport and the post, plus one, with no clock: `64·d + 1` looks from `d` px away on Blink's
   *   and WebKit's 1/64 px grid, `60·d + 1` on Gecko's 1/60 px. Taken only where
   *   two looks in a row found the viewport the same, with no observation between, a host that set
   *   the frame element to the post and 1 px more in alternate frames, beside content sized from the
   *   viewport, held each echo back for as long as it moved the element, and the frame stood short
   *   of its content (RED i10's `rafjitter` and `rafoff3`); taken at a viewport and box found again
   *   among the looks, a host's motion paired the box of one look with the viewport of another, and
   *   content no height fits climbed to 3933 px in 9 s under a host moving the frame 0 to 2 px every
   *   250 ms (RED i10l's `ticker`).
   * @constraint A viewport carried past the post by a tween that overshoots it is waited for until
   *   it comes back or rests: taken at the overshoot's far side, the box observed there was one the
   *   post's own viewport did not have, and RED's staircase stood at 616 for 814 with nothing to
   *   wake it (RED i10l's `backtween`).
   * @constraint A viewport that stands still while the box changes is the content's own change,
   *   which the frame follows as changes once they stop, not an echo: taken at a box found again
   *   there, two full-height panels whose 20 px toggled every frame for 2 s had their echo judged
   *   mid-toggle, and each such judgment chained once more, to 2700 px where they stop at 668
   *   (COLD's RT3, Chrome 158).
   * @constraint Content that goes back and forth over a frame too short for it is taken at the most
   *   once it comes back, not after the looks the frame waits: waited for 30, a PCI whose own
   *   `ResizeObserver` on its `dom` set a child to 300 px or 301 at each callback stood at its first
   *   post, 16 px for 335, for as long as 30 of the frame's renderings took, 4 s or more where they
   *   came slowly, and in 2 runs of 4 had posted nothing more 8 s after its posts first stopped (the
   *   adversarial review's `roLoopOwn`, Chrome 158); with 50 ms of work at each callback it stood at
   *   66 for 344 once the host page had rendered 60 times with no post, and one setting 40 px more or
   *   less at 352 for 384 under a full run of the repository's tests (`frame-parent.test.ts`). Taken
   *   at the third look, `roLoopOwn` fits at the first read in 12 runs of 12.
   * @constraint Taken for a move to come wherever the post moved the element, the stop a swallowed
   *   probe went back to was never judged, its viewport never having left it: content stepped
   *   through fractional heights, each step landing in a probe's flight, its probe a step below the
   *   stop leaving the viewport where it stood, at a wrapper's zoom of 0.7 on a device scale factor
   *   of 0.8, stood at the stop at each later step, and after the last at 529 for 1243 (Chrome 158).
   */
  const look = (): void => {
    const { atPosted, block, fit, inline, posted, settled, slope, unseen } = height;

    if (posted === undefined || atPosted || !settled || inline === undefined) {
      return;
    }

    const running = transitions();

    if (running.length > 0 && !height.endured) {
      void afterAll(running, look, measured());

      return;
    }

    if (
      height.moved &&
      stands(height.stood) &&
      fit?.stage !== "probed" &&
      Math.abs(height.stood - posted) >= step()
    ) {
      height.atPosted = true;
      height.early = true;

      return;
    }

    const at = measured();
    const { looked } = height;

    if (looked === undefined) {
      height.looked = {
        at,
        block,
        changes: 0,
        least: block,
        most: block,
        peak: 0,
        reach: Math.abs(at - posted),
        side: Math.sign(at - posted),
      };
      soon(look);

      return;
    }

    const farther = fartherPast(looked, at, posted);
    const standing = looked.at === at;
    const least = standing ? Math.min(looked.least, block) : block;
    const most = standing ? Math.max(looked.most, block) : block;
    const recurs = block >= looked.least && block <= looked.most;
    const restless =
      standing &&
      looked.block !== block &&
      (looked.changes + 1 >= restlessLooks || recurs) &&
      (slope === undefined || slope < 1);

    if (!restless && (standing ? looked.block !== block : nearer(looked, at, posted) || farther)) {
      height.looked = {
        ...looked,
        at,
        block,
        changes: standing ? looked.changes + 1 : 0,
        least,
        most,
        peak: risen(looked, farther, Math.abs(at - posted)),
      };
      soon(look);

      return;
    }

    const content = restless ? most : block;

    if (unseen) {
      observed({ blockSize: content, inlineSize: inline }, true, restless);

      if (restless) {
        banded(at, most);
      }

      return;
    }

    const sample = { at, content, viewport: posted };

    height.atPosted = true;
    height.stood = at;
    judged(sample, restless, () => {
      if (fit !== undefined && fit.stage !== "sampled" && fit.stage !== "stopped") {
        verified(fit, sample, Math.ceil(content), restless);
      }
    });
  };

  /**
   * Take the island's acknowledgment of a post (`PageLanded`): keep its device pixel ratio, from
   * which the frame's next posts take their step, and, for the last post, the element's height
   * before it, which tells whether the post moved the element once it settles (`settledAt`).
   *
   * @param message The acknowledgment.
   */
  const landed = (message: Extract<PageMessage, { readonly kind: "landed" }>): void => {
    height.ratio = message.ratio;

    if (message.pixels === height.posted) {
      height.from = message.from;
    }
  };

  /**
   * Take the island's word that the last post has settled (`PageSettled`): its echo has come, to be
   * judged once the frame is at rest too (`look`), whatever the viewport did, so no echo waits on a
   * move. Every
   * move of the viewport before belongs to the post, and every one after is the host's own
   * (`fixedAt`).
   *
   * @param message The island's word.
   * @constraint The island settles a post once its element read the same height in two of its
   *   animation frames, so the frame's viewport, which follows the element's, has had a frame of
   *   the island's to reach the frame; and the frame judges after a rendering of its own. A viewport that reaches it later still is a move after the echo, the host's own, which posts nothing (`fixedAt`), unless it brings the viewport to a post whose echo was judged short of it (`rejudged`). The protocol rests on `postMessage`'s order and delivery between the
   *   two windows: no acknowledgment is dropped or reordered.
   * @constraint A residue: a host that keeps the frame element's own style at the last post it saw,
   *   plus a few pixels, until a timer of its own catches up (RED's `twovpslow`, the post plus 5 or
   *   9 px every 300 ms) holds the element where it stood when the island writes the next post, so
   *   the island settles it unmoved and the frame judges the echo at the old viewport; the host's
   *   later move to the post plus its offset is then the host's own, and posts nothing. No rule
   *   without a clock tells that host from a step tween that starts late: both show the island the
   *   element unmoved at the write, a rest, then a move nearer the post and a rest, and only a
   *   later move (the tween's next step, or none) tells them apart, while judging at that move
   *   judges a tween at its first pause (RED i10's N09). Against landed I10L with FP, which has no
   *   host-move rule and fits it, I10R′ under `twovpslow` (Chrome 158, 6 to 12 runs each): F19
   *   ends short in about 1 run of 6, SH10 405 px over in about 4 of 6 and short in 1 of 6, S1
   *   short in about 1 of 6; every other host RED and COLD run is no worse than it. Of the same
   *   class, both met by the probe a chain posts below a stop of slope 1 or more (`fitted`): a host
   *   that never applies a post leaves the frame waiting on that probe, unanswered; and a host that
   *   applies each post only at its next 100 ms tick (RED's `jitter100`) leaves the echo of the
   *   chain's post judged at the viewport it left, 466 for 777, so `99vh` over 300 px stood at 777
   *   for 1086 in about 1 run of 6, where landed I10L with FP fits it in no run of 9.
   * @see https://html.spec.whatwg.org/multipage/web-messaging.html#posting-messages
   */
  const settledAt = (message: Extract<PageMessage, { readonly kind: "settled" }>): void => {
    if (message.pixels !== height.posted || height.atPosted) {
      return;
    }

    height.moved = height.from !== undefined && Math.abs(message.height - height.from) > layoutUnit;
    height.settled = true;
    soon(look);
  };

  /**
   * Once the transitions that ran when a box was deferred have ended, judge the box last deferred,
   * where no observation since has judged one, whatever transitions run now: a stream of them, each
   * begun before the last ends, holds no box back for good.
   */
  const ended = (): void => {
    const { deferred } = height;

    soon(look);

    if (deferred === undefined) {
      return;
    }

    height.deferred = undefined;
    observed(deferred, false, false);
  };

  /**
   * Wait for transitions to end, each finished or cancelled, then, in a task after the rendering
   * they end in, whose own observation may judge the box first, judge the box deferred (`ended`);
   * unless the viewport moved meanwhile and transitions run again, which it started anew: then wait
   * for those (`afterAll`'s constraint).
   *
   * @param running The transitions that ran when the box was deferred.
   * @param from The viewport's height, as measured, where the box was deferred.
   */
  const endOf = async (running: readonly Animation[], from: number): Promise<void> => {
    await Promise.allSettled(running.map(({ finished }) => finished));

    const restarted = transitions();

    if (restarted.length > 0 && !stands(from)) {
      void endOf(restarted, measured());

      return;
    }

    setTimeout(ended, 0);
  };

  /**
   * The body the boot last set its declarations on and observes, the page's own until a PCI's
   * script puts another in its place; the root it last set them on, the page's own until a PCI's
   * script replaces it, as `document.open()` does (`listen`); and the root's `min-height` as the
   * boot last held it (`holdRoot`), none before its first hold.
   */
  const kept: { body: HTMLElement; held: string | undefined; root: HTMLElement } = {
    body: document.body,
    held: undefined,
    root: document.documentElement,
  };

  /**
   * The elements whose declarations the boot set again since the last animation frame, those whose
   * next setting waits for that frame, and whether the frame is asked for (`reasserted`).
   */
  const reassertion = {
    asserted: new Set<HTMLElement>(),
    framed: false,
    waiting: new Set<HTMLElement>(),
  };

  /**
   * Set the boot's declarations on one of its elements again: the wrapper's, the root's with its
   * `min-height` as last held, or the body's, each its own and important (`pinned`). An element
   * that is none of these now, a body or a root a PCI's script has put another in the place of,
   * takes nothing.
   *
   * @param element The element.
   */
  const repinned = (element: HTMLElement): void => {
    if (element === wrapper) {
      pinned(wrapper, wrapperPins);
    } else if (element === document.documentElement) {
      pinned(element, rootPins);

      if (kept.held !== undefined) {
        element.style.setProperty("min-height", kept.held, "important");
      }
    } else if (element === kept.body) {
      pinned(element, bodyPins);
    }
  };

  /**
   * Set the boot's declarations again on each element whose `style` attribute a PCI's script
   * wrote (`repinned`), each once an animation frame: an element set once already since the last
   * frame waits for the next, so a script that answers each setting by writing the attribute again
   * meets the boot once a frame, never in a chase of microtasks. The boot's own writes are taken
   * back from the mutation observer before it reports them, no change of the content's.
   *
   * @param elements The elements.
   */
  const reasserted = (elements: ReadonlySet<HTMLElement>): void => {
    const { asserted, waiting } = reassertion;
    const fresh = [...elements].filter((element) => !asserted.has(element));

    for (const element of elements) {
      (fresh.includes(element) ? asserted : waiting).add(element);
    }

    for (const element of fresh) {
      repinned(element);
    }

    if (fresh.length > 0) {
      mutations.takeRecords();
    }

    if (reassertion.framed) {
      return;
    }

    reassertion.framed = true;
    requestAnimationFrame(() => {
      const later = new Set(waiting);

      reassertion.framed = false;
      asserted.clear();
      waiting.clear();

      if (later.size > 0) {
        reasserted(later);
      }
    });
  };

  /**
   * The observations the frame has taken (`postHeight`) and the mutations and content events it has
   * noted, each counted; the observations counted at the last of those, and the mutations and
   * events at the animation frame a move's check began in; the viewport the last mutation that
   * moved the content, or the last content event, came at; whether a move's check is due
   * (`moveChecked`); and every content event that can bring content of its own, counted, the rest a
   * refused post waits for held back by each (`stilled`).
   */
  const moves = {
    at: 0,
    checking: false,
    events: 0,
    framed: 0,
    mutations: 0,
    observations: 0,
    seen: 0,
  };

  /**
   * Check, in a task after the rendering a mutation that moved the content lands in
   * (`markedChange`), or a content event (`eventMoved`), whether an observation came of it: where
   * none came since the last mutation or event, and none after that rendering began, the viewport
   * still where that came and no transition running, the content's extent a step or more off the
   * last observed is taken as an observation (`observed`), and the root held at it (`holdRoot`). A
   * mutation that moves the body and resizes no box, a late rule of its top margin, raises no
   * observation of the body's box or the wrapper's, nor does an animation's end that leaves that
   * margin where it ran to. Where a mutation or an event came after the rendering began, the check
   * waits for the next, whose observation may be that one's own. A mutation made while a
   * transition runs, or at a viewport the frame has not read the content at, marks no change and
   * starts no check.
   *
   * @constraint Checked at each mutation whatever it marked, a colour toggled as a transition of
   *   the root's height ran, in a host's move, posted the transition's end as the mutation's
   *   change, where the move is the host's own (`frame-boot.test.ts`, a mutation off the line as a
   *   transition runs).
   */
  const moveChecked = (): void => {
    requestAnimationFrame(() => {
      moves.framed = moves.mutations;
      setTimeout(() => {
        if (moves.framed !== moves.mutations) {
          moveChecked();

          return;
        }

        moves.checking = false;

        const { block, inline } = height;

        if (
          dom === undefined ||
          inline === undefined ||
          moves.seen !== moves.observations ||
          transitions().length > 0 ||
          measured() !== moves.at
        ) {
          return;
        }

        const content = extent();

        if (Math.abs(content - block) < step()) {
          return;
        }

        requestAnimationFrame(holdRoot);
        observed({ blockSize: content, inlineSize: inline }, false, false);
      }, 0);
    });
  };

  /**
   * Begin a move's check (`moveChecked`) at a content event that can bring content of its own
   * (`brought`), where it moved the content at the viewport the frame last read it at, as a
   * mutation's mark is judged (`markedChange`), and none is due: an animation's end can move the
   * body with no mutation of the document and no box resized, as one that leaves the body's top
   * margin where it ran to does.
   *
   * @constraint Checked at mutations alone, an animation of the body's top margin that a late sheet
   *   started stood the frame short of the content for good (352 for 456).
   */
  const eventMoved = (): void => {
    if (!markedChange()) {
      return;
    }

    moves.mutations += 1;
    moves.seen = moves.observations;
    moves.at = measured();

    if (!moves.checking) {
      moves.checking = true;
      moveChecked();
    }
  };

  const mutations = new MutationObserver((records) => {
    const body: HTMLElement = document.body;
    const restyled = new Set(
      [wrapper, document.documentElement, kept.body].filter((element) =>
        records.some(
          ({ attributeName, target }) => attributeName === "style" && target === element,
        ),
      ),
    );

    if (document.documentElement !== kept.root) {
      kept.root = document.documentElement;
      restyled.add(kept.root);

      for (const add of listenings) {
        add();
      }
    }

    if (body !== kept.body) {
      observer.unobserve(kept.body);
      restyled.delete(kept.body);
      kept.body = body;
      restyled.add(body);
      observer.observe(body, { box: "border-box" });
    }

    if (restyled.size > 0) {
      reasserted(restyled);
    }

    noted();

    const moved = markedChange();

    moves.mutations += 1;
    moves.seen = moves.observations;

    if (moved) {
      moves.at = measured();
    }

    if (moved && !moves.checking) {
      moves.checking = true;
      moveChecked();
    }
  });

  mutations.observe(document, {
    attributes: true,
    characterData: true,
    childList: true,
    subtree: true,
  });

  /**
   * Hold the root's box at the content's: write its `min-height`, its own important declaration,
   * as the extent the PCI's content takes in the document (`extent`), or the most the frame holds
   * content that keeps changing at where that is more (`Band`), in the root's own pixels (the
   * extent over the root's zoom, which scales every length of the root's), less its top margin and
   * its bottom margin, read after a leading 0 as the body's is, so its margin box ends where the
   * content does, or its border box where its bottom margin is negative, and never less than 0,
   * where its margins take the content's whole extent; the root's border box is
   * what its `min-height` sizes (`wrapper`). The body is out of the root's flow, so the root holds
   * nothing that lays out and would stand 0 px tall, its box none of the content's, which a host's
   * page reads as the frame's document (a frame whose root is as tall as its frame). The root's
   * box places nothing the frame measures, the body positioned in the initial containing block, so
   * a write resizes no box the frame observes, but where it lets the root's box overflow the
   * viewport it may bring a scroll bar, which narrows the body: so it is written at the animation
   * frame after an observation, never in it, where that narrowing is an observation of its own,
   * and at the animation frame after each `resize` (`resized`), since a margin of the viewport's
   * height moves with the frame where the content does not.
   * The boot's own write is no change of the content's, so the mutation it makes is taken back from
   * the mutation observer before it reports it: reported, it would mark a content signal
   * (`noted`), which posts the next dropped echo at once (`held`) and spoils a chain's probe
   * (`probedAt`).
   *
   * @constraint Written in the observation itself, the root's growth past the viewport brought a
   *   scroll bar in that rendering, the body narrowed from 784 px to 769, and Chrome reported an
   *   error at the window, "ResizeObserver loop completed with undelivered notifications", which
   *   the frame takes as an uncaught error (`onError`): 380 px of content grown to 390 in a
   *   viewport of 400, the body's margins 8, in Chrome 158 with its scroll bars shown
   *   (`pci-probe/root-hold-scrollbar.mjs` in the lane's directory). Written at the animation frame
   *   after, no error. Headless Chrome hides its scroll bars, so the specimen suites never see it.
   * @constraint Held only at observations, the root under a top or a bottom margin of the
   *   viewport's height (`html{margin-top:100vh}`, `html{margin-bottom:100vh}`) kept the hold made
   *   at the viewport before the host's resize, where the content had grown and no observation came
   *   after: the root ended at 1623 px in a frame of 1090, in 12 of 32 such pages. Held again at
   *   the animation frame after each `resize`, none of 64.
   * @constraint Left below 0 where the root's margins take the content's whole extent, the
   *   `min-height` is no value, which leaves the last hold standing: the same root ended at 1623 px
   *   in a frame of 1090, the content's extent a fraction of a pixel short of the viewport, in 10
   *   of 32 such pages; and under the top margin alone, over content whose height ends 0.3 px past
   *   a whole pixel, at 847 in a frame of 457, in each of three runs.
   * @see https://drafts.csswg.org/css-sizing-3/#min-size-properties
   * @see https://drafts.csswg.org/css-viewport/#zoom-property
   * @see https://drafts.csswg.org/resize-observer/#html-event-loop
   * @see https://dom.spec.whatwg.org/#dom-mutationobserver-takerecords
   */
  const holdRoot = (): void => {
    const style = getComputedStyle(document.documentElement);

    kept.held = `${String(
      Math.max(
        0,
        Math.max(extent(), height.band?.content ?? 0) /
          Number.parseFloat(style.getPropertyValue("zoom")) -
          Number.parseFloat(style.getPropertyValue("margin-top")) -
          Number.parseFloat(`0${style.getPropertyValue("margin-bottom")}`),
      ),
    )}px`;
    document.documentElement.style.setProperty("min-height", kept.held, "important");
    mutations.takeRecords();
  };

  /**
   * Post the frame's height: the extent the PCI's content takes in the document (`extent`), in CSS
   * pixels rounded up, read at each observation of the body's border box or the wrapper's, but one
   * of the wrapper's alone that finds the extent as it was, once the island's `load` has written
   * the PCI's markup; except that the echo of a post the frame made for an echo posts a
   * contracting content's fixed point, or nothing. Before the markup the document holds nothing,
   * and its height, its body's margins, would shrink the frame for nothing.
   *
   * @param entries The observation's entries: the body's, the wrapper's, or both, the box's inline
   *   size the body's where its entry is among them (`Box`).
   * @constraint The extent is read from the body's rectangle, which the boot holds out of the
   *   root's flow and as tall as what is in it, so a post sets the frame's height and changes no
   *   box the observation watches: the frame posts once for each change of its content. What moves
   *   the rectangle and resizes no box (a transform on the body, its top margin) is read in a task
   *   after the rendering of the mutation that made it (`moveChecked`), or, where no mutation made
   *   it (a rule changed through the CSSOM), at the next observation; a transform or an out-of-flow
   *   position inside the body moves neither, so what it moves below the body is not read.
   * @constraint A PCI's script can still hold the body's height, from a shadow root of its own on
   *   the body, whose `:host` rule outranks the body's own important declarations: the body then
   *   resizes for nothing in it, so the wrapper is observed too, and its bottom read beside the
   *   body's (`extent`): under a `:host` height of 200 px, the frame stayed at 341 px for 479 of
   *   content with the wrapper unobserved, and at 216 for 416 with its bottom unread. A body of the
   *   PCI's own put in the page's place takes the boot's declarations in the microtask after and is
   *   observed in the page's body's place (`reasserted`).
   * @constraint The wrapper is observed for the extent it can add, so an observation of it alone
   *   that finds the extent as it was is none: the wrapper, the body's `div` to a page's rules, can
   *   be sized from the viewport's height (`max-width: 100vh`), and so resize alone at a post's
   *   viewport. Taken for a change while the post was on its way, that resize had the echo posted
   *   once more at the same height, and the PCI's drawing that came while that post was on its way
   *   was judged its echo at the same viewport, a stop: the frame stood at 650 for 1132 in 27 runs
   *   of 100 laid out sixteen at once, and in 43 of 200 on the page drawn from the catalogue it was
   *   found on, where a frame that observes the root alone fits both in every run
   *   (`frame-catalogue-shard.ts`).
   * @constraint Content sized from the viewport's own height (`vh` units, an orthogonal flow, whose
   *   available inline size is the viewport's height) may have no height to post: at a viewport of
   *   `V` it is `V + c` (or `2V + c`, two stacked full-height panels), so each post would grow the
   *   frame without end. The viewport's height changes only when the island applies the frame's
   *   own post, so the first observation made once the viewport has come to stand at the height
   *   last posted, the frame's width as it was, is that post's echo, whatever content signals came
   *   between: a PCI whose script writes the document every frame (an animation by script, a
   *   spinner) or at each `resize` (content sized from `innerHeight`, the mobile `--vh` fix) raises
   *   a signal before every observation, and an echo that waited for none would never come (RED
   *   i5: a heading over `100vh` under a script's animation grew to 103,104 px). A height media
   *   query also changes only in an echo, since it reads the viewport, and has a fixed point one
   *   post away: 400 px of content that a `(min-height: 400px)` query grows by 200 is 616 once the
   *   frame is 416. So the first echo after a post that was no echo's is posted, once more: a step
   *   query has reached its height and raises no observation. In Chrome the observation of a
   *   rendering update comes before that update's `resize`, so the viewport is looked at again in a
   *   timer after each `resize`, never in its listener.
   * @constraint At the echo of that post, the two echoes' viewports and the content's unrounded
   *   extents there give the content as a line, `a·V + c`, which content sized from the viewport
   *   is, since a viewport length is a fixed fraction of the viewport's height. Where `0 < a < 1`
   *   the content contracts and has a fixed point, `c / (1 − a)`, which is posted: `50vh` over
   *   300 px of content, with the body's margins, is 632 once the frame is 632, a height no number
   *   of echoes reaches. Where `a ≥ 1`, `V + c` and `2V + c`, there is none: the frame probes below
   *   its second post, goes back to it and stops there, the viewport scrolling its overflow.
   * @constraint A change between the two echoes, a step query whose threshold lies between them, a
   *   script's write or a picture laid out in that rendering, makes the line no description of the
   *   content, and its error grows as `1 / (1 − a)`: `50vh` over 300 px with 60 px more at
   *   `(min-height: 500px)` reads `a = 0.996`, a fixed point of 29,553 px for content whose own is
   *   752 (COLD i6). So the estimate's own echo checks it: where the content there does not fit the
   *   posted height, the line through the second echo and this one, both past the step, is fitted
   *   once more and its fixed point posted, or, where its slope is not between 0 and 1, the
   *   content's own height; and where that post does not fit either, the content's own height.
   *   Where the body's box does not change at the estimate, no observation comes, so the timer
   *   after its `resize` checks it against the content last observed. The frame ends at a height
   *   that fits, or at its content's own, never at an estimate that does not fit: exact within
   *   four posts for content that is a line on each side of one step. A chain posts its first
   *   post, its first echo's, an estimate, a refit and the content's own height, then, for a
   *   change those find off the kept slope, an estimate, a refit and the content's own height once
   *   more; where the judgment of its last echo posts nothing with the content a step or more off
   *   the post, the post is followed along the kept slope (`pursued`), all within the posts an
   *   episode holds (`episodePosts`); and once more at a signal (RED i6's `95vh` over 300 px with a
   *   late step posts seven, then its fixed point, 25,540, at that follow, its eighth, which fits,
   *   and nothing at its loads, held by a test). No post is above the content observed
   *   plus the viewport it was observed in: an estimate beyond that posts that, which its echo
   *   checks (RED i6's uneven staircase, 416 px with 200 more at one height and 198 at another,
   *   reads `a = 0.99` and would post 20,416 for 814).
   * @constraint A dropped echo whose content does not grow as fast as the viewport (`a ≠ 1`,
   *   which `V + c` is not) may hold a change that came with it: a picture whose layout lands in
   *   that very rendering, whose `load` comes after the observation (Chrome 158 delivers the
   *   observation of a picture's new size before its `load`, and of a font face's swap before
   *   `loadingdone`, which a face's `loaded` signals in its place, `watchFaces`); or a PCI's own drawing, whose mutation signals before the observation, as a
   *   `MutationObserver`'s callback runs in the microtask after the script that mutated, before the
   *   rendering, and which raises no signal after it. So the echo's height is posted at the next
   *   content signal, or at once where a signal has come since the last post; once until the next
   *   post that is no echo's. `V + c` content posts nothing, and other content sized from the
   *   viewport grows the frame at most once more (specimen's shade-parts suite on a rule that
   *   waited for a later signal: a tap missed `rectangle-vertical-2`'s first part in 2 runs of 4;
   *   `logs22/i6b-alpha/` in the lane's directory).
   * @constraint A change of the content at a fixed viewport, the frame's width as it was, is no
   *   echo, and a new chain for it re-adds the overflow content sized from the viewport has: COLD
   *   i6's T1, a heading over `100vh` beside 20 px shown and hidden every 400 ms, grew 88 px a
   *   toggle, 3286 px in 6 s. So the slope a line measured is kept, a fact of the content, until
   *   the frame's width changes or the content is found off it; and a change at a fixed viewport
   *   starts no chain. Where the slope contracts, the fixed point of the line of that slope through
   *   the content now is posted, an estimate its echo checks. Where the content grew at least as
   *   fast as the viewport and still overflows the frame, no height fits it while it still does,
   *   and a chain for each change ran COLD i6's P2, P5, P6, P11 and P15, a full-height block or two
   *   beside a block shown and hidden or resized every 400 ms, to Chrome's limit of 33,554,432 px
   *   in 9 s; but one viewport cannot tell that content from content the change no longer sizes
   *   from the viewport, a full-height splash replaced by the task, which stayed short for good
   *   (COLD i7's SC2). So the frame probes one quantum below its stop, and that echo and the stop
   *   give the content's line past the change: where it still grows at least as fast and
   *   overflows, the frame goes back to its stop, two posts a change; otherwise a chain starts
   *   there (`probedAt`). Where the frame fit its content before the change, the viewport plus the
   *   change is posted, the frame moving as the content did, and a dropped echo a signal posts is
   *   followed so too. That post's echo must grow as the slope says, to within the pixel a post
   *   rounds to. Where it does not, the change's sample and the echo,
   *   both past the change, give the content's line, which is fitted as the first two echoes are,
   *   once for each change: RED i6's picture laid out between the two echoes of `50vh` content
   *   read a slope of -0.55, and its `load` posted a height whose echo was dropped, 34 to 50 px
   *   short in 13 trials of 24. Where the post would be none, or content that grew with the
   *   viewport now fits within it, the slope is forgotten and a chain starts from the content's
   *   own height.
   * @constraint A change observed while a post is on its way, the viewport not yet at it, is the
   *   content that post's echo will show, so it waits for that echo, or, where the body's box does
   *   not change when the post lands, for the look after the island's settled word; a chain started for it from
   *   nothing added the overflow of content sized from the viewport again. Where only a change
   *   beside a kept slope waited, an echo that never came, at a zoom whose viewport no exact height
   *   matched, kept the frame from ever keeping a slope, so each change started a chain, and `V +
   *   c` grew to 131,562 px in 9 s (COLD i7's r4 at a zoom of 1.25): unbounded posts, not a
   *   freeze, since nothing waited. With every change waiting, an echo that never comes costs no
   *   post beyond the one on its way; and plate's island says when every post has settled, so
   *   every echo comes (`settledAt`), the viewport moved or not.
   * @constraint A mutation of the document signals before the observation of the layout it
   *   changes, so it is that observation's, which posts it: it posts no dropped echo, only marks
   *   that a drop the observation makes is posted at once. A content event (a `load`, an `error`, a
   *   font face loaded, an animation's or a transition's end) comes after the observation of the
   *   layout it reports, and posts a dropped echo that may hold it. Each of COLD i6's toggles had
   *   posted the panels' held drop by its mutation, its own observation then landing in flight.
   * @constraint While a CSS transition runs, its frames change the body's box each frame, and one
   *   on a viewport length restarts at each post, since a post moves the viewport: COLD i6's TR2, a
   *   heading over a full-height block whose height transitions in 300 ms, posted about 5 px a
   *   frame, 500 posts in 9 s, still growing, and two such panels reached Chrome's limit. So an
   *   observation while one runs that can move a box (`transitions`) is deferred, and the box
   *   judged at the first observation after none runs, or, once the transitions that ran at its
   *   observation have all settled, finished or cancelled, in a timer after (`ended`), whatever runs
   *   then: a stream of transitions, each begun before the last ends, holds no box back for good.
   *   The frame's look after a settled word judges nothing while one runs, so that box is the echo it is. Its
   *   `transitionend` comes before that last observation, so a drop that box makes is posted at
   *   once, and checked against the slope: a step that a transition brings in fits (COLD i6's TR3,
   *   1032), and two full-height panels stop after one post more. A transition that only paints
   *   defers nothing: COLD i7's TRX2, 300 px with 200 more beside an opacity transition kept
   *   running, stayed at 316 for 516.
   * @constraint What is left:
   *   - a media query that flips at the posted height, `.x { height: 400px }` under
   *     `@media (min-height: 600px) { .x { height: 0 } }`, whose content shrinks as the frame grows
   *     (`a < 0`, as content that subtracts a viewport length does): the frame stops short with its
   *     content scrolling (477 for 877), or, after a later signal, tall with blank space below the
   *     content (877 for 477);
   *   - a query whose fixed point is more than one post away may stop one post short, scrolling,
   *     where its later steps land in the echoes: their growth, as even as `V + c`'s, gives `a = 1`;
   *     a step that lands after the frame has looked at its viewport is a change of its own, and
   *     posted;
   *   - a change no signal reports (a stylesheet rule changed through the CSSOM, a hover) that lands
   *     in a dropped echo is not posted until the content next changes;
   *   - a dropped echo in a chain refitted off the kept slope is posted at a signal with no check;
   *   - a web font face that joins the document after an observation and loads before the next,
   *     with a post from a timer between its mutation and its swap, signals nothing, so a swap that
   *     lands in a dropped echo then waits for the content's next change (`watchFaces`);
   *   - content that grows with the viewport keeps its frame where it stopped while the content
   *     overflows it, so a block that grows beside it scrolls, and is not followed; each change
   *     there moves the frame one quantum and back, the probe;
   *   - a change beside content of slope 1 or more that leaves content whose slope lies within
   *     what a probe resolves of 1, 1/16 for a probe of a pixel (`97vh` over a block), reads as
   *     still growing as fast as the viewport, and the frame goes back to its stop, scrolling;
   *   - a query whose fixed point is more than one post away, stopped one post short, is reached
   *     only at its next change, whose probe finds it no longer growing there (COLD i6's P10, 616
   *     for 816, then 836 and 816 in one post a toggle);
   *   - no rule of the island's height and `D′` names the frame's viewport exactly, the best of
   *     those tried matching 1396 of 1620 posts across 20 pairs of zoom and ratio, and a move of the
   *     element is not sure to move the viewport, so an echo is the island's settled word, never a
   *     viewport the post should give (`settledAt`), and a probe the pipeline swallowed goes twice
   *     as far (`probedAt`);
   *   - a post the island settles early, a host's tween whose first two frames move the element by less than 1/64 px or that rests between its steps, is echoed where the viewport stands then, the tween's later steps posting nothing, and judged once more at its rest at the post (`rejudged`, `landHeight` in `#plate/ui/portable-custom/landing.ts`), so a change between a chain's first two echoes under such a tween skews their line as under a plain host (RED i7‴'s step-tween P1 stops at 1560 in the vm);
   *   - a change of the content that lands in the observation of a host's own move is not posted until the content next changes at a fixed viewport (`fixedAt`);
   *   - content that grows at least as fast as the viewport stops at its chain's second post, `c(c(V₀))` from the viewport `V₀` the frame booted in: the second echo is what tells no height fits, and the first is posted once more for a step query's sake (two full-height panels and 20 px from 150: 336, then 708; RED's P11 268, then 410);
   *   - a host's own map of each post, which the frame never answers (`fixedAt`), leaves content of slope `a` at its fixed point `F` in a viewport of the host's `h(F)`, `(1 − a)·(h(F) − F)` px taller than its content: 6.5 px beside `50vh` under a host adding 13 px (645 for 639), 31.6 under a tenth (695 for 664); fitting it exactly answers the host's move;
   *   - a viewport that reaches the frame after the island settled its post is the host's own
   *     move (`settledAt`);
   *   - a change of the island's device pixel ratio reaches the frame in the next acknowledgment,
   *     so one post at most takes its step from a stale one;
   *   - a host's own move of the frame while a post is on its way is that post's, its echo where
   *     the viewport stands once the post settled;
   *   - a CSS animation (not a transition) on a viewport length restarts at each post too, and is
   *     not deferred: an infinite one would never end to be judged at;
   *   - a host that moves the frame element every frame for ever settles no post, and the frame
   *     waits, its height the host's (`landHeight`);
   *   - a change while a transition that can move a box runs is posted only once the transitions
   *     running at its observation have ended;
   *   - a second step between an estimate and its check leaves the refit off by that step; the
   *     content's own height posted then is checked against the kept slope and fitted from its own
   *     two samples, so COLD i6's F18, 60 px at `(min-height: 500px)` and 100 px at 900 on `50vh`
   *     over 300 px, ends at 752, fitting, in six posts, where it had stopped at 808 for 780; a
   *     third step there would leave that fit off by it;
   *   - content that shrinks as the viewport grows faster than the viewport does (`a ≤ −1`), as a
   *     step does, has no fixed point a line through two echoes finds, and stops with blank space
   *     or scrolling; between −1 and 0 (`calc(900px − 50vh)`, `a = −0.5`) the chain's two echoes
   *     give the fixed point (`fitted`);
   *   - content that contracts with a slope near 1 (`99vh` over 300 px) has a fixed point far above
   *     its content (31,550 px from a viewport of 777), which the bound holds each post below, so
   *     the frame stops at its content's own height after five posts, 4300, scrolling 273 px;
   *   - content that grows at least as fast as the viewport and changes every frame from its first
   *     rendering, held at the most its looks find while it changes (`heldAt`), posts that most
   *     once more where it comes to rest at the chain's second echo, a doubling past a frame that
   *     follows every settled height: two full-height panels beside 600 px shown and hidden every
   *     frame for 2 s end at 4919 px, that frame at 1848, and beside 20 px at 1432, that frame at
   *     691; `50vh` over 300 px toggled so takes six posts where that frame takes three, and fits
   *     as it does (Chrome 158).
   * @source Resize Observer: `ResizeObserverOptions.box` and its `border-box`, and
   *   `ResizeObserverEntry.borderBoxSize`; Chrome 158, probed through this frame page
   *   (`car-i2/probe/order-probe.mjs` and `echo-probe.mts` in the lane's directory): the
   *   observation before the `resize`, each case of content sized from the viewport ending within
   *   two posts, the step query reaching 616, the flipping query stopping (`car-i5/probe/`),
   *   `50vh` over 300 px reaching 632, a step between its echoes ending at 752, and T1 staying
   *   within 20 px of its first stop (`car-i6/probe/`), and COLD i6's runaways and transitions
   *   bounded, COLD i7's SC, PIC, TRX and zoom cases and RED i7's SH cases (`car-i7/probe/`, in the
   *   lane's directory).
   * @see https://drafts.csswg.org/resize-observer/#dom-resizeobserverboxoptions-border-box
   * @see https://drafts.csswg.org/resize-observer/#dom-resizeobserverentry-borderboxsize
   * @see https://html.spec.whatwg.org/multipage/webappapis.html#update-the-rendering
   */
  const postHeight = (entries: readonly ResizeObserverEntry[]): void => {
    const body = entries.find(({ target }) => target !== wrapper);
    const [box] = (body ?? entries[0])?.borderBoxSize ?? [];

    moves.observations += 1;
    watchFaces();
    requestAnimationFrame(holdRoot);

    if (box === undefined || dom === undefined) {
      return;
    }

    const at = { blockSize: extent(), inlineSize: box.inlineSize };

    if (body === undefined && height.deferred === undefined && at.blockSize === height.block) {
      return;
    }

    const running = transitions();

    if (running.length > 0) {
      height.deferred = at;
      void endOf(running, measured());

      return;
    }

    height.deferred = undefined;
    observed(at, false, false);
  };

  listen(() => {
    for (const name of contentEvents) {
      document.addEventListener(name, name === "transitionend" ? signal : brought, {
        capture: true,
      });
    }
  });

  const observer = new ResizeObserver(postHeight);

  observer.observe(document.body, { box: "border-box" });
  observer.observe(wrapper, { box: "border-box" });

  /**
   * The element of the frame holding each pointer's capture, as the browser says it took and lost
   * it: where a drag's release goes.
   */
  const captured = new Map<number, Element>();

  /**
   * Note the element that took a pointer's capture.
   *
   * @param event The `gotpointercapture` event.
   */
  const tookCapture = (event: PointerEvent): void => {
    if (event.target instanceof elementInterface) {
      captured.set(event.pointerId, event.target);
    }
  };

  /**
   * Forget the element that held a pointer's capture as it loses it.
   *
   * @param event The `lostpointercapture` event.
   */
  const lostCapture = (event: PointerEvent): void => {
    if (captured.get(event.pointerId) === event.target) {
      captured.delete(event.pointerId);
    }
  };

  listen(() => {
    document.addEventListener("gotpointercapture", tookCapture, { capture: true });
    document.addEventListener("lostpointercapture", lostCapture, { capture: true });
  });

  /**
   * Hand a release the island heard outside the frame to the element holding that pointer's
   * capture, as the release the browser would have given it, and end the capture: a pointer's
   * capture does not reach across the frame's edge, so a drag begun in the frame and let go outside
   * it ends where it was let go. A pointer no element holds is a release of no drag here, and
   * nothing happens.
   *
   * @param message The release, in the frame's client coordinates.
   */
  const releaseHeard = (message: Extract<PageMessage, { readonly kind: "release" }>): void => {
    const holder = captured.get(message.pointerId);

    if (holder === undefined || !holder.hasPointerCapture(message.pointerId)) {
      return;
    }

    holder.dispatchEvent(
      new pointerEventInterface(message.type, {
        bubbles: true,
        button: message.type === "pointerup" ? 0 : -1,
        buttons: 0,
        cancelable: true,
        clientX: message.x,
        clientY: message.y,
        composed: true,
        isPrimary: message.isPrimary,
        pointerId: message.pointerId,
        pointerType: message.pointerType,
      }),
    );

    if (holder.hasPointerCapture(message.pointerId)) {
      holder.releasePointerCapture(message.pointerId);
    }
  };

  /**
   * Read the content where the frame's viewport now stands, before any listener of the page's
   * answers the move (`markedChange`); where the frame read the content at this viewport since the
   * post (`read`) and it stands a step or more off that now, with no transition running, the
   * content changed, taken as an observation in a task after this rendering where no observation or
   * later `resize` has come since, since the body's box may be as tall as at the viewport it
   * left and raise none, and where one has come, that observation is the change's own; and take the
   * move once the last post's echo has been judged, in a task after its `resize`: the viewport
   * stands where it now is, so the next change of the content is one at a fixed viewport
   * (`fixedAt`). Where that is within a step of a post whose echo was judged short of it, the
   * host's tween has reached the post, and the echo is judged there once more (`rejudged`). A
   * host's own move beside content that does not depend on the viewport's height raises no
   * observation of the body's box, and only this tells the frame of it. Not while a transition
   * that can move a box runs: the box's own observation takes the move once the transition ends. A
   * box deferred for a transition that has ended is judged where this move stands, as a change at a
   * fixed viewport. Where the boot holds the root, it holds it again at the animation frame after
   * (`holdRoot`), whose margins of the viewport's height move with it. Where the last post's echo
   * was taken before its move reached the frame (`look`'s `early`), this move is the one it waited
   * for: the echo is judged here, at the viewport the move left, where no observation of the body's
   * box need come, the content not depending on the viewport's height.
   *
   * @constraint Taken only at the next observation, a host's move that raised none came with the
   *   content's next change, which read as the host's move and posted nothing: under a host adding
   *   13 px after each post, the flip with 300 px added at 2 s stood at 490 for 1177 for good (RED i7‴'s SH10, Chrome 158); and under a host tweening each post in 100 ms steps a tween whose late steps changed no box, past the last threshold of content in steps, never had its rest at the post judged: RED's staircase stood at 1430 for 814, and the flip with its block removed at 877 for 477.
   * @constraint Taken at the `resize` while a transition on a viewport length still ran, the move made that transition's end read as a change at a fixed viewport, and two full-height panels chained at each of a tween's posts, to 169,968 px in 9 s (RED i7‴'s TR4 under the step tween, Chrome 158).
   * @constraint Left alone while a box deferred for a transition that had ended still waited for its
   *   judgment, a host's move in that wait set the box's change aside as the host's: 50 px added
   *   to 400 px of content as a transition on it ended, with the host moving the frame from 416 to
   *   316, was never posted, the frame cut (RED i10's N18).
   * @constraint Read only at observations, a change made as a host moved the frame to a viewport it
   *   had not read stood as the host's move, and a host that then moved it back and forth between
   *   that viewport and one it had read raised no observation, the content as tall at both: the
   *   staircase beside a digit written in every rendering, with 300 px added at 2 s, stood at 834
   *   for 1132 in 5 runs of 10 under `pastjitter` (RED i10r8's X6).
   * @constraint Taken as an observation at the `resize` itself, ahead of that rendering's own
   *   observation of the content, a change was judged twice: a 100vh splash replaced by 1500 px
   *   under a host moving the frame between its post and a pixel past it in every rendering probed
   *   a step below its stop, the second observation spoiled the probe, and the frame stood at 182
   *   for 1516 in 7 runs of 18, the strand at 326 in 9 (COLD i10's SC2 and STR under fin8j's
   *   jitter).
   * @constraint Judged only at an observation once its move came, an echo taken before the move
   *   beside content that no longer depends on the viewport's height waited for an observation
   *   that never came, and the frame stood a step or more short of content it had read: a block
   *   grown twice just after the frame's first post, to 470 px and then to 800, under 30 ms of
   *   work at each rendering, stood at 521 to 523 for 844 in 8 runs of 40 (the adversarial
   *   review's `bandK3Dr`, Chrome 158).
   */
  const resized = (): void => {
    if (kept.held !== undefined) {
      requestAnimationFrame(holdRoot);
    }

    const at = measured();
    const content = extent();
    const { inline, read } = height;
    const [, was] = [...read].find(([stood]) => !apart(stood, at)) ?? [];

    const anchor = { at, content };
    const differs =
      was !== undefined &&
      inline !== undefined &&
      Math.abs(content - was) >= step() &&
      transitions().length === 0;

    height.anchor = anchor;
    read.set(at, content);

    if (differs) {
      height.reread = [at, was];
    }

    setTimeout(() => {
      const { atPosted, block, early, posted } = height;

      if (differs && height.anchor === anchor) {
        observed({ blockSize: content, inlineSize: inline }, false, false);

        return;
      }

      if (!atPosted || posted === undefined || transitions().length > 0) {
        return;
      }

      if (early && inline !== undefined && !stands(height.stood)) {
        observed({ blockSize: block, inlineSize: inline }, true, false);

        return;
      }

      if (early) {
        return;
      }

      const now = measured();

      height.stood = now;
      rejudged({ at: now, content: block, viewport: posted }, Math.ceil(block));
    }, 0);
  };

  listen(() => {
    window.addEventListener("resize", resized);
  });

  /**
   * Act on a message from the island: only one from the parent window the frame booted under
   * (`host`), carrying this frame's nonce; a `load` only where it carries this page's digest, which
   * is checked before the message's shape, so a `load` of an island older than any field the frame
   * reads now is refused as stale, not passed over.
   *
   * @param event The message event.
   */
  const onMessage = (event: MessageEvent): void => {
    const data: unknown = event.data;

    if (event.source !== host || !isObject(data) || data["nonce"] !== nonce) {
      return;
    }

    if (data["kind"] === "load" && data["digest"] !== own) {
      const carried = data["digest"];

      post({
        failure: isString(carried) ? { cause: "stale", digest: carried } : { cause: "stale" },
        kind: "failed",
        nonce,
      });

      return;
    }

    if (!isPageMessage(data)) {
      return;
    }

    switch (data.kind) {
      case "complete": {
        complete();
        break;
      }
      case "instantiate": {
        instantiate(data);
        break;
      }
      case "landed": {
        landed(data);
        break;
      }
      case "load": {
        load(data);
        break;
      }
      case "settled": {
        settledAt(data);
        break;
      }
      case "release": {
        releaseHeard(data);
        break;
      }
    }
  };

  let touchedAt = Number.NEGATIVE_INFINITY;

  /**
   * Tell the island the child's input reached the frame, at most once per beacon period, by the
   * input event's own time, until the PCI has completed, after which the frame relays nothing and
   * the island removes it. Only an event the browser fires for the user's own action counts
   * (`isTrusted`): a PCI's script that calls `click()` or dispatches an event is no child. A key
   * held down repeats its `keydown` (`repeat`) for as long as it is held, a book left on the
   * keyboard as well as a finger, and a repeat is no new action, so it is not relayed.
   *
   * @param event One of the child's input events, at the frame's window.
   * @constraint A frame runs arbitrary PCI code, which the page beside it does not: an
   *   `element.click()` or a dispatched event there would hold the beacon up after the child has
   *   gone, past its idle limit (RED's B3). A `scroll` is trusted whatever moved the scroller,
   *   a script's `scrollIntoView`, a ticker or the frame settling its height as well as a
   *   finger, so it is on no roster the frame relays ({@link relayedEvents}): the wheel, the
   *   touch and the keys that scroll by hand come with their own.
   *   What this does not stop: a PCI's code runs in the frame's realm, reads the nonce in the
   *   frame's URL and can post a `touched` of its own to the island, as it can post any message;
   *   presence relayed from a PCI rests on the PCI's good faith.
   * @see https://dom.spec.whatwg.org/#dom-event-istrusted
   */
  const touched = (event: Event): void => {
    const repeated = "repeat" in event && event.repeat === true;

    if (
      !completed &&
      event.isTrusted &&
      !repeated &&
      event.timeStamp - touchedAt >= touchPeriodMs
    ) {
      touchedAt = event.timeStamp;
      post({ kind: "touched", nonce });
    }
  };

  listen(() => {
    for (const name of relayedEvents) {
      window.addEventListener(name, touched, { capture: true, passive: true });
    }

    window.addEventListener("message", onMessage);
  });
  post({ kind: "booted", nonce });
};

/**
 * Write the boot as a frame page writes it, the one way every host's page does: the function's
 * source text, run once in strict mode, as the PCI contract asks of the context a PCI's code runs
 * in, handed the page's digest. The text holds no `</script` and no `<!--`, which would end or bend
 * the script element: the boot's source has neither, and a digest is hexadecimal. A page written
 * with `frameScriptOf("")` is the page with its own digest written empty, whose SHA-256 is the
 * page's digest (`frameDigestOf` in `#plate/ui/portable-custom/frame-page.ts`).
 *
 * @param digest The page's digest, or the empty string for the page its digest is taken of.
 * @returns The script's text.
 */
export const frameScriptOf = (digest: string): string =>
  `"use strict";(${String(bootFrame)})(${JSON.stringify(digest)});`;

/**
 * Write a frame page's digest as the one rule writes it: the page's SHA-256 (of its HTML with its
 * boot written by `frameScriptOf("")`) in lowercase hexadecimal, two digits a byte. It imports
 * nothing, so a host's page that cannot load plate's `effect` (AlphaTest's player) follows the rule
 * by this text; plate's `frameDigestOf` (`#plate/ui/portable-custom/frame-page.ts`) brands what it
 * gives, the brand's one maker.
 *
 * @param sha256 The SHA-256 of the page's HTML, its own digest written empty.
 * @returns The digest's text.
 */
export const frameDigestHexOf = (sha256: Uint8Array): string =>
  Array.from(sha256, (byte) => byte.toString(16).padStart(2, "0")).join("");
