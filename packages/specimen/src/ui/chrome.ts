/**
 * Chrome for the suites, the one module that reaches it: the machine's Google Chrome, through
 * Playwright's `chrome` channel, headless, its launch and every context and page opened in it with
 * Playwright's timeouts at 0, so no verdict rests on how long a start, a load, a navigation or a
 * wait took under the machine's load. A page that never loads is a hang, which the case's work
 * guard and the gate's progress watch judge (2026-11-26: eight harnesses each launched Chrome, five
 * kept Playwright's 30 s default, and `page.goto` timed out at load 300). Every portable custom
 * interaction a harness hosts loads its modules with no clock either ({@link
 * unboundedPrimaryWait}). Its sound plays to fake audio streams ({@link fakeAudioStreams}), so no
 * recording a page plays fails on the machine's sound server. Each PCI's frame a page holds runs
 * without the built-ins and DOM members past the hosts' browser floor ({@link floorFrames}), so a
 * frame's code that reaches one fails its suite, and its coverage is taken before it leaves
 * (`#specimen/ui/frame-watch.ts`), in a renderer of its own ({@link framePerProcess}), so a suite
 * reads which blocks of a module no frame ran. The lint holds every other module to this one
 * (oxlint.config.ts, `no-restricted-properties` on `chromium.launch`, `newContext` and `newPage`).
 */
import { Config, Data, Effect, Option, Schema } from "effect";
import type { Scope } from "effect";
import { chromium } from "playwright-core";
import type { Browser, BrowserContext, BrowserContextOptions, Page } from "playwright-core";
import type { ModuleRoute, PrimaryWait, ScriptRoute } from "@qti-pie/plate";
import { laterMembers, removeLaterMembers } from "@qti-pie/plate/test/browser-floor";
import { frameCoverage, frameWatch } from "#specimen/ui/frame-watch.ts";
import type { FrameWatch } from "#specimen/ui/frame-watch.ts";

/**
 * The folder Chrome keeps its process singleton's socket in: the session's runtime folder, whose
 * path is short enough for a socket, and which every unit of the machine's user manager is given.
 * A run with none is refused, naming it, rather than sent to a shared temporary folder.
 */
const runtimeFolder = Config.NonEmptyString("XDG_RUNTIME_DIR");

/**
 * Chrome's switch for fake audio streams. A page's recordings play on them in real time, their
 * media time, events and positions as on a sound card, and reach no sound server, so nothing
 * outside the harness fails one: a server that drops Chrome's connection while it plays and
 * refuses the next, as a desktop's past its clients does, fails the element with a `MediaError`
 * (`PipelineStatus::AUDIO_RENDERER_ERROR`). `--mute-audio` still opens the server's stream.
 *
 * @see {@link https://github.com/chromium/chromium/blob/158.0.8127.88/media/base/media_switches.cc#L143-L146 | Chrome 158's media switches: "Forces input and output stream creation to use fake audio streams"}
 */
const fakeAudioStreams = "--disable-audio-output";

/**
 * Chrome's switch that runs each sandboxed document in a renderer process of its own, rather than
 * one per site. V8's precise coverage is its isolate's, shared by every frame in a process: a
 * frame's session starting coverage resets every frame's counts there, and one ending stops it for
 * all, so in one process the watch's take of a frame lost blocks a frame beside it ran (RED's
 * probe, 2026-11-29: of two live frames, one leaving made a block both ran read unrun, 4 runs of
 * 4). With a process a frame, each frame's coverage is its own, and `#specimen/ui/frame-watch.ts`
 * fails on any frame that shares one.
 *
 * @see {@link https://github.com/chromium/chromium/blob/158.0.8127.88/content/public/common/content_features.cc | Chrome 158's content features: IsolateSandboxedIframes and its grouping, per-site, per-origin or per-document}
 */
const framePerProcess = "--enable-features=IsolateSandboxedIframes:grouping/per-document";

/**
 * A script that takes each member of the roster of `@qti-pie/plate/test/browser-floor`, every
 * member the floor's oldest browser lacks, out of the realm it runs in.
 */
