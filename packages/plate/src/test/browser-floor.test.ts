/**
 * The hosts' browser floor (`#plate/browser-floor.ts`) held over plate's stylesheets, the CSS of
 * Alpha's PCI modules and the source of the island that hosts a PCI, against MDN's browser
 * compatibility data (`#plate/test/browser-floor.ts`): every feature they use is fully supported at
 * the floor, or listed here as a finding, so the next one that is not fails qti-pie's gate. Each
 * is also held where it runs, in a realm without the members the floor lacks: the frame's boot in
 * `frame-boot.test.ts`'s `node:vm` runs and the modules' scripts in `alpha/pci-modules.test.ts`;
 * in Chrome, the frame and each module in specimen's frame-parent and Alpha suites, the CSS each
 * frame applies among it (`#specimen/ui/frame-watch.ts`), and the island in every hydrated page
 * of specimen's suites (`#specimen/ui/hydrated.ts`'s floored pages, `portable-custom.test.ts`).
 * Beside them: the members a run keeps that a browser of the floor has only in part, the ones the
 * checked code may reach by name, and the source reader's refusals.
 *
 * The CSS is read by `#plate/test/css-features.ts`, whose oracle is the specifications, written by
 * hand: CSS Syntax 3's tokenizer (a comment and a string hold no token of a selector), Selectors
 * 4's invalid selectors, CSS Conditional 3's `@supports` (its block applies only where its
 * condition holds) and CSS Syntax 3's declaration list, which keeps the last valid declaration of a
 * property, so an earlier one is a fallback.
 *
 * @module
 * @see https://www.w3.org/TR/css-syntax-3/#tokenization
 * @see https://www.w3.org/TR/selectors-4/#invalid
 * @see https://www.w3.org/TR/css-conditional-3/#at-supports
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createContext, runInContext } from "node:vm";
import bcd from "@mdn/browser-compat-data" with { type: "json" };
import { assert, describe, it } from "@effect/vitest";
import { browserFloor } from "#plate/browser-floor.ts";
import {
  atFloor,
  before,
  compatOf,
  cssKeyOf,
  firstFullRelease,
  floorReleaseOf,
  importClosure,
  keysIn,
  lackedIn,
  moduleCssIn,
  partialMembers,
  partialReachedIn,
  releaseOf,
  removeLaterMembers,
} from "#plate/test/browser-floor.ts";
import type { Release } from "#plate/test/browser-floor.ts";
import { cssImportsIn, cssUsesIn } from "#plate/test/css-features.ts";

/**
 * Plate's source folder.
 */
const source = path.join(import.meta.dirname, "..");

/**
 * Plate's stylesheets, the ones its package exports, by their path in `src/`.
 */
const stylesheets = [
  "alpha/styles/base.css",
  "alpha/styles/theme.css",
  "styles/base.css",
  "styles/theme.css",
] as const;

/**
 * The folder of Alpha's PCI module files, which run in the PCI's frame as written.
 */
const moduleFolder = path.join(source, "alpha", "pci-modules");

/**
 * Give each of Alpha's PCI module files, by name, its text as the frame runs it.
 *
 * @returns The files.
 */
const moduleFiles = (): readonly { readonly name: string; readonly text: string }[] =>
  readdirSync(moduleFolder)
    .filter((name) => name.endsWith(".js"))
    .toSorted()
    .map((name) => ({ name, text: readFileSync(path.join(moduleFolder, name), "utf-8") }));

/**
 * The island's modules: the PCI's host side, which a host's page runs, its frame's own boot and
 * page aside.
 */
const islandFolder = path.join(source, "ui", "portable-custom");

/**
 * Resolve a stylesheet's import from plate's package, as a host's bundler resolves it.
 */
const resolveImport = (address: string): string => fileURLToPath(import.meta.resolve(address));

/**
 * Give a stylesheet and each it imports, and each those import, by name: its path in `src/` for
 * plate's own, the import's address for a dependency's.
 *
 * @param name The stylesheet's name.
 * @param file The stylesheet's file.
 * @returns The stylesheets.
 */
const withImports = (
  name: string,
  file: string,
): readonly { readonly name: string; readonly text: string }[] => {
  const text = readFileSync(file, "utf-8");

  return [
    { name, text },
    ...cssImportsIn(text).flatMap((address) => withImports(address, resolveImport(address))),
  ];
};

/**
 * Give each stylesheet the floor holds, by name: plate's and the sheets they import, and each
 * module file's CSS.
 *
 * @returns The stylesheets.
 */
const sheetsOf = (): readonly { readonly name: string; readonly text: string }[] => [
  ...stylesheets.flatMap((file) => withImports(file, path.join(source, file))),
  ...moduleFiles().map(({ name, text }) => ({ name, text: moduleCssIn(name, text).css })),
];

