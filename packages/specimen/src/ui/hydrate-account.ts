/**
 * The account a hydrated page keeps of its media for plate's read-aloud suite
 * (`#specimen/ui/read-aloud-browser.test.ts`), installed before the page hydrates
 * (`#specimen/ui/hydrated.ts`): every media event of every recording from its entry into the page
 * on, in order, by the recording's name, its file's name without `.wav`, with its position as the
 * event came, the page's frames' with them; every moment two recordings sounded at once in one
 * page; and every play the page has asked for that has yet to settle. A play is asked for when its
 * recording fires `play`, the answer of the session or island a press reached, and it settles when
 * the recording sounds (`playing`), pauses, ends, fails at the element itself, or is emptied or
 * aborted: the events with which HTML settles a `play()`'s promise. A rule waits on what is
 * certain to come whether the page is right or broken: the frames after a press and the page's next
 * idle period, which come after every `play` the press caused, then every play asked for settled
 * ({@link PageAccount.idle}); never on a delay. It also tells the harness each recording load the
 * page lets go, so the harness's count of a recording's open requests drops the moment the page
 * abandons one, never later than Chrome reports the next. It follows every media element a script
 * of the page or of a frame starts a load on, one never put in the page among them, as well as
 * every one that enters a document it follows.
 *
 * Test support for plate's UI suite under `src/ui/`; it runs in the browser alone.
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/media.html#playing-the-media-resource
 */

/**
 * One recording as the page holds it now: its name, whether it is still in the document, has
 * ended, is muted, is paused and sounds, the file it plays, its control's pressed state and
 * notice, its position, its length as the page knows it, in seconds (`Infinity` while the page
 * knows no end of it, as of a stream it has not read to its end, `NaN` before its metadata), and
 * the last `MediaError` it fired `error` for, its code and Chrome's message naming the cause, as
 * they stood at that event: a later load clears the element's own, as plate's retry does, and
 * leaves this. None where it fired none: a failed `source` alone reaches the element as no
 * `MediaError`.
 */
export interface Recording {
  readonly detached: boolean;
  readonly duration: number;
  readonly ended: boolean;
  readonly error: { readonly code: number; readonly message: string } | null;
  readonly label: string;
  readonly muted: boolean;
  readonly notice: string;
  readonly paused: boolean;
  readonly pressed: string;
  readonly sounding: boolean;
  readonly src: string;
  readonly time: number;
}

/**
 * One thing the page saw: a media event of the recording named, at its place among every event
 * the account saw, from 0, and the recording's position, in seconds, as the event reached the
 * account.
 */
export interface Seen {
  readonly at: number;
  readonly event: string;
  readonly label: string;
  readonly time: number;
}

/**
 * What the suite reads and does in the page, on `window.account`.
 */
interface PageAccount {
  /**
   * The account's own id for the document it runs in, sent with every word to the harness: a
   * navigation within the document keeps it, and a new document's account has a new one.
   */
  readonly realm: string;
  /**
   * Follow a frame of the page as the page is followed, from now on: every media element in its
   * document, every one that enters it, and every one a script of its realm starts a load on.
   *
   * @param frame The frame's document.
   */
  readonly adopt: (frame: Document) => void;
  /**
   * Play a media element of the host's own, outside every island, as a host's media would: heard,
   * or muted and looping, as a decorative video plays; in the page, or in a frame of it. Its play
   * is left to settle as it will, a refusal among the ways: the account hears it by its events.
   *
   * @param src Its file.
   * @param muted Whether it is muted.
   * @param target The page, or the frame of an item it plays in; it throws where that frame holds
   *   no document.
   */
  readonly foreign: (src: string, muted: boolean, target: ForeignTarget) => void;
  /**
   * Wait until every play the page has asked for has settled.
   *
   * @returns The wait.
   */
  readonly idle: () => Promise<void>;
  /**
   * Give every moment two recordings or more sounded at once in one page, by their names.
   */
  readonly overlaps: () => readonly string[];
  /**
   * Give every recording the page has followed.
   */
  readonly recordings: () => readonly Recording[];
  /**
   * Give every media event the page saw, in order.
   */
  readonly seen: () => readonly Seen[];
  /**
   * Wait for the next media event the page sees, so the harness waits for an event on the event
   * itself, never a poll.
   *
   * @returns Once the account has written it.
   */
  readonly seenNext: () => Promise<void>;
}

/**
 * Where a media element of the host's own plays: in the page, or in the frame of an item, by its
 * key.
 */
export type ForeignTarget =
  | { readonly kind: "frame"; readonly show: string }
  | { readonly kind: "page" };

declare global {
  interface Window {
    /**
     * The page's account, once {@link installAccount} has run.
     */
    account?: PageAccount;
    /**
     * Tell the harness that the page let a load of an address go, under the number the page gave
     * it, the harness's binding (`#specimen/ui/hydrated.ts`): absent where the page runs outside
     * the harness.
     */
    recordingLetGo?: (address: string, load: number, realm: string) => Promise<void>;
    /**
     * Tell the harness of a recording's load of an address, under a number of the page's own for
     * it: that it began and may ask for its address from now on, that Chrome deferred it and it
     * asks for nothing until it is resumed, that a call is about to resume it from deferral,
     * `play()` or a change of its `preload`, or that its `source` failed and its element went on to
     * the next, the harness's binding (`#specimen/ui/hydrated.ts`): absent where the page runs
     * outside the harness.
     */
    recordingLoad?: (
      address: string,
      load: number,
      phase: "begun" | "deferred" | "failed" | "resuming",
      realm: string,
    ) => Promise<void>;
  }
}

/**
 * The media events the account records, each by its name.
 */
const accounted = [
  "abort",
  "canplaythrough",
  "emptied",
  "ended",
  "error",
  "pause",
  "play",
  "playing",
  "seeked",
] as const;

/**
 * The events that settle a play the page asked for: it sounds, pauses, ends, or its element is
 * emptied or its load aborted. An `error` settles it where the element itself fires it, a
 * `MediaError`; a failed `source` leaves the next to try.
 */
const settling: ReadonlySet<string> = new Set(["abort", "emptied", "ended", "pause", "playing"]);

/**
 * The events after which a recording no longer sounds.
 */
const silencing: ReadonlySet<string> = new Set(["abort", "emptied", "ended", "error", "pause"]);

/**
 * Name a recording by its file, the last segment of its address without `.wav`: its own `src`, or
 * its first `source`'s; none for an element bound to no address yet.
 *
 * @param element The recording.
 * @returns Its name, or `undefined` for none yet.
 */