export const floorRealm = `(${String(removeLaterMembers)})(${JSON.stringify(laterMembers)});`;

/**
 * The script every context runs in each document before the document's own scripts: in plate's
 * frame page, a PCI's frame, a document served over HTTP whose origin is opaque, as the page's own
 * policy, `sandbox allow-scripts`, makes it, framed or not, it takes each member of the roster of
 * `@qti-pie/plate/test/browser-floor` out of the frame's realm, as the oldest browser of the
 * hosts' floor has none of them. A PCI's frame runs plate's frame boot
 * and the PCI's module files as written, with no polyfill, so each suite that hosts one runs that
 * code as a learner's oldest browser does, and the harness's own code in the frame, its listeners
 * and its readers, reaches nothing past the floor either. A document of an origin of its own, and
 * one on no HTTP address (`about:blank`, which a page's `setContent` writes into), keep every
 * member. It reads the window's `origin` and `location`, never its `parent`, whose reads the
 * frame-parent suite counts.
 */
const floorFrames = `if (window.origin === "null" && location.protocol.startsWith("http")) ${floorRealm}`;

/**
 * The wait every hosted portable custom interaction's primary is given before its fallback loads:
 * none. plate's frame times only a primary with a fallback after it, and any other location waits
 * for its script's load or error (reading `pci-wait-before-fallback`), so with this no hosted
 * module is timed at all. That is the cost of no clock: a lone primary whose server never answers,
 * neither loading nor failing, is a hang that no rule names, and the gate's progress watch judges
 * it, never a verdict at 7 seconds.
 */
export const unboundedPrimaryWait: PrimaryWait = { kind: "none" };

/**
 * Host a route plate's resolution gives: each package path where the harness serves its file, and
 * a primary with a fallback after it given {@link unboundedPrimaryWait}.
 *
 * @param route The route, its locations paths in the package.
 * @param at Where the harness serves a package file.
 * @returns The route, its locations the harness's.
 */
export const hostedRouteOf = <L>(route: ModuleRoute, at: (file: string) => L): ScriptRoute<L> => {
  switch (route.kind) {
    case "primary": {
      return { id: route.id, kind: "primary", primary: at(route.primary) };
    }
    case "fallback": {
      return { fallback: at(route.fallback), id: route.id, kind: "fallback" };
    }
    case "primary-then-fallback": {
      return {
        fallback: at(route.fallback),
        id: route.id,
        kind: "primary-then-fallback",
        primary: at(route.primary),
        wait: unboundedPrimaryWait,
      };
    }
  }
};

/**
 * Host a route plate's resolution gives where serving a package file is a step that may fail: each
 * package path where `at` serves its file, the primary before the fallback, and a primary with a
 * fallback after it given {@link unboundedPrimaryWait}.
 *
 * @param route The route, its locations paths in the package.
 * @param at Serve a package file, giving where the harness serves it.
 * @returns The route, its locations the harness's; the first failure of `at`.
 */
export const servedRouteOf = <L, E, R>(
  route: ModuleRoute,
  at: (file: string) => Effect.Effect<L, E, R>,
): Effect.Effect<ScriptRoute<L>, E, R> => {
  switch (route.kind) {
    case "primary": {
      return Effect.map(at(route.primary), (primary) => hostedRouteOf(route, () => primary));
    }
    case "fallback": {
      return Effect.map(at(route.fallback), (fallback) => hostedRouteOf(route, () => fallback));
    }
    case "primary-then-fallback": {
      return Effect.map(
        Effect.all({ fallback: at(route.fallback), primary: at(route.primary) }),
        ({ fallback, primary }) =>
          hostedRouteOf(route, (file) => (file === route.primary ? primary : fallback)),
      );
    }
  }
};

/**
 * One module route as the island's frame facts carry it (`PciFrameRoute` of `@qti-pie/plate`,
 * `ScriptRoute`): a lone primary, a lone fallback, or a primary then a fallback with the wait
 * between them.
 */