/**
 * The features the stylesheets use that the data names under no key of their own, each reviewed:
 * `word-wrap`, `overflow-wrap`'s other name, which quill's sheet writes and every browser of the
 * floor reads as `overflow-wrap`.
 */
const reviewedUnkeyed: readonly string[] = ["property word-wrap"];

/**
 * The members the floor's browsers all have and one has only in part, each with the browsers that
 * have it in part, each reviewed: a run's realm keeps them, as such a browser's does, so no run
 * holds what such a browser does not do of one (iOS's media `volume` reads 1 and takes no
 * setting, and plate's read-aloud reads it knowing so). A new one fails here until it is reviewed.
 */
const reviewedPartialMembers: readonly string[] = [
  "AudioParam.cancelScheduledValues: partial in firefox",
  "AudioParam.exponentialRampToValueAtTime: partial in firefox",
  "AudioParam.linearRampToValueAtTime: partial in firefox",
  "CSSFontFeatureValuesRule: partial in chrome",
  "CanvasRenderingContext2D.font: partial in safari, safari_ios",
  "CustomElementRegistry.get: partial in safari, safari_ios",
  "CustomElementRegistry.getName: partial in safari, safari_ios",
  "Document.exitFullscreen: partial in safari_ios",
  "Document.fullscreen: partial in safari_ios",
  "Document.fullscreenElement: partial in safari_ios",
  "Document.fullscreenEnabled: partial in safari_ios",
  "Document.parseHTMLUnsafe: partial in firefox, safari, safari_ios",
  "Element.requestFullscreen: partial in safari_ios",
  "Element.setHTMLUnsafe: partial in safari, safari_ios",
  "FileSystemHandle.move: partial in chrome",
  "FontFace.featureSettings: partial in chrome",
  "FontFaceSet.entries: partial in firefox",
  "FontFaceSet.keys: partial in firefox",
  "FontFaceSet.values: partial in firefox",
  "HTMLAnchorElement.ping: partial in firefox",
  "HTMLAreaElement.ping: partial in firefox",
  "HTMLElement.popover: partial in safari_ios",
  "HTMLIFrameElement.allowFullscreen: partial in safari_ios",
  "HTMLInputElement.stepDown: partial in firefox",
  "HTMLInputElement.stepUp: partial in firefox",
  "HTMLInputElement.webkitdirectory: partial in safari_ios",
  "HTMLMediaElement.srcObject: partial in chrome, firefox",
  "HTMLMediaElement.volume: partial in safari_ios",
  "HTMLOptGroupElement.disabled: partial in safari_ios",
  "HTMLVideoElement.disablePictureInPicture: partial in firefox",
  "InputEvent.isComposing: partial in safari, safari_ios",
  "KeyboardEvent.isComposing: partial in safari, safari_ios",
  "KeyboardEvent.repeat: partial in chrome",
  "MediaSource: partial in safari_ios",
  "MediaSource.activeSourceBuffers: partial in safari_ios",
  "MediaSource.addSourceBuffer: partial in safari_ios",
  "MediaSource.clearLiveSeekableRange: partial in safari_ios",
  "MediaSource.duration: partial in safari_ios",
  "MediaSource.endOfStream: partial in safari_ios",
  "MediaSource.isTypeSupported: partial in safari_ios",
  "MediaSource.readyState: partial in safari_ios",
  "MediaSource.removeSourceBuffer: partial in safari_ios",
  "MediaSource.setLiveSeekableRange: partial in safari_ios",
  "MediaSource.sourceBuffers: partial in safari_ios",
  "MediaStreamTrack.muted: partial in firefox",
  "Navigator.wakeLock: partial in safari_ios",
  "Notification: partial in safari_ios",
  "Notification.permission: partial in safari_ios",
  "Notification.requestPermission: partial in safari_ios",
  "OfflineAudioContext.resume: partial in firefox",
  "OffscreenCanvasRenderingContext2D.font: partial in safari, safari_ios",
  "Request.formData: partial in chrome",
  "Response.formData: partial in chrome",
  "ShadowRoot.fullscreenElement: partial in safari_ios",
  "ShadowRoot.setHTMLUnsafe: partial in safari, safari_ios",
  "SourceBuffer: partial in safari_ios",
  "SourceBuffer.abort: partial in safari_ios",
  "SourceBuffer.appendBuffer: partial in safari_ios",
  "SourceBuffer.appendWindowEnd: partial in safari_ios",
  "SourceBuffer.appendWindowStart: partial in safari_ios",
  "SourceBuffer.buffered: partial in safari_ios",
  "SourceBuffer.changeType: partial in safari_ios",
  "SourceBuffer.mode: partial in safari_ios",
  "SourceBuffer.remove: partial in safari_ios",
  "SourceBuffer.timestampOffset: partial in safari_ios",
  "SourceBuffer.updating: partial in safari_ios",
  "SourceBufferList: partial in safari_ios",
  "SourceBufferList.length: partial in safari_ios",
  "WakeLock: partial in safari_ios",
  "WakeLock.request: partial in safari_ios",
  "WakeLockSentinel: partial in safari_ios",
  "WakeLockSentinel.release: partial in safari_ios",
  "WakeLockSentinel.released: partial in safari_ios",
  "WakeLockSentinel.type: partial in safari_ios",
  "Window.devicePixelRatio: partial in safari, safari_ios",
  "Window.open: partial in safari_ios",
  "console.profileEnd: partial in firefox",
  "console.profile: partial in firefox",
  "console.timeStamp: partial in firefox",
];