const fileOf = (element: HTMLMediaElement): string | undefined => {
  const file =
    (element.getAttribute("src") ?? element.querySelector("source")?.getAttribute("src") ?? "")
      .split("/")
      .at(-1) ?? "";
  const named = file.endsWith(".wav") ? file.slice(0, -".wav".length) : file;

  return named === "" ? undefined : named;
};

/**
 * Tell whether a node is a media element, by its name, which holds in every page's realm.
 *
 * @param node The node.
 * @returns Whether it is an `audio` or a `video`.
 */
const isMediaNode = (node: Node): node is HTMLMediaElement =>
  node.nodeName === "AUDIO" || node.nodeName === "VIDEO";

/**
 * Tell whether a node can hold others, an element, a document or a fragment, by its type, which
 * holds in every page's realm.
 *
 * @param node The node.
 * @returns Whether it can hold others.
 */
const isParentNode = (node: Node): node is DocumentFragment | Document | Element =>
  node.nodeType === Node.ELEMENT_NODE ||
  node.nodeType === Node.DOCUMENT_NODE ||
  node.nodeType === Node.DOCUMENT_FRAGMENT_NODE;

/**
 * Tell whether a node is an inline frame, by its name, which holds in every page's realm.
 *
 * @param node The node.
 * @returns Whether it is an `iframe`.
 */
const isFrameNode = (node: Node): node is HTMLIFrameElement => node.nodeName === "IFRAME";

/**
 * Give the media elements a node that entered the page is or holds.
 *
 * @param node The node.
 * @returns Its media elements.
 */
const mediaIn = (node: Node): readonly HTMLMediaElement[] => {
  if (isMediaNode(node)) {
    return [node];
  }

  return isParentNode(node) ? [...node.querySelectorAll<HTMLMediaElement>("audio, video")] : [];
};

/**
 * Give the inline frames a node is or holds.
 *
 * @param node The node.
 * @returns Its frames.
 */
const framesIn = (node: Node): readonly HTMLIFrameElement[] => {
  if (isFrameNode(node)) {
    return [node];
  }

  return isParentNode(node) ? [...node.querySelectorAll("iframe")] : [];
};

/**
 * Tell whether a recording's load may hold a request now: its fetch is under way, or idle with
 * its connection kept, and it is no load Chrome defers. A `preload="none"` load idle with nothing
 * read and no play asked for since is deferred: Chrome makes no request for it until it plays.
 *
 * @param element The recording.
 * @returns Whether its load may hold a request.
 * @see https://html.spec.whatwg.org/multipage/media.html#concept-media-load-resource
 */
const asking = (element: HTMLMediaElement): boolean =>
  element.networkState === element.NETWORK_LOADING ||
  (element.networkState === element.NETWORK_IDLE &&
    !(element.preload === "none" && element.paused && element.readyState === element.HAVE_NOTHING));

/**
 * Give a prototype's own member by its name, to call on a receiver of the prototype's own.
 *
 * @param prototype The prototype.
 * @param name The member's name.
 * @returns The member.
 */
const memberOf = <T, K extends keyof T>(prototype: T, name: K): T[K] => prototype[name];

/**
 * Wrap a function of a prototype so that each call, once made, is told what it was made on, its
 * arguments and what it gave.
 *
 * @param original The function.
 * @param told What is told of each call.
 * @returns The wrapped function.
 */
const telling = <T, A extends unknown[], R>(
  original: (this: T, ...args: A) => R,
  told: (self: T, args: A, result: R) => void,
): ((this: T, ...args: A) => R) =>
  function wrapped(this: T, ...args: A): R {
    const result = original.apply(this, args);

    told(this, args, result);

    return result;
  };

/**
 * Wrap a function of a prototype so that each call is told what it is made on and its arguments
 * before it is made, and once made, what was read before.
 *
 * @param original The function.
 * @param first What is read before each call.
 * @param then What is told once each call is made.
 * @returns The wrapped function.
 */
const around = <T, A extends unknown[], R, S>(
  original: (this: T, ...args: A) => R,
  first: (self: T, args: A) => S,
  then: (self: T, before: S) => void,
): ((this: T, ...args: A) => R) =>
  function wrapped(this: T, ...args: A): R {
    const before = first(this, args);
    const result = original.apply(this, args);

    then(this, before);

    return result;
  };

/**
 * How the platform holds a method on its prototype: writable, enumerable and configurable, as a
 * function put in a method's place is held too.
 */
const asMethods = { configurable: true, enumerable: true, writable: true } as const;

/**
 * The account's id for the document it runs in ({@link PageAccount.realm}): the module runs once
 * in each document, so each document's account has its own, and the harness keys every load and
 * ledger by it with the frame, a navigation within the document leaving both as they stand.
 */
const accountRealm = crypto.randomUUID();

/**
 * Tell the harness that the page let a load it numbered go: a load a script ended, read before the
 * call that ended it, at its `emptied`, which the media element load algorithm fires before it
 * starts the next load, so the harness hears it before the next load's request, which Chrome
 * reports before it reports the old one's end. A load a call resumed from deferral is told at the
 * call that ends it, before any request Chrome reports after that call, another element's
 * included: the requests Chrome reported before the call settle whether it held one. The harness
 * discounts a load only where it credited the load a request (`#specimen/ui/hydrated.ts`): the
 * page cannot tell whether Chrome made one, so whether the load asked, was deferred or erred
 * decides nothing here. Every load the page sees begin is told as it begins, as Chrome defers it,
 * and as it ends, under a number of its own (`window.recordingLoad`), and a call that resumes a
 * deferred load, `play()` or a change of its `preload`, is told before it runs. An error tells
 * nothing: a `MEDIA_ERR_NETWORK`'s fetch ended first, and Chrome has reported that end; a
 * `MEDIA_ERR_SRC_NOT_SUPPORTED`'s load made no request or saw its request end, as a 404's does;
 * and a `MEDIA_ERR_DECODE`'s request counts until Chrome reports its end. The call that later ends
 * the load tells it as any other, discounted where it was credited. A `source` that fails while
 * its element goes on to the next ends its load as an error does, told as failed, and the next
 * source's load begins, told under a new number before Chrome asks for it.
 *
 * What it leaves: overcounts, each request counted until Chrome reports its end, for a load the
 * harness cannot tell from its fellows of one frame and address, two or more of them waiting while
 * fewer of their requests came, or let go while a request of theirs stands unclaimed, since no load
 * is discounted without a credit; for a load a decode error ended while its request stays open,
 * until the call that ends it; and for a load ended by no call the account wraps, as in a realm it
 * never hooks, not told. One over-discount: a credited endless load whose fetch an error ended is
 * discounted again at the call that ends it, which the harness's own server never causes, its
 * endless streams ending only as the page lets them go. A load begun or resumed by no call the
 * account wraps fails its rule at its request where no told load of its frame and address may
 * still ask (`UntoldRequest`, `#specimen/ui/hydrated.ts`), and otherwise can have its request
 * credited to the one such load waiting: the harness tells whose a request is by elimination,
 * which holds only where every load start is told.
 *
 * @param address The load's address.
 * @param load The load's number.
 * @see https://html.spec.whatwg.org/multipage/media.html#media-element-load-algorithm
 */