export const FrameRoute = Schema.Union([
  Schema.Struct({ id: Schema.String, kind: Schema.Literal("primary"), primary: Schema.String }),
  Schema.Struct({ fallback: Schema.String, id: Schema.String, kind: Schema.Literal("fallback") }),
  Schema.Struct({
    fallback: Schema.String,
    id: Schema.String,
    kind: Schema.Literal("primary-then-fallback"),
    primary: Schema.String,
    wait: Schema.Union([
      Schema.Struct({ kind: Schema.Literal("none") }),
      Schema.Struct({ kind: Schema.Literal("seconds"), seconds: Schema.Number }),
    ]),
  }),
]);

/**
 * What a harness reaches Chrome through, its own failure for each step that fails.
 */
export interface Chrome<E> {
  /**
   * Chrome, closed with its scope.
   */
  readonly browser: Effect.Effect<Browser, E, Scope.Scope>;
  /**
   * A browser context in `browser` with `options`, its timeouts at 0, closed with its scope once
   * every frame's coverage in it is taken.
   */
  readonly context: (
    browser: Browser,
    options: BrowserContextOptions,
  ) => Effect.Effect<BrowserContext, E, Scope.Scope>;
  /**
   * A page in `context`, its timeouts the context's, each of its frames' coverage taken where the
   * Chrome watches its frames ({@link watchedChromeFor}).
   */
  readonly page: (context: BrowserContext) => Effect.Effect<Page, E>;
  /**
   * A page in a context of its own in `browser` with `options`, closed with its scope.
   */
  readonly pageOf: (
    browser: Browser,
    options: BrowserContextOptions,
  ) => Effect.Effect<Page, E, Scope.Scope>;
}

/**
 * Chrome for a harness that reads its frames: {@link Chrome}, and the watch on every frame of the
 * pages opened through it, what a suite reads of their coverage and the CSS they applied.
 */
export interface WatchedChrome<E> extends Chrome<E> {
  readonly frames: FrameWatch;
}

/**
 * The script every page and frame of a suite's Chrome runs first: the browser's one speech entry,
 * `speechSynthesis.speak`, and Amazon's Polly, the one other voice MathLive names, each counted in
 * place of speaking (`__voiced`), so a suite can hold that no page plate serves speaks by itself.
 * Every sound a student hears is a recording baked into the content (Bjorn's ruling of 2026-12-09:
 * "No just-in-time or real-time voiceover anywhere"). A page that sets its own counter over them
 * (the math entry suite's) counts there instead.
 */
const voicedCount = `(() => {
  globalThis.__voiced = 0;
  if (globalThis.speechSynthesis) {
    globalThis.speechSynthesis.speak = () => { globalThis.__voiced += 1; };
  }
  globalThis.AWS = { Polly: class { constructor() { globalThis.__voiced += 1; } synthesizeSpeech() {} } };
})();`;

/**
 * A suite's page or frame spoke by the browser's speech synthesis or Polly: a defect of what plate
 * served, never of the suite.
 */
class PageSpoke extends Data.TaggedError("PageSpoke")<{ readonly spoken: number }> {
  /**
   * What the page did and what fixes it.
   */
  override get message(): string {
    return `a page plate served spoke ${String(this.spoken)} time(s) by speechSynthesis.speak or Amazon Polly; every sound must be a recording the content names (spec reading read-aloud-recorded-cards)`;
  }
}

/**
 * Sum what every page and frame of a context counted it said ({@link voicedCount}).
 *
 * @param opened The context.
 * @returns How many times its pages spoke.
 */
const voicedIn = async (opened: BrowserContext): Promise<number> => {
  const counts = await Promise.all(
    opened
      .pages()
      .flatMap((each) => each.frames())
      .map((frame) =>
        frame.evaluate(() => Number(Reflect.get(globalThis, "__voiced") ?? 0)).catch(() => 0),
      ),
  );

  return counts.reduce((total, count) => total + count, 0);
};