/**
 * Each partial member (`partialMembers`) the island, the frame's boot or one of Alpha's modules may
 * reach, by the file that names it, each reviewed. A prototype's member is matched by its name
 * alone, so most are other members of the name (an array's `keys`, a list's `length`, a node's
 * `remove`): instance.ts's `length` is an array's, the breaches `isInstance` counts in a token,
 * and pci/json.ts's `length` a record's fields' count, which `pciValueOf` holds to its value's,
 * and its `values` a container value's members, which a list's writer reads.
 * The ones reached: `KeyboardEvent.repeat`, partial in Chrome before 137 on Linux and
 * Windows (a key pressed while another is held reads `false`), which a PCI and presence's filter
 * of the child's input (`isChildInput`, the page's beacon's and the frame's boot's) read only to
 * drop a held key's repeats; and `Window.devicePixelRatio`, partial in Safari before
 * 26.4 (it does not change when the page is zoomed), which the island and the frame read to round a
 * height. A `get` named in a module is a map's (`Map.prototype.get`, at the floor in every browser
 * of it: Chrome 38, Safari 8, Firefox 13), never the custom element registry's: count-placements
 * reads the counter or zone a press passes through from its map of the board's buttons, and the
 * PCI island's reader of a frame message reads its kind's reader from a map built of
 * `Object.entries`, never a font set's. The processing modules the island imports name `length`
 * of a string or an array, `values` of a container value's members and `type` of a tagged value,
 * none a DOM member. The crust modules the island reaches through `isNcName`
 * (`@qti-pie/crust/regex/xml.ts`, its character tables and text primitives) name `length` of a
 * string or an array, `entries` of an array, `get` of a map (`Map.prototype.get`) and `repeat` of
 * a string (`String.prototype.repeat`), none a DOM member.
 */