const lettingGo = (address: string, load: number): void => {
  void Promise.allSettled([window.recordingLetGo?.(address, load, accountRealm)]);
};

/**
 * Read the address a recording's load that has just begun asks for: its `src`, else its first
 * `source`'s, none where it plays a media object.
 *
 * @param element The recording.
 * @returns The address, empty where there is none.
 */
const prospectOf = (element: HTMLMediaElement): string => {
  if (element.srcObject !== null) {
    return "";
  }

  return element.hasAttribute("src")
    ? element.src
    : (element.querySelector<HTMLSourceElement>("source")?.src ?? "");
};

/**
 * What a wrapped call tells the account of the page.
 */
interface Wraps {
  /**
   * Read a call about to set or remove an attribute of an element, by the attribute's name and
   * whether the call sets it, and give what to tell once the call is made: a `src` set ends the
   * media element's load and begins one, and a `preload` set or removed may resume a deferred
   * load, or leave it deferred.
   */
  readonly changing: (self: Element | null, name: string, setting: boolean) => (() => void) | null;
  /**
   * Read the load a call is about to end, where it is made on a media element.
   */
  readonly endingOn: (self: Node) => void;
  /**
   * Follow every media element a node is or holds, and hook the realm of every frame it is or
   * holds.
   */
  readonly inside: (node: Node) => void;
  /**
   * Follow the media element a call was made on, where it was made on one, and tell a load it
   * began.
   */
  readonly onSelf: (self: Node) => void;
  /**
   * Tell the harness that a `play()` is about to resume a media element's deferred load, where the
   * call is made on one.
   */
  readonly resuming: (self: Node) => void;
}

/**
 * What a call that places nodes is about to place, read before it runs: where they land, and each
 * node it was given or, for a fragment, the fragment's children, which the insertion moves out of
 * it, so the frames among them are found once placed.
 */
interface Placed {
  readonly moved: readonly HTMLMediaElement[];
  readonly nodes: readonly Node[];
  readonly where: Node | null;
}

/**
 * Read what a call is about to place, a text given being no node, and the media elements among
 * it that land in another document than their own: Chrome runs the media element load algorithm
 * on an element its document adopts, so the move ends its load and begins one.
 *
 * @param where The node the given nodes land in.
 * @param given The nodes and texts given.
 * @returns What it places.
 * @see https://source.chromium.org/chromium/chromium/src/+/main:third_party/blink/renderer/core/html/media/html_media_element.cc
 */
const placing = (where: Node | null, given: readonly (Node | string)[]): Placed => {
  const nodes = given
    .filter((each): each is Node => Object(each) === each)
    .flatMap((node) =>
      node.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? [...node.childNodes] : [node],
    );
  const landing = where?.nodeType === Node.DOCUMENT_NODE ? where : where?.ownerDocument;

  return {
    moved: nodes
      .flatMap(mediaIn)
      .filter(
        (element) => landing !== null && landing !== undefined && element.ownerDocument !== landing,
      ),
    nodes,
    where,
  };
};

/**
 * Give an attribute's name as an element's `src` or `preload` would bear it: its local name where
 * it has no namespace, none otherwise.
 *
 * @param attribute The attribute.
 * @returns The name.
 */
const plainNameOf = (attribute: Attr): string =>
  attribute.namespaceURI === null ? attribute.localName : "";

/**
 * The element each attribute map belongs to, read as a script reads the map from the element.
 */
const mapOwners = new WeakMap<NamedNodeMap, Element>();

/**
 * Tell what a call that changed an attribute gave to tell once made, where it gave anything.
 *
 * @param _self The call's receiver.
 * @param tell What to tell.
 */
const settled = (_self: Node | NamedNodeMap, tell: (() => void) | null): void => {
  tell?.();
};

/**
 * Tell whether a node is an attribute, by its type, which holds in every page's realm.
 *
 * @param node The node.
 * @returns Whether it is an attribute.
 */
const isAttributeNode = (node: Node): node is Attr => node.nodeType === Node.ATTRIBUTE_NODE;

/**
 * Wrap the calls of a realm on a media element that run the media element load algorithm or its
 * resource selection, or resume a deferred load: the `src` and `srcObject` setters and `load()`,
 * each read for the load it ends before it runs; `play()`, the `preload` setter and
 * `toggleAttribute`, each read for a deferred load it may resume; and follow the element each is
 * made on. Every other way to set an attribute is {@link wrapAttributes}'.
 *
 * @param realm The realm.
 * @param wraps What each call tells the account.
 */
const wrapLoads = (realm: Window & typeof globalThis, wraps: Wraps): void => {
  const media = realm.HTMLMediaElement.prototype;
  const elements = realm.Element.prototype;

  for (const name of ["src", "srcObject"] as const) {
    const described = Object.getOwnPropertyDescriptor(media, name);
    const get = described === undefined ? undefined : memberOf(described, "get");
    const set = described === undefined ? undefined : memberOf(described, "set");

    if (get !== undefined && set !== undefined) {
      Object.defineProperty(media, name, {
        configurable: true,
        enumerable: true,
        get,
        set: around(set, wraps.endingOn, wraps.onSelf),
      });
    }
  }

  Object.defineProperty(media, "load", {
    ...asMethods,
    value: around(memberOf(media, "load"), wraps.endingOn, wraps.onSelf),
  });
  Object.defineProperty(media, "play", {
    ...asMethods,
    value: around(memberOf(media, "play"), wraps.resuming, wraps.onSelf),
  });

  const preload = Object.getOwnPropertyDescriptor(media, "preload");
  const getPreload = preload === undefined ? undefined : memberOf(preload, "get");
  const setPreload = preload === undefined ? undefined : memberOf(preload, "set");

  if (getPreload !== undefined && setPreload !== undefined) {
    Object.defineProperty(media, "preload", {
      configurable: true,
      enumerable: true,
      get: getPreload,
      set: around(
        setPreload,
        (self: HTMLMediaElement) => wraps.changing(self, "preload", true),
        settled,
      ),
    });
  }

  Object.defineProperty(elements, "toggleAttribute", {
    ...asMethods,
    value: around(
      memberOf(elements, "toggleAttribute"),
      (self: Element, [name, force]) =>
        wraps.changing(self, name, !self.hasAttribute(name) && force !== false),
      settled,
    ),
  });
};