/**
 * Chrome for a harness whose failures `fail` makes, its frames watched by `watch` where it has
 * one: every context then runs the watch's coverage hook, every page is watched, and every
 * context's frames are taken before it closes.
 *
 * @param fail The harness's failure for a step of Chrome's.
 * @param watch The watch on its frames, none for a harness that reads none.
 * @returns How the harness reaches Chrome.
 */
const chromeWith = <E>(
  fail: (step: string, cause: unknown) => E,
  watch: Option.Option<FrameWatch>,
): Chrome<E> => {
  const attempt = <A>(step: string, run: () => Promise<A>): Effect.Effect<A, E> =>
    Effect.tryPromise({ catch: (cause) => fail(step, cause), try: run });
  const context = (
    browser: Browser,
    options: BrowserContextOptions,
  ): Effect.Effect<BrowserContext, E, Scope.Scope> =>
    Effect.gen(function* opened() {
      /**
       * The context, closed with the scope from the moment it opens, once the watch, where there
       * is one, took its frames, whether or not that take failed; a context whose pages spoke
       * ({@link voicedIn}) dies once closed.
       */
      const made = yield* Effect.acquireRelease(
        attempt("opened a browser context", () => browser.newContext(options)),
        (closing) =>
          Effect.flatMap(
            Effect.promise(() => voicedIn(closing)),
            (spoken) =>
              Option.match(watch, {
                onNone: () => Effect.void,
                onSome: (frames) => Effect.promise(() => frames.takeFrames(closing)),
              }).pipe(
                Effect.ensuring(Effect.promise(() => closing.close())),
                Effect.andThen(spoken === 0 ? Effect.void : Effect.die(new PageSpoke({ spoken }))),
              ),
          ),
      );

      made.setDefaultTimeout(0);
      made.setDefaultNavigationTimeout(0);
      yield* attempt("set the context's scripts", async () => {
        await made.addInitScript({ content: voicedCount });
        await made.addInitScript({ content: floorFrames });

        if (Option.isSome(watch)) {
          await made.addInitScript({ content: frameCoverage });
        }
      });

      return made;
    });
  const page = (within: BrowserContext): Effect.Effect<Page, E> =>
    attempt("opened a page", async () => {
      const opened = await within.newPage();

      if (Option.isSome(watch)) {
        await watch.value.watchFrames(opened);
      }

      return opened;
    });

  return {
    browser: Effect.acquireRelease(
      Effect.flatMap(
        Effect.mapError(runtimeFolder, (cause) =>
          fail("read the session's runtime folder, XDG_RUNTIME_DIR", cause),
        ),
        (temporary) =>
          attempt("started Chrome", () =>
            chromium.launch({
              args: [fakeAudioStreams, framePerProcess],
              channel: "chrome",
              env: { ...process.env, TMPDIR: temporary },
              headless: true,
              timeout: 0,
            }),
          ),
      ),
      (browser) => Effect.promise(() => browser.close()),
    ),
    context,
    page,
    pageOf: (browser, options) => Effect.flatMap(context(browser, options), page),
  };
};

/**
 * Chrome for a harness whose failures `fail` makes, which reads nothing of its frames: no
 * coverage hook runs in its documents and no watch attaches to its pages.
 *
 * @param fail The harness's failure for a step of Chrome's.
 * @returns How the harness reaches Chrome.
 */
export const chromeFor = <E>(fail: (step: string, cause: unknown) => E): Chrome<E> =>
  chromeWith(fail, Option.none());

/**
 * Chrome for a harness whose failures `fail` makes, which reads its frames' coverage and the CSS
 * they applied (`#specimen/ui/frame-watch.ts`): each harness's watch its own.
 *
 * @param fail The harness's failure for a step of Chrome's.
 * @returns How the harness reaches Chrome, and its watch.
 */
export const watchedChromeFor = <E>(
  fail: (step: string, cause: unknown) => E,
): WatchedChrome<E> => {
  const frames = frameWatch();

  return { ...chromeWith(fail, Option.some(frames)), frames };
};