const reviewedPartialReach: readonly string[] = [
  "../../crust/src/base/invariant.ts: SourceBufferList.length",
  "../../crust/src/base/nonempty.ts: SourceBufferList.length",
  "../../crust/src/base/result.ts: FontFaceSet.entries",
  "../../crust/src/regex/charset.ts: SourceBufferList.length",
  "../../crust/src/regex/table.ts: SourceBufferList.length",
  "../../crust/src/text.ts: CustomElementRegistry.get",
  "../../crust/src/text.ts: FontFaceSet.entries",
  "../../crust/src/text.ts: KeyboardEvent.repeat",
  "../../crust/src/text.ts: SourceBufferList.length",
  "held.ts: CustomElementRegistry.get",
  "held.ts: FontFaceSet.entries",
  "held.ts: FontFaceSet.keys",
  "held.ts: SourceBufferList.length",
  "held.ts: WakeLockSentinel.type",
  "instance.ts: SourceBufferList.length",
  "model/values.ts: FontFaceSet.values",
  "pci/json.ts: FontFaceSet.entries",
  "pci/json.ts: FontFaceSet.keys",
  "pci/json.ts: FontFaceSet.values",
  "pci/json.ts: SourceBufferList.length",
  "pci/json.ts: WakeLockSentinel.type",
  "pci/type-identifier.ts: SourceBufferList.length",
  "ui/portable-custom/failures.tsx: SourceBufferList.length",
  "ui/portable-custom/host.ts: CustomElementRegistry.get",
  "ui/portable-custom/host.ts: FontFaceSet.entries",
  "ui/portable-custom/host.ts: SourceBuffer.abort",
  "ui/portable-custom/host.ts: SourceBuffer.remove",
  "ui/portable-custom/host.ts: SourceBufferList.length",
  "ui/portable-custom/host.ts: WakeLockSentinel.type",
  "ui/portable-custom/host.ts: Window.devicePixelRatio",
  "ui/portable-custom/landing.ts: SourceBufferList.length",
  "ui/portable-custom/landing.ts: Window.devicePixelRatio",
  "ui/presence/run.ts: KeyboardEvent.repeat",
  "ui/presence/run.ts: SourceBuffer.abort",
  "ui/responses.tsx: CustomElementRegistry.get",
  "ui/responses.tsx: FontFaceSet.values",
  "ui/responses.tsx: SourceBufferList.length",
  "../../processing/src/lexical.ts: SourceBufferList.length",
  "../../processing/src/value.ts: FontFaceSet.values",
  "../../processing/src/value.ts: SourceBufferList.length",
  "../../processing/src/value.ts: WakeLockSentinel.type",
  "ui/portable-custom/frame-boot.ts: CustomElementRegistry.get",
  "ui/portable-custom/frame-boot.ts: SourceBufferList.length",
  "ui/portable-custom/frame-boot.ts: WakeLockSentinel.type",
  "ui/portable-custom/frame-boot.ts: console.timeStamp",
  "build-with-blocks.js: CustomElementRegistry.get",
  "build-with-blocks.js: FontFaceSet.entries",
  "build-with-blocks.js: FontFaceSet.keys",
  "build-with-blocks.js: FontFaceSet.values",
  "build-with-blocks.js: SourceBuffer.abort",
  "build-with-blocks.js: SourceBufferList.length",
  "calculator.js: CustomElementRegistry.get",
  "calculator.js: FontFaceSet.entries",
  "calculator.js: FontFaceSet.keys",
  "calculator.js: HTMLOptGroupElement.disabled",
  "calculator.js: KeyboardEvent.repeat",
  "calculator.js: SourceBufferList.length",
  "calculator.js: WakeLockSentinel.type",
  "count-placements.js: CustomElementRegistry.get",
  "count-placements.js: FontFaceSet.entries",
  "count-placements.js: FontFaceSet.keys",
  "count-placements.js: KeyboardEvent.repeat",
  "count-placements.js: SourceBuffer.abort",
  "count-placements.js: SourceBuffer.remove",
  "count-placements.js: SourceBufferList.length",
  "enter-numbers.js: FontFaceSet.entries",
  "enter-numbers.js: FontFaceSet.keys",
  "enter-numbers.js: HTMLOptGroupElement.disabled",
  "enter-numbers.js: SourceBufferList.length",
  "enter-numbers.js: WakeLockSentinel.type",
  "mark-objects.js: FontFaceSet.entries",
  "mark-objects.js: FontFaceSet.keys",
  "mark-objects.js: HTMLOptGroupElement.disabled",
  "mark-objects.js: SourceBuffer.remove",
  "mark-objects.js: SourceBufferList.length",
  "mark-objects.js: WakeLockSentinel.type",
  "shade-parts.js: FontFaceSet.entries",
  "shade-parts.js: FontFaceSet.keys",
  "shade-parts.js: KeyboardEvent.repeat",
  "shade-parts.js: SourceBufferList.length",
  "tap-point.js: FontFaceSet.entries",
  "tap-point.js: FontFaceSet.keys",
  "tap-point.js: KeyboardEvent.repeat",
  "tap-point.js: SourceBuffer.remove",
  "tap-point.js: SourceBufferList.length",
];

/**
 * The uses the floor lacks that a guard holds, each a finding qti-pie keeps as written:
 *
 * - `user-select`, which Safari reads only as `-webkit-user-select` (unprefixed in Safari 27.3, never
 *   on iOS), written beside its prefixed twin in each module and in plate's base sheet;
 * - Under `@supports` in plate's base sheet: `field-sizing` (Safari 26.2), typed `attr()`'s `type()`
 *   (no Safari) and `animation-timeline` with `scroll()` (Safari 26), each an enhancement a browser
 *   without it skips whole.
 */
const guardedFindings: readonly string[] = [
  "build-with-blocks.js: property user-select",
  "calculator.js: property user-select",
  "count-placements.js: property user-select",
  "enter-numbers.js: property user-select",
  "mark-objects.js: property user-select",
  "shade-parts.js: property user-select",
  "styles/base.css: property animation-timeline",
  "styles/base.css: property field-sizing",
  "styles/base.css: property user-select",
  "styles/base.css: scroll()",
  "styles/base.css: type()",
  "tap-point.js: property user-select",
];

/**
 * The uses the floor lacks with no guard, each a finding qti-pie keeps as written until it is
 * ruled on: each costs only its own declaration where a browser lacks it.
 *
 * - `forced-color-adjust` (no Safari), each inside `@media (forced-colors: active)`, a mode Safari
 *   never enters;
 * - `overscroll-behavior` and `overscroll-behavior-inline`, which Safari and iOS implement only in
 *   part (no effect on a scroll container with no scrollable overflow; Chrome full from 144);
 * - `box-decoration-break` (Chrome 130; Safari only as `-webkit-box-decoration-break`, for inline
 *   elements), feedback's run of the sentence and a highlighted or inverse run of the colour
 *   vocabulary, whose fill a browser without it draws open at a line's break;
 * - `resize` on Extended Text's box, which iOS recognises and ignores.
 */