/**
 * Wrap every way a script of a realm sets or removes an element's attribute, each read for the
 * attribute's name and whether it sets it ({@link Wraps.changing}): `Element`'s by name, with a
 * namespace and by attribute node, an element's attribute map's, and an attribute node's value,
 * however it is written. The DOM has no single primitive a script can wrap: no route calls another
 * through a script. So the list is the spec's own; a `src` set by any of them begins a load, and a
 * `preload` set or removed by any of them can resume a deferred one, inside the call.
 *
 * @param realm The realm.
 * @param wraps What each call tells the account.
 * @see https://dom.spec.whatwg.org/#interface-element
 * @see https://dom.spec.whatwg.org/#interface-namednodemap
 * @see https://dom.spec.whatwg.org/#interface-attr
 */
const wrapAttributes = (realm: Window & typeof globalThis, wraps: Wraps): void => {
  const elements = realm.Element.prototype;
  const maps = realm.NamedNodeMap.prototype;

  Object.defineProperty(elements, "setAttribute", {
    ...asMethods,
    value: around(
      memberOf(elements, "setAttribute"),
      (self: Element, [name]) => wraps.changing(self, name, true),
      settled,
    ),
  });
  Object.defineProperty(elements, "setAttributeNS", {
    ...asMethods,
    value: around(
      memberOf(elements, "setAttributeNS"),
      (self: Element, [space, name]) =>
        wraps.changing(self, space === null || space === "" ? name : "", true),
      settled,
    ),
  });
  Object.defineProperty(elements, "removeAttribute", {
    ...asMethods,
    value: around(
      memberOf(elements, "removeAttribute"),
      (self: Element, [name]) => wraps.changing(self, name, false),
      settled,
    ),
  });
  Object.defineProperty(elements, "removeAttributeNS", {
    ...asMethods,
    value: around(
      memberOf(elements, "removeAttributeNS"),
      (self: Element, [space, name]) =>
        wraps.changing(self, space === null || space === "" ? name : "", false),
      settled,
    ),
  });

  for (const name of ["setAttributeNode", "setAttributeNodeNS"] as const) {
    Object.defineProperty(elements, name, {
      ...asMethods,
      value: around(
        memberOf(elements, name),
        (self: Element, [attribute]) => wraps.changing(self, plainNameOf(attribute), true),
        settled,
      ),
    });
  }

  Object.defineProperty(elements, "removeAttributeNode", {
    ...asMethods,
    value: around(
      memberOf(elements, "removeAttributeNode"),
      (self: Element, [attribute]) => wraps.changing(self, plainNameOf(attribute), false),
      settled,
    ),
  });

  const attributes = Object.getOwnPropertyDescriptor(elements, "attributes");
  const getAttributes = attributes === undefined ? undefined : memberOf(attributes, "get");

  if (getAttributes !== undefined) {
    Object.defineProperty(elements, "attributes", {
      configurable: true,
      enumerable: true,
      get: telling(getAttributes, (self: Element, _args, map: NamedNodeMap) => {
        mapOwners.set(map, self);
      }),
    });
  }

  for (const name of ["setNamedItem", "setNamedItemNS"] as const) {
    Object.defineProperty(maps, name, {
      ...asMethods,
      value: around(
        memberOf(maps, name),
        (self: NamedNodeMap, [attribute]) =>
          wraps.changing(mapOwners.get(self) ?? null, plainNameOf(attribute), true),
        settled,
      ),
    });
  }

  Object.defineProperty(maps, "removeNamedItem", {
    ...asMethods,
    value: around(
      memberOf(maps, "removeNamedItem"),
      (self: NamedNodeMap, [name]) => wraps.changing(mapOwners.get(self) ?? null, name, false),
      settled,
    ),
  });
  Object.defineProperty(maps, "removeNamedItemNS", {
    ...asMethods,
    value: around(
      memberOf(maps, "removeNamedItemNS"),
      (self: NamedNodeMap, [space, name]) =>
        wraps.changing(
          mapOwners.get(self) ?? null,
          space === null || space === "" ? name : "",
          false,
        ),
      settled,
    ),
  });

  for (const [prototype, name] of [
    [realm.Attr.prototype, "value"],
    [realm.Node.prototype, "nodeValue"],
    [realm.Node.prototype, "textContent"],
  ] as const) {
    const described = Object.getOwnPropertyDescriptor(prototype, name);
    const get = described === undefined ? undefined : memberOf(described, "get");
    const set = described === undefined ? undefined : memberOf(described, "set");

    if (get !== undefined && set !== undefined) {
      Object.defineProperty(prototype, name, {
        configurable: true,
        enumerable: true,
        get,
        set: around(
          set,
          (self: Node) =>
            isAttributeNode(self)
              ? wraps.changing(self.ownerElement, plainNameOf(self), true)
              : null,
          settled,
        ),
      });
    }
  }
};

/**
 * Wrap every way the DOM places a node a script gives it, each read for where the node lands:
 * `Node`'s own, `ParentNode`'s and `ChildNode`'s on every interface that has them,
 * `Element.insertAdjacentElement`, `Range`'s, and a clone or import of a node. No route of the DOM
 * calls another through a script, so each is wrapped where it stands. Each follows the media
 * element the nodes land in, where they land in one, as a `source` inserted into it begins its
 * load, and every media element and frame each placed node is or holds.
 *
 * @param realm The realm.
 * @param wraps What each call tells the account.
 */