const unguardedFindings: readonly string[] = [
  "alpha/styles/base.css: property forced-color-adjust",
  "alpha/styles/base.css: property overscroll-behavior-inline",
  "alpha/styles/theme.css: property forced-color-adjust",
  "styles/base.css: property box-decoration-break",
  "styles/base.css: property overscroll-behavior",
  "styles/base.css: property overscroll-behavior-inline",
  "styles/theme.css: property box-decoration-break",
  "styles/theme.css: property resize",
];

/**
 * Give the source of each module the island runs in a host's page: the island's own modules (the
 * folder's, but its tests and the frame's page and boot) and every module of qti-pie's workspace
 * they import, by value, as `importClosure` follows them, each by its path from plate's `src/`.
 *
 * @returns Each module's name and text.
 */
const islandFiles = (): readonly { readonly name: string; readonly text: string }[] =>
  importClosure(
    readdirSync(islandFolder)
      .filter(
        (name) =>
          (name.endsWith(".ts") || name.endsWith(".tsx")) &&
          !name.includes(".test.") &&
          !name.startsWith("frame-"),
      )
      .map((name) => path.join(islandFolder, name)),
    path.join(source, "..", ".."),
  ).map((file) => ({ name: path.relative(source, file), text: readFileSync(file, "utf-8") }));

/**
 * Give the frame boot's source, the module the frame page writes as its script.
 *
 * @returns Its name and text.
 */
const bootFiles = (): readonly { readonly name: string; readonly text: string }[] => [
  {
    name: "ui/portable-custom/frame-boot.ts",
    text: readFileSync(path.join(islandFolder, "frame-boot.ts"), "utf-8"),
  },
];

/**
 * Write a use, as the findings list it: its sheet and its feature.
 *
 * @param sheet The sheet's name.
 * @param feature The feature.
 * @returns Its text.
 */
const findingOf = (sheet: string, feature: string): string => `${sheet}: ${feature}`;

/**
 * Give the uses in a stylesheet, each as its feature and whether it is guarded.
 *
 * @param text The stylesheet.
 * @returns The uses, in order.
 */
const usesOf = (text: string): readonly string[] =>
  cssUsesIn(text).map(({ feature, guarded }) => `${guarded ? "guarded" : "open"} ${feature}`);

describe("the hosts' browser floor", () => {
  it("is a release of each of its browsers the data knows", () => {
    const known: Readonly<Record<keyof typeof browserFloor, boolean>> = {
      chrome: bcd.browsers.chrome.releases[String(browserFloor.chrome)] !== undefined,
      firefox: bcd.browsers.firefox.releases[String(browserFloor.firefox)] !== undefined,
      safari: bcd.browsers.safari.releases[String(browserFloor.safari)] !== undefined,
      safari_ios: bcd.browsers.safari_ios.releases[String(browserFloor.safari_ios)] !== undefined,
    };

    assert.deepStrictEqual(known, { chrome: true, firefox: true, safari: true, safari_ios: true });
  });

  it("holds every CSS feature plate's stylesheets and Alpha's PCI modules use, or names it a finding", () => {
    const unresolved = new Set<string>();
    const guarded = new Set<string>();
    const unguarded = new Set<string>();

    for (const { name, text } of sheetsOf()) {
      for (const { feature, guarded: held } of cssUsesIn(text)) {
        const key = cssKeyOf(feature);
        const compat = key === undefined ? undefined : compatOf(key);

        if (compat === undefined) {
          unresolved.add(feature);
        } else if (!atFloor(compat)) {
          (held ? guarded : unguarded).add(findingOf(name, feature));
        }
      }
    }

    assert.deepStrictEqual(
      { guarded, unguarded, unresolved },
      {
        guarded: new Set(guardedFindings),
        unguarded: new Set(unguardedFindings),
        unresolved: new Set(reviewedUnkeyed),
      },
      "A CSS feature plate uses must be fully supported at the floor, in the data at the version qti-pie pins: a later one fails here. A feature the data names under no single key needs its key in `#plate/test/browser-floor.ts`.",
    );
  });

  /**
   * The members the island names that a floor browser supports only in part, each reviewed:
   * Safari's and iOS's `devicePixelRatio`, partial before 26.4 because it does not change with the
   * page's zoom. The island sends it to the frame as D′, which sizes only the frame's probe step
   * (`frame-boot.ts`); every post's echo is still ended by the island's `settled`, which reads the
   * element's laid-out height and not the ratio, so a D′ that omits the page's zoom costs at most a
   * probe that does not move the frame, never a wait that strands.
   */
  const reviewedIsland: readonly string[] = [
    "ui/portable-custom/host.ts: api.Window.devicePixelRatio",
    "ui/portable-custom/landing.ts: api.Window.devicePixelRatio",
  ];

  it("holds every global, static member and syntax the island's source names, its imports' too", () => {
    const named = islandFiles().flatMap(({ name, text }) =>
      keysIn(name, text)
        .filter((key) => {
          const compat = compatOf(key);

          return compat === undefined || !atFloor(compat);
        })
        .map((key) => `${name}: ${key}`),
    );

    assert.deepStrictEqual(
      named,
      reviewedIsland,
      "The island's modules run in the host's page as written, so each feature they name must be fully supported at the floor, or be reviewed by name.",
    );
  });
});

describe("a release the data writes", () => {
  it("is ordered by its major version, then by its minor one, each a whole number, and refused in any other shape", () => {
    const ordered = ["17.4", "≤18", "18.2", "18.10", "131"];
    const pairs = ordered.slice(1).map((later, index) => {
      const a = releaseOf(ordered[index]);
      const b = releaseOf(later);

      return a !== undefined && b !== undefined && before(a, b) && !before(b, a);
    });

    assert.deepStrictEqual(
      pairs,
      [true, true, true, true],
      "Semantic Versioning 2.0.0 §11 orders versions numerically part by part, so a minor version 10 follows 2",
    );
    assert.throws(() => releaseOf("18.4.1"));
    assert.strictEqual(releaseOf("preview"), undefined);
  });
});

describe("the realm's removal", () => {
  it("takes a member out of its owner's prototype where it takes the owner out too, so an instance lacks it", () => {
    assert.strictEqual(
      runInContext(
        `globalThis.Owner = class { member() {} }; const made = new Owner(); (${String(removeLaterMembers)})(["Owner", "Owner.member"]); [typeof globalThis.Owner, typeof made.member].join(" ")`,
        createContext({}),
      ),
      "undefined undefined",
    );
  });
});

describe("the members a run keeps", () => {
  it("are each one a browser of the floor has only in part, reviewed", () => {
    assert.deepStrictEqual(
      partialMembers,
      reviewedPartialMembers,
      "A member every browser of the floor has, one only in part, stays in a run's realm, so no run holds what that browser lacks of it: a new one is reviewed before it is listed.",
    );
  });
});

describe("the partial members the checked code may reach", () => {
  it("are each reviewed, by the file that names it", () => {
    assert.deepStrictEqual(
      [...islandFiles(), ...bootFiles(), ...moduleFiles()].flatMap(({ name, text }) =>
        partialReachedIn(name, text),
      ),
      reviewedPartialReach,
      "A member a browser of the floor has only in part, named by the island, the boot or a module, does less there than in Chrome: a new one is reviewed before it is listed.",
    );
  });
});

describe("Alpha's PCI modules' style", () => {
  it("is written only as the reader reads it", () => {
    assert.deepStrictEqual(
      moduleFiles().flatMap(({ name, text }) => moduleCssIn(name, text).refused),
      [],
      'A module writes style through a `style` element\'s text, `style.<property> = …`, `style.setProperty("<property>", …)`, `attributeStyleMap.set("<property>", …)` or HTML written as a string literal, which the floor\'s CSS test reads; any other way escapes it.',
    );
  });
});

describe("the floor's Firefox", () => {
  it("is the oldest release that fully supports every feature qti-pie uses", () => {
    const findings = new Set(unguardedFindings);
    const used = new Map<string, string>();

    for (const { name, text } of sheetsOf()) {
      for (const { feature, guarded } of cssUsesIn(text)) {
        const key = cssKeyOf(feature);

        if (
          !guarded &&
          !findings.has(findingOf(name, feature)) &&
          !reviewedUnkeyed.includes(feature) &&
          key !== undefined
        ) {
          used.set(key, name);
        }
      }
    }

    const named = (files: readonly { readonly name: string; readonly text: string }[]): void => {
      for (const { name, text } of files) {
        for (const key of keysIn(name, text)) {
          used.set(key, name);
        }
      }
    };

    named(islandFiles());
    named(bootFiles());
    named(moduleFiles());

    let derived: Release = { major: 0, minor: 0 };
    const none: string[] = [];

    for (const [key, name] of used) {
      const release = firstFullRelease(compatOf(key)?.support.firefox);

      if (release === undefined) {
        none.push(`${name}: ${key}`);
      } else {
        derived = before(derived, release) ? release : derived;
      }
    }

    assert.deepStrictEqual(
      { derived, none },
      { derived: floorReleaseOf("firefox"), none: [] },
      "The floor's Firefox is derived, never picked: the latest of the first full releases of every feature plate's stylesheets, the boot, the island and Alpha's PCI modules use, but the findings, which the floor's other browsers lack too. A feature Firefox never fully supports has no release to derive from.",
    );
  });
});