const wrapPlacing = (realm: Window & typeof globalThis, wraps: Wraps): void => {
  const nodes = realm.Node.prototype;
  const elements = realm.Element.prototype;
  const ranges = realm.Range.prototype;

  /**
   * Read what a call is about to place, and the load of each media element it moves to another
   * document, which the move ends.
   *
   * @param where The node the given nodes land in.
   * @param given The nodes and texts given.
   * @returns What it places.
   */
  const placingNow = (where: Node | null, given: readonly (Node | string)[]): Placed => {
    const placed = placing(where, given);

    for (const element of placed.moved) {
      wraps.endingOn(element);
    }

    return placed;
  };

  /**
   * Follow what a call placed, and tell the load each media element it moved to another document
   * began.
   *
   * @param _self The call's receiver.
   * @param placed What it placed.
   */
  const landed = (_self: Node | Range, placed: Placed): void => {
    if (placed.where !== null) {
      wraps.onSelf(placed.where);
    }

    for (const node of placed.nodes) {
      wraps.inside(node);
    }

    for (const element of placed.moved) {
      wraps.onSelf(element);
    }
  };

  Object.defineProperty(nodes, "appendChild", {
    ...asMethods,
    value: around<Node, [Node], Node, Placed>(
      memberOf(nodes, "appendChild"),
      (self, [node]) => placingNow(self, [node]),
      landed,
    ),
  });
  Object.defineProperty(nodes, "insertBefore", {
    ...asMethods,
    value: around<Node, [Node, Node | null], Node, Placed>(
      memberOf(nodes, "insertBefore"),
      (self, [node]) => placingNow(self, [node]),
      landed,
    ),
  });
  Object.defineProperty(nodes, "replaceChild", {
    ...asMethods,
    value: around<Node, [Node, Node], Node, Placed>(
      memberOf(nodes, "replaceChild"),
      (self, [node]) => placingNow(self, [node]),
      landed,
    ),
  });

  for (const parents of [elements, realm.Document.prototype, realm.DocumentFragment.prototype]) {
    for (const name of ["append", "prepend", "replaceChildren"] as const) {
      Object.defineProperty(parents, name, {
        ...asMethods,
        value: around(
          memberOf(parents, name),
          (self: Node, given) => placingNow(self, given),
          landed,
        ),
      });
    }
  }

  for (const children of [elements, realm.CharacterData.prototype, realm.DocumentType.prototype]) {
    for (const name of ["after", "before", "replaceWith"] as const) {
      Object.defineProperty(children, name, {
        ...asMethods,
        value: around(
          memberOf(children, name),
          (self: Node, given) => placingNow(self.parentNode, given),
          landed,
        ),
      });
    }
  }

  Object.defineProperty(elements, "insertAdjacentElement", {
    ...asMethods,
    value: around(
      memberOf(elements, "insertAdjacentElement"),
      (self: Node, [position, element]) =>
        placingNow(
          ["afterbegin", "beforeend"].includes(position.toLowerCase()) ? self : self.parentNode,
          [element],
        ),
      landed,
    ),
  });
  Object.defineProperty(ranges, "insertNode", {
    ...asMethods,
    value: around(
      memberOf(ranges, "insertNode"),
      (self: Range, [node]) => placingNow(self.startContainer, [node]),
      landed,
    ),
  });
  Object.defineProperty(ranges, "surroundContents", {
    ...asMethods,
    value: around(
      memberOf(ranges, "surroundContents"),
      (self: Range, [parent]) => placingNow(self.commonAncestorContainer, [parent]),
      landed,
    ),
  });
  Object.defineProperty(nodes, "cloneNode", {
    ...asMethods,
    value: telling(memberOf(nodes, "cloneNode"), (_self: Node, _args, clone) => {
      wraps.inside(clone);
    }),
  });
  Object.defineProperty(realm.Document.prototype, "adoptNode", {
    ...asMethods,
    value: around(
      memberOf(realm.Document.prototype, "adoptNode"),
      (self: Document, [node]) => placingNow(self, [node]),
      landed,
    ),
  });
  Object.defineProperty(realm.Document.prototype, "importNode", {
    ...asMethods,
    value: telling(
      memberOf(realm.Document.prototype, "importNode"),
      (_self: Node, _args, imported) => {
        wraps.inside(imported);
      },
    ),
  });
};

/**
 * Wrap the parser's entry points of a realm, on every interface that has them, each followed where
 * it put what it parsed: the `innerHTML` setter and `setHTMLUnsafe` on an element and on a shadow
 * root, the `outerHTML` setter at the element's old parent, `insertAdjacentHTML` at its parent,
 * and `createContextualFragment` in the fragment it gives. The sanitizer's `setHTML` is past the
 * hosts' browser floor, so the harness's pages run without it (`floorRealm` of
 * `#specimen/ui/chrome.ts`), and a page that reached it would fail its rule there.
 *
 * @param realm The realm.
 * @param wraps What each call tells the account.
 */
const wrapParsing = (realm: Window & typeof globalThis, wraps: Wraps): void => {
  const elements = realm.Element.prototype;
  const ranges = realm.Range.prototype;

  for (const parsing of [elements, realm.ShadowRoot.prototype]) {
    const described = Object.getOwnPropertyDescriptor(parsing, "innerHTML");
    const get = described === undefined ? undefined : memberOf(described, "get");
    const set = described === undefined ? undefined : memberOf(described, "set");

    if (get !== undefined && set !== undefined) {
      Object.defineProperty(parsing, "innerHTML", {
        configurable: true,
        enumerable: true,
        get,
        set: telling(set, wraps.inside),
      });
    }

    Object.defineProperty(parsing, "setHTMLUnsafe", {
      ...asMethods,
      value: telling(memberOf(parsing, "setHTMLUnsafe"), wraps.inside),
    });
  }

  const outer = Object.getOwnPropertyDescriptor(elements, "outerHTML");
  const outerGet = outer === undefined ? undefined : memberOf(outer, "get");
  const outerSet = outer === undefined ? undefined : memberOf(outer, "set");

  if (outerGet !== undefined && outerSet !== undefined) {
    Object.defineProperty(elements, "outerHTML", {
      configurable: true,
      enumerable: true,
      get: outerGet,
      set: around(
        outerSet,
        (self: Node) => self.parentNode ?? self,
        (_self, parent) => {
          wraps.inside(parent);
        },
      ),
    });
  }

  Object.defineProperty(elements, "insertAdjacentHTML", {
    ...asMethods,
    value: telling(memberOf(elements, "insertAdjacentHTML"), (self: Node) => {
      wraps.inside(self.parentNode ?? self);
    }),
  });
  Object.defineProperty(ranges, "createContextualFragment", {
    ...asMethods,
    value: telling(memberOf(ranges, "createContextualFragment"), (_self, _args, fragment) => {
      wraps.inside(fragment);
    }),
  });
};