describe("the CSS reader", () => {
  it("reads each declaration's property, and each MathML element a type selector styles", () => {
    assert.deepStrictEqual(usesOf("p math, x > mfrac, mn.y { zoom: 2 }"), [
      "open <math>",
      "open <mfrac>",
      "open <mn>",
      "open property zoom",
    ]);
  });

  it("reads a selector's pseudo-classes and pseudo-elements, and none in a comment, a string or an attribute selector", () => {
    assert.deepStrictEqual(
      usesOf(
        '/* a:has(b) */ a[title=":has(b)"]:is(b, c:dir(rtl))::before, d:nth-child(2 of .e):not(f, g) { content: ":where(x)"; }',
      ),
      [
        "open :is()",
        "open :dir()",
        "open ::before",
        "open :nth-child(… of S)",
        "open :not(…, …)",
        "open property content",
      ],
    );
  });

  it("reads every use under `@supports` as guarded, and an at-rule's own use as open", () => {
    assert.deepStrictEqual(
      usesOf(
        '@layer a, b; @import "x.css" layer(a); @supports (color: oklch(0 0 0)) { a:has(b) { color: oklch(0 0 0); } } @media (width >= 30em) { c { inline-size: 2lh; } }',
      ),
      [
        "open @layer",
        "open @import",
        "open @import … layer()",
        "open @supports",
        "guarded :has()",
        "guarded property color",
        "guarded oklch()",
        "open @media",
        "open @media (range)",
        "open property inline-size",
        "open lh",
      ],
    );
  });

  it("reads a block under a negated or alternative `@supports` condition as open, since it applies where a feature is missing too", () => {
    assert.deepStrictEqual(
      usesOf(
        "@supports not (zoom: 1) { a { zoom: 2 } } @supports (inset: 0) or (zoom: 1) { b { zoom: 2 } } @supports (zoom: 1) and (not (inset: 0)) { c { zoom: 2 } }",
      ),
      [
        "open @supports",
        "open property zoom",
        "open @supports",
        "open property zoom",
        "open @supports",
        "open property zoom",
      ],
      "CSS Conditional 3 §6.1: a `not` condition is true where its feature is unsupported, and an `or` where either is supported",
    );
  });

  it("reads a nested statement at-rule as ending at its `;`, so the rule after it is its own", () => {
    assert.deepStrictEqual(usesOf("a { @layer y; &:hover { zoom: 2 } }"), [
      "open &",
      "open @layer",
      "open :hover",
      "open property zoom",
    ]);
  });

  it("reads an escape of zero, a surrogate or a code point past U+10FFFF as U+FFFD", () => {
    assert.deepStrictEqual(
      usesOf("a { \\110000 x: 1; \\0 y: 1; \\d800 z: 1; \\7a oom: 1 }"),
      [
        "open property \uFFFDx",
        "open property \uFFFDy",
        "open property \uFFFDz",
        "open property zoom",
      ],
      "CSS Syntax 3 §4.3.7: an escape's value of zero, a surrogate or past the maximum allowed code point is U+FFFD",
    );
  });

  it("reads a value backed by an earlier declaration, and a property beside its prefixed twin, as guarded, a vendor's own feature as none, and a nested rule as `&`", () => {
    assert.deepStrictEqual(
      usesOf(
        "a { color: #000; color: oklch(0 0 0); user-select: none; -webkit-user-select: none; &:hover { inline-size: 1px; } } b::-webkit-scrollbar { inline-size: 0; }",
      ),
      [
        "open property color",
        "open property color",
        "guarded oklch()",
        "guarded property user-select",
        "open &",
        "open :hover",
        "open property inline-size",
        "open px",
        "open property inline-size",
      ],
    );
  });
});

describe("the source reader", () => {
  it("refuses every way to reach a global's member but its name, a member chain of the global object, a cast and a const bound to it once", () => {
    assert.deepStrictEqual(
      keysIn(
        "x.ts",
        'let w = window; w.requestIdleCallback(f); var P = Promise; Reflect.get(Promise, "try"); globalThis["Promise"].try(f); (0, Promise).try(f); (Promise as any)["t" + "ry"](f); const d = document; d.body; const { all } = Promise; const Q = Promise; const g = (Q) => Q; [1].filter(Boolean);',
      ).filter((key) => key.startsWith("refused") || key.endsWith(".try")),
      [
        "javascript.builtins.Promise.try",
        "refused: a computed member of javascript.builtins.Promise",
        "refused: a destructuring of javascript.builtins.Promise",
        "refused: a member of javascript.builtins.Promise read through an expression",
        "refused: javascript.builtins.Promise bound to a name",
        "refused: javascript.builtins.Promise reached through Reflect.get",
        "refused: window bound to a name",
      ],
      "a let, a var, a destructuring and a const whose name the source declares again are refused, as every reach the reader cannot follow",
    );
  });

  it("reads the pattern of a regular expression made from text, by `new RegExp`, `RegExp(…)` or arkregex's `regex`, as the literal's", () => {
    assert.deepStrictEqual(
      keysIn(
        "m.ts",
        'import { regex as r } from "arkregex"; r("(?<=a)b", "u"); r.as("(?<n>c)", "d"); RegExp("x", "s"); new RegExp("y", "v");',
      ).filter(
        (key) => key.startsWith("javascript.regular_expressions") || key.includes("RegExp."),
      ),
      [
        "javascript.builtins.RegExp.dotAll",
        "javascript.builtins.RegExp.hasIndices",
        "javascript.builtins.RegExp.unicodeSets",
        "javascript.regular_expressions.lookbehind_assertion",
        "javascript.regular_expressions.named_capturing_group",
      ],
      "ECMA-262 §22.2.4.1: RegExp called as a function makes a RegExp as `new RegExp` does, and arkregex's `regex` returns `new RegExp(text, flags)`",
    );
  });

  it("judges each use through a const bound once to a global as the global's own", () => {
    assert.deepStrictEqual(
      keysIn(
        "boot.ts",
        'const E = Element; const P = PointerEvent; const w = window; const f = (t: unknown) => t instanceof E && new P("pointerup", {}); w.requestIdleCallback(f);',
      ).filter((key) => key.startsWith("refused") || key.startsWith("api.")),
      ["api.Element", "api.PointerEvent", "api.Window.requestIdleCallback", "api.Window.window"],
      "the boot's interfaces held once, before a PCI's script runs, are read as the interfaces, and a member of the window held so is the window's",
    );
    assert.deepStrictEqual(
      lackedIn("module.js", "const P = Promise; P.try(() => 1);"),
      ["javascript.builtins.Promise.try"],
      "a member past the floor read through a const bound to its owner is lacked, as it is by the owner's name",
    );
  });

  it("reads a module's literal HTML and typed style as CSS, and refuses every other way to write CSS", () => {
    assert.deepStrictEqual(
      moduleCssIn(
        "m.js",
        `const a = (el, n, s) => {
          el.innerHTML = '<span style="text-box-trim: trim-both"></span><style>.a { zoom: 2 }</style>';
          el.insertAdjacentHTML("beforeend", '<i style="interpolate-size: allow-keywords"></i>');
          el.attributeStyleMap.set("field-sizing", "content");
          el.style = "color: red";
          el.outerHTML = s;
          el.attributeStyleMap.delete("color");
          document.adoptedStyleSheets = [new CSSStyleSheet()];
          n.sheet.insertRule(".a{}");
        };`,
      ),
      {
        css: ".a { zoom: 2 }\nx{text-box-trim: trim-both}\nx{interpolate-size: allow-keywords}\nx{field-sizing:content}",
        refused: [
          "m.js: an element's style written whole",
          "m.js: HTML parsed by outerHTML from a value, not a string literal",
          "m.js: attributeStyleMap reached but to set a property",
          "m.js: adoptedStyleSheets",
          "m.js: CSSStyleSheet",
          "m.js: insertRule",
        ],
      },
    );
  });

  it("refuses a style element's text written but by `textContent =`, from a value it cannot read, a value made of text it cannot read, and a source it cannot parse", () => {
    assert.deepStrictEqual(
      moduleCssIn(
        "m.js",
        `const a = (el, v, t) => {
          const sheet = document.createElement("style");
          const rule = ".b { zoom: 2 }";
          const named = rule;
          sheet.textContent = named;
          sheet.textContent += ".c{}";
          sheet.textContent = t;
          sheet.innerText = ".d{}";
          sheet.append(".e{}");
          el.style.color = "oklch(" + v + ")";
          el.style.width = v;
          el.style.height = \`\${v}px\`;
        };`,
      ),
      {
        css: ".b { zoom: 2 }\nx{width:x;height:xpx}",
        refused: [
          "m.js: a style element's textContent written with +=",
          "m.js: a style element's text from a value the reader cannot read",
          "m.js: a style element's innerText written with =",
          "m.js: a style element's text written through append",
          "m.js: the value of color computed from text the reader cannot read",
        ],
      },
    );
    assert.isNotEmpty(moduleCssIn("m.js", "const = ;").refused);
  });
});