/**
 * Hook a frame's realm wherever the frame came from: a script reaches it only through the frame
 * element's `contentDocument` or `contentWindow`, or the window's own index of its frames, so the
 * realm is hooked at those getters of an inline frame and of an object, by every route a frame
 * enters a document, as well as where a placed frame lands ({@link wrapPlacing}), which serves
 * the window's index.
 *
 * @param realm The realm.
 * @param hooking How a frame's realm is hooked.
 */
const wrapFrames = (
  realm: Window & typeof globalThis,
  hooking: (inner: Window & typeof globalThis) => void,
): void => {
  for (const framing of [realm.HTMLIFrameElement.prototype, realm.HTMLObjectElement.prototype]) {
    const reading = Object.getOwnPropertyDescriptor(framing, "contentDocument");
    const documentOf: ((this: Element) => Document | null) | undefined =
      reading === undefined ? undefined : memberOf(reading, "get");

    for (const name of ["contentDocument", "contentWindow"] as const) {
      const described = Object.getOwnPropertyDescriptor(framing, name);
      const get: ((this: Element) => Document | Window | null) | undefined =
        described === undefined ? undefined : memberOf(described, "get");

      if (documentOf !== undefined && get !== undefined) {
        Object.defineProperty(framing, name, {
          configurable: true,
          enumerable: true,
          get: telling(get, (self: Element) => {
            const inner = documentOf.call(self)?.defaultView;

            if (inner !== null && inner !== undefined) {
              hooking(inner);
            }
          }),
        });
      }
    }
  }
};

/**
 * Install the page's account, from now on: it follows every media element already in the page and
 * every one that enters it, the page's frames' as they are adopted.
 */
export const installAccount = (): void => {
  const labels = new Map<HTMLMediaElement, string>();
  /**
   * Every recording the account has named, in the order it first named each, an element met before
   * its source among them.
   */
  const namedRecordings = new Set<HTMLMediaElement>();
  /**
   * The loads a script ended on each recording, by a call that runs the media element load
   * algorithm on an element that is not `NETWORK_EMPTY`, each read before the call: its address and
   * its number. Each waits for the `emptied` that run fires: a run cancels the events the element
   * has yet to fire, so the one `emptied` that comes answers for every load ended since the last,
   * or, where a run finds the element `NETWORK_EMPTY` and fires none, that run does.
   */
  const ended = new Map<
    HTMLMediaElement,
    readonly { readonly address: string; readonly load: number }[]
  >();
  /**
   * The number of each recording's load the page saw begin, until the load ends, the page's own
   * count of its loads.
   */
  const loadNumbers = new WeakMap<HTMLMediaElement, number>();
  let loadCount = 0;
  /**
   * The recordings whose load `play()` resumed from deferral, until that load ends: each is told
   * at the call that ends it ({@link lettingGo}).
   */
  const resumedOn = new WeakSet<HTMLMediaElement>();
  /**
   * The recordings whose load the page told and has not told deferred since it began or was
   * resumed, until it ends.
   */
  const undeferred = new Set<HTMLMediaElement>();
  /**
   * The last `MediaError` each recording fired `error` for, as it stood at that event.
   */
  const errors = new Map<HTMLMediaElement, { readonly code: number; readonly message: string }>();
  /**
   * The realms whose media elements the account follows from a script's first call that can start
   * their load, each by its `HTMLMediaElement.prototype`.
   */
  const hooked = new WeakSet<object>();
  /**
   * The frames whose every navigation the account hooks the realm of.
   */
  const framed = new WeakSet<HTMLIFrameElement>();
  const sounding = new Set<HTMLMediaElement>();
  const pending = new Set<HTMLMediaElement>();
  const followed = new WeakSet<HTMLMediaElement>();
  const seen: Seen[] = [];
  const overlaps: string[] = [];
  let waiting: (() => void)[] = [];
  let watching: (() => void)[] = [];

  /**
   * Name a recording by the file it is first seen bound to, kept once it leaves or moves on: an
   * element met before its source is bound is `unnamed` until a source binds it, which names it
   * then, so the event it fires once bound carries its file.
   *
   * @param element The recording.
   * @returns Its name.
   */
  const labelOf = (element: HTMLMediaElement): string => {
    const known = labels.get(element) ?? fileOf(element);

    namedRecordings.add(element);

    if (known === undefined) {
      return "unnamed";
    }

    labels.set(element, known);

    return known;
  };

  /**
   * Tell whether a recording sounds now: it has played since its last stop, it is not paused or
   * ended, though the event that says so may not have reached the page yet, as when a script
   * paused it a moment ago, and it is heard, neither muted nor silent.
   *
   * @param element The recording.
   * @returns Whether it sounds.
   */
  const audible = (element: HTMLMediaElement): boolean =>
    sounding.has(element) &&
    !element.paused &&
    !element.ended &&
    !element.muted &&
    element.volume > 0;

  /**
   * Release every wait for the page's plays to settle, where none is pending.
   */
  const released = (): void => {
    if (pending.size > 0) {
      return;
    }

    const done = waiting;

    waiting = [];

    for (const resume of done) {
      resume();
    }
  };

  /**
   * Account for one media event of a recording: write it, keep what it says of the recording's
   * sound and of the play it settles, and note two recordings sounding at once in one page, a
   * frame being a page of its own.
   *
   * @param event The event.
   * @param element The recording.
   */
  const heard = (event: Event, element: HTMLMediaElement): void => {
    const { type } = event;

    seen.push({ at: seen.length, event: type, label: labelOf(element), time: element.currentTime });

    const watched = watching;

    watching = [];

    for (const resume of watched) {
      resume();
    }

    if (type === "play") {
      pending.add(element);
    } else if (settling.has(type) || (type === "error" && event.target === element)) {
      pending.delete(element);
      released();
    }

    if (type === "playing") {
      sounding.add(element);

      const voices = [...sounding].filter(
        (each) => audible(each) && each.ownerDocument === element.ownerDocument,
      );

      if (voices.length > 1) {
        overlaps.push(voices.map(labelOf).join(" + "));
      }
    } else if (silencing.has(type)) {
      sounding.delete(element);
    }
  };

  /**
   * Tell every load ended on a recording since its last `emptied`, and forget them.
   *
   * @param element The recording.
   */
  const toldEnded = (element: HTMLMediaElement): void => {
    const loads = ended.get(element) ?? [];

    ended.delete(element);

    for (const { address, load } of loads) {
      lettingGo(address, load);
    }
  };

  /**
   * Read the load a script's call is about to end on a recording, before the call runs the media
   * element load algorithm: where the element is not `NETWORK_EMPTY`, the run ends its load and
   * fires `emptied`. Where it is, the run fires no `emptied` and still cancels the one the element
   * has yet to fire, so the loads waiting on that one are told now. A load `play()` resumed is told
   * now ({@link resumedOn}).
   *
   * @param element The recording.
   * @see https://html.spec.whatwg.org/multipage/media.html#media-element-load-algorithm
   */
  const ending = (element: HTMLMediaElement): void => {
    if (element.networkState === element.NETWORK_EMPTY) {
      toldEnded(element);

      return;
    }

    const address = element.currentSrc;
    const load = loadNumbers.get(element);
    const resumed = resumedOn.has(element);

    loadNumbers.delete(element);
    resumedOn.delete(element);
    undeferred.delete(element);

    if (load === undefined || address === "") {
      return;
    }

    if (resumed) {
      lettingGo(address, load);
    } else {
      ended.set(element, [...(ended.get(element) ?? []), { address, load }]);
    }
  };

  /**
   * Tell the harness that a recording's load of an address began, under a new number.
   *
   * @param element The recording.
   * @param address The load's address.
   */
  const beganAt = (element: HTMLMediaElement, address: string): void => {
    loadCount += 1;
    loadNumbers.set(element, loadCount);
    undeferred.add(element);
    void Promise.allSettled([window.recordingLoad?.(address, loadCount, "begun", accountRealm)]);
  };

  /**
   * Tell the harness that a recording began a load the page has not told yet, under a new number:
   * after a call the account wraps that runs the load algorithm or its resource selection, or at
   * the account's first sight of an element already loading. The word goes before Chrome can make
   * the load's request, which it makes after the call's task at the earliest.
   *
   * @param element The recording.
   */
  const begun = (element: HTMLMediaElement): void => {
    const address = prospectOf(element);

    if (
      loadNumbers.has(element) ||
      element.networkState === element.NETWORK_EMPTY ||
      address === ""
    ) {
      return;
    }

    beganAt(element, address);
  };

  /**
   * Tell the harness that a recording's `source` failed and its resource selection goes on to the
   * next: the load told under the failed source's address ends, discounting nothing, since its
   * request, where it made one, ended as Chrome reports; and the load of the next `source`'s
   * address begins under a new number. Chrome fires the failed source's `error` before it asks for
   * the next, so the word goes first. A next `source` with no address fails in turn, and the one
   * after it is told at its `error`.
   *
   * @param element The recording.
   * @param failed The `source` that failed.
   * @param next The `source` after it, none where it was the last.
   * @see https://html.spec.whatwg.org/multipage/media.html#concept-media-load-algorithm
   */
  const fellBack = (
    element: HTMLMediaElement,
    failed: HTMLSourceElement,
    next: HTMLSourceElement | undefined,
  ): void => {
    const load = loadNumbers.get(element);
    const address = next?.src ?? "";

    loadNumbers.delete(element);
    resumedOn.delete(element);
    undeferred.delete(element);

    if (load !== undefined && failed.src !== "") {
      void Promise.allSettled([window.recordingLoad?.(failed.src, load, "failed", accountRealm)]);
    }

    if (address !== "") {
      beganAt(element, address);
    }
  };

  /**
   * Tell the harness that Chrome deferred a recording's load, where it is deferred now and the page
   * has not told so since it began or was resumed: a `preload="none"` load idle with nothing read
   * and no play asked for since, which asks for nothing until a call resumes it. A load deferred
   * again after a call resumed it is no longer one that call resumed ({@link resumedOn}): the call
   * that ends it tells it as any deferred load's.
   *
   * @param element The recording.
   */
  const deferring = (element: HTMLMediaElement): void => {
    const load = loadNumbers.get(element);

    if (
      load === undefined ||
      !undeferred.has(element) ||
      element.networkState !== element.NETWORK_IDLE ||
      asking(element)
    ) {
      return;
    }

    undeferred.delete(element);
    resumedOn.delete(element);
    void Promise.allSettled([
      window.recordingLoad?.(element.currentSrc, load, "deferred", accountRealm),
    ]);
  };

  /**
   * Tell the harness that a call is about to resume a recording's deferred load, `play()` or a
   * change of its `preload`, before the call, under the load's number, or a new one where the page
   * saw it begin by no call it wraps: a `preload="none"` load idle with nothing read and no play
   * asked for since. First every other load the page told and Chrome defers now is told deferred
   * ({@link deferring}), whatever order the page's listeners ran in, so the harness knows which
   * loads may ask as the call runs. Chrome reports the element `NETWORK_IDLE` after the call as
   * before it, though it no longer reads as paused.
   *
   * @param element The recording.
   */
  const resuming = (element: HTMLMediaElement): void => {
    for (const each of undeferred) {
      deferring(each);
    }

    if (element.networkState !== element.NETWORK_IDLE || asking(element)) {
      return;
    }

    const known = loadNumbers.get(element);

    if (known === undefined) {
      loadCount += 1;
    }

    const load = known ?? loadCount;

    loadNumbers.set(element, load);
    resumedOn.add(element);
    undeferred.add(element);
    void Promise.allSettled([
      window.recordingLoad?.(element.currentSrc, load, "resuming", accountRealm),
    ]);
  };

  /**
   * Account for a recording from its entry into the page on: every media event it fires, heard at
   * the element itself as it is captured, its `source`s' among them, since an element React has
   * taken out of the document still fires its events, but no longer to the document.
   *
   * @param element The recording.
   */
  const follow = (element: HTMLMediaElement): void => {
    for (const type of accounted) {
      element.addEventListener(
        type,
        (event) => {
          heard(event, element);
        },
        { capture: true },
      );
    }

    element.addEventListener(
      "suspend",
      (event) => {
        if (event.target === element) {
          deferring(element);
        }
      },
      { capture: true },
    );
    element.addEventListener("emptied", (event) => {
      if (event.target === element) {
        toldEnded(element);
      }
    });
    element.addEventListener(
      "error",
      (event) => {
        const sources = [...element.querySelectorAll<HTMLSourceElement>(":scope > source")];
        const failed = sources.find((each) => each === event.target);

        if (failed !== undefined) {
          fellBack(element, failed, sources[sources.indexOf(failed) + 1]);
        }
      },
      { capture: true },
    );
    element.addEventListener("error", (event) => {
      if (event.target !== element) {
        return;
      }

      if (element.error !== null) {
        errors.set(element, { code: element.error.code, message: element.error.message });
      }
    });
  };

  /**
   * Follow a recording from now on, where the account does not follow it yet.
   *
   * @param element The recording.
   */
  const met = (element: HTMLMediaElement): void => {
    if (followed.has(element)) {
      return;
    }

    followed.add(element);
    labelOf(element);
    follow(element);
    begun(element);
  };

  /**
   * Follow every media element among nodes that entered the page, and inside them, and tell the
   * load each began, where one began unseen: a `source` parsed into it starts its resource
   * selection.
   *
   * @param nodes What entered the page.
   */
  const entered = (nodes: Iterable<Node>): void => {
    for (const element of [...nodes].flatMap(mediaIn)) {
      met(element);
      begun(element);
    }
  };

  /**
   * Follow every media element a node is or holds, and hook the realm of every frame it is or
   * holds: the realm it has from the moment it enters a document, and each realm it navigates to,
   * at that document's `load`, heard in the capture phase, before the page's own listeners, so a
   * window a script read before the frame navigated, or reaches by the window's index of its
   * frames, finds its realm hooked.
   *
   * @param node The node.
   * @param hooking How a frame's realm is hooked.
   */
  const within = (node: Node, hooking: (realm: Window & typeof globalThis) => void): void => {
    entered([node]);

    for (const frame of framesIn(node)) {
      const hookedNow = (): void => {
        const inner = frame.contentDocument?.defaultView;

        if (inner !== null && inner !== undefined) {
          hooking(inner);
        }
      };

      hookedNow();

      if (!framed.has(frame)) {
        framed.add(frame);
        frame.addEventListener("load", hookedNow, { capture: true });
      }
    }
  };

  /**
   * Follow, from each call on, every media element a script of a realm can start a load on,
   * wherever it stands: one never put in the page, as `new Audio(address)` makes, one in a helper
   * frame's realm, or one the parser makes in a detached tree, fragment or shadow root, as much as
   * one in the page; and hook the realm of every frame the page reaches. A load begins only in the
   * media element load algorithm or its resource selection, which the wrapped calls run ({@link
   * wrapLoads}, {@link wrapAttributes}), or where a node or a parsed tree is placed, a node moved to
   * another document among them ({@link wrapPlacing}, {@link wrapParsing}); a deferred load resumes
   * only at `play()` or a change of its `preload`; a frame's realm is reached only through the
   * frame ({@link wrapFrames}). Each call reaches the account before its load can ask for anything,
   * so the element's events are heard; a call that runs the load algorithm reads the load it ends
   * first ({@link ending}). A document parsed apart from every browsing context, as `DOMParser`
   * makes, loads nothing.
   *
   * @param realm The realm: the page's window, or a frame's.
   * @see https://html.spec.whatwg.org/multipage/media.html#media-element-load-algorithm
   */
  const hook = (realm: Window & typeof globalThis): void => {
    const media = realm.HTMLMediaElement.prototype;

    if (hooked.has(media)) {
      return;
    }

    hooked.add(media);

    const wraps: Wraps = {
      changing: (self, name, setting) => {
        const named = name.toLowerCase();

        if (!(self instanceof realm.HTMLMediaElement) || !["preload", "src"].includes(named)) {
          return null;
        }

        if (named === "preload") {
          resuming(self);

          return () => {
            deferring(self);
          };
        }

        if (!setting) {
          return null;
        }

        ending(self);

        return () => {
          met(self);
          begun(self);
        };
      },
      endingOn: (self) => {
        if (self instanceof realm.HTMLMediaElement) {
          ending(self);
        }
      },
      inside: (node) => {
        within(node, hook);
      },
      onSelf: (self) => {
        if (self instanceof realm.HTMLMediaElement) {
          met(self);
          begun(self);
        }
      },
      resuming: (self) => {
        if (self instanceof realm.HTMLMediaElement) {
          resuming(self);
        }
      },
    };

    wrapLoads(realm, wraps);
    wrapAttributes(realm, wraps);
    wrapPlacing(realm, wraps);
    wrapParsing(realm, wraps);
    wrapFrames(realm, hook);
    realm.Audio = new Proxy(realm.Audio, {
      construct: (made, [src]: ConstructorParameters<typeof Audio>): HTMLAudioElement => {
        const element = new made(src);

        met(element);

        return element;
      },
    });
  };

  /**
   * Follow every media element of a document, and every one that enters it, and hook the realm of
   * every frame that is in it or enters it, however it came.
   *
   * @param page The document.
   */
  const watch = (page: Document): void => {
    within(page.body, hook);
    new MutationObserver((records) => {
      for (const added of records.flatMap((record) => [...record.addedNodes])) {
        within(added, hook);
      }

      entered(records.map((record) => record.target).filter(isMediaNode));
    }).observe(page.body, { childList: true, subtree: true });
  };

  hook(window);
  watch(document);

  window.account = {
    adopt: (frame) => {
      const realm = frame.defaultView;

      if (realm !== null) {
        hook(realm);
      }

      watch(frame);
    },
    foreign: (src, muted, target) => {
      const page =
        target.kind === "page"
          ? document
          : document.querySelector<HTMLIFrameElement>(`iframe[data-frame="${target.show}"]`)
              ?.contentDocument;

      if (page === undefined || page === null) {
        throw new Error(
          `The page holds no frame of the item ${target.kind === "frame" ? target.show : ""} with a document to play in.`,
        );
      }

      const element = page.createElement("audio");

      element.loop = muted;
      element.muted = muted;
      element.src = src;
      page.body.append(element);
      entered([element]);
      void Promise.allSettled([element.play()]);
    },
    idle: async () => {
      const { promise, resolve } = Promise.withResolvers<null>();

      waiting.push(() => {
        resolve(null);
      });
      released();
      await promise;
    },
    overlaps: () => [...overlaps],
    realm: accountRealm,
    recordings: () =>
      [...namedRecordings].map((element) => {
        const part = element.closest("[data-slot=plate-read-aloud]");

        return {
          detached: !element.isConnected,
          duration: element.duration,
          ended: element.ended,
          error: errors.get(element) ?? null,
          label: labelOf(element),
          muted: element.muted,
          notice: part?.querySelector("[data-slot=plate-read-aloud-notice]")?.textContent ?? "",
          paused: element.paused,
          pressed: part?.querySelector("button")?.getAttribute("aria-pressed") ?? "",
          sounding: audible(element),
          src: element.currentSrc,
          time: element.currentTime,
        };
      }),
    seen: () => [...seen],
    seenNext: async () => {
      const { promise, resolve } = Promise.withResolvers<null>();

      watching.push(() => {
        resolve(null);
      });
      await promise;
    },
  };
};
